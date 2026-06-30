'use client';

import { useState, useCallback, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useSSE } from './useSSE';
import { chatService } from '@/services/chatService';
import { ChatMessage, StreamOptions, AIProvider, ModelVersion } from '@/types';
import { generateId } from '@/lib/utils';
import { useChatStore } from '@/store/chatStore';

export function useChat(initialConversationId?: string) {
  const queryClient = useQueryClient();
  const { connect, disconnect } = useSSE();

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isStreaming, setIsStreaming] = useState(false);
  const [conversationId, setConversationId] = useState<string | undefined>(
    initialConversationId
  );
  const [selectedModel, setSelectedModel] = useState<AIProvider>('claude');
  const [selectedVersion, setSelectedVersion] = useState<ModelVersion>('claude-sonnet-4-6');

  // ─── Reset messages saat pindah conversation ───
  useEffect(() => {
    setMessages([]);
    setIsStreaming(false);
    setConversationId(initialConversationId);
    disconnect();
  }, [initialConversationId]);

  // ─── Fetch history dari server ───
  const { isLoading: isLoadingHistory } = useQuery({
    queryKey: ['messages', initialConversationId],
    queryFn: async () => {
      const data = await chatService.getMessages(initialConversationId!);
      return data;
    },
    enabled: !!initialConversationId,
  });

  // ─── Set messages dari history ───
  useEffect(() => {
    if (!initialConversationId) return;

    const cached = queryClient.getQueryData<Awaited<ReturnType<typeof chatService.getMessages>>>(
      ['messages', initialConversationId]
    );

    if (cached) {
      setMessages(
        cached.messages.map(m => ({
          id: m._id,
          role: m.role,
          content: m.content,
          streaming: false
        }))
      );
    }
  }, [initialConversationId, queryClient]);

  // ─── Saat data query berhasil, update messages ───
  const historyData = queryClient.getQueryData<Awaited<ReturnType<typeof chatService.getMessages>>>(
    ['messages', initialConversationId]
  );

  useEffect(() => {
    if (!historyData) return;
    setMessages(
      historyData.messages.map(m => ({
        id: m._id,
        role: m.role,
        content: m.content,
        streaming: false
      }))
    );
  }, [historyData]);

  // ─── Send message ───
  // Tambahkan di StreamOptions
const sendMessage = useCallback(
  ({ message, model, modelVersion, files }: 
    Omit<StreamOptions, 'conversationId'> & { files?: File[] }
  ) => {
    console.log('[useChat] sendMessage → files:', files?.length ?? 0, files?.map(f => f.name));

    if (isStreaming || !message.trim()) return;

    const userMsgId = generateId();
    const fileNames = files?.map(f => `📎 ${f.name}`).join(', ') ?? '';
    const displayMessage = fileNames ? `${message}\n${fileNames}` : message;

    setMessages(prev => [...prev, { id: userMsgId, role: 'user', content: displayMessage }]);
    setMessages(prev => [...prev, { id: generateId(), role: 'assistant', content: '', streaming: true }]);

    const aiMsgId = generateId();
    setIsStreaming(true);

    if (conversationId) {
      useChatStore.getState().setProcessing(conversationId, true);
    }

    console.log('[useChat] calling connect → files:', files?.length ?? 0);

    connect(
      {
        message,
        conversationId,
        model: model ?? selectedModel,
        modelVersion: modelVersion ?? selectedVersion,
        files   // ← pastikan ini
      },
      {
         onInit: (newConvId) => {
           setConversationId(newConvId);
           useChatStore.getState().setProcessing(newConvId, true);
           queryClient.invalidateQueries({ queryKey: ['conversations'] });
         },
        onScraping: (urls) => {
          setMessages(prev =>
            prev.map(m => m.streaming
              ? { ...m, content: `🔍 Membaca ${urls.length} URL...\n` }
              : m
            )
          );
        },
        onScraped: (success, total) => {
          setMessages(prev =>
            prev.map(m => m.streaming
              ? { ...m, content: `✅ Berhasil baca ${success}/${total} URL\n\n` }
              : m
            )
          );
        },
        onProcessingFiles: (count) => {
        setMessages(prev =>
            prev.map(m => m.streaming
            ? { ...m, content: `📄 Memproses ${count} file...\n` }
            : m
            )
        );
        },
        onToken: (text) => {
          setMessages(prev =>
            prev.map(m => m.streaming ? { ...m, content: m.content + text } : m)
          );
        },
         onDone: () => {
           setMessages(prev =>
             prev.map(m => m.streaming ? { ...m, streaming: false } : m)
           );
           setIsStreaming(false);
           if (conversationId) {
             useChatStore.getState().setProcessing(conversationId, false);
           }
           queryClient.invalidateQueries({ queryKey: ['conversations'] });
         },
         onError: (error) => {
           setMessages(prev =>
             prev.map(m => m.streaming
               ? { ...m, content: `❌ Error: ${error}`, streaming: false }
               : m
             )
           );
           setIsStreaming(false);
           if (conversationId) {
             useChatStore.getState().setProcessing(conversationId, false);
           }
         }
      }
    );
  },
  [isStreaming, conversationId, selectedModel, selectedVersion, connect, queryClient]
);

   const stopStreaming = useCallback(() => {
     disconnect();
     setMessages(prev =>
       prev.map(m => m.streaming ? { ...m, streaming: false } : m)
     );
     setIsStreaming(false);
     if (conversationId) {
       useChatStore.getState().setProcessing(conversationId, false);
     }
   }, [disconnect, conversationId]);

  const clearChat = useCallback(() => {
    setMessages([]);
    setConversationId(undefined);
  }, []);

  return {
    messages,
    isStreaming,
    isLoadingHistory,
    conversationId,
    selectedModel,
    selectedVersion,
    setSelectedModel,
    setSelectedVersion,
    sendMessage,
    stopStreaming,
    clearChat
  };
}

export function useConversations() {
  return useQuery({
    queryKey: ['conversations'],
    queryFn: chatService.getConversations,
    staleTime: 30_000
  });
}

export function useModels() {
  return useQuery({
    queryKey: ['models'],
    queryFn: chatService.getModels,
    staleTime: Infinity
  });
}

export function useDeleteConversation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: chatService.deleteConversation,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['conversations'] })
  });
}