import { ArrowLeft, Brain, BarChart3 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useNavigate } from "react-router-dom";

interface SubjectPageHeaderProps {
  subject: {
    id: string;
    name: string;
    description?: string;
    color?: string;
  };
  analysisStatus: 'idle' | 'completed';
}

export const SubjectPageHeader = ({ subject, analysisStatus }: SubjectPageHeaderProps) => {
  const navigate = useNavigate();

  return (
    <header className="border-b border-border bg-card/30 backdrop-blur-md sticky top-0 z-10">
      <div className="px-4 py-3 sm:px-6 sm:py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Button 
              variant="ghost" 
              size="icon" 
              onClick={() => navigate('/dashboard')} 
              className="h-8 w-8 sm:h-10 sm:w-10"
            >
              <ArrowLeft className="w-4 h-4 sm:w-5 sm:h-5" />
            </Button>
            
            <div className="flex items-center gap-2 sm:gap-3">
              <div 
                className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl flex items-center justify-center text-primary-foreground" 
                style={{ backgroundColor: subject.color || '#4DB6AC' }}
              >
                <Brain className="w-4 h-4 sm:w-6 sm:h-6" />
              </div>
              <div>
                <h1 className="text-lg sm:text-2xl font-bold text-foreground">{subject.name}</h1>
                <p className="text-xs sm:text-sm text-muted-foreground hidden sm:block">
                  {subject.description || 'AI-powered study analysis'}
                </p>
              </div>
            </div>
          </div>

          <Badge 
            variant={analysisStatus === 'completed' ? 'default' : 'secondary'} 
            className="flex items-center gap-1 text-xs"
          >
            <BarChart3 className="w-3 h-3" />
            <span className="hidden sm:inline">
              {analysisStatus === 'completed' ? 'Analysis Ready' : 'Pending'}
            </span>
          </Badge>
        </div>
      </div>
    </header>
  );
};
