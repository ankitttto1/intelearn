import React, { memo } from 'react';
import { Copy, ThumbsUp, ThumbsDown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { toast } from 'sonner';
import { AudioPlayer } from './AudioPlayer';
import { TypingAnimation } from '@/components/TypingAnimation';
import { Response } from '@/components/ui/shadcn-io/ai/response';


interface ChatMessageProps {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  onReaction?: (messageId: string, reaction: 'like' | 'dislike') => void;
  onTextToSpeech?: (text: string) => void;
  reaction?: 'like' | 'dislike' | null;
  youtubeVideos?: any[];
}


const ChatMessage = memo(({ 
  id, 
  role, 
  content, 
  timestamp, 
  onReaction, 
  onTextToSpeech,
  reaction,
  youtubeVideos
}: ChatMessageProps) => {
  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(content);
      toast.success('Copied to clipboard!');
    } catch (error) {
      toast.error('Failed to copy to clipboard');
    }
  };

  const handleReaction = (reactionType: 'like' | 'dislike') => {
    onReaction?.(id, reactionType);
    toast.success(`Message ${reactionType}d!`);
  };

  const isUrl = (text: string) => {
    try {
      new URL(text);
      return true;
    } catch {
      return false;
    }
  };

  const renderContent = () => {
    // Check for YouTube links and create rich previews
    const youtubeRegex = /(?:https?:\/\/)?(?:www\.)?(?:youtube\.com\/watch\?v=|youtu\.be\/)([a-zA-Z0-9_-]{11})/g;
    const matches = content.match(youtubeRegex);
    
    if (matches && role === 'assistant') {
      return (
        <div className="space-y-3">
          <Response className="max-w-none">
            {content}
          </Response>
          {matches.map((url, index) => {
            const videoId = url.match(/(?:v=|youtu\.be\/)([a-zA-Z0-9_-]{11})/)?.[1];
            if (videoId) {
              return (
                <div key={index} className="border rounded-lg overflow-hidden bg-muted/20">
                  <img 
                    src={`https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`}
                    alt="YouTube Video Thumbnail"
                    className="w-full h-32 object-cover"
                    loading="lazy"
                  />
                  <div className="p-3">
                    <a 
                      href={url} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="text-primary hover:underline font-medium"
                    >
                      Watch on YouTube
                    </a>
                  </div>
                </div>
              );
            }
            return null;
          })}
        </div>
      );
    }

    return (
      <Response className="max-w-none">
        {content}
      </Response>
    );
  };

  return (
    <div className={`flex gap-3 ${role === 'user' ? 'justify-end' : 'justify-start'}`}>
      {role === 'assistant' && (
        <div className="w-9 h-9 sm:w-10 sm:h-10 bg-primary rounded-xl flex items-center justify-center text-primary-foreground flex-shrink-0 mt-1 shadow-sm">
          🤖
        </div>
      )}
      
      <div className={`max-w-[85%] sm:max-w-[80%] ${role === 'user' ? 'order-first' : ''}`}>
        <Card className={`shadow-sm ${
          role === 'user' 
            ? 'bg-primary/90 text-primary-foreground ml-auto' 
            : 'bg-card/95 backdrop-blur-sm border-border/50'
        }`}>
          <CardContent className="p-3.5 sm:p-4">
            <div className="flex-1 min-w-0">
              {role === 'assistant' ? (
                <TypingAnimation text={content} speed={15}>
                  {(displayText, isComplete) => (
                    <Response className="max-w-none">
                      {displayText}
                    </Response>
                  )}
                </TypingAnimation>
              ) : (
                renderContent()
              )}
            </div>
            
            {role === 'assistant' && (
              <div className="flex items-center justify-between mt-3 pt-2 border-t border-border/30">
                {/* Action buttons - accessible touch targets */}
                <div className="flex items-center gap-1">
                  <Button
                    variant="ghost"
                    size="icon-xs"
                    className="text-muted-foreground hover:text-foreground hover:bg-accent/50 transition-all duration-200"
                    onClick={copyToClipboard}
                    title="Copy"
                  >
                    <Copy className="w-3.5 h-3.5" />
                  </Button>
                  <AudioPlayer text={content} className="flex-shrink-0" />
                </div>
                
                {/* Reaction buttons */}
                {onReaction && (
                  <div className="flex items-center gap-1">
                    <Button
                      variant={reaction === 'like' ? 'default' : 'ghost'}
                      size="icon-xs"
                      className="text-muted-foreground hover:text-foreground transition-all duration-200"
                      onClick={() => handleReaction('like')}
                      title="Like"
                    >
                      <ThumbsUp className="w-3.5 h-3.5" />
                    </Button>
                    <Button
                      variant={reaction === 'dislike' ? 'quiz-incorrect' : 'ghost'}
                      size="icon-xs"
                      className="text-muted-foreground hover:text-foreground transition-all duration-200"
                      onClick={() => handleReaction('dislike')}
                      title="Dislike"
                    >
                      <ThumbsDown className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {role === 'user' && (
        <div className="w-9 h-9 sm:w-10 sm:h-10 bg-muted rounded-xl flex items-center justify-center flex-shrink-0 mt-1 border border-border/30">
          <span className="text-xs font-medium text-muted-foreground">You</span>
        </div>
      )}
    </div>
  );
});

ChatMessage.displayName = 'ChatMessage';

export default ChatMessage;
