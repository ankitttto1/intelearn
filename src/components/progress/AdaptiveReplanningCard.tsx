import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { AlertTriangle, ArrowRight, RefreshCcw, Sparkles } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { AdaptiveReplanning } from '@/hooks/useProgressData';

interface AdaptiveReplanningCardProps {
  data: AdaptiveReplanning;
}

export const AdaptiveReplanningCard: React.FC<AdaptiveReplanningCardProps> = ({ data }) => {
  const navigate = useNavigate();

  return (
    <Card className="border-amber-500/30 bg-amber-500/5 dark:bg-amber-500/10 backdrop-blur-sm relative overflow-hidden transition-all hover:border-amber-500/50 shadow-sm">
      <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/10 rounded-full blur-2xl pointer-events-none" />
      
      <CardHeader className="pb-3 flex flex-row items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-amber-500/20 text-amber-600 dark:text-amber-400 flex items-center justify-center">
            <AlertTriangle className="w-4 h-4" />
          </div>
          <div>
            <CardTitle className="text-base font-semibold text-foreground flex items-center gap-2">
              <span>Adaptive Re-planning</span>
              <span className="text-[10px] font-bold tracking-wider uppercase px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-700 dark:text-amber-300 border border-amber-500/30 flex items-center gap-1">
                <Sparkles className="w-3 h-3" />
                AI Recommendation
              </span>
            </CardTitle>
          </div>
        </div>

        <Button
          size="sm"
          onClick={() => navigate('/study-plan')}
          className="bg-amber-600 hover:bg-amber-700 text-white font-medium text-xs rounded-lg gap-1.5 shadow-sm transition-all hover:gap-2"
        >
          <span>View Updated Plan</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Button>
      </CardHeader>

      <CardContent className="space-y-3 pt-0">
        <p className="text-xs sm:text-sm text-foreground/90 font-medium leading-relaxed">
          You missed <span className="font-bold text-amber-600 dark:text-amber-400">{data.missedSessionsCount} study sessions</span>. 
          {data.updatedPlanSubject && (
            <span> Your <strong className="text-foreground">{data.updatedPlanSubject}</strong> study plan has been updated automatically.</span>
          )}
        </p>

        {data.focusTopics && data.focusTopics.length > 0 && (
          <div className="bg-background/60 dark:bg-card/60 p-3 rounded-lg border border-border/50 text-xs space-y-1.5">
            <div className="font-semibold text-muted-foreground text-[11px] uppercase tracking-wider flex items-center gap-1.5">
              <RefreshCcw className="w-3 h-3 text-amber-500" />
              <span>Topics requiring additional attention:</span>
            </div>
            <ul className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1">
              {data.focusTopics.map((topic, idx) => (
                <li key={idx} className="flex items-center gap-2 bg-amber-500/10 text-amber-900 dark:text-amber-200 px-2.5 py-1.5 rounded-md font-medium text-xs">
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-500 flex-shrink-0" />
                  <span className="truncate">{topic}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </CardContent>
    </Card>
  );
};
