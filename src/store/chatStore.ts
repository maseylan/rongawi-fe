import { create } from 'zustand';
import { AIProvider, ModelVersion } from '@/types';

interface ChatState {
  processingConversations: Set<string>;
  setProcessing: (id: string, isProcessing: boolean) => void;
  selectedModel: AIProvider;
  selectedVersion: ModelVersion;
  setSelectedModel: (model: AIProvider) => void;
  setSelectedVersion: (version: ModelVersion) => void;
}

export const useChatStore = create<ChatState>((set) => ({
  processingConversations: new Set(),
  setProcessing: (id, isProcessing) =>
    set((state) => {
      const next = new Set(state.processingConversations);
      if (isProcessing) {
        next.add(id);
      } else {
        next.delete(id);
      }
      return { processingConversations: next };
    }),
  selectedModel: 'claude',
  selectedVersion: 'claude-sonnet-4-6',
  setSelectedModel: (model) => set({ selectedModel: model }),
  setSelectedVersion: (version) => set({ selectedVersion: version }),
}));
