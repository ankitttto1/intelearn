import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { BarChart3, Target, ArrowRight } from "lucide-react";
import { PriorityTopic } from "@/hooks/useDashboardData";

interface AtAGlanceSectionProps {
  overallProgress: number;
  priorityTopic: PriorityTopic | null;
  totalTopics: number;
  studiedTopics: number;
  loading: boolean;
}

export function AtAGlanceSection({ 
  overallProgress, 
  priorityTopic, 
  totalTopics, 
  studiedTopics, 
  loading 
}: AtAGlanceSectionProps) {
  const navigate = useNavigate();

  if (loading) {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {[...Array(2)].map((_, i) => (
          <Card key={i} className="animate-pulse">
            <CardHeader className="pb-3">
              <div className="h-5 bg-muted rounded w-2/3"></div>
            </CardHeader>
            <CardContent>
              <div className="h-8 bg-muted rounded mb-2"></div>
              <div className="h-4 bg-muted rounded w-1/2"></div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  const handleStartPriorityTopic = () => {
    if (priorityTopic) {
      navigate(`/topic/${priorityTopic.id}`);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
      {/* Overall Progress Card */}
      <Card className="bg-gradient-to-br from-blue-500/5 to-purple-500/5 border-blue-500/20">
        <CardContent className="p-4">
          <div className="flex items-center gap-3 mb-3">
            <BarChart3 className="w-5 h-5 text-blue-600" />
            <h3 className="text-base font-semibold">Overall Progress</h3>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-blue-600 mb-1">
              {overallProgress}%
            </div>
            <p className="text-xs text-muted-foreground">
              {studiedTopics} of {totalTopics} topics
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Priority Topic Card */}
      <Card className="bg-gradient-to-br from-orange-500/5 to-red-500/5 border-orange-500/20">
        <CardContent className="p-4">
          <div className="flex items-center gap-3 mb-3">
            <Target className="w-5 h-5 text-orange-600" />
            <h3 className="text-base font-semibold">Next Priority</h3>
          </div>
          {priorityTopic ? (
            <div>
              <h4 className="font-medium text-sm mb-1 truncate">
                {priorityTopic.name}
              </h4>
              <Button 
                onClick={handleStartPriorityTopic}
                className="w-full bg-orange-600 hover:bg-orange-700 text-white h-8 text-xs"
              >
                Start Topic
                <ArrowRight className="w-3 h-3 ml-1" />
              </Button>
            </div>
          ) : (
            <p className="text-xs text-muted-foreground">
              Upload documents to get topic suggestions
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
