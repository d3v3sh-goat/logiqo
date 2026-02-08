
export type Role = 'user' | 'assistant' | 'system';

export interface Attachment {
  type: 'image';
  url: string;
  base64?: string;
  mimeType?: string;
}

export interface Message {
  id: string;
  role: Role;
  content: string;
  attachments?: Attachment[];
  status?: 'pending' | 'error' | 'success';
  timestamp: number;
}

export interface ChatThread {
  id: string;
  title: string;
  messages: Message[];
  updatedAt: number;
}

export type AppState = 'auth' | 'chat';

export interface User {
  name: string;
  email: string;
}
