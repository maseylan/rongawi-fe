'use client';

import { useRef, useCallback } from 'react';
import { MOCK_AI_RESPONSES, streamText } from '@/lib/mockData';

interface SSECallbacks {
  onInit?: (conversationId: string) => void;
  onToken: (text: string) => void;
  onDone: () => void;
  onError?: (error: string) => void;
  onScraping?: (urls: string[]) => void;
  onScraped?: (success: number, total: number) => void;
  onProcessingFiles?: (count: number) => void; // ← tambah ini
}

interface StreamPayload {
  message: string;
  conversationId?: string;
  model?: string;
  modelVersion?: string;
  files?: File[];
}

export function useSSE() {
  const abortRef = useRef<AbortController | null>(null);

  const runMockStream = async (payload: StreamPayload, callbacks: SSECallbacks, signal: AbortSignal) => {
    const text = MOCK_AI_RESPONSES[Math.floor(Math.random() * MOCK_AI_RESPONSES.length)];
    const convId = payload.conversationId ?? 'mock_conv_' + Date.now();
    callbacks.onInit?.(convId);

    for await (const chunk of streamText(text)) {
      if (signal.aborted) return;
      callbacks.onToken(chunk);
    }

    if (!signal.aborted) {
      callbacks.onDone();
    }
  };

  const connect = useCallback(async (payload: StreamPayload, callbacks: SSECallbacks) => {
    if (abortRef.current) abortRef.current.abort();

    const IS_MOCK = process.env.NEXT_PUBLIC_MOCK_MODE === 'true';
    if (IS_MOCK) {
      const controller = new AbortController();
      abortRef.current = controller;
      await runMockStream(payload, callbacks, controller.signal);
      return;
    }

    const controller = new AbortController();
    abortRef.current = controller;

    const token = localStorage.getItem('access_token');
    const baseUrl = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3000/api';

    // ─── Build FormData — HANYA SATU KALI ───
    const formData = new FormData();
    formData.append('message', payload.message.trim());
    if (payload.conversationId) formData.append('conversationId', payload.conversationId);
    if (payload.model) formData.append('model', payload.model);
    if (payload.modelVersion) formData.append('modelVersion', payload.modelVersion);

    // ✅ Append files SATU KALI saja
    if (payload.files && payload.files.length > 0) {
      payload.files.forEach((file, i) => {
        console.log(`[useSSE] Appending file[${i}]: ${file.name} (${file.size}B, ${file.type})`);
        formData.append('files', file, file.name);
      });
    } else {
      console.log('[useSSE] Tidak ada file di payload');
    }

    // Debug log FormData final
    if (process.env.NODE_ENV === 'development') {
      console.log('[useSSE] FormData entries:');
      for (const [key, value] of formData.entries()) {
        console.log(` ${key}:`, value instanceof File
          ? `File(${value.name}, ${value.size}B, ${value.type})`
          : value
        );
      }
    }

    try {
      const response = await fetch(`${baseUrl}/chat/stream`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
          // Jangan set Content-Type — browser auto set multipart/form-data
        },
        body: formData,
        signal: controller.signal
      });

      if (!response.ok) {
        const errText = await response.text();
        callbacks.onError?.(`HTTP ${response.status}: ${errText}`);
        return;
      }

      if (!response.body) {
        callbacks.onError?.('Response body kosong');
        return;
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        const { done, value } = await reader.read();

        if (done) {
          callbacks.onDone();
          break;
        }

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() ?? '';

        for (const line of lines) {
          if (!line.startsWith('data: ')) continue;
          const data = line.slice(6).trim();
          if (!data) continue;

          if (data === '[DONE]') {
            callbacks.onDone();
            reader.cancel();
            return;
          }

          try {
            const parsed = JSON.parse(data);

            if ('conversationId' in parsed) {
              callbacks.onInit?.(parsed.conversationId);
            } else if ('error' in parsed) {
              callbacks.onError?.(parsed.error);
              reader.cancel();
              return;
            } else if ('status' in parsed) {
              // ─── Handle semua status events ───
              if (parsed.status === 'scraping') {
                callbacks.onScraping?.(parsed.urls);
              } else if (parsed.status === 'scraped') {
                callbacks.onScraped?.(parsed.success, parsed.total);
              } else if (parsed.status === 'processing_files') {
                callbacks.onProcessingFiles?.(parsed.count); // ← tambah ini
              }
            } else if ('text' in parsed) {
              callbacks.onToken(parsed.text);
            }
          } catch {
            // skip invalid JSON
          }
        }
      }
    } catch (err) {
      if ((err as Error).name === 'AbortError') return;
      callbacks.onError?.(`Koneksi gagal: ${(err as Error).message}`);
    }
  }, []);

  const disconnect = useCallback(() => {
    abortRef.current?.abort();
    abortRef.current = null;
  }, []);

  return { connect, disconnect };
}