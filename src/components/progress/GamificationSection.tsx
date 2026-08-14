import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Flame, Star, Trophy, Award, CheckCircle2, Zap } from 'lucide-react';
import { GamificationData } from '@/hooks/useProgressData';

interface GamificationSectionProps {
  data: GamificationData;
}

export const GamificationSection: React.FC<GamificationSectionProps> = ({ data }) => {
  return (
    <Card className="bg-card border-border shadow-sm">
      <CardHeader className="pb-3 flex flex-row items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-orange-500/10 text-orange-600 dark:text-orange-400 flex items-center justify-center">
            <Trophy className="w-4 h-4" />
          </div>
          <div>
            <CardTitle className="text-base font-semibold">Academic Gamification</CardTitle>
            <p className="text-xs text-muted-foreground">Earn XP, unlock achievements & build streaks</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-orange-500/10 text-orange-600 dark:text-orange-400 font-bold text-xs border border-orange-500/20">
            <Flame className="w-4 h-4 fill-orange-500" />
            <span>{data.currentStreak} Day Streak</span>
          </div>

          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-400 font-bold text-xs border border-amber-500/20">
            <Star className="w-4 h-4 fill-amber-500" />
            <span>{data.totalXP} XP</span>
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Real Metrics Trackers Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center">
          <div className="p-2.5 rounded-lg bg-accent/40 border border-border/50">
            <p className="text-base font-bold text-foreground">{data.completedTopicsCount}</p>
            <p className="text-[11px] text-muted-foreground font-medium">Topics Completed</p>
          </div>

          <div className="p-2.5 rounded-lg bg-accent/40 border border-border/50">
            <p className="text-base font-bold text-foreground">{data.analyzedDocsCount}</p>
            <p className="text-[11px] text-muted-foreground font-medium">Docs Analyzed</p>
          </div>

          <div className="p-2.5 rounded-lg bg-accent/40 border border-border/50">
            <p className="text-base font-bold text-foreground">{data.conversationsCount}</p>
            <p className="text-[11px] text-muted-foreground font-medium">AI Sessions</p>
          </div>

          <div className="p-2.5 rounded-lg bg-accent/40 border border-border/50">
            <p className="text-base font-bold text-foreground">{data.mockTestsCount}</p>
            <p className="text-[11px] text-muted-foreground font-medium">Mock Tests</p>
          </div>
        </div>

        {/* Achievements Section */}
        <div>
          <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2 flex items-center gap-1.5">
            <Trophy className="w-3.5 h-3.5 text-amber-500" />
            <span>Achievements</span>
          </h4>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            {data.achievements.map((item) => (
              <div 
                key={item.id}
                className={`p-2.5 rounded-lg border text-xs flex items-start gap-2.5 transition-all ${
                  item.unlocked 
                    ? 'bg-amber-500/5 border-amber-500/30 text-foreground' 
                    : 'bg-muted/30 border-border/40 opacity-60'
                }`}
              >
                <span className="text-lg leading-none">{item.icon}</span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-1">
                    <p className="font-semibold text-xs truncate">{item.title}</p>
                    {item.unlocked && <CheckCircle2 className="w-3.5 h-3.5 text-amber-500 flex-shrink-0" />}
                  </div>
                  <p className="text-[10px] text-muted-foreground line-clamp-1">{item.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Badges Section */}
        <div>
          <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2 flex items-center gap-1.5">
            <Award className="w-3.5 h-3.5 text-indigo-500" />
            <span>Learning Badges</span>
          </h4>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            {data.badges.map((item) => (
              <div 
                key={item.id}
                className={`p-2.5 rounded-lg border text-xs flex items-start gap-2.5 transition-all ${
                  item.earned 
                    ? 'bg-indigo-500/5 border-indigo-500/30 text-foreground' 
                    : 'bg-muted/30 border-border/40 opacity-60'
                }`}
              >
                <span className="text-lg leading-none">{item.icon}</span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-1">
                    <p className="font-semibold text-xs truncate">{item.title}</p>
                    {item.earned && <Zap className="w-3.5 h-3.5 text-indigo-500 flex-shrink-0" />}
                  </div>
                  <p className="text-[10px] text-muted-foreground line-clamp-1">{item.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
