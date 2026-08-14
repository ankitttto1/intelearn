import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Lightbulb, Youtube } from "lucide-react";

interface TopicInputDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (topic: string) => void;
  actionType: 'explain' | 'videos';
  isLoading: boolean;
}

export const TopicInputDialog = ({ 
  isOpen, 
  onClose, 
  onSubmit, 
  actionType, 
  isLoading 
}: TopicInputDialogProps) => {
  const [topic, setTopic] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (topic.trim()) {
      onSubmit(topic.trim());
      setTopic("");
    }
  };

  const handleClose = () => {
    onClose();
    setTopic("");
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="w-[90vw] max-w-md mx-auto bg-background/80 backdrop-blur-md border border-white/20 rounded-xl shadow-lg">
        <DialogHeader className="sr-only">
          <DialogTitle>
            {actionType === 'explain' ? 'Explain Topic' : 'Find Videos'}
          </DialogTitle>
        </DialogHeader>
        <div className="p-4 space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
              {actionType === 'explain' ? (
                <Lightbulb className="w-4 h-4 text-primary-foreground" />
              ) : (
                <Youtube className="w-4 h-4 text-primary-foreground" />
              )}
            </div>
            <div>
              <h3 className="text-base font-semibold text-foreground">
                {actionType === 'explain' ? 'Explain Topic' : 'Find Videos'}
              </h3>
              <p className="text-xs text-muted-foreground">
                {actionType === 'explain' ? 'What would you like me to explain?' : 'What videos should I find?'}
              </p>
            </div>
          </div>
          
          <form onSubmit={handleSubmit} className="space-y-3">
            <div className="space-y-1">
              <Label htmlFor="topic" className="text-xs font-medium text-muted-foreground">
                {actionType === 'explain' ? 'Topic to explain' : 'Video topic'}
              </Label>
              <Input
                id="topic"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder={
                  actionType === 'explain' 
                    ? "Photosynthesis, Calculus..." 
                    : "Machine Learning, Guitar..."
                }
                disabled={isLoading}
                className="h-8 text-sm"
                autoFocus
              />
            </div>
            
            <div className="flex gap-2 pt-2">
              <Button 
                type="button" 
                variant="outline" 
                onClick={handleClose}
                disabled={isLoading}
                className="flex-1 h-8 text-sm"
              >
                Cancel
              </Button>
              <Button 
                type="submit" 
                disabled={!topic.trim() || isLoading}
                className="flex-1 h-8 text-sm"
              >
                {isLoading ? "..." : actionType === 'explain' ? 'Explain' : 'Find Videos'}
              </Button>
            </div>
          </form>
        </div>
      </DialogContent>
    </Dialog>
  );
};
