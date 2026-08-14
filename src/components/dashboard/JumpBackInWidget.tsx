import { useNavigate } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowRight, Rocket } from "lucide-react";
import { formatTimeAgo } from "@/utils/progressUtils";
import { LastStudiedTopic } from "@/hooks/useDashboardData";

interface JumpBackInWidgetProps {
  lastStudiedTopic: LastStudiedTopic | null;
  loading: boolean;
}

export function JumpBackInWidget({ lastStudiedTopic, loading }: JumpBackInWidgetProps) {
  const navigate = useNavigate();

  if (loading) {
    return (
      <Card className="animate-pulse">
        <CardContent className="p-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-muted rounded-full"></div>
            <div className="flex-1">
              <div className="h-5 bg-muted rounded mb-2"></div>
              <div className="h-4 bg-muted rounded w-3/4"></div>
            </div>
            <div className="w-24 h-9 bg-muted rounded"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!lastStudiedTopic) {
    return (
      <Card className="bg-gradient-to-r from-primary/5 to-blue-500/5 border-primary/20">
        <CardContent className="p-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center">
              <Rocket className="w-6 h-6 text-primary" />
            </div>
            <div className="flex-1">
              <h3 className="text-lg font-semibold text-foreground mb-1">
                Ready to Start Learning?
              </h3>
              <p className="text-sm text-muted-foreground">
                Upload some documents and start analyzing topics to begin your journey
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  const handleContinueStudy = () => {
    navigate(`/topic/${lastStudiedTopic.id}`);
  };

  return (
    <Card className="bg-gradient-to-r from-green-500/5 to-emerald-500/5 border-green-500/20 hover:shadow-elegant transition-all duration-300">
      <CardContent className="p-6">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-green-500/10 rounded-full flex items-center justify-center">
            <Rocket className="w-6 h-6 text-green-600" />
          </div>
          <div className="flex-1">
            <h3 className="text-lg font-semibold text-foreground mb-1 flex items-center gap-2">
              🚀 Jump Back In
            </h3>
            <p className="text-sm text-muted-foreground mb-1">
              You were last studying '{lastStudiedTopic.name}' in {lastStudiedTopic.subjectName}
            </p>
            <p className="text-xs text-muted-foreground">
              {formatTimeAgo(lastStudiedTopic.lastStudied)}
            </p>
          </div>
          <Button 
            onClick={handleContinueStudy}
            className="bg-green-600 hover:bg-green-700 text-white"
          >
            Continue Study
            <ArrowRight className="w-4 h-4 ml-2" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
