import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  reaction?: 'like' | 'dislike' | null;
}

interface MessageReaction {
  message_id: string;
  reaction: 'like' | 'dislike';
}

export const useRealtimeChat = (chatId?: string) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [page, setPage] = useState(0);
  const [hasMoreMessages, setHasMoreMessages] = useState(true);
  const [isLoadingHistory, setIsLoadingHistory] = useState(false);

  // Optimistic UI updates
  const addOptimisticMessage = useCallback((message: Omit<Message, 'id'>) => {
    const optimisticMessage: Message = {
      ...message,
      id: `optimistic-${Date.now()}`,
    };
    
    setMessages(prev => [...prev, optimisticMessage]);
    return optimisticMessage.id;
  }, []);

  const updateMessageStatus = useCallback((tempId: string, realMessage: Message) => {
    setMessages(prev => 
      prev.map(msg => 
        msg.id === tempId ? realMessage : msg
      )
    );
  }, []);

  // Load chat history with pagination
  const loadChatHistory = useCallback(async (pageNum = 0) => {
    if (!chatId || isLoadingHistory) return;
    
    setIsLoadingHistory(true);
    try {
      const { data, error } = await supabase
        .from('chat_messages')
        .select('*')
        .eq('chat_session_id', chatId)
        .order('created_at', { ascending: false })
        .range(pageNum * 30, (pageNum + 1) * 30 - 1);

      if (error) throw error;

      const formattedMessages: Message[] = (data || []).map(msg => ({
        id: msg.id,
        role: msg.role as 'user' | 'assistant',
        content: msg.content,
        timestamp: new Date(msg.created_at),
        reaction: null // We'll load reactions separately if needed
      })).reverse();

      if (pageNum === 0) {
        setMessages(formattedMessages);
      } else {
        setMessages(prev => [...formattedMessages, ...prev]);
      }

      setHasMoreMessages(data?.length === 30);
      setPage(pageNum);
    } catch (error) {
      console.error('Error loading chat history:', error);
      toast.error('Failed to load chat history');
    } finally {
      setIsLoadingHistory(false);
    }
  }, [chatId, isLoadingHistory]);

  // Load more messages (for infinite scroll)
  const loadMoreMessages = useCallback(() => {
    if (hasMoreMessages && !isLoadingHistory) {
      loadChatHistory(page + 1);
    }
  }, [hasMoreMessages, isLoadingHistory, page, loadChatHistory]);

  // Handle message reactions (simplified for now)
  const handleReaction = useCallback(async (messageId: string, reaction: 'like' | 'dislike') => {
    try {
      // Optimistic update
      setMessages(prev => 
        prev.map(msg => 
          msg.id === messageId 
            ? { ...msg, reaction: msg.reaction === reaction ? null : reaction }
            : msg
        )
      );

      // For now, just store in localStorage until we have the reactions table
      const reactions = JSON.parse(localStorage.getItem('message_reactions') || '{}');
      reactions[messageId] = reaction;
      localStorage.setItem('message_reactions', JSON.stringify(reactions));

    } catch (error) {
      // Revert optimistic update on error
      setMessages(prev => 
        prev.map(msg => 
          msg.id === messageId 
            ? { ...msg, reaction: null }
            : msg
        )
      );
      console.error('Error saving reaction:', error);
      toast.error('Failed to save reaction');
    }
  }, []);

  // Set up real-time subscriptions
  useEffect(() => {
    if (!chatId) return;

    const channel = supabase
      .channel(`chat_${chatId}`)
      .on('postgres_changes', {
        event: 'INSERT',
        schema: 'public',
        table: 'chat_messages',
        filter: `chat_session_id=eq.${chatId}`
      }, (payload) => {
        const newMessage: Message = {
          id: payload.new.id,
          role: payload.new.role as 'user' | 'assistant',
          content: payload.new.content,
          timestamp: new Date(payload.new.created_at),
          reaction: null
        };
        
        setMessages(prev => {
          // Avoid duplicates from optimistic updates
          const exists = prev.some(msg => msg.id === newMessage.id);
          if (exists) return prev;
          return [...prev, newMessage];
        });
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [chatId]);

  // Load initial messages
  useEffect(() => {
    if (chatId) {
      loadChatHistory(0);
    }
  }, [chatId, loadChatHistory]);

  return {
    messages,
    addOptimisticMessage,
    updateMessageStatus,
    handleReaction,
    loadMoreMessages,
    hasMoreMessages,
    isLoadingHistory
  };
};
