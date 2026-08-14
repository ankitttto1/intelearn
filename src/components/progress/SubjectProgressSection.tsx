import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress as ProgressBar } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { BookOpen, ChevronRight, FileText, MessageSquare, Brain } from "lucide-react";
import { Subject } from "@/hooks/useProgressData";

interface SubjectProgressSectionProps {
  subjects: Subject[];
}

export function SubjectProgressSection({ subjects }: SubjectProgressSectionProps) {
  const navigate = useNavigate();

  // Study-friendly status labels without harsh colors
  const getProgressStatus = (progress: number) => {
    if (progress >= 80) return { label: "Excellent", variant: "default" as const };
    if (progress >= 60) return { label: "Good", variant: "secondary" as const };
    if (progress >= 40) return { label: "In Progress", variant: "secondary" as const };
    if (progress > 0) return { label: "Started", variant: "outline" as const };
    return { label: "Not Started", variant: "outline" as const };
  };

  return (
    <Card className="h-full border-border/50">
      <CardHeader className="pb-4">
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2 text-lg">
              <BookOpen className="w-5 h-5 text-primary" />
              Subject Progress
            </CardTitle>
            <CardDescription className="mt-1">
              Your progress across different subjects
            </CardDescription>
          </div>
          {subjects.length > 0 && (
            <Badge variant="secondary" className="bg-primary/10 text-primary border-0">
              {subjects.length} subjects
            </Badge>
          )}
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        {subjects.length === 0 ? (
          <div className="text-center py-8">
            <div className="w-14 h-14 rounded-2xl bg-muted flex items-center justify-center mx-auto mb-4">
              <BookOpen className="w-7 h-7 text-muted-foreground" />
            </div>
            <p className="text-sm font-medium text-foreground">No subjects created yet</p>
            <p className="text-xs text-muted-foreground mt-1">Start by creating your first subject!</p>
            <Button 
              onClick={() => navigate('/dashboard')} 
              className="mt-4"
              size="sm"
            >
              Create Subject
            </Button>
          </div>
        ) : (
          subjects.map((subject) => {
            const progress = subject.topicsCount > 0 
              ? Math.round((subject.completedTopics / subject.topicsCount) * 100)
              : 0;
            const status = getProgressStatus(progress);
            
            return (
              <div 
                key={subject.id} 
                className="group p-4 rounded-xl border border-border/50 hover:border-primary/25 hover:bg-muted/30 transition-all duration-200 cursor-pointer"
                onClick={() => navigate(`/subject/${subject.id}`)}
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div 
                      className="w-3.5 h-3.5 rounded-full ring-2 ring-offset-2 ring-offset-background ring-border"
                      style={{ 
                        backgroundColor: subject.color || 'hsl(var(--primary))'
                      }}
                    />
                    <div>
                      <h3 className="font-semibold text-foreground group-hover:text-primary transition-colors">
                        {subject.name}
                      </h3>
                      <div className="flex items-center gap-2 mt-1">
                        <Badge 
                          variant={status.variant}
                          className={`text-xs ${progress >= 80 ? 'bg-primary/15 text-primary border-0' : ''}`}
                        >
                          {status.label}
                        </Badge>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-lg font-bold text-primary">{progress}%</span>
                    <ChevronRight className="w-4 h-4 text-muted-foreground group-hover:text-primary group-hover:translate-x-0.5 transition-all" />
                  </div>
                </div>
                
                <ProgressBar value={progress} className="h-2 mb-3" />
                
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <div className="flex items-center gap-4">
                    <span className="flex items-center gap-1.5">
                      <Brain className="w-3.5 h-3.5" />
                      {subject.completedTopics}/{subject.topicsCount} topics
                    </span>
                    <span className="flex items-center gap-1.5">
                      <FileText className="w-3.5 h-3.5" />
                      {subject.documentsCount} docs
                    </span>
                    <span className="flex items-center gap-1.5">
                      <MessageSquare className="w-3.5 h-3.5" />
                      {subject.chatSessionsCount} chats
                    </span>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </CardContent>
    </Card>
  );
}
