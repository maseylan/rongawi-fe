import api from '@/lib/api';
import {
  Conversation,
  ConversationWithMessages,
  ModelsResponse
} from '@/types';
import { MOCK_MODELS, MOCK_CONVERSATIONS, MOCK_MESSAGES, delay } from '@/lib/mockData';

const IS_MOCK = process.env.NEXT_PUBLIC_MOCK_MODE === 'true';

export const chatService = {
  async getModels(): Promise<ModelsResponse> {
    if (IS_MOCK) {
      await delay(300);
      return MOCK_MODELS;
    }
    const res = await api.get<ModelsResponse>('/chat/models');
    return res.data;
  },

  async getConversations(): Promise<Conversation[]> {
    if (IS_MOCK) {
      await delay(400);
      return [...MOCK_CONVERSATIONS];
    }
    const res = await api.get<Conversation[]>('/chat/conversations');
    return res.data;
  },

  async getMessages(conversationId: string): Promise<ConversationWithMessages> {
    if (IS_MOCK) {
      await delay(300);
      const data = MOCK_MESSAGES[conversationId];
      if (!data) {
        throw { response: { data: { error: 'Conversation tidak ditemukan' } } };
      }
      return { ...data, messages: [...data.messages] };
    }
    const res = await api.get<ConversationWithMessages>(
      `/chat/conversations/${conversationId}/messages`
    );
    return res.data;
  },

  async deleteConversation(conversationId: string): Promise<void> {
    if (IS_MOCK) {
      await delay(300);
      delete MOCK_MESSAGES[conversationId];
      const idx = MOCK_CONVERSATIONS.findIndex(c => c._id === conversationId);
      if (idx !== -1) MOCK_CONVERSATIONS.splice(idx, 1);
      return;
    }
    await api.delete(`/chat/conversations/${conversationId}`);
  }
};
