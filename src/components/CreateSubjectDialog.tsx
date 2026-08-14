import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { useAuth } from "@/hooks/useAuth";
import { Plus } from "lucide-react";

interface Subject {
  id: string;
  name: string;
  description?: string;
  color?: string;
  created_at: string;
  updated_at: string;
  user_id: string;
}

interface CreateSubjectDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubjectCreated: (subject: Subject) => void;
}

const subjectColors = [
  '#4DB6AC', // Teal
  '#42A5F5', // Blue
  '#66BB6A', // Green
  '#AB47BC', // Purple
  '#FF7043', // Orange
  '#EF5350', // Red
  '#FFCA28', // Yellow
  '#26C6DA', // Cyan
];

export const CreateSubjectDialog = ({ 
  open, 
  onOpenChange, 
  onSubjectCreated 
}: CreateSubjectDialogProps) => {
  const { user } = useAuth();
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [selectedColor, setSelectedColor] = useState(subjectColors[0]);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!name.trim()) {
      toast.error('Subject name is required');
      return;
    }

    setLoading(true);
    
    try {
      // Check if user is authenticated
      if (!user) {
        toast.error('Please sign in to create subjects');
        return;
      }

      const { data, error } = await supabase
        .from('subjects')
        .insert({
          name: name.trim(),
          description: description.trim() || null,
          color: selectedColor,
          user_id: user.id
        })
        .select()
        .single();

      if (error) throw error;

      toast.success('Subject created successfully!');
      onSubjectCreated(data);
      
      // Reset form
      setName('');
      setDescription('');
      setSelectedColor(subjectColors[0]);
    } catch (error) {
      console.error('Error creating subject:', error);
      toast.error('Failed to create subject');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-[85vw] max-w-sm mx-auto bg-background/80 backdrop-blur-[30px] border border-black/20 rounded-xl">
        <DialogHeader className="sr-only">
          <DialogTitle>Create New Subject</DialogTitle>
        </DialogHeader>
        <div className="p-3 space-y-3">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 bg-primary rounded-lg flex items-center justify-center">
              <Plus className="w-3 h-3 text-primary-foreground" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-foreground">Create Subject</h3>
              <p className="text-sm text-muted-foreground">Add a new study subject</p>
            </div>
          </div>
          
          <form onSubmit={handleSubmit} className="space-y-2.5">
            <div className="space-y-1">
              <Label htmlFor="name" className="text-xs font-medium text-muted-foreground">Subject Name</Label>
              <Input
                id="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Physics, Chemistry..."
                className="h-7 text-sm border-[0.5px]"
                disabled={loading}
              />
            </div>

            <div className="space-y-1">
              <Label htmlFor="description" className="text-xs font-medium text-muted-foreground">Description</Label>
              <Textarea
                id="description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Optional description..."
                className="h-12 text-sm resize-none border-[0.5px]"
                disabled={loading}
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-medium text-muted-foreground">Color</Label>
              <div className="flex gap-1.5 justify-center flex-wrap max-w-[200px] mx-auto">
                {subjectColors.map((color) => (
                  <button
                    key={color}
                    type="button"
                    onClick={() => setSelectedColor(color)}
                    disabled={loading}
                    className={`w-6 h-6 md:w-10 md:h-10 rounded-full border transition-all ${
                      selectedColor === color 
                        ? 'border-2 border-foreground ring-1 ring-offset-1 ring-foreground/20' 
                        : 'border border-muted-foreground/20 hover:border-muted-foreground/50'
                    }`}
                    style={{ backgroundColor: color }}
                  />
                ))}
              </div>
            </div>

            <div className="flex gap-2 pt-1">
              <Button 
                type="button" 
                variant="outline" 
                onClick={() => onOpenChange(false)}
                disabled={loading}
                className="flex-1 h-7 text-xs"
              >
                Cancel
              </Button>
              <Button type="submit" disabled={loading} className="flex-1 h-7 text-xs border border-green-500">
                {loading ? 'Creating...' : 'Create'}
              </Button>
            </div>
          </form>
        </div>
      </DialogContent>
    </Dialog>
  );
};
