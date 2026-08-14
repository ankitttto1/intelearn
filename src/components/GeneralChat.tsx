import { useState, useEffect, useRef } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { 
  ArrowLeft, 
  Brain, 
  MessageSquare, 
  Trophy, 
  Copy, 
  Check, 
  Trash2,
  Menu,
  PanelLeft,
  Plus,
  Sparkles,
  BookOpen,
  HelpCircle,
  Video
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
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
import { EnhancedMessage } from './chat/EnhancedMessage';
import { MessageInput } from './chat/MessageInput';
import { LoadingIndicator } from './chat/LoadingIndicator';
import { QuizComponent } from './quiz/QuizComponent';
import { VideoDisplay } from './chat/VideoDisplay';
import { TopicInputDialog } from './chat/TopicInputDialog';
import { useLanguage } from '@/hooks/useLanguage';
import { useAuth } from '@/hooks/useAuth';
import { useIsMobile } from '@/hooks/use-mobile';
import { TypingAnimation } from '@/components/TypingAnimation';
import { AudioPlayer } from './chat/AudioPlayer';
import { Message, Quiz } from '@/types/chat';
import { logger } from '@/utils/logger';
import { fetchStudyVideos, isVideoRequest } from '@/lib/youtube';
import { ChatSidebar, ConversationItem } from './chat/ChatSidebar';

export const GeneralChat = () => {
  const { conversationId } = useParams<{ conversationId?: string }>();
  const navigate = useNavigate();
  const { language } = useLanguage();
  const { user } = useAuth();
  const isMobile = useIsMobile();

  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [currentQuiz, setCurrentQuiz] = useState<Quiz | null>(null);
  const [showQuizResult, setShowQuizResult] = useState(false);
  const [quizScore, setQuizScore] = useState(0);
  const [totalQuizzes, setTotalQuizzes] = useState(0);
  const [showTopicDialog, setShowTopicDialog] = useState(false);
  const [pendingAction, setPendingAction] = useState<'explain' | 'videos' | null>(null);
  
  // Conversations & Sidebar state
  const [conversations, setConversations] = useState<ConversationItem[]>([]);
  const [chatSessionId, setChatSessionId] = useState<string | null>(conversationId || null);
  const [activeTitle, setActiveTitle] = useState<string>('Study Assistant');
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  
  const [copiedMessageId, setCopiedMessageId] = useState<string | null>(null);
  const [showClearDialog, setShowClearDialog] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const isSendingRef = useRef(false);
  const isLoadingHistoryRef = useRef(false);

  // Auto-generate title from first user message
  const generateTitle = (text: string): string => {
    if (!text || !text.trim()) return 'New Conversation';
    const cleaned = text.trim().replace(/^[^\w\s]+/, '');
    if (cleaned.length <= 32) {
      return cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
    }
    const truncated = cleaned.slice(0, 32).trim();
    return truncated.charAt(0).toUpperCase() + truncated.slice(1) + '...';
  };

  // Fetch all user conversations
  const fetchConversations = async () => {
    if (!user) return;
    try {
      const { data, error } = await supabase
        .from('chat_sessions')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;

      if (data) {
        const formatted: ConversationItem[] = data.map((item: any) => ({
          id: item.id,
          title: item.title || 'Untitled Conversation',
          is_pinned: !!item.is_pinned,
          last_message: item.last_message || '',
          created_at: item.created_at,
          updated_at: item.updated_at
        }));
        setConversations(formatted);
      }
    } catch (err) {
      console.error('Error loading conversations:', err);
    }
  };

  // Sync conversationId route param with chatSessionId state
  useEffect(() => {
    if (conversationId && conversationId !== chatSessionId) {
      setChatSessionId(conversationId);
    } else if (!conversationId && chatSessionId) {
      setChatSessionId(null);
      setMessages([]);
    }
  }, [conversationId]);

  // Load conversations list when user is ready
  useEffect(() => {
    if (user) {
      fetchConversations();
    }
  }, [user]);

  // Sync active title & load messages when chatSessionId changes
  useEffect(() => {
    if (chatSessionId) {
      loadChatHistory(chatSessionId);
      const activeItem = conversations.find(c => c.id === chatSessionId);
      if (activeItem) {
        setActiveTitle(activeItem.title);
      }
    } else {
      setMessages([]);
      setActiveTitle('New Conversation');
    }
  }, [chatSessionId, conversations]);

  // Auto scroll to bottom when messages update
  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const loadChatHistory = async (sessionId: string) => {
    if (isLoadingHistoryRef.current) return;

    try {
      isLoadingHistoryRef.current = true;
      logger.log('📥 Loading chat history for session:', sessionId);

      const { data, error } = await supabase
        .from('chat_messages')
        .select('*')
        .eq('chat_session_id', sessionId)
        .order('created_at', { ascending: true });

      if (error) throw error;

      if (data && data.length > 0) {
        const loadedMessages: Message[] = data.map((msg: any) => ({
          id: msg.id,
          role: msg.role as 'user' | 'assistant',
          content: msg.content,
          timestamp: new Date(msg.created_at),
          isTyping: false,
          videos: msg.videos || undefined
        }));
        setMessages(loadedMessages);
      } else {
        setMessages([]);
      }
    } catch (error) {
      console.error('❌ Error loading chat history:', error);
    } finally {
      isLoadingHistoryRef.current = false;
    }
  };

  // Ensure an active session exists before sending messages
  const ensureSessionExists = async (initialMessageText?: string): Promise<string | null> => {
    if (chatSessionId) return chatSessionId;
    if (!user) {
      toast.error('Please sign in to start chatting');
      return null;
    }

    try {
      const generatedTitle = initialMessageText ? generateTitle(initialMessageText) : 'New Conversation';

      const { data, error } = await supabase
        .from('chat_sessions')
        .insert({
          user_id: user.id,
          topic_id: null,
          title: generatedTitle,
          is_pinned: false,
          last_message: initialMessageText || ''
        })
        .select()
        .single();

      if (error) throw error;

      const newId = data.id;
      setChatSessionId(newId);
      setActiveTitle(generatedTitle);
      
      // Update local state and navigate to persistent URL
      await fetchConversations();
      navigate(`/chat/${newId}`, { replace: true });
      return newId;
    } catch (error: any) {
      console.error('Failed to create new session:', error);
      toast.error('Could not start conversation');
      return null;
    }
  };

  const saveMessageToDatabase = async (
    sessionId: string,
    role: 'user' | 'assistant', 
    content: string,
    extraFields: Record<string, any> = {}
  ): Promise<boolean> => {
    try {
      const { error } = await supabase
        .from('chat_messages')
        .insert({
          chat_session_id: sessionId,
          role,
          content,
          ...extraFields
        });

      if (error) throw error;

      // Update session last_message
      await supabase
        .from('chat_sessions')
        .update({ 
          last_message: content.slice(0, 100),
          updated_at: new Date().toISOString() 
        })
        .eq('id', sessionId);

      fetchConversations();
      return true;
    } catch (error: any) {
      console.error('❌ Error saving message:', error);
      return false;
    }
  };

  // Actions from Sidebar
  const handleSelectConversation = (id: string) => {
    setChatSessionId(id);
    navigate(`/chat/${id}`);
    setIsMobileSidebarOpen(false);
  };

  const handleNewChat = () => {
    setChatSessionId(null);
    setMessages([]);
    setCurrentQuiz(null);
    setActiveTitle('New Conversation');
    navigate('/chat');
    setIsMobileSidebarOpen(false);
  };

  const handlePinConversation = async (id: string, isPinned: boolean) => {
    try {
      const { error } = await supabase
        .from('chat_sessions')
        .update({ is_pinned: isPinned })
        .eq('id', id);

      if (error) throw error;

      setConversations(prev => prev.map(c => c.id === id ? { ...c, is_pinned: isPinned } : c));
      toast.success(isPinned ? 'Conversation pinned' : 'Conversation unpinned');
    } catch (err) {
      console.error('Error toggling pin:', err);
      toast.error('Failed to update pin state');
    }
  };

  const handleRenameConversation = async (id: string, newTitle: string) => {
    try {
      const { error } = await supabase
        .from('chat_sessions')
        .update({ title: newTitle })
        .eq('id', id);

      if (error) throw error;

      setConversations(prev => prev.map(c => c.id === id ? { ...c, title: newTitle } : c));
      if (id === chatSessionId) {
        setActiveTitle(newTitle);
      }
      toast.success('Conversation renamed');
    } catch (err) {
      console.error('Error renaming conversation:', err);
      toast.error('Failed to rename conversation');
    }
  };

  const handleDeleteConversation = async (id: string) => {
    try {
      // Delete messages first, then session
      await supabase.from('chat_messages').delete().eq('chat_session_id', id);
      const { error } = await supabase.from('chat_sessions').delete().eq('id', id);

      if (error) throw error;

      setConversations(prev => prev.filter(c => c.id !== id));
      toast.success('Conversation deleted');

      if (id === chatSessionId) {
        handleNewChat();
      }
    } catch (err) {
      console.error('Error deleting conversation:', err);
      toast.error('Failed to delete conversation');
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

  const handleSendMessage = async (inputMessage: string) => {
    if (!inputMessage.trim() || isLoading || isSendingRef.current) return;

    isSendingRef.current = true;

    const currentSessionId = await ensureSessionExists(inputMessage);
    if (!currentSessionId) {
      isSendingRef.current = false;
      return;
    }

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: inputMessage,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    await saveMessageToDatabase(currentSessionId, 'user', inputMessage);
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
        await saveMessageToDatabase(currentSessionId, 'assistant', aiResponse.content, { videos });
        return;
      }

      const { data, error } = await supabase.functions.invoke('general-chat-vertex', {
        body: { 
          message: inputMessage,
          actionType: 'chat',
          language: language,
          useKnowledgeBase: true,
          chatSessionId: currentSessionId
        }
      });

      if (error) {
        throw new Error(error.message || 'Chat service temporarily unavailable. Please try again.');
      }

      if (!data || !data.success) {
        throw new Error(data?.error || 'Invalid response from chat service');
      }

      const aiResponseContent = data.data?.text || 'I received your message and I\'m here to help with your studies!';

      const aiResponse: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: aiResponseContent,
        timestamp: new Date(),
        isTyping: true
      };

      setMessages(prev => [...prev, aiResponse]);
      await saveMessageToDatabase(currentSessionId, 'assistant', aiResponseContent);
    } catch (error: any) {
      console.error('Error sending message:', error);
      toast.error(error?.message || 'Failed to send message');

      const fallbackResponse: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: `I'd be happy to help you with your studies! 🎓 

Please let me know what specific concepts you'd like me to explain, or ask me any questions you have. I can break down complex ideas into simple, understandable parts.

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
    if (action === "explain" || action === "videos") {
      setPendingAction(action as 'explain' | 'videos');
      setShowTopicDialog(true);
      return;
    }

    if (action !== "quiz") {
      setCurrentQuiz(null);
    }

    const currentSessionId = await ensureSessionExists(`Quiz Mode`);
    if (!currentSessionId) return;

    setIsLoading(true);

    try {
      const { data, error } = await supabase.functions.invoke('general-chat-vertex', {
        body: { 
          actionType: action,
          language: language,
          useKnowledgeBase: true,
          chatSessionId: currentSessionId
        }
      });

      if (error) throw new Error(data?.error || error.message || 'Service temporarily unavailable');
      if (!data || !data.success) throw new Error(data?.error || 'Invalid response');

      if (action === "quiz" && data.data?.question) {
        setCurrentQuiz(null);
        setTimeout(() => {
          setCurrentQuiz({ ...data.data, isAnswered: false });
        }, 100);

        const aiResponse: Message = {
          id: (Date.now() + 1).toString(),
          role: 'assistant',
          content: "I've prepared a quiz question for you! Answer it below and I'll provide feedback.",
          timestamp: new Date(),
          isTyping: true
        };
        setMessages(prev => [...prev, aiResponse]);
        await saveMessageToDatabase(currentSessionId, 'assistant', aiResponse.content);
      }
    } catch (error: any) {
      console.error('Error handling quick action:', error);
      toast.error(error?.message || 'Failed to process request');

      if (action === "quiz") {
        setCurrentQuiz(null);
        setTimeout(() => {
          setCurrentQuiz({
            question: `What study technique involves reviewing material at increasing intervals over time?`,
            options: ["Cramming", "Spaced Repetition", "Rote Learning", "Speed Reading"],
            correct_answer: 1,
            explanation: "Spaced repetition is a learning technique that incorporates increasing intervals of time between subsequent review of previously learned material.",
            isAnswered: false
          });
        }, 100);

        const fallbackResponse: Message = {
          id: (Date.now() + 1).toString(),
          role: 'assistant',
          content: "I've prepared a quiz question for you! Answer it below and I'll provide feedback.",
          timestamp: new Date(),
          isTyping: true
        };
        setMessages(prev => [...prev, fallbackResponse]);
        await saveMessageToDatabase(currentSessionId, 'assistant', fallbackResponse.content);
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleTopicSubmit = async (topic: string) => {
    if (!pendingAction) return;

    setShowTopicDialog(false);
    const currentSessionId = await ensureSessionExists(topic);
    if (!currentSessionId) return;

    setIsLoading(true);

    try {
      let response = "";
      let videos = null;

      if (pendingAction === "videos") {
        const result = await fetchStudyVideos(topic, language);
        videos = result.videos;
        response = videos.length
          ? `Here are videos about **"${topic}"**. Play them right here in chat:`
          : `I couldn't find videos for **"${topic}"**. Try a more specific topic.`;
      } else {
        const { data, error } = await supabase.functions.invoke('general-chat-vertex', {
          body: { 
            actionType: pendingAction,
            message: topic,
            language: language,
            useKnowledgeBase: true,
            chatSessionId: currentSessionId
          }
        });

        if (error) throw new Error(data?.error || error.message || 'Service temporarily unavailable');
        if (!data || !data.success) throw new Error(data?.error || 'Invalid response');

        response = data.data?.text || `Let me explain "${topic}" for you:`;
      }

      const aiResponse: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: response,
        timestamp: new Date(),
        isTyping: false,
        videos: videos || []
      };

      setMessages(prev => [...prev, aiResponse]);
      await saveMessageToDatabase(currentSessionId, 'assistant', aiResponse.content, { videos: videos || undefined });
    } catch (error: any) {
      console.error('Error processing topic:', error);
      toast.error(error.message || 'Failed to process request');
    } finally {
      setIsLoading(false);
      setPendingAction(null);
    }
  };

  const handleQuizAnswer = (answerIndex: number) => {
    if (!currentQuiz || currentQuiz.isAnswered || !chatSessionId) return;

    const updatedQuiz = {
      ...currentQuiz,
      userAnswer: answerIndex,
      isAnswered: true
    };

    setCurrentQuiz(updatedQuiz);
    setTotalQuizzes(prev => prev + 1);

    if (answerIndex === currentQuiz.correct_answer) {
      setQuizScore(prev => prev + 1);
      setShowQuizResult(true);
      toast.success("Correct! Well done!");
    } else {
      setShowQuizResult(true);
      toast.error("Not quite right. Check the explanation below.");
    }

    setTimeout(async () => {
      const explanationMessage: Message = {
        id: Date.now().toString(),
        role: 'assistant',
        content: `**${answerIndex === currentQuiz.correct_answer ? 'Correct!' : 'Incorrect.'}**\n\n${currentQuiz.explanation}`,
        timestamp: new Date(),
        isTyping: true
      };

      setMessages(prev => [...prev, explanationMessage]);
      await saveMessageToDatabase(chatSessionId, 'assistant', explanationMessage.content);

      setTimeout(() => {
        setCurrentQuiz(null);
      }, 100);
    }, 300);
  };

  return (
    <div className="h-screen bg-background flex overflow-hidden">
      {/* Desktop Persistent Sidebar */}
      {!isMobile && (
        <ChatSidebar
          conversations={conversations}
          activeConversationId={chatSessionId}
          onSelectConversation={handleSelectConversation}
          onNewChat={handleNewChat}
          onPinConversation={handlePinConversation}
          onRenameConversation={handleRenameConversation}
          onDeleteConversation={handleDeleteConversation}
          isCollapsed={isSidebarCollapsed}
          onToggleCollapse={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
        />
      )}

      {/* Mobile Sidebar Drawer (Sheet) */}
      {isMobile && (
        <Sheet open={isMobileSidebarOpen} onOpenChange={setIsMobileSidebarOpen}>
          <SheetContent side="left" className="p-0 w-80 max-w-[85vw] border-r border-border">
            <SheetTitle className="sr-only">Conversation Sidebar</SheetTitle>
            <ChatSidebar
              conversations={conversations}
              activeConversationId={chatSessionId}
              onSelectConversation={handleSelectConversation}
              onNewChat={handleNewChat}
              onPinConversation={handlePinConversation}
              onRenameConversation={handleRenameConversation}
              onDeleteConversation={handleDeleteConversation}
              className="w-full border-r-0"
            />
          </SheetContent>
        </Sheet>
      )}

      {/* Main Workspace Area */}
      <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden bg-background">
        {/* Header */}
        <header className="border-b border-border bg-card/40 backdrop-blur-md flex-shrink-0 z-40 sticky top-0 shadow-sm">
          <div className="px-3 py-2 sm:px-6 sm:py-3.5 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1">
              {/* Mobile Hamburger / Desktop Expand Toggle */}
              {isMobile ? (
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setIsMobileSidebarOpen(true)}
                  className="h-9 w-9 flex-shrink-0 text-muted-foreground hover:text-foreground"
                  title="Open conversations sidebar"
                >
                  <Menu className="w-5 h-5" />
                </Button>
              ) : isSidebarCollapsed ? (
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setIsSidebarCollapsed(false)}
                  className="h-9 w-9 flex-shrink-0 text-muted-foreground hover:text-foreground"
                  title="Expand sidebar"
                >
                  <PanelLeft className="w-5 h-5" />
                </Button>
              ) : null}

              <Button 
                variant="ghost" 
                size="icon"
                onClick={() => navigate('/dashboard')}
                className="h-9 w-9 flex-shrink-0 text-muted-foreground hover:text-foreground"
                title="Back to Dashboard"
              >
                <ArrowLeft className="w-4 h-4 sm:w-5 sm:h-5" />
              </Button>

              <div className="flex items-center gap-2.5 min-w-0 flex-1">
                <div className="w-8 h-8 sm:w-9 sm:h-9 bg-primary/10 rounded-xl flex items-center justify-center text-primary flex-shrink-0">
                  <MessageSquare className="w-4 h-4 sm:w-5 sm:h-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <h1 className="text-sm sm:text-base font-semibold text-foreground truncate">
                    {activeTitle}
                  </h1>
                  <p className="text-xs text-muted-foreground truncate hidden sm:block">
                    AI-Powered Persistent Study Session
                  </p>
                </div>
              </div>
            </div>

            {/* Header Actions */}
            <div className="flex items-center gap-1.5 flex-shrink-0">
              <Button
                variant="outline"
                size="sm"
                onClick={handleNewChat}
                className="h-8 gap-1.5 text-xs rounded-lg hidden xs:flex"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>New Chat</span>
              </Button>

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
                    <AlertDialogAction 
                      onClick={handleClearChat} 
                      className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                    >
                      Clear Chat
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>

              {totalQuizzes > 0 && (
                <Badge variant="default" className="flex items-center gap-1 text-xs px-2 py-1">
                  <Trophy className="w-3 h-3" />
                  <span>{quizScore}/{totalQuizzes}</span>
                </Badge>
              )}

              <Badge variant="secondary" className="flex items-center gap-1 text-xs px-2 py-1">
                <Brain className="w-3 h-3" />
                <span className="hidden sm:inline">AI Assistant</span>
              </Badge>
            </div>
          </div>
        </header>

        {/* Messages / Workspace View */}
        <div className="flex-1 flex flex-col min-h-0 relative">
          <div className="flex-1 overflow-y-auto">
            <div className="max-w-4xl mx-auto px-4 py-6 space-y-4">
              {messages.length === 0 ? (
                <div className="py-12 px-4 text-center max-w-xl mx-auto animate-fade-in">
                  <div className="w-14 h-14 bg-primary/10 text-primary rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-sm">
                    <Sparkles className="w-7 h-7" />
                  </div>
                  <h2 className="text-xl sm:text-2xl font-bold text-foreground mb-2">
                    Welcome to your AI Study Assistant.
                  </h2>
                  <p className="text-sm text-muted-foreground mb-6">
                    Start a new conversation or choose a quick prompt to begin learning.
                  </p>
                  
                  <div className="inline-block mb-8">
                    <Button
                      onClick={handleNewChat}
                      size="lg"
                      className="rounded-xl gap-2 font-medium px-6 shadow-md hover:shadow-lg transition-all"
                    >
                      <Plus className="w-5 h-5" />
                      <span>+ New Chat</span>
                    </Button>
                  </div>

                  {/* Suggestion Prompt Cards */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-left">
                    <Card 
                      onClick={() => handleSendMessage("Explain Machine Learning concepts in simple terms.")}
                      className="cursor-pointer hover:border-primary/50 hover:shadow-sm transition-all p-3.5 group bg-card/60"
                    >
                      <div className="flex items-center gap-2 font-medium text-xs text-foreground mb-1">
                        <BookOpen className="w-3.5 h-3.5 text-primary" />
                        <span>Explain Concepts</span>
                      </div>
                      <p className="text-[11px] text-muted-foreground group-hover:text-foreground/80">
                        "Explain Machine Learning concepts in simple terms."
                      </p>
                    </Card>

                    <Card 
                      onClick={() => handleQuickAction("quiz")}
                      className="cursor-pointer hover:border-primary/50 hover:shadow-sm transition-all p-3.5 group bg-card/60"
                    >
                      <div className="flex items-center gap-2 font-medium text-xs text-foreground mb-1">
                        <HelpCircle className="w-3.5 h-3.5 text-primary" />
                        <span>Generate Quiz</span>
                      </div>
                      <p className="text-[11px] text-muted-foreground group-hover:text-foreground/80">
                        "Test my knowledge with an interactive multiple-choice quiz."
                      </p>
                    </Card>

                    <Card 
                      onClick={() => {
                        setPendingAction('videos');
                        setShowTopicDialog(true);
                      }}
                      className="cursor-pointer hover:border-primary/50 hover:shadow-sm transition-all p-3.5 group bg-card/60"
                    >
                      <div className="flex items-center gap-2 font-medium text-xs text-foreground mb-1">
                        <Video className="w-3.5 h-3.5 text-primary" />
                        <span>Watch Tutorials</span>
                      </div>
                      <p className="text-[11px] text-muted-foreground group-hover:text-foreground/80">
                        "Find top educational YouTube videos on any topic."
                      </p>
                    </Card>
                  </div>
                </div>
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
                          : 'bg-card animate-fade-in'
                      }`}>
                        <CardContent className="p-2.5 sm:p-4">
                          <div className="whitespace-pre-wrap text-sm sm:text-base leading-relaxed break-words">
                            {message.role === 'assistant' ? (
                              message.isTyping ? (
                                <TypingAnimation text={message.content} speed={15}>
                                  {(displayText) => (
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

                          {message.role === 'user' && (
                            <p className="text-xs opacity-60 mt-1.5 sm:mt-2">
                              {message.timestamp.toLocaleTimeString()}
                            </p>
                          )}
                        </CardContent>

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
                                title="Copy message"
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

              {currentQuiz && (
                <QuizComponent quiz={currentQuiz} onAnswer={handleQuizAnswer} />
              )}

              {isLoading && <LoadingIndicator />}
              <div ref={messagesEndRef} />
            </div>
          </div>

          {/* Message Input */}
          <div className="px-2 sm:px-6 pb-2 relative bg-background/80 backdrop-blur-md border-t border-border/40">
            <MessageInput 
              onSendMessage={handleSendMessage} 
              onAction={handleQuickAction}
              isLoading={isLoading} 
            />
          </div>
        </div>
      </div>

      {/* Topic Input Dialog */}
      <TopicInputDialog
        isOpen={showTopicDialog}
        onClose={() => {
          setShowTopicDialog(false);
          setPendingAction(null);
        }}
        onSubmit={handleTopicSubmit}
        actionType={pendingAction || 'explain'}
        isLoading={isLoading}
      />
    </div>
  );
};
