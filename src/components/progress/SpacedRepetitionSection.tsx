import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Brain, Calendar, Clock, RotateCcw, CheckCircle2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { SpacedRepetitionItem } from '@/hooks/useProgressData';

interface SpacedRepetitionSectionProps {
  data: {
    items: SpacedRepetitionItem[];
    overallMemoryScore: number;
    nextReviewDate: string;
  };
}

export const SpacedRepetitionSection: React.FC<SpacedRepetitionSectionProps> = ({ data }) => {
  const navigate = useNavigate();

  return (
    <Card className="bg-card border-border shadow-sm">
      <CardHeader className="pb-3 flex flex-row items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
            <RotateCcw className="w-4 h-4" />
          </div>
          <div>
            <CardTitle className="text-base font-semibold">Spaced Repetition</CardTitle>
            <p className="text-xs text-muted-foreground">Automated memory retention & revision schedule</p>
          </div>
        </div>

        <Badge variant="secondary" className="flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1">
          <Brain className="w-3.5 h-3.5 text-indigo-500" />
          <span>Memory Score: {data.overallMemoryScore}%</span>
        </Badge>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Retention score progress bar */}
        <div className="space-y-1.5 bg-accent/40 p-3 rounded-lg border border-border/50">
          <div className="flex justify-between text-xs font-medium">
            <span className="text-muted-foreground flex items-center gap-1">
              <Clock className="w-3.5 h-3.5 text-primary" />
              Retention Score
            </span>
            <span className="font-semibold text-foreground">{data.overallMemoryScore}%</span>
          </div>
          <Progress value={data.overallMemoryScore} className="h-2 bg-muted" />
          <div className="flex justify-between text-[11px] text-muted-foreground pt-0.5">
            <span>Next review due: <strong className="text-foreground">{data.nextReviewDate}</strong></span>
            <span>Optimized via Ebbinghaus curve</span>
          </div>
        </div>

        {/* Topics due for revision */}
        <div>
          <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
            Topics to revise today:
          </h4>
          <div className="space-y-2">
            {data.items.map((item) => (
              <div 
                key={item.id} 
                className="flex items-center justify-between p-2.5 rounded-lg border border-border/60 bg-background/50 hover:bg-accent/40 transition-colors"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0" />
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-foreground truncate">{item.topicName}</p>
                    <p className="text-[11px] text-muted-foreground truncate">{item.subjectName}</p>
                  </div>
                </div>

                <div className="flex items-center gap-3 flex-shrink-0">
                  <div className="text-right">
                    <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400">{item.retentionScore}%</span>
                    <p className="text-[10px] text-muted-foreground">retention</p>
                  </div>
                  <Button 
                    size="sm" 
                    variant="ghost" 
                    onClick={() => navigate('/chat')}
                    className="h-7 text-[11px] px-2.5 hover:bg-indigo-500/10 hover:text-indigo-600"
                  >
                    Revise Now
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
