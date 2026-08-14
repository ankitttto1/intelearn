import { ArrowLeft, Brain, MessageSquare, Trophy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useNavigate } from "react-router-dom";

interface ChatHeaderProps {
  title: string;
  subtitle: string;
  onBack: () => void;
  showQuizScore?: boolean;
  quizScore?: number;
  totalQuizzes?: number;
}

export const ChatHeader = ({ 
  title, 
  subtitle, 
  onBack, 
  showQuizScore = false, 
  quizScore = 0, 
  totalQuizzes = 0 
}: ChatHeaderProps) => {
  return (
    <header className="glass border-b border-border flex-shrink-0 z-50 safe-area-pt shadow-glow">
      <div className="px-3 py-2 sm:px-6 sm:py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1">
            <Button 
              variant="ghost" 
              size="icon"
              onClick={onBack}
              className="h-9 w-9 sm:h-10 sm:w-10 flex-shrink-0"
            >
              <ArrowLeft className="w-4 h-4 sm:w-5 sm:h-5" />
            </Button>
            
            <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1">
              <div className="w-8 h-8 sm:w-10 sm:h-10 bg-primary rounded-xl flex items-center justify-center text-primary-foreground flex-shrink-0">
                <MessageSquare className="w-4 h-4 sm:w-6 sm:h-6" />
              </div>
              <div className="min-w-0 flex-1">
                <h1 className="text-base sm:text-xl font-bold text-foreground truncate">{title}</h1>
                <p className="text-xs sm:text-sm text-muted-foreground truncate">{subtitle}</p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1 sm:gap-2 flex-shrink-0">
            {showQuizScore && totalQuizzes > 0 && (
              <Badge variant="default" className="flex items-center gap-1 text-xs px-2 py-1">
                <Trophy className="w-2.5 h-2.5 sm:w-3 sm:h-3" />
                <span className="hidden xs:inline">{quizScore}/{totalQuizzes}</span>
                <span className="xs:hidden">{quizScore}/{totalQuizzes}</span>
              </Badge>
            )}
            <Badge variant={showQuizScore ? "secondary" : "default"} className="flex items-center gap-1 text-xs px-2 py-1">
              <Brain className="w-2.5 h-2.5 sm:w-3 sm:h-3" />
              <span className="hidden xs:inline">AI</span>
            </Badge>
          </div>
        </div>
      </div>
    </header>
  );
};
