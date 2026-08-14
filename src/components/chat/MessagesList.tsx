import { forwardRef } from "react";
import { Brain, Volume2, Copy, Check } from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ChatPlaceholder } from "./ChatPlaceholder";
import { VideoDisplay } from "./VideoDisplay";
import { TypingAnimation } from "@/components/TypingAnimation";
import { EnhancedMessage } from "./EnhancedMessage";
import { Message } from "@/types/chat";

interface MessagesListProps {
  messages: Message[];
  onTextToSpeech?: (text: string) => void;
  onCopyToClipboard?: (text: string, messageId: string) => void;
  copiedMessageId?: string | null;
  placeholderProps?: any;
}

export const MessagesList = forwardRef<HTMLDivElement, MessagesListProps>(
  ({ messages, onTextToSpeech, onCopyToClipboard, copiedMessageId, placeholderProps }, ref) => {
    return (
      <ScrollArea className="h-full">
        <div className="max-w-4xl mx-auto px-4 py-6 space-y-4">
          {messages.length === 0 ? (
            <ChatPlaceholder {...placeholderProps} />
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
                      <div className="flex items-start justify-between gap-1.5 sm:gap-2">
                        <div className="flex-1 min-w-0">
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
                        </div>
                        
                        {message.role === 'assistant' && onCopyToClipboard && (
                          <div className="flex gap-1 flex-shrink-0 ml-1">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => onCopyToClipboard(message.content, message.id)}
                              className="h-6 w-6 p-0 opacity-60 hover:opacity-100 transition-opacity"
                            >
                              {copiedMessageId === message.id ? (
                                <Check className="w-3 h-3 text-green-500" />
                              ) : (
                                <Copy className="w-3 h-3" />
                              )}
                            </Button>
                          </div>
                        )}
                      </div>
                      
                      {message.videos && message.videos.length > 0 && (
                        <div className="mt-3 w-full">
                          <VideoDisplay videos={message.videos} />
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </div>
              </div>
            ))
          )}
          <div ref={ref} />
        </div>
      </ScrollArea>
    );
  }
);

MessagesList.displayName = "MessagesList";
