import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress as ProgressBar } from "@/components/ui/progress";
import { TrendingUp, BookOpen, Brain, FileText, Clock, Trophy, Target } from "lucide-react";
import { TotalStats } from "@/hooks/useProgressData";

interface OverviewCardsProps {
  overallProgress: number;
  totalStats: TotalStats;
}

export function OverviewCards({ overallProgress, totalStats }: OverviewCardsProps) {
  // Format study time nicely
  const formatStudyTime = (seconds: number) => {
    if (seconds < 60) return `${seconds}s`;
    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return `${minutes}m`;
    const hours = Math.floor(minutes / 60);
    const remainingMinutes = minutes % 60;
    return remainingMinutes > 0 ? `${hours}h ${remainingMinutes}m` : `${hours}h`;
  };

  // Study-friendly progress indicator (research: green progression is encouraging)
  const getProgressMessage = (progress: number) => {
    if (progress >= 80) return "Excellent progress!";
    if (progress >= 50) return "Great momentum!";
    if (progress >= 25) return "Building knowledge";
    return "Just getting started";
  };

  return (
    <div className="space-y-5">
      {/* Main Progress Card - Clear visual hierarchy */}
      <Card className="bg-gradient-to-br from-primary/8 via-primary/4 to-background border-primary/15 shadow-sm">
        <CardContent className="pt-6 pb-5">
          <div className="flex items-center justify-between mb-5">
            <div>
              <p className="text-sm text-muted-foreground mb-1.5">Overall Learning Progress</p>
              <div className="flex items-baseline gap-2">
                <span className="text-4xl font-bold text-primary">
                  {overallProgress}%
                </span>
                <span className="text-sm text-muted-foreground">complete</span>
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                {getProgressMessage(overallProgress)}
              </p>
            </div>
            <div className="w-14 h-14 rounded-2xl bg-primary/12 flex items-center justify-center">
              <TrendingUp className="w-7 h-7 text-primary" />
            </div>
          </div>
          <ProgressBar value={overallProgress} className="h-2.5" />
          <p className="text-xs text-muted-foreground mt-2.5">
            {totalStats.studiedTopics} of {totalStats.totalTopics} topics studied
          </p>
        </CardContent>
      </Card>

      {/* Stats Grid - Unified color scheme (monochrome with primary accents) */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card className="hover:shadow-md transition-all duration-200 border-border/50">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 px-4 pt-4">
            <CardTitle className="text-sm font-medium text-muted-foreground">Subjects</CardTitle>
            <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
              <BookOpen className="h-4 w-4 text-primary" />
            </div>
          </CardHeader>
          <CardContent className="px-4 pb-4">
            <div className="text-2xl font-bold text-foreground">{totalStats.totalSubjects}</div>
            <p className="text-xs text-muted-foreground mt-0.5">
              Active subjects
            </p>
          </CardContent>
        </Card>

        <Card className="hover:shadow-md transition-all duration-200 border-border/50">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 px-4 pt-4">
            <CardTitle className="text-sm font-medium text-muted-foreground">Topics</CardTitle>
            <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
              <Brain className="h-4 w-4 text-primary" />
            </div>
          </CardHeader>
          <CardContent className="px-4 pb-4">
            <div className="text-2xl font-bold">
              <span className="text-primary">{totalStats.studiedTopics}</span>
              <span className="text-muted-foreground text-lg">/{totalStats.totalTopics}</span>
            </div>
            <p className="text-xs text-muted-foreground mt-0.5">
              Topics explored
            </p>
          </CardContent>
        </Card>

        <Card className="hover:shadow-md transition-all duration-200 border-border/50">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 px-4 pt-4">
            <CardTitle className="text-sm font-medium text-muted-foreground">Study Time</CardTitle>
            <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
              <Clock className="h-4 w-4 text-primary" />
            </div>
          </CardHeader>
          <CardContent className="px-4 pb-4">
            <div className="text-2xl font-bold text-foreground">{formatStudyTime(totalStats.totalStudyTime)}</div>
            <p className="text-xs text-muted-foreground mt-0.5">
              Total learning
            </p>
          </CardContent>
        </Card>

        <Card className="hover:shadow-md transition-all duration-200 border-border/50">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 px-4 pt-4">
            <CardTitle className="text-sm font-medium text-muted-foreground">Quiz Score</CardTitle>
            <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
              <Trophy className="h-4 w-4 text-primary" />
            </div>
          </CardHeader>
          <CardContent className="px-4 pb-4">
            <div className="text-2xl font-bold text-foreground">
              {totalStats.averageQuizScore > 0 ? `${Math.round(totalStats.averageQuizScore)}%` : '--'}
            </div>
            <p className="text-xs text-muted-foreground mt-0.5">
              {totalStats.totalQuizzes} quizzes
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Secondary Stats - Simplified, less visual noise */}
      <div className="grid grid-cols-2 gap-3">
        <Card className="hover:shadow-md transition-all duration-200 border-border/50">
          <CardContent className="py-4 px-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-muted flex items-center justify-center">
                <FileText className="h-5 w-5 text-muted-foreground" />
              </div>
              <div>
                <div className="text-xl font-bold text-foreground">{totalStats.totalDocuments}</div>
                <p className="text-xs text-muted-foreground">Documents analyzed</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="hover:shadow-md transition-all duration-200 border-border/50">
          <CardContent className="py-4 px-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-muted flex items-center justify-center">
                <Target className="h-5 w-5 text-muted-foreground" />
              </div>
              <div>
                <div className="text-xl font-bold text-foreground">{totalStats.totalChatSessions}</div>
                <p className="text-xs text-muted-foreground">AI chat sessions</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
