import { Moon, Sun, Monitor } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useThemeContext } from "@/components/ThemeProvider";
import { useCallback, useState } from "react";

export function MobileThemeToggle() {
  const { theme, setTheme } = useThemeContext();
  const [isTransitioning, setIsTransitioning] = useState(false);

  const nextTheme = useCallback(() => {
    if (isTransitioning) return;
    
    setIsTransitioning(true);
    
    // Create transition animation
    const startTransition = () => {
      return new Promise<void>((resolve) => {
        // Add transition overlay
        const overlay = document.createElement('div');
        overlay.style.cssText = `
          position: fixed;
          top: 0;
          left: 0;
          width: 100vw;
          height: 100vh;
          background: ${theme === 'dark' ? '#ffffff' : '#1a1a1a'};
          z-index: 9999;
          pointer-events: none;
          clip-path: circle(0% at center);
          transition: clip-path 0.6s cubic-bezier(0.4, 0, 0.2, 1);
        `;
        
        document.body.appendChild(overlay);
        
        // Trigger animation
        requestAnimationFrame(() => {
          overlay.style.clipPath = 'circle(150% at center)';
        });
        
        // Change theme after animation starts
        setTimeout(() => {
          if (theme === 'light') {
            setTheme('dark');
          } else if (theme === 'dark') {
            setTheme('light-matt');
          } else {
            setTheme('light');
          }
          
          // Remove overlay after theme change
          setTimeout(() => {
            overlay.style.clipPath = 'circle(0% at center)';
            setTimeout(() => {
              document.body.removeChild(overlay);
              setIsTransitioning(false);
              resolve();
            }, 300);
          }, 100);
        }, 200);
      });
    };
    
    startTransition();
  }, [theme, setTheme, isTransitioning]);

  const getIcon = () => {
    switch (theme) {
      case 'dark':
        return <Moon className="h-3 w-3" />;
      case 'light-matt':
        return <Monitor className="h-3 w-3" />;
      default:
        return <Sun className="h-3 w-3" />;
    }
  };

  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={nextTheme}
      disabled={isTransitioning}
      className="h-6 w-6 rounded-full bg-background/30 backdrop-blur-sm border-0 hover:bg-background/50 transition-all duration-200 shadow-sm"
    >
      {getIcon()}
    </Button>
  );
}