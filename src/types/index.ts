// ─── Auth ───
export interface User {
  id: string;
  email: string;
}

export interface AuthResponse {
  token: string;
  user: User;
}

export interface LoginInput {
  email: string;
  password: string;
}

export interface RegisterInput {
  email: string;
  password: string;
  confirmPassword: string;
}

// ─── AI Models ───
export type AIProvider = 'claude' | 'gemini';

export type ClaudeModelVersion =
  | 'claude-sonnet-4-6'
;

export type GeminiModelVersion =
  | 'gemini-3.5-flash';

export type ModelVersion = ClaudeModelVersion | GeminiModelVersion;

export type ModelRegistry = {
  [K in AIProvider]: Record<string, string>;
};

export type DefaultVersions = {
  [K in AIProvider]: ModelVersion;
};

export interface ModelsResponse {
  models: ModelRegistry;
  defaults: DefaultVersions;
}

// ─── Conversation ───
export interface Conversation {
  _id: string;
  title: string;
  model: AIProvider;
  modelVersion: ModelVersion;
  updatedAt: string;
}

// ─── Message ───
export type MessageRole = 'user' | 'assistant';

export interface Message {
  _id: string;
  conversationId: string;
  role: MessageRole;
  content: string;
  createdAt: string;
}

export interface ConversationWithMessages {
  conversation: Conversation;
  messages: Message[];
}

// ─── SSE Events ───
export interface SSETokenEvent {
  text: string;
  model: AIProvider;
}

export interface SSEInitEvent {
  conversationId: string;
}

export interface SSEErrorEvent {
  error: string;
}

// ─── Chat UI State ───
export interface ChatMessage {
  id: string;
  role: MessageRole;
  content: string;
  streaming?: boolean;
}

export interface StreamOptions {
  message: string;
  conversationId?: string;
  model?: AIProvider;
  modelVersion?: ModelVersion;
}

// Tambahkan di bagian SSE Events
export interface SSEScrapingEvent {
  status: 'scraping';
  urls: string[];
}

export interface SSEScrapedEvent {
  status: 'scraped';
  success: number;
  total: number;
}

export interface SSEProcessingFilesEvent {
  status: 'processing_files';
  count: number;
}

// Union semua status events
export type SSEStatusEvent =
  | SSEScrapingEvent
  | SSEScrapedEvent
  | SSEProcessingFilesEvent;