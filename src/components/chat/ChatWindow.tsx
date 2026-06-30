'use client';

import { useEffect, useRef } from 'react';
import { useChat } from '@/hooks/useChat';
import MessageBubble from './MessageBubble';
import InputArea from './InputArea';
import ModelSelector from './ModelSelector';

interface ChatWindowProps {
  conversationId?: string;
}

export default function ChatWindow({ conversationId }: ChatWindowProps) {
  const bottomRef = useRef<HTMLDivElement>(null);

  const {
    messages,
    isStreaming,
    isLoadingHistory,
    selectedModel,
    selectedVersion,
    setSelectedModel,
    setSelectedVersion,
    sendMessage,
    stopStreaming
  } = useChat(conversationId);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  if (isLoadingHistory) {
    return (
      <div className="flex-1 flex items-center justify-center bg-[#131314]">
        <div className="size-8 rounded-full border-2 border-[#8ab4f8] border-t-transparent animate-spin" />
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-[#131314]">

      {/* Messages area */}
      <div className="flex-1 overflow-y-auto">
        {messages.length === 0 ? (
          // Empty state — Gemini style centered
          <div className="flex flex-col items-center justify-center h-full gap-6 px-4">
            <div className="relative flex items-center justify-center">
              <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 size-[500px] rounded-full bg-[#191970] opacity-25 blur-[120px] animate-[pulse_3s_ease-in-out_infinite]" />
              <div className="size-16 rounded-full bg-gradient-to-br from-[#8ab4f8] via-[#c084fc] to-[#f472b6] flex items-center justify-center relative z-10">
                <span className="text-white text-2xl font-bold">AI</span>
              </div>
            </div>
            <div className="text-center">
              <h1 className="text-2xl md:text-3xl font-medium text-[#e3e3e3] mb-2">
                Halo, {conversationId ? 'lanjutkan percakapan' : 'ada yang bisa saya bantu?'}
              </h1>
              <p className="text-[#9aa0a6] text-sm">
                Tanya apa saja, paste URL, atau upload file
              </p>
            </div>

            {/* Model selector di empty state */}
            {!conversationId && (
              <ModelSelector
                selectedModel={selectedModel}
                selectedVersion={selectedVersion}
                onModelChange={setSelectedModel}
                onVersionChange={setSelectedVersion}
                disabled={isStreaming}
              />
            )}
          </div>
        ) : (
          <div className="max-w-3xl mx-auto px-3 sm:px-4 py-8 space-y-8">
            {messages.map(msg => (
              <MessageBubble key={msg.id} message={msg} />
            ))}
            <div ref={bottomRef} />
          </div>
        )}
      </div>

      {/* Input area — floating bottom */}
      <div className="px-3 sm:px-4 pb-4 max-w-3xl mx-auto w-full">
        {/* Model selector saat sudah ada pesan */}
        {messages.length > 0 && !conversationId && (
          <div className="mb-2 flex justify-center">
            <ModelSelector
              selectedModel={selectedModel}
              selectedVersion={selectedVersion}
              onModelChange={setSelectedModel}
              onVersionChange={setSelectedVersion}
              disabled={isStreaming}
            />
          </div>
        )}

        <InputArea
          onSend={(message, files) =>
            sendMessage({ message, model: selectedModel, modelVersion: selectedVersion, files })
          }
          onStop={stopStreaming}
          isStreaming={isStreaming}
        />

        <p className="text-center text-xs text-[#6b7280] mt-2">
          AI dapat membuat kesalahan. Periksa informasi penting.
        </p>
      </div>
    </div>
  );
}