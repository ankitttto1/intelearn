import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { TotalStats } from "@/hooks/useProgressData";
import { BarChart3, MessageSquare, FileText, Brain, Percent, Clock } from "lucide-react";

interface DetailedStatisticsProps {
  totalStats: TotalStats;
}

export function DetailedStatistics({ totalStats }: DetailedStatisticsProps) {
  const formatTime = (seconds: number) => {
    if (!seconds || seconds <= 0) return '0m';
    if (seconds < 60) return `${seconds}s`;
    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return `${minutes}m`;
    const hours = Math.floor(minutes / 60);
    const remainingMinutes = minutes % 60;
    return remainingMinutes > 0 ? `${hours}h ${remainingMinutes}m` : `${hours}h`;
  };

  const completionRate = totalStats.totalTopics > 0 
    ? Math.round((totalStats.studiedTopics / totalStats.totalTopics) * 100) 
    : 0;

  // Unified color scheme using primary accent for all stats
  const stats = [
    {
      label: "AI Conversations",
      value: totalStats.totalChatSessions,
      icon: MessageSquare,
    },
    {
      label: "Documents Analyzed",
      value: totalStats.totalDocuments,
      icon: FileText,
    },
    {
      label: "Topics Explored",
      value: totalStats.studiedTopics,
      icon: Brain,
    },
    {
      label: "Completion Rate",
      value: `${completionRate}%`,
      icon: Percent,
    },
    {
      label: "Total Study Time",
      value: formatTime(totalStats.totalStudyTime),
      icon: Clock,
    },
    {
      label: "Avg Quiz Score",
      value: totalStats.averageQuizScore > 0 ? `${Math.round(totalStats.averageQuizScore)}%` : '--',
      icon: BarChart3,
    }
  ];

  return (
    <Card className="h-full border-border/50">
      <CardHeader className="pb-4">
        <CardTitle className="flex items-center gap-2 text-lg">
          <BarChart3 className="w-5 h-5 text-primary" />
          Study Statistics
        </CardTitle>
        <CardDescription className="mt-1">
          Detailed breakdown of your learning journey
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
          {stats.map((stat, index) => (
            <div 
              key={index}
              className="p-4 rounded-xl border border-border/50 hover:border-primary/25 hover:bg-muted/30 transition-all duration-200"
            >
              <div className="flex items-center gap-2 mb-2">
                <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
                  <stat.icon className="w-4 h-4 text-primary" />
                </div>
              </div>
              <div className="text-2xl font-bold text-foreground">{stat.value}</div>
              <div className="text-xs text-muted-foreground mt-0.5">{stat.label}</div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
