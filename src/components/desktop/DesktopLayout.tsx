import { ReactNode } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { SidebarProvider, SidebarTrigger, useSidebar } from "@/components/ui/sidebar";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { DesktopSidebar } from "./DesktopSidebar";
import { useProfile } from "@/hooks/useProfile";

interface DesktopLayoutProps {
  children: ReactNode;
  showHeader?: boolean;
}

const DesktopHeader = ({ showHeader }: { showHeader: boolean }) => {
  const { profile } = useProfile();
  const { state } = useSidebar();
  const isCollapsed = state === "collapsed";

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  if (!showHeader) return null;

  return (
    <header className="border-b border-border/50 bg-background/95 backdrop-blur-sm sticky top-0 z-40 h-16">
      <div className="h-full px-6 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <SidebarTrigger className="hover:bg-accent/50 transition-colors" />
          <div className="h-6 w-px bg-border/50" />
        </div>

        <div className="flex items-center gap-4">
          <ThemeToggle />

          <Avatar 
            className="h-9 w-9 cursor-pointer hover:ring-2 hover:ring-primary/40 transition-all duration-200"
            onClick={() => window.location.href = '/profile'}
          >
            <AvatarImage src={profile?.avatar_url || ""} />
            <AvatarFallback className="bg-primary text-primary-foreground text-sm font-medium">
              {profile?.full_name ? getInitials(profile.full_name) : 'ST'}
            </AvatarFallback>
          </Avatar>
        </div>
      </div>
    </header>
  );
};

export const DesktopLayout = ({ children, showHeader = true }: DesktopLayoutProps) => {
  return (
    <SidebarProvider defaultOpen={true}>
      <div className="min-h-screen flex w-full bg-background">
        <DesktopSidebar />
        
        <div className="flex-1 flex flex-col">
          <DesktopHeader showHeader={showHeader} />

          <main className="flex-1 overflow-auto">
            {children}
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
};
