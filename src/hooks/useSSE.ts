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
  onProcessingFiles?: (count: number) => void;
}

interface StreamPayload {
  message: string;
  conversationId?: string;
  model?: string;
  modelVersion?: string;
  files?: File[];
}

const IS_MOCK = typeof window !== 'undefined'
  && process.env.NEXT_PUBLIC_MOCK_MODE === 'true';

// ─── Mock SSE: simulate streaming without backend ───
async function mockConnect(
  payload: StreamPayload,
  callbacks: SSECallbacks
) {
  // Simulate init
  await new Promise(r => setTimeout(r, 200));
  const convId = payload.conversationId ?? 'mock_conv_' + Date.now();
  callbacks.onInit?.(convId);

  // Pick a response based on keywords or random
  const msg = payload.message.toLowerCase();
  let responseIdx = 0;
  if (msg.includes('kode') || msg.includes('code') || msg.includes('python') || msg.includes('javascript')) {
    responseIdx = 2;
  } else if (msg.includes('analisis') || msg.includes('data') || msg.includes('jelaskan')) {
    responseIdx = 1;
  } else {
    responseIdx = 0;
  }

  const response = MOCK_AI_RESPONSES[responseIdx];

  // Simulate processing files if any
  if (payload.files && payload.files.length > 0) {
    callbacks.onProcessingFiles?.(payload.files.length);
    await new Promise(r => setTimeout(r, 500));
  }

  // Stream tokens
  for await (const chunk of streamText(response, 2, 25)) {
    callbacks.onToken(chunk);
  }

  callbacks.onDone();
}

// ─── Real SSE: fetch from backend ───
async function realConnect(
  payload: StreamPayload,
  callbacks: SSECallbacks,
  signal: AbortSignal
) {
  const token = localStorage.getItem('access_token');
  const baseUrl = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3000/api';

  const formData = new FormData();
  formData.append('message', payload.message.trim());
  if (payload.conversationId) formData.append('conversationId', payload.conversationId);
  if (payload.model) formData.append('model', payload.model);
  if (payload.modelVersion) formData.append('modelVersion', payload.modelVersion);

  if (payload.files && payload.files.length > 0) {
    payload.files.forEach((file) => {
      formData.append('files', file, file.name);
    });
  }

  const response = await fetch(`${baseUrl}/chat/stream`, {
    method: 'POST',
    headers: { 'Authorization': `Bearer ${token}` },
    body: formData,
    signal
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
          if (parsed.status === 'scraping') {
            callbacks.onScraping?.(parsed.urls);
          } else if (parsed.status === 'scraped') {
            callbacks.onScraped?.(parsed.success, parsed.total);
          } else if (parsed.status === 'processing_files') {
            callbacks.onProcessingFiles?.(parsed.count);
          }
        } else if ('text' in parsed) {
          callbacks.onToken(parsed.text);
        }
      } catch {
        // skip invalid JSON
      }
    }
  }
}

export function useSSE() {
  const abortRef = useRef<AbortController | null>(null);

  const connect = useCallback(async (payload: StreamPayload, callbacks: SSECallbacks) => {
    if (abortRef.current) abortRef.current.abort();

    if (IS_MOCK) {
      // Mock mode — no AbortController needed
      abortRef.current = null;
      try {
        await mockConnect(payload, callbacks);
      } catch (err) {
        if ((err as Error).name !== 'AbortError') {
          callbacks.onError?.(`Mock error: ${(err as Error).message}`);
        }
      }
      return;
    }

    // Real mode
    const controller = new AbortController();
    abortRef.current = controller;

    try {
      await realConnect(payload, callbacks, controller.signal);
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
