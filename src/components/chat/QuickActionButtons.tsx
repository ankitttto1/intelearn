import { Button } from "@/components/ui/button";
import { Lightbulb, Youtube } from "lucide-react";

interface QuickActionButtonsProps {
  onAction: (action: string) => void;
  isLoading: boolean;
}

export const QuickActionButtons = ({ onAction, isLoading }: QuickActionButtonsProps) => {
  return (
    <div className="px-3 py-3 border-t border-border/50 bg-card/50 backdrop-blur-sm">
      <div className="max-w-4xl mx-auto">
        {/* Research: 44px minimum touch target for mobile accessibility */}
        <div className="flex flex-wrap gap-2 justify-center">
          <Button
            variant="outline"
            size="quick-action"
            onClick={() => onAction("explain")}
            disabled={isLoading}
            className="flex items-center gap-2.5 bg-background/80 hover:bg-primary/10 hover:text-primary hover:border-primary/30 transition-all duration-200"
          >
            <Lightbulb className="w-4 h-4" />
            <span>Explain</span>
          </Button>
          <Button
            variant="outline"
            size="quick-action"
            onClick={() => onAction("videos")}
            disabled={isLoading}
            className="flex items-center gap-2.5 bg-background/80 hover:bg-primary/10 hover:text-primary hover:border-primary/30 transition-all duration-200"
          >
            <Youtube className="w-4 h-4" />
            <span>Videos</span>
          </Button>
        </div>
      </div>
    </div>
  );
};
