import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from './useAuth';
import { toast } from 'sonner';
import { retryWithBackoff } from '@/utils/chatErrorHandler';

export const useChatSession = (topicId?: string) => {
  const [chatSessionId, setChatSessionId] = useState<string | null>(null);
  const [isCreatingSession, setIsCreatingSession] = useState(false);
  const [sessionError, setSessionError] = useState<string | null>(null);
  const { user } = useAuth();

  const createChatSession = async () => {
    if (!user) {
      setSessionError('Please sign in to start chatting');
      return;
    }

    setIsCreatingSession(true);
    setSessionError(null);

    try {
      // Use retry logic with exponential backoff
      const result = await retryWithBackoff(async () => {
      const { data, error } = await supabase
        .from('chat_sessions')
        .insert({
          topic_id: topicId || null,
          user_id: user.id
        })
        .select()
        .single();

        if (error) throw error;
        return data;
      }, 2, 1000); // Max 2 retries, 1 second base delay

      if (result) {
        setChatSessionId(result.id);
        console.log('✅ Chat session created:', result.id);
      }
    } catch (error: any) {
      console.error('❌ Failed to create chat session:', error);
      const errorMessage = error?.message || 'Failed to create chat session';
      setSessionError(errorMessage);
      toast.error('Could not start chat session. Please refresh the page.');
    } finally {
      setIsCreatingSession(false);
    }
  };

  const saveMessageToDatabase = async (
    role: 'user' | 'assistant', 
    content: string
  ): Promise<boolean> => {
    if (!chatSessionId) {
      console.warn('⚠️ No chat session ID - message not saved');
      toast.error('Chat session not ready. Please wait or refresh.');
      return false;
    }

    try {
      const { error } = await supabase
        .from('chat_messages')
        .insert({
          chat_session_id: chatSessionId,
          role,
          content
        });

      if (error) throw error;
      
      console.log('✅ Message saved to database');
      return true;
    } catch (error: any) {
      console.error('❌ Error saving message:', error);
      
      // Queue for retry in background
      setTimeout(async () => {
        try {
          const { error: retryError } = await supabase
            .from('chat_messages')
            .insert({
              chat_session_id: chatSessionId,
              role,
              content
            });
          
          if (!retryError) {
            console.log('✅ Message saved on retry');
          }
        } catch (retryErr) {
          console.error('❌ Retry failed:', retryErr);
          toast.error('Some messages may not be saved', {
            description: 'Check your connection and refresh if needed'
          });
        }
      }, 2000);
      
      return false;
    }
  };

  useEffect(() => {
    if (user && !chatSessionId && !isCreatingSession) {
      createChatSession();
    }
  }, [user]); // Run when user becomes available

  return {
    chatSessionId,
    saveMessageToDatabase,
    isCreatingSession,
    sessionError,
    retryCreateSession: createChatSession
  };
};
