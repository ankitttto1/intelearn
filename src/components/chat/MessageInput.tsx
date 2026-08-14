import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Send, Lightbulb, Youtube, HelpCircle, BarChart3, Mic, MicOff, Upload } from "lucide-react";
import { useNavigate } from "react-router-dom";

interface MessageInputProps {
  onSendMessage: (message: string) => void;
  onAction: (action: string) => void;
  isLoading: boolean;
  showQuizButton?: boolean;
  showPyqButton?: boolean;
}

export const MessageInput = ({ onSendMessage, onAction, isLoading, showQuizButton = false, showPyqButton = false }: MessageInputProps) => {
  const navigate = useNavigate();
  const [inputMessage, setInputMessage] = useState("");
  const [isListening, setIsListening] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Initialize SpeechRecognition
  let recognition: any = null;
  if ('webkitSpeechRecognition' in window) {
    // @ts-ignore
    recognition = new webkitSpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = true;
    
    recognition.onresult = (event: any) => {
      let interimTranscript = '';
      let finalTranscript = '';
      
      for (let i = event.resultIndex; i < event.results.length; ++i) {
        if (event.results[i].isFinal) {
          finalTranscript += event.results[i][0].transcript;
        } else {
          interimTranscript += event.results[i][0].transcript;
        }
      }
      
      if (finalTranscript) {
        setInputMessage(prev => prev + ' ' + finalTranscript);
      }
    };
    
    recognition.onend = () => {
      setIsListening(false);
    };
  }

  const toggleVoiceInput = () => {
    if (!recognition) {
      alert("Speech recognition is not supported in this browser.");
      return;
    }
    
    if (isListening) {
      recognition.stop();
      setIsListening(false);
    } else {
      recognition.start();
      setIsListening(true);
    }
  };

  const handleSend = () => {
    if (!inputMessage.trim() || isLoading) return;
    onSendMessage(inputMessage);
    setInputMessage("");
    // Reset textarea height after sending
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.overflowY = 'hidden';
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  // Auto-resize textarea based on content
  const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setInputMessage(e.target.value);
    
    // Auto-resize functionality
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      const scrollHeight = textareaRef.current.scrollHeight;
      // Limit max height to approximately 6 lines (120px)
      const maxHeight = 120;
      const newHeight = Math.min(scrollHeight, maxHeight);
      textareaRef.current.style.height = `${newHeight}px`;
      
      // Show/hide scrollbar based on content
      if (scrollHeight > maxHeight) {
        textareaRef.current.style.overflowY = 'auto';
      } else {
        textareaRef.current.style.overflowY = 'hidden';
      }
    }
  };

  // Reset height when input is cleared
  useEffect(() => {
    if (!inputMessage && textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.overflowY = 'hidden';
    }
  }, [inputMessage]);

  return (
    <div className="px-2 pt-2 pb-2 max-w-4xl mx-auto rounded-3xl backdrop-blur-xl bg-card/30 border border-muted shadow-glow shadow-primary/10 safe-area-pb">
        {/* Quick Action Buttons */}
        <div className="flex flex-wrap gap-1 justify-center mb-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => onAction("explain")}
            disabled={isLoading}
            className="flex items-center gap-1 h-6 md:h-8 px-2 md:px-3 text-xs bg-background/50 hover:bg-background/70 min-w-[60px] w-auto transition-all duration-200"
          >
            <Lightbulb className="w-2.5 h-2.5 md:w-3 md:h-3 flex-shrink-0" />
            <span className="text-xs md:text-sm font-medium whitespace-nowrap">Explain</span>
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => navigate('/study-plan')}
            disabled={isLoading}
            className="flex items-center gap-1 h-6 md:h-8 px-2 md:px-3 text-xs bg-background/50 hover:bg-background/70 min-w-[60px] w-auto transition-all duration-200"
          >
            <Upload className="w-2.5 h-2.5 md:w-3 md:h-3 flex-shrink-0" />
            <span className="text-xs md:text-sm font-medium whitespace-nowrap">Upload Document</span>
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => onAction("videos")}
            disabled={isLoading}
            className="flex items-center gap-1 h-6 md:h-8 px-2 md:px-3 text-xs bg-background/50 hover:bg-background/70 min-w-[60px] w-auto transition-all duration-200"
          >
            <Youtube className="w-2.5 h-2.5 md:w-3 md:h-3 flex-shrink-0" />
            <span className="text-xs md:text-sm font-medium whitespace-nowrap">Videos</span>
          </Button>
          {showQuizButton && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => onAction("quiz")}
              disabled={isLoading}
              className="flex items-center gap-1 h-6 md:h-8 px-2 md:px-3 text-xs bg-background/50 hover:bg-background/70 min-w-[60px] w-auto transition-all duration-200"
            >
              <HelpCircle className="w-2.5 h-2.5 md:w-3 md:h-3 flex-shrink-0" />
              <span className="text-xs md:text-sm font-medium whitespace-nowrap">Quiz</span>
            </Button>
          )}
          {showPyqButton && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => onAction("pyq_analysis")}
              disabled={isLoading}
              className="flex items-center gap-1 h-6 md:h-8 px-2 md:px-3 text-xs bg-background/50 hover:bg-background/70 min-w-[60px] w-auto transition-all duration-200"
            >
              <BarChart3 className="w-2.5 h-2.5 md:w-3 md:h-3 flex-shrink-0" />
              <span className="text-xs md:text-sm font-medium whitespace-nowrap">PYQ</span>
            </Button>
          )}
        </div>
        
        {/* Message Input */}
        <div className="flex gap-2 items-end">
          <Textarea
            ref={textareaRef}
            value={inputMessage}
            onChange={handleInputChange}
            onKeyDown={handleKeyPress}
            placeholder="Ask me about your study material..."
            disabled={isLoading}
            className="bg-background/50 backdrop-blur-sm border-border min-h-[44px] max-h-[120px] text-sm transition-all duration-200 resize-none py-3 leading-tight overflow-y-hidden"
            rows={1}
          />
          <Button 
            onClick={toggleVoiceInput}
            variant={isListening ? "destructive" : "outline"}
            size="icon"
            className="h-11 w-11 flex-shrink-0 transition-all duration-200"
          >
            {isListening ? <MicOff className="w-4 h-4 animate-pulse" /> : <Mic className="w-4 h-4 text-muted-foreground" />}
          </Button>
          <Button 
            onClick={handleSend}
            disabled={isLoading || !inputMessage.trim()}
            size="icon"
            className="h-11 w-11 bg-primary backdrop-blur-sm flex-shrink-0 transition-all duration-200"
          >
            <Send className="w-4 h-4" />
          </Button>
        </div>
    </div>
  );
};
