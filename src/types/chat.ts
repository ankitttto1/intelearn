export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  isTyping?: boolean;
  videos?: any[];
  reaction?: 'like' | 'dislike' | null;
}

export interface Quiz {
  question: string;
  options: string[];
  correct_answer: number;
  explanation: string;
  userAnswer?: number;
  isAnswered?: boolean;
}

export interface ChatSession {
  id: string;
  topic_id?: string;
  user_id: string;
  created_at: string;
  duration?: number;
}
