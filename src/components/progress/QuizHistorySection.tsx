import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Trophy, Clock, Target, TrendingUp, TrendingDown, Minus } from "lucide-react";
import { formatTimeAgo } from "@/utils/progressUtils";
import { QuizAttempt } from "@/hooks/useProgressData";

interface QuizHistorySectionProps {
  quizAttempts: QuizAttempt[];
  averageScore: number;
  totalQuizzes: number;
}

export function QuizHistorySection({ quizAttempts, averageScore, totalQuizzes }: QuizHistorySectionProps) {
  const formatTime = (seconds: number) => {
    if (!seconds || seconds <= 0) return '--';
    if (seconds < 60) return `${seconds}s`;
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return remainingSeconds > 0 ? `${minutes}m ${remainingSeconds}s` : `${minutes}m`;
  };

  // Study-friendly score colors using semantic tokens
  const getScoreColor = (score: number, total: number) => {
    if (total === 0) return "bg-muted text-muted-foreground border-border";
    const percentage = (score / total) * 100;
    if (percentage >= 60) return "bg-quiz-correct/15 text-quiz-correct border-quiz-correct/30";
    return "bg-quiz-incorrect/15 text-quiz-incorrect border-quiz-incorrect/30";
  };

  const getScoreIcon = (score: number, total: number) => {
    if (total === 0) return <Minus className="w-3 h-3 text-muted-foreground" />;
    const percentage = (score / total) * 100;
    if (percentage >= 60) return <TrendingUp className="w-3 h-3 text-quiz-correct" />;
    return <TrendingDown className="w-3 h-3 text-quiz-incorrect" />;
  };

  // Calculate performance trend
  const getPerformanceTrend = () => {
    if (quizAttempts.length < 2) return null;
    const recentAvg = quizAttempts.slice(0, Math.min(3, quizAttempts.length))
      .reduce((acc, q) => acc + (q.total_questions > 0 ? (q.score / q.total_questions) * 100 : 0), 0) / Math.min(3, quizAttempts.length);
    const olderAvg = quizAttempts.slice(Math.min(3, quizAttempts.length))
      .reduce((acc, q) => acc + (q.total_questions > 0 ? (q.score / q.total_questions) * 100 : 0), 0) / 
      Math.max(1, quizAttempts.length - Math.min(3, quizAttempts.length));
    
    if (recentAvg > olderAvg + 5) return { trend: 'up', message: 'Improving!' };
    if (recentAvg < olderAvg - 5) return { trend: 'down', message: 'Keep practicing!' };
    return { trend: 'stable', message: 'Consistent' };
  };

  const trend = getPerformanceTrend();

  return (
    <Card className="h-full border-border/50">
      <CardHeader className="pb-4">
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Trophy className="w-5 h-5 text-primary" />
              Quiz History
            </CardTitle>
            <CardDescription className="mt-1">
              Your recent quiz attempts and performance
            </CardDescription>
          </div>
          {trend && (
            <Badge variant="outline" className={`
              ${trend.trend === 'up' ? 'border-quiz-correct/50 text-quiz-correct bg-quiz-correct/10' : ''}
              ${trend.trend === 'down' ? 'border-quiz-incorrect/50 text-quiz-incorrect bg-quiz-incorrect/10' : ''}
              ${trend.trend === 'stable' ? 'border-primary/50 text-primary bg-primary/10' : ''}
            `}>
              {trend.trend === 'up' && <TrendingUp className="w-3 h-3 mr-1" />}
              {trend.trend === 'down' && <TrendingDown className="w-3 h-3 mr-1" />}
              {trend.message}
            </Badge>
          )}
        </div>
      </CardHeader>
      <CardContent>
        {/* Summary Stats - Unified color scheme */}
        <div className="grid grid-cols-3 gap-3 mb-6">
          <div className="text-center p-3 bg-primary/8 rounded-xl border border-primary/15">
            <div className="text-2xl font-bold text-primary">{totalQuizzes}</div>
            <div className="text-xs text-muted-foreground mt-0.5">Total Quizzes</div>
          </div>
          <div className="text-center p-3 bg-primary/8 rounded-xl border border-primary/15">
            <div className="text-2xl font-bold text-primary">
              {averageScore > 0 ? `${averageScore.toFixed(0)}%` : '--'}
            </div>
            <div className="text-xs text-muted-foreground mt-0.5">Avg Score</div>
          </div>
          <div className="text-center p-3 bg-primary/8 rounded-xl border border-primary/15">
            <div className="text-2xl font-bold text-primary">
              {quizAttempts.length > 0 && quizAttempts.some(q => q.time_taken > 0)
                ? formatTime(Math.round(
                    quizAttempts.filter(q => q.time_taken > 0).reduce((acc, q) => acc + q.time_taken, 0) / 
                    quizAttempts.filter(q => q.time_taken > 0).length
                  ))
                : '--'}
            </div>
            <div className="text-xs text-muted-foreground mt-0.5">Avg Time</div>
          </div>
        </div>

        {/* Recent Attempts */}
        <div className="space-y-2">
          <h4 className="text-sm font-medium text-muted-foreground mb-3">Recent Attempts</h4>
          {quizAttempts.length === 0 ? (
            <div className="text-center py-8">
              <div className="w-14 h-14 rounded-2xl bg-muted flex items-center justify-center mx-auto mb-4">
                <Target className="w-7 h-7 text-muted-foreground" />
              </div>
              <p className="text-sm font-medium text-foreground">No quiz attempts yet</p>
              <p className="text-xs text-muted-foreground mt-1">Take a quiz to see your progress here</p>
            </div>
          ) : (
            quizAttempts.slice(0, 5).map((attempt, index) => (
              <div 
                key={attempt.id} 
                className="flex items-center justify-between p-3 rounded-xl border border-border/50 hover:border-primary/25 hover:bg-muted/30 transition-all duration-200"
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-muted flex items-center justify-center text-xs font-medium text-muted-foreground">
                    #{index + 1}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-foreground line-clamp-1">
                      {attempt.topic_name || 'Unknown Topic'}
                    </p>
                    <div className="flex items-center gap-2 mt-0.5">
                      <Badge variant="outline" className="text-xs py-0 border-border/50">
                        {attempt.subject_name || 'Unknown Subject'}
                      </Badge>
                      {attempt.time_taken > 0 && (
                        <span className="flex items-center gap-1 text-xs text-muted-foreground">
                          <Clock className="w-3 h-3" />
                          {formatTime(attempt.time_taken)}
                        </span>
                      )}
                      <span className="text-xs text-muted-foreground">
                        {formatTimeAgo(attempt.created_at)}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {getScoreIcon(attempt.score, attempt.total_questions)}
                  <Badge className={`${getScoreColor(attempt.score, attempt.total_questions)} border`}>
                    {attempt.score}/{attempt.total_questions}
                  </Badge>
                  <span className="text-sm font-bold min-w-[3rem] text-right text-foreground">
                    {attempt.total_questions > 0 
                      ? `${Math.round((attempt.score / attempt.total_questions) * 100)}%`
                      : '--'}
                  </span>
                </div>
              </div>
            ))
          )}
        </div>
      </CardContent>
    </Card>
  );
}
