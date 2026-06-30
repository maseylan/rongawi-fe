import api from '@/lib/api';
import {
  Conversation,
  ConversationWithMessages,
  ModelsResponse
} from '@/types';

export const chatService = {
  async getModels(): Promise<ModelsResponse> {
    const res = await api.get<ModelsResponse>('/chat/models');
    return res.data;
  },

  async getConversations(): Promise<Conversation[]> {
    const res = await api.get<Conversation[]>('/chat/conversations');
    return res.data;
  },

  async getMessages(conversationId: string): Promise<ConversationWithMessages> {
    const res = await api.get<ConversationWithMessages>(
      `/chat/conversations/${conversationId}/messages`
    );
    return res.data;
  },

  async deleteConversation(conversationId: string): Promise<void> {
    await api.delete(`/chat/conversations/${conversationId}`);
  }
};