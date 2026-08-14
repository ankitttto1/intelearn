import { useState, useEffect } from "react";
import { SubjectGrid } from "@/components/SubjectGrid";
import { JumpBackInWidget } from "@/components/dashboard/JumpBackInWidget";
import { AtAGlanceSection } from "@/components/dashboard/AtAGlanceSection";
import { useProfile } from "@/hooks/useProfile";
import { useDashboardData } from "@/hooks/useDashboardData";
import { useProgressData } from "@/hooks/useProgressData";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";

export const DesktopDashboardContent = () => {
  const { profile } = useProfile();
  const { user } = useAuth();
  const { lastStudiedTopic, priorityTopic, loading: dashboardLoading } = useDashboardData();
  const { overallProgress, totalStats, loading: progressLoading } = useProgressData();
  const [subjectCount, setSubjectCount] = useState(0);
  const [loadingSubjects, setLoadingSubjects] = useState(true);

  useEffect(() => {
    const fetchSubjectCount = async () => {
      if (!user?.id) return;
      
      try {
        const { count, error } = await supabase
          .from('subjects')
          .select('*', { count: 'exact', head: true })
          .eq('user_id', user.id);

        if (error) throw error;
        setSubjectCount(count || 0);
      } catch (error) {
        console.error('Error fetching subject count:', error);
      } finally {
        setLoadingSubjects(false);
      }
    };

    fetchSubjectCount();
  }, [user?.id]);

  const handleCreateSubject = () => {
    window.dispatchEvent(new Event('openCreateDialog'));
  };

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8">
      {/* Welcome Header */}
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-foreground mb-3">
          Welcome back{profile?.full_name ? `, ${profile.full_name.split(' ')[0]}` : ''}!
        </h1>
        <p className="text-xl text-muted-foreground">
          Continue your learning journey and discover new insights with AI-powered assistance.
        </p>
      </div>

      {/* Jump Back In Widget - Only show when no subjects exist */}
      {!loadingSubjects && subjectCount === 0 && (
        <section>
          <JumpBackInWidget 
            lastStudiedTopic={lastStudiedTopic}
            loading={dashboardLoading}
          />
        </section>
      )}

      {/* Your Subjects Section */}
      <section>
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-semibold text-foreground">
            Your Subjects
          </h2>
          <Button 
            variant="primary"
            onClick={handleCreateSubject}
            className="shadow-elegant"
          >
            <Plus className="w-4 h-4 mr-2" />
            Add Subject
          </Button>
        </div>
        <SubjectGrid />
      </section>

      {/* At a Glance Section - Only show when subjects exist */}
      {!loadingSubjects && subjectCount > 0 && (
        <section>
          <div className="mb-4">
            <h2 className="text-xl font-semibold text-foreground">
              At a Glance
            </h2>
          </div>
          <AtAGlanceSection 
            overallProgress={overallProgress}
            priorityTopic={priorityTopic}
            totalTopics={totalStats.totalTopics}
            studiedTopics={totalStats.studiedTopics}
            loading={progressLoading}
          />
        </section>
      )}
    </div>
  );
};
