import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Trash2 } from "lucide-react";
import { useState } from "react";

interface DeleteSubjectDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  subjectId: string;
  subjectName: string;
  onSubjectDeleted: () => void;
}

export const DeleteSubjectDialog = ({
  open,
  onOpenChange,
  subjectId,
  subjectName,
  onSubjectDeleted
}: DeleteSubjectDialogProps) => {
  const [isDeleting, setIsDeleting] = useState(false);

  const handleDelete = async () => {
    setIsDeleting(true);
    try {
      // First delete all related topics
      const { error: topicsError } = await supabase
        .from('topics')
        .delete()
        .eq('subject_id', subjectId);

      if (topicsError) {
        console.error('Error deleting topics:', topicsError);
      }

      // Delete all related documents
      const { error: documentsError } = await supabase
        .from('documents')
        .delete()
        .eq('subject_id', subjectId);

      if (documentsError) {
        console.error('Error deleting documents:', documentsError);
      }

      // Finally delete the subject
      const { error: subjectError } = await supabase
        .from('subjects')
        .delete()
        .eq('id', subjectId);

      if (subjectError) throw subjectError;

      toast.success('Subject deleted successfully');
      onSubjectDeleted();
      onOpenChange(false);
    } catch (error) {
      console.error('Error deleting subject:', error);
      toast.error('Failed to delete subject');
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-[85vw] max-w-sm mx-auto bg-background/80 backdrop-blur-[30px] border border-black/20 rounded-xl">
        <DialogHeader className="sr-only">
          <DialogTitle>Delete Subject</DialogTitle>
          <DialogDescription>This action cannot be undone</DialogDescription>
        </DialogHeader>
        <div className="p-3 space-y-3">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 bg-destructive rounded-lg flex items-center justify-center">
              <Trash2 className="w-3 h-3 text-destructive-foreground" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-foreground">Delete Subject</h3>
              <p className="text-sm text-muted-foreground">This action cannot be undone</p>
            </div>
          </div>
          
          <p className="text-sm text-muted-foreground">
            Are you sure you want to delete "{subjectName}"? All related content will be permanently removed.
          </p>
          
          <div className="flex gap-2 pt-1">
            <Button 
              variant="outline" 
              onClick={() => onOpenChange(false)}
              disabled={isDeleting}
              className="flex-1 h-7 text-xs"
            >
              Cancel
            </Button>
            <Button
              onClick={handleDelete}
              disabled={isDeleting}
              className="flex-1 h-7 text-xs bg-destructive text-destructive-foreground hover:bg-destructive/90 border border-red-500"
            >
              {isDeleting ? 'Deleting...' : 'Delete'}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
