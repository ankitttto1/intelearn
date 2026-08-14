import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { TrendingUp, TrendingDown, Clock, Calendar, Lightbulb, Target } from 'lucide-react';
import { LearningInsights } from '@/hooks/useProgressData';

interface LearningInsightsCardProps {
  data: LearningInsights;
}

export const LearningInsightsCard: React.FC<LearningInsightsCardProps> = ({ data }) => {
  return (
    <Card className="bg-card border-border shadow-sm">
      <CardHeader className="pb-3 flex flex-row items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-teal-500/10 text-teal-600 dark:text-teal-400 flex items-center justify-center">
            <Lightbulb className="w-4 h-4" />
          </div>
          <div>
            <CardTitle className="text-base font-semibold">Learning Insights</CardTitle>
            <p className="text-xs text-muted-foreground">AI performance analysis & completion forecasts</p>
          </div>
        </div>

        <div className="flex items-center gap-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded-full border border-emerald-500/20">
          <TrendingUp className="w-3.5 h-3.5" />
          <span>+{data.weeklyImprovement}% this week</span>
        </div>
      </CardHeader>

      <CardContent className="space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {/* Strongest Subject */}
          <div className="p-3 rounded-lg border border-emerald-500/20 bg-emerald-500/5 flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 flex items-center justify-center flex-shrink-0">
              <TrendingUp className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <p className="text-[11px] font-semibold text-muted-foreground uppercase">Strongest Subject</p>
              <p className="text-xs font-bold text-foreground truncate">{data.strongestSubject}</p>
            </div>
          </div>

          {/* Weakest Subject */}
          <div className="p-3 rounded-lg border border-rose-500/20 bg-rose-500/5 flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-rose-500/20 text-rose-600 dark:text-rose-400 flex items-center justify-center flex-shrink-0">
              <TrendingDown className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <p className="text-[11px] font-semibold text-muted-foreground uppercase">Needs Attention</p>
              <p className="text-xs font-bold text-foreground truncate">{data.weakestSubject}</p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
          {/* Average Study Time */}
          <div className="p-3 rounded-lg border border-border/60 bg-accent/30 flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center flex-shrink-0">
              <Clock className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <p className="text-[11px] font-semibold text-muted-foreground uppercase">Avg Study Time</p>
              <p className="text-xs font-bold text-foreground truncate">{data.averageStudyTimeMinutes} mins / day</p>
            </div>
          </div>

          {/* Predicted Completion Date */}
          <div className="p-3 rounded-lg border border-border/60 bg-accent/30 flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-teal-500/10 text-teal-600 dark:text-teal-400 flex items-center justify-center flex-shrink-0">
              <Target className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <p className="text-[11px] font-semibold text-muted-foreground uppercase">Predicted Completion</p>
              <p className="text-xs font-bold text-foreground truncate">{data.predictedCompletionDate}</p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
