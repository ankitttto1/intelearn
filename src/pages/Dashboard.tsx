import { useParams, useNavigate } from "react-router-dom";
import { Brain, Search, Palette } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { SubjectGrid } from "@/components/SubjectGrid";
import { SubjectPage } from "@/components/SubjectPage";
import { TopicChat } from "@/components/TopicChat";
import { BottomNavigation } from "@/components/BottomNavigation";
import { OnboardingScreen } from "@/components/OnboardingScreen";
import { DesktopLayout } from "@/components/desktop/DesktopLayout";
import { DesktopDashboardContent } from "@/components/desktop/DesktopDashboardContent";
import { MobileThemeToggle } from "@/components/ui/mobile-theme-toggle";
import { useAuth } from "@/hooks/useAuth";
import { useProfile } from "@/hooks/useProfile";
import { useIsMobile } from "@/hooks/use-mobile";
import { Navigate } from "react-router-dom";

const Dashboard = () => {
  const { user, loading, needsOnboarding, completeOnboarding } = useAuth();
  const { profile, loading: profileLoading } = useProfile();
  const { id: subjectId, topicId } = useParams();
  const navigate = useNavigate();
  const isMobile = useIsMobile();

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  // Show loading while checking auth
  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
      </div>
    );
  }

  // Redirect to auth if not authenticated
  if (!user) {
    return <Navigate to="/auth" replace />;
  }

  // Show onboarding if user needs it
  if (needsOnboarding) {
    return <OnboardingScreen userId={user.id} onComplete={completeOnboarding} />;
  }
  // If we have a topicId, show the chat interface in full page (no sidebar)
  if (topicId) {
    return (
      <div className="w-full h-screen overflow-hidden">
        <TopicChat topicId={topicId} subjectId={subjectId} />
      </div>
    );
  }

  // If we have a subjectId, show the subject page
  if (subjectId) {
    if (isMobile) {
      return (
        <>
          <SubjectPage />
          <BottomNavigation />
        </>
      );
    } else {
      return (
        <DesktopLayout>
          <SubjectPage />
        </DesktopLayout>
      );
    }
  }

  // Otherwise show the main dashboard
  if (isMobile) {
    return (
      <div className="min-h-screen bg-background">
        {/* Header */}
        <header className="border-b border-border bg-card/30 backdrop-blur-md sticky top-0 z-50">
          <div className="px-4 py-3 sm:px-6 sm:py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <img 
                  src="/favicon.ico" 
                  alt="Intelearn Logo" 
                  className="w-12 h-12 sm:w-16 sm:h-16 object-contain"
                />
                <h1 className="text-xl sm:text-2xl font-bold text-foreground">Intelearn</h1>
              </div>

              <div className="flex items-center gap-4">
                <div className="relative hidden md:block">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                  <Input
                    placeholder="Search subjects..."
                    className="pl-10 w-48 lg:w-64 bg-background/50 shadow-elegant"
                  />
                </div>
                

                <div className="flex items-center gap-2">
                  <MobileThemeToggle />
                  
                  <Avatar 
                    className="h-8 w-8 sm:h-10 sm:w-10 cursor-pointer hover:ring-2 hover:ring-primary/50 transition-all"
                    onClick={() => navigate('/profile')}
                  >
                    <AvatarImage src={profile?.avatar_url || ""} />
                    <AvatarFallback className="bg-primary text-primary-foreground">
                      {!profileLoading && profile?.full_name ? getInitials(profile.full_name) : 'ST'}
                    </AvatarFallback>
                  </Avatar>
                </div>
              </div>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="px-4 py-6 sm:px-6 sm:py-8 pb-24">
          <div className="mb-6 sm:mb-8">
            <h2 className="text-2xl sm:text-3xl font-bold text-foreground mb-2">
              Welcome back to your learning journey!
            </h2>
            <p className="text-muted-foreground text-sm sm:text-lg">
              Continue exploring your subjects and discover new insights with AI.
            </p>
          </div>

          <SubjectGrid />
        </main>
        
        <BottomNavigation />
      </div>
    );
  } else {
    return (
      <DesktopLayout>
        <DesktopDashboardContent />
      </DesktopLayout>
    );
  }
};

export default Dashboard;
