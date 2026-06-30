import { create } from 'zustand';

interface ChatState {
  processingConversations: Set<string>;
  setProcessing: (id: string, isProcessing: boolean) => void;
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
}));
