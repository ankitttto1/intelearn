import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { BrainLoader } from "@/components/ui/brain-loader";
import { ArrowLeft, RefreshCw } from "lucide-react";
import { useProgressData } from "@/hooks/useProgressData";
import { useIsMobile } from "@/hooks/use-mobile";
import { DesktopLayout } from "@/components/desktop/DesktopLayout";
import { OverviewCards } from "@/components/progress/OverviewCards";
import { SubjectProgressSection } from "@/components/progress/SubjectProgressSection";
import { RecentActivitySection } from "@/components/progress/RecentActivitySection";
import { DetailedStatistics } from "@/components/progress/DetailedStatistics";
import { QuizHistorySection } from "@/components/progress/QuizHistorySection";
import { AdaptiveReplanningCard } from "@/components/progress/AdaptiveReplanningCard";
import { SpacedRepetitionSection } from "@/components/progress/SpacedRepetitionSection";
import { VoiceActivityWidget } from "@/components/progress/VoiceActivityWidget";
import { GamificationSection } from "@/components/progress/GamificationSection";
import { LearningInsightsCard } from "@/components/progress/LearningInsightsCard";
import { useState } from "react";

export default function Progress() {
  const navigate = useNavigate();
  const isMobile = useIsMobile();
  const { 
    subjects, 
    recentActivity, 
    quizAttempts, 
    loading, 
    overallProgress, 
    totalStats, 
    adaptiveReplanning,
    spacedRepetition,
    voiceActivity,
    gamification,
    learningInsights,
    refetch 
  } = useProgressData();
  
  const [isRefreshing, setIsRefreshing] = useState(false);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await refetch();
    setIsRefreshing(false);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <BrainLoader size="lg" />
          <p className="text-muted-foreground mt-4">Loading your progress...</p>
        </div>
      </div>
    );
  }

  const ProgressContent = () => (
    <div className={isMobile ? "p-4 pb-24" : "p-8"}>
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Header with refresh button */}
        {!isMobile && (
          <div className="flex items-center justify-between mb-2">
            <div>
              <h1 className="text-3xl font-bold">Learning Progress</h1>
              <p className="text-muted-foreground">Track your study progress across all subjects</p>
            </div>
            <Button 
              variant="outline" 
              size="sm" 
              onClick={handleRefresh}
              disabled={isRefreshing}
            >
              <RefreshCw className={`w-4 h-4 mr-2 ${isRefreshing ? 'animate-spin' : ''}`} />
              Refresh
            </Button>
          </div>
        )}

        {/* Overview Cards */}
        <OverviewCards overallProgress={overallProgress} totalStats={totalStats} />

        {/* Adaptive Re-planning Card (Below statistics cards) */}
        <AdaptiveReplanningCard data={adaptiveReplanning} />

        {/* Subject Progress, Spaced Repetition, Recent Activity & Voice Widget */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="space-y-6">
            <SubjectProgressSection subjects={subjects} />
            <SpacedRepetitionSection data={spacedRepetition} />
          </div>

          <div className="space-y-6">
            <div>
              <RecentActivitySection recentActivity={recentActivity} />
              <VoiceActivityWidget interactions={voiceActivity} />
            </div>
          </div>
        </div>

        {/* Quiz History and Detailed Statistics */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <QuizHistorySection 
            quizAttempts={quizAttempts} 
            averageScore={totalStats.averageQuizScore}
            totalQuizzes={totalStats.totalQuizzes}
          />
          <DetailedStatistics totalStats={totalStats} />
        </div>

        {/* Gamification and Learning Insights Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <GamificationSection data={gamification} />
          <LearningInsightsCard data={learningInsights} />
        </div>
      </div>
    </div>
  );

  if (isMobile) {
    return (
      <div className="min-h-screen bg-background">
        <div className="flex items-center justify-between p-4 border-b border-border">
          <div className="flex items-center gap-4">
            <Button 
              variant="ghost" 
              size="icon"
              onClick={() => navigate('/dashboard')}
            >
              <ArrowLeft className="w-4 h-4" />
            </Button>
            <div>
              <h1 className="text-xl font-bold">Learning Progress</h1>
              <p className="text-sm text-muted-foreground">Track your study progress</p>
            </div>
          </div>
          <Button 
            variant="ghost" 
            size="icon"
            onClick={handleRefresh}
            disabled={isRefreshing}
          >
            <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin' : ''}`} />
          </Button>
        </div>
        <ProgressContent />
      </div>
    );
  } else {
    return (
      <DesktopLayout>
        <ProgressContent />
      </DesktopLayout>
    );
  }
}
