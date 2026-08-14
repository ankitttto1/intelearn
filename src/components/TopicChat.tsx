import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Volume2, Brain, MessageSquare, Sparkles, Copy, Check, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { QuizModal } from './QuizModal';
import { EnhancedMessage } from './chat/EnhancedMessage';
import { MessageInput } from './chat/MessageInput';
import { LoadingIndicator } from './chat/LoadingIndicator';
import { ChatPlaceholder } from './chat/ChatPlaceholder';
import { VideoDisplay } from './chat/VideoDisplay';
import { TopicInputDialog } from './chat/TopicInputDialog';
import { useLanguage } from '@/hooks/useLanguage';
import { useAuth } from '@/hooks/useAuth';
import { TypingAnimation } from '@/components/TypingAnimation';
import { AudioPlayer } from './chat/AudioPlayer';
import { Message } from '@/types/chat';
import { fetchStudyVideos, isVideoRequest } from '@/lib/youtube';


interface TopicChatProps {
  topicId: string;
  subjectId?: string;
}

export const TopicChat: React.FC<TopicChatProps> = ({ topicId, subjectId }) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [showQuizModal, setShowQuizModal] = useState(false);
  const [topicName, setTopicName] = useState("Topic Chat");
  const [hasUsedVideos, setHasUsedVideos] = useState(false);
  const [showTopicDialog, setShowTopicDialog] = useState(false);
  const [pendingAction, setPendingAction] = useState<'videos' | null>(null);
  const [chatSessionId, setChatSessionId] = useState<string | null>(null);
  const [copiedMessageId, setCopiedMessageId] = useState<string | null>(null);
  const [sessionStartTime, setSessionStartTime] = useState<Date | null>(null);
  const [showClearDialog, setShowClearDialog] = useState(false);
  const { language } = useLanguage();
  const { user } = useAuth();
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const isSendingRef = useRef(false);

  useEffect(() => {
    loadTopicInfo();
  }, [topicId]);

  useEffect(() => {
    if (user && !chatSessionId && !isCreatingSession) {
      createChatSession();
    }
  }, [user]); // Run when user becomes available

  useEffect(() => {
    // Only scroll when new messages are added
    if (messages.length > 0) {
      scrollToBottom();
    }
  }, [messages.length]);

  const scrollToBottom = () => {
    // Multiple attempts to ensure scroll works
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

  const loadTopicInfo = async () => {
    try {
      const { data, error } = await supabase
        .from('topics')
        .select('name')
        .eq('id', topicId)
        .single();
      
      if (error) throw error;
      setTopicName(data?.name || 'Topic Chat');
    } catch (error) {
      console.error('Error loading topic info:', error);
      setTopicName('Topic Chat');
    }
  };

  const [isCreatingSession, setIsCreatingSession] = useState(false);
  const [sessionError, setSessionError] = useState<string | null>(null);

  const createChatSession = async () => {
    if (!user) {
      setSessionError('Please sign in to start chatting');
      return;
    }

    setIsCreatingSession(true);
    setSessionError(null);

    try {
      // First, check if a session already exists for this topic and user
      const { data: existingSessions, error: fetchError } = await supabase
        .from('chat_sessions')
        .select('id, created_at')
        .eq('user_id', user.id)
        .eq('topic_id', topicId)
        .order('created_at', { ascending: false })
        .limit(1);

      if (fetchError) throw fetchError;

      if (existingSessions && existingSessions.length > 0) {
        // Reuse existing session
        setChatSessionId(existingSessions[0].id);
        setSessionStartTime(new Date(existingSessions[0].created_at));
        console.log('✅ Reusing existing topic chat session:', existingSessions[0].id);
      } else {
        // Create new session
        const { data, error } = await supabase
          .from('chat_sessions')
          .insert({
            topic_id: topicId || null,
            user_id: user.id
          })
          .select()
          .single();

        if (error) throw error;
        
        setChatSessionId(data.id);
        setSessionStartTime(new Date());
        console.log('✅ Topic chat session created:', data.id);
      }
    } catch (error: any) {
      console.error('❌ Failed to create chat session:', error);
      setSessionError(error?.message || 'Failed to create chat session');
      toast.error('Could not start chat. Please refresh the page.');
    } finally {
      setIsCreatingSession(false);
    }
  };

  const saveChatDuration = async () => {
    if (chatSessionId && sessionStartTime) {
      try {
        const duration = Math.floor((new Date().getTime() - sessionStartTime.getTime()) / 1000);
        await supabase
          .from('chat_sessions')
          .update({ duration })
          .eq('id', chatSessionId);
      } catch (error) {
        console.error('Error saving chat duration:', error);
      }
    }
  };

  // Save duration when component unmounts or user navigates away
  useEffect(() => {
    return () => {
      saveChatDuration();
    };
  }, [chatSessionId, sessionStartTime]);

  // Save duration when page is about to unload
  useEffect(() => {
    const handleBeforeUnload = () => {
      saveChatDuration();
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
    };
  }, [chatSessionId, sessionStartTime]);


  const loadChatHistory = async () => {
    try {
      if (!chatSessionId) return;
      
      const { data, error } = await supabase
        .from('chat_messages')
        .select('*')
        .eq('chat_session_id', chatSessionId)
        .order('created_at', { ascending: true });
      
      if (error) throw error;
      
      if (data && data.length > 0) {
        const loadedMessages: Message[] = data.map((msg) => ({
          id: msg.id,
          role: msg.role as 'user' | 'assistant',
          content: msg.content,
          timestamp: new Date(msg.created_at),
          isTyping: false
        }));
        
        setMessages(loadedMessages);
      }
    } catch (error) {
      console.error('Error loading chat history:', error);
    }
  };

  const saveMessageToDatabase = async (
    role: 'user' | 'assistant', 
    content: string
  ): Promise<boolean> => {
    if (!chatSessionId) {
      console.warn('⚠️ No chat session - message not saved');
      toast.error('Chat session not ready. Please wait.', { duration: 2000 });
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
      
      console.log('✅ Message saved');
      return true;
    } catch (error: any) {
      console.error('❌ Error saving message:', error);
      toast.error('Message may not be saved');
      return false;
    }
  };

  const handleClearChat = async () => {
    try {
      if (!chatSessionId) return;
      
      const { error } = await supabase
        .from('chat_messages')
        .delete()
        .eq('chat_session_id', chatSessionId);
      
      if (error) throw error;
      
      setMessages([]);
      setShowClearDialog(false);
      toast.success('Chat history cleared successfully');
    } catch (error) {
      console.error('Error clearing chat:', error);
      toast.error('Failed to clear chat history');
    }
  };

  useEffect(() => {
    if (chatSessionId) {
      loadChatHistory();
    }
  }, [chatSessionId]);

  const handleSendMessage = async (inputMessage: string) => {
    if (!inputMessage.trim() || isLoading || isSendingRef.current) return;
    
    isSendingRef.current = true;
    
    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: inputMessage,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    await saveMessageToDatabase('user', inputMessage);
    setIsLoading(true);

    try {
      if (isVideoRequest(inputMessage)) {
        const { videos } = await fetchStudyVideos(inputMessage, language);
        const aiResponse: Message = {
          id: (Date.now() + 1).toString(),
          role: 'assistant',
          content: videos.length
            ? `Here are videos about **"${inputMessage}"**. Play them right here in chat:`
            : `I couldn't find videos for **"${inputMessage}"**. Try a more specific topic.`,
          timestamp: new Date(),
          isTyping: false,
          videos,
        };
        setMessages(prev => [...prev, aiResponse]);
        await saveMessageToDatabase('assistant', aiResponse.content);
        return;
      }

      const { data, error } = await supabase.functions.invoke('vertex-chat', {
        body: { 
          message: inputMessage,
          topicName: topicName,
          actionType: 'chat',
          language: language,
          useKnowledgeBase: true,
          chatSessionId: chatSessionId
        }
      });

      if (error) {
        console.error('Supabase function error:', error);
        throw new Error(error.message || 'AI tutor service temporarily unavailable. Please try again.');
      }

      if (!data || !data.success) {
        throw new Error(data?.error || 'Invalid response from AI tutor service');
      }

      const aiResponseContent = data.data?.text || 'I received your message and I\'m here to help you learn!';
      
      const aiResponse: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: aiResponseContent,
        timestamp: new Date(),
        isTyping: true
      };
      
      setMessages(prev => [...prev, aiResponse]);
      await saveMessageToDatabase('assistant', aiResponseContent);
    } catch (error: any) {
      console.error('Error sending message:', error);
      toast.error(error?.message || 'Failed to send message');
      
      const fallbackResponse: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: `I'd be happy to help you learn about **${topicName}**! 🎓 

Please let me know what specific concepts you'd like me to explain, or ask me any questions you have about this topic. I can break down complex ideas into simple, understandable parts.

What would you like to explore first? 💡`,
        timestamp: new Date(),
        isTyping: true
      };
      setMessages(prev => [...prev, fallbackResponse]);
    } finally {
      setIsLoading(false);
      isSendingRef.current = false;
    }
  };

  const handleQuickAction = async (action: string) => {
    if (action === "quiz") {
      setShowQuizModal(true);
      return;
    }
    
    if (action === "videos") {
      if (!hasUsedVideos) {
        setHasUsedVideos(true);
        await fetchVideosWithTopic(topicName);
      } else {
        setPendingAction('videos');
        setShowTopicDialog(true);
      }
      return;
    }
    
    setIsLoading(true);
    
    try {
      // Create appropriate message based on action type
      let actionMessage = '';
      switch (action) {
        case 'explain':
          actionMessage = `Please explain ${topicName} in detail`;
          break;
        case 'pyq_analysis':
          actionMessage = `Analyze PYQ patterns for ${topicName}`;
          break;
        default:
          actionMessage = `Help me with ${topicName}`;
      }

      const { data, error } = await supabase.functions.invoke('vertex-chat', {
        body: { 
          message: actionMessage,
          topicName: topicName,
          actionType: action,
          language: language,
          useKnowledgeBase: true,
          chatSessionId: chatSessionId
        }
      });

      if (error) {
        console.error('Supabase function error:', error);
        if (error.message?.includes('429') || data?.error?.includes('limit')) {
          throw new Error('API usage limit reached. Please try again later.');
        }
        throw new Error(data?.error || error.message || 'AI tutor service temporarily unavailable. Please try again.');
      }

      if (!data || !data.success) {
        throw new Error(data?.error || 'Invalid response from AI tutor service');
      }

      let response = "";

      if (data.data?.text) {
        response = data.data.text;
      } else {
        response = `I'm here to help you learn about **${topicName}**! 🎓 What would you like to explore?`;
      }

      const aiResponse: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: response,
        timestamp: new Date(),
        isTyping: true
      };

      setMessages(prev => [...prev, aiResponse]);
      await saveMessageToDatabase('assistant', response);
    } catch (error: any) {
      console.error('Error handling quick action:', error);
      toast.error(error?.message || 'Failed to process request');
      
      let fallbackResponse = "";
      switch (action) {
        case "explain":
          fallbackResponse = `I'd be happy to explain **${topicName}** for you! 📚

This is an important topic that requires understanding of key concepts and principles. Let me break it down:

• **Core concepts** - The fundamental ideas you need to know
• **Key applications** - How this applies in real situations  
• **Study tips** - Best ways to master this topic
• **Common mistakes** - What to watch out for

What specific aspect of **${topicName}** would you like me to explain first? 🤔`;
          break;
        default:
          fallbackResponse = `I'm here to help you master **${topicName}**! ✨

Ask me about:
• Specific concepts you want explained
• Practice questions to test your knowledge
• Study strategies for this topic
• Real-world applications

What would you like to learn about? 💡`;
      }
      
      const fallbackAiResponse: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: fallbackResponse,
        timestamp: new Date(),
        isTyping: true
      };
      setMessages(prev => [...prev, fallbackAiResponse]);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchVideosWithTopic = async (topic: string) => {
    setIsLoading(true);
    
    try {
      const { videos } = await fetchStudyVideos(topic, language);
      const response = videos.length
        ? `Here are videos about **"${topic}"**. Play them right here in chat:`
        : `I couldn't find videos for **"${topic}"**. Try a more specific topic.`;

      const aiResponse: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: response,
        timestamp: new Date(),
        isTyping: false,
        videos,
      };

      setMessages(prev => [...prev, aiResponse]);
      await saveMessageToDatabase('assistant', response);
    } catch (error: any) {
      console.error('Error fetching videos:', error);
      toast.error(error.message || 'Failed to fetch videos');
      
      const fallbackResponse: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: `Could not load videos for **"${topic}"**. Please try again.`,
        timestamp: new Date(),
        isTyping: false
      };
      setMessages(prev => [...prev, fallbackResponse]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleTopicSubmit = async (topic: string) => {
    if (!pendingAction) return;
    
    setShowTopicDialog(false);
    
    if (pendingAction === 'videos') {
      await fetchVideosWithTopic(topic);
    }
    
    setPendingAction(null);
  };

  const handleTextToSpeech = async (text: string) => {
    try {
      const { data, error } = await supabase.functions.invoke('text-to-speech', {
        body: { text: text }
      });

      if (error) {
        console.error('Text-to-Speech error:', error);
        return;
      }

      if (data?.success && data.data?.audioContent) {
        // Convert base64 audio to blob and play
        const audioBlob = new Blob([
          Uint8Array.from(atob(data.data.audioContent), c => c.charCodeAt(0))
        ], { type: 'audio/wav' });
        
        const audioUrl = URL.createObjectURL(audioBlob);
        const audio = new Audio(audioUrl);
        
        audio.onended = () => {
          URL.revokeObjectURL(audioUrl);
        };
        
        await audio.play();
      }
    } catch (error) {
      console.error('Error with Google TTS:', error);
    }
  };

  return (
    <div className="h-screen bg-background flex flex-col overflow-hidden safe-area-inset">
      {/* Header */}
      <header className="glass flex-shrink-0 z-30 safe-area-pt shadow-glow relative">
        <div className="px-3 py-2 sm:px-6 sm:py-4 border-b border-black/40 dark:border-border">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1">
              <Button 
                variant="ghost" 
                size="icon"
                onClick={() => navigate(subjectId ? `/dashboard/${subjectId}` : '/dashboard')}
                className="h-9 w-9 sm:h-10 sm:w-10 flex-shrink-0"
              >
                <ArrowLeft className="w-4 h-4 sm:w-5 sm:h-5" />
              </Button>
              
              <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1">
                <div className="w-8 h-8 sm:w-10 sm:h-10 bg-primary rounded-xl flex items-center justify-center text-primary-foreground flex-shrink-0">
                  <MessageSquare className="w-4 h-4 sm:w-6 sm:h-6" />
                </div>
                <div className="min-w-0 flex-1">
                  <h1 className="text-base sm:text-xl font-bold text-foreground truncate">{topicName}</h1>
                  <p className="text-xs sm:text-sm text-muted-foreground truncate">AI Learning Assistant</p>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-1 sm:gap-2 flex-shrink-0">
              <AlertDialog open={showClearDialog} onOpenChange={setShowClearDialog}>
                <AlertDialogTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    disabled={messages.length === 0}
                    className="h-8 w-8 text-muted-foreground hover:text-destructive disabled:opacity-50"
                    title="Clear chat history"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Clear Chat History?</AlertDialogTitle>
                    <AlertDialogDescription>
                      This will permanently delete all messages in this chat session. This action cannot be undone.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction onClick={handleClearChat} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                      Clear Chat
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
              
              <Badge variant="default" className="flex items-center gap-1 text-xs px-2 py-1">
                <Brain className="w-2.5 h-2.5 sm:w-3 sm:h-3" />
                <span className="hidden xs:inline">AI</span>
              </Badge>
            </div>
          </div>
        </div>
      </header>

      {/* Chat Content */}
      <div className="flex-1 flex flex-col min-h-0">
        <div className="flex-1 overflow-y-auto">
              <div className="max-w-4xl mx-auto px-4 py-6 space-y-4">
              {messages.length === 0 ? (
                <ChatPlaceholder topicName={topicName} />
              ) : (
                messages.map((message) => (
                <div
                  key={message.id}
                  className={`flex gap-2 sm:gap-3 ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  {message.role === 'assistant' && (
                    <div className="w-7 h-7 sm:w-8 sm:h-8 bg-gradient-to-br from-primary to-primary/80 rounded-lg flex items-center justify-center text-primary-foreground flex-shrink-0 mt-1 shadow-md">
                      <Brain className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                    </div>
                  )}
                  
                  <div className={`max-w-[95%] xs:max-w-[92%] sm:max-w-[85%] w-full ${message.role === 'user' ? 'order-first' : ''}`}>
                    <Card className={`${
                      message.role === 'user' 
                        ? 'bg-primary text-primary-foreground ml-auto shadow-md' 
                        : 'bg-card animate-fade-in shadow-sm border-border/50'
                    }`}>
                      <CardContent className="p-2.5 sm:p-4">
                        <div className="whitespace-pre-wrap text-sm sm:text-base leading-relaxed break-words">
                          {message.role === 'assistant' ? (
                            message.isTyping ? (
                              <TypingAnimation text={message.content} speed={15}>
                                {(displayText, isComplete) => (
                                  <div>
                                    <EnhancedMessage content={displayText} />
                                  </div>
                                )}
                              </TypingAnimation>
                            ) : (
                              <EnhancedMessage content={message.content} />
                            )
                          ) : (
                            message.content
                          )}
                        </div>

                        {/* Timestamp for user messages only */}
                        {message.role === 'user' && (
                          <p className="text-xs opacity-60 mt-1.5 sm:mt-2">
                            {message.timestamp.toLocaleTimeString()}
                          </p>
                        )}
                      </CardContent>
                      
                      {/* Action buttons for assistant messages - at bottom */}
                      {message.role === 'assistant' && (
                        <div className="px-2 pb-1 opacity-100">
                          <div className="flex items-center justify-between w-full pt-0.5">
                            <Button
                              variant="ghost"
                              size="sm"
                              className="text-muted-foreground/70 hover:text-foreground hover:bg-accent/50 transition-all duration-200 h-6 px-2"
                              onClick={() => {
                                navigator.clipboard.writeText(message.content);
                                setCopiedMessageId(message.id);
                                setTimeout(() => setCopiedMessageId(null), 2000);
                              }}
                              title="Copy"
                            >
                              {copiedMessageId === message.id ? (
                                <Check className="w-3 h-3 text-green-600" />
                              ) : (
                                <Copy className="w-3 h-3" />
                              )}
                            </Button>
                            <AudioPlayer 
                              text={message.content || ''} 
                              className="flex-shrink-0"
                            />
                          </div>
                        </div>
                      )}
                    </Card>
                    {message.videos && message.videos.length > 0 && (
                      <div className="mt-3 w-full min-w-0">
                        <VideoDisplay videos={message.videos} />
                      </div>
                    )}
                  </div>

                  {message.role === 'user' && (
                    <div className="w-7 h-7 sm:w-8 sm:h-8 bg-muted rounded-lg flex items-center justify-center flex-shrink-0 mt-1">
                      <span className="text-xs font-medium">You</span>
                    </div>
                  )}
                </div>
              ))
              )}

              {isLoading && <LoadingIndicator />}

              <div ref={messagesEndRef} className="h-4" />
            </div>
        </div>

        {/* Message Input */}
          <div className="px-2 sm:px-6 pb-2 relative">
          <div className="absolute inset-x-0 top-0 h-8 bg-gradient-to-b from-background/0 via-background/60 to-background pointer-events-none"></div>
          <MessageInput 
            onSendMessage={handleSendMessage} 
            onAction={handleQuickAction}
            isLoading={isLoading}
            showQuizButton={true}
            showPyqButton={true}
          />
        </div>
      </div>
      
      {/* Quiz Modal */}
      {showQuizModal && (
        <QuizModal
          topicId={topicId}
          topicName={topicName}
          onClose={() => setShowQuizModal(false)}
          onComplete={(score, total) => {
            toast.success(`Quiz completed! You scored ${score}/${total}`);
          }}
        />
      )}

      {/* Topic Input Dialog */}
      {showTopicDialog && (
        <TopicInputDialog
          isOpen={showTopicDialog}
          onClose={() => {
            setShowTopicDialog(false);
            setPendingAction(null);
          }}
          onSubmit={handleTopicSubmit}
          actionType={pendingAction || 'videos'}
          isLoading={isLoading}
        />
      )}
    </div>
  );
};
