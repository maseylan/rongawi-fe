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
    <div className="flex flex-col h-full bg-[#131314] relative overflow-hidden">
      {/* Gemini-style glow effect when streaming - Refined Deep Blue Pulse */}
      {(isStreaming || messages.length === 0) && (
        <div className="absolute inset-0 pointer-events-none overflow-hidden z-0">
          <div className="absolute inset-0 bg-[#0D1B3E]/10 animate-pulse" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[80%] h-[80%] rounded-full bg-[#0D1B3E]/50 animate-gemini-glow blur-[100px]" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[50%] h-[50%] rounded-full bg-blue-900/30 animate-gemini-glow [animation-delay:1s] blur-[80px]" />
        </div>
      )}

      {/* Messages area */}
      <div className="flex-1 overflow-y-auto relative z-10">
        {messages.length === 0 ? (
          // Empty state — Centered content
          <div className="flex flex-col items-center justify-center h-full gap-6 px-4">
            <div className="relative">
              <div className="absolute inset-0 bg-[#0D1B3E]/60 blur-3xl rounded-full animate-pulse scale-125" />
              <div className="absolute inset-0 bg-blue-900/30 blur-2xl rounded-full animate-pulse scale-100" />
              <div className="relative size-16 rounded-full bg-gradient-to-br from-[#8ab4f8] via-[#c084fc] to-[#f472b6] flex items-center justify-center">
                <span className="text-white text-2xl font-bold">AI</span>
              </div>
            </div>
            <div className="text-center">

              <h1 className="text-3xl font-medium text-[#e3e3e3] mb-2">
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
          <div className="max-w-3xl mx-auto px-4 py-8 space-y-8">
            {messages.map(msg => (
              <MessageBubble key={msg.id} message={msg} />
            ))}
            <div ref={bottomRef} />
          </div>
        )}
      </div>

      {/* Input area — floating bottom */}
      <div className="relative z-10 px-4 pb-4 max-w-3xl mx-auto w-full">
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