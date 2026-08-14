import { useNavigate, useLocation } from "react-router-dom";
import { Home, BarChart3, Plus, MessageCircle, Settings, CalendarDays } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export const BottomNavigation = () => {
  const navigate = useNavigate();
  const location = useLocation();

  // Hide bottom navigation on upload pages, chat pages, subject pages, and when in upload state
  const shouldHide = location.pathname.includes('/upload') || 
                     location.pathname.includes('/topic') ||
                     location.pathname === '/chat' ||
                     location.pathname.includes('/subject/') ||
                     (location.pathname.startsWith('/dashboard/') && location.pathname !== '/dashboard') ||
                     location.search.includes('upload=true');

  const isActive = (path: string) => {
    if (path === '/dashboard') {
      return location.pathname === '/dashboard' || location.pathname === '/';
    }
    return location.pathname.startsWith(path);
  };

  const navItems = [
    {
      icon: Home,
      label: "Home",
      path: "/dashboard",
      onClick: () => navigate('/dashboard')
    },
    {
      icon: BarChart3,
      label: "Progress",
      path: "/progress",
      onClick: () => navigate('/progress')
    },
    {
      icon: Plus,
      label: "Create",
      path: "/create",
      onClick: () => {
        // Open create dialog by navigating to dashboard with create param
        const currentPath = window.location.pathname;
        if (currentPath === '/dashboard' || currentPath === '/') {
          // Trigger create dialog by dispatching event
          window.dispatchEvent(new CustomEvent('openCreateDialog'));
        } else {
          navigate('/dashboard?create=true');
        }
      },
      isCenter: true
    },
    {
      icon: MessageCircle,
      label: "Chat",
      path: "/chat",
      onClick: () => {
        navigate('/chat');
      }
    },
    {
      icon: CalendarDays,
      label: "Plan",
      path: "/study-plan",
      onClick: () => navigate('/study-plan')
    }
  ];

  if (shouldHide) {
    return null;
  }

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 bg-background/95 backdrop-blur-sm border-t border-border/50">
      <div className="max-w-lg mx-auto px-2 sm:px-4 pb-safe">
        <div className="flex items-center justify-around py-1.5 sm:py-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.path);
            
            if (item.isCenter) {
              return (
                <Button
                  key={item.path}
                  onClick={item.onClick}
                  size="icon"
                  className="w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-primary text-primary-foreground hover:bg-primary/90 shadow-md transition-all duration-200 relative -top-1 sm:-top-2"
                >
                  <Icon className="w-5 h-5" />
                </Button>
              );
            }

            return (
              <Button
                key={item.path}
                variant="ghost"
                onClick={item.onClick}
                className={cn(
                  "flex flex-col items-center gap-0.5 sm:gap-1 h-auto py-2 sm:py-2.5 px-3 sm:px-4 rounded-xl transition-all duration-200 min-w-0",
                  active 
                    ? "text-primary bg-primary/10" 
                    : "text-muted-foreground hover:text-primary hover:bg-primary/5"
                )}
              >
                <Icon className="w-5 h-5" />
                <span className="text-xs font-medium truncate">
                  {item.label}
                </span>
              </Button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
