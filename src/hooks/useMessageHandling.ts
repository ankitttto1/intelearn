import { useState, useRef, useEffect } from 'react';
import { handleChatError, showChatErrorToast, retryWithBackoff } from '@/utils/chatErrorHandler';
import { Message } from '@/types/chat';

export const useMessageHandling = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [copiedMessageId, setCopiedMessageId] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    const scrollElement = messagesEndRef.current;
    if (scrollElement) {
      // Immediate scroll
      scrollElement.scrollIntoView({ behavior: "smooth", block: "end" });
      
      // Backup scroll with timeout to handle layout changes
      setTimeout(() => {
        scrollElement.scrollIntoView({ behavior: "smooth", block: "end" });
      }, 50);
      
      // Final scroll to handle any remaining layout shifts
      setTimeout(() => {
        scrollElement.scrollIntoView({ behavior: "auto", block: "end" });
      }, 200);
    }
  };

  const addMessage = (message: Message) => {
    setMessages(prev => [...prev, message]);
  };

  const createUserMessage = (content: string): Message => ({
    id: Date.now().toString(),
    role: 'user',
    content,
    timestamp: new Date()
  });

  const createAssistantMessage = (content: string, videos?: any[]): Message => ({
    id: (Date.now() + 1).toString(),
    role: 'assistant',
    content,
    timestamp: new Date(),
    isTyping: true,
    videos
  });

  const copyToClipboard = async (text: string, messageId: string) => {
    try {
      await retryWithBackoff(async () => {
        await navigator.clipboard.writeText(text);
      });
      setCopiedMessageId(messageId);
      setTimeout(() => setCopiedMessageId(null), 2000);
    } catch (error) {
      const chatError = handleChatError(error);
      showChatErrorToast(chatError);
    }
  };

  useEffect(() => {
    if (messages.length > 0) {
      scrollToBottom();
    }
  }, [messages.length]);

  return {
    messages,
    setMessages,
    messagesEndRef,
    copiedMessageId,
    addMessage,
    createUserMessage,
    createAssistantMessage,
    copyToClipboard,
    scrollToBottom
  };
};
