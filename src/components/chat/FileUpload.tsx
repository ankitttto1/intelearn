import { useState, useRef } from "react";
import { Upload, Paperclip, Image, FileText, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";

interface FileUploadProps {
  groupId: string;
  onFileUpload: (file: File, url: string) => void;
  className?: string;
}

export const FileUpload = ({ groupId, onFileUpload, className }: FileUploadProps) => {
  const [isUploading, setIsUploading] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const acceptedTypes = {
    'image/jpeg': '.jpg',
    'image/png': '.png', 
    'image/webp': '.webp',
    'image/gif': '.gif',
    'application/pdf': '.pdf'
  };

  const handleFileSelect = (files: FileList | null) => {
    if (!files || files.length === 0) return;
    
    const file = files[0];
    
    // Validate file type
    if (!Object.keys(acceptedTypes).includes(file.type)) {
      toast.error('Please select an image (JPG, PNG, WebP, GIF) or PDF file');
      return;
    }

    // Validate file size (20MB limit)
    if (file.size > 20 * 1024 * 1024) {
      toast.error('File size must be less than 20MB');
      return;
    }

    uploadFile(file);
  };

  const uploadFile = async (file: File) => {
    setIsUploading(true);
    
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        toast.error('You must be logged in to upload files');
        return;
      }

      // Create file path: userId/groupId/filename
      const fileExt = file.name.split('.').pop();
      const fileName = `${Date.now()}-${Math.random().toString(36).substring(2)}.${fileExt}`;
      const filePath = `${user.id}/${groupId}/${fileName}`;

      // Upload file to storage
      const { error: uploadError, data } = await supabase.storage
        .from('group-files')
        .upload(filePath, file);

      if (uploadError) {
        console.error('Upload error:', uploadError);
        toast.error('Failed to upload file');
        return;
      }

      // Get public URL
      const { data: { publicUrl } } = supabase.storage
        .from('group-files')
        .getPublicUrl(filePath);

      onFileUpload(file, publicUrl);
      toast.success('File uploaded successfully!');
      
    } catch (error) {
      console.error('File upload error:', error);
      toast.error('Failed to upload file');
    } finally {
      setIsUploading(false);
    }
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileSelect(e.dataTransfer.files);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    // Prevent any key events on the file upload button
    e.stopPropagation();
  };

  const openFileDialog = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className={className}>
      <input
        ref={fileInputRef}
        type="file"
        accept={Object.values(acceptedTypes).join(',')}
        onChange={(e) => handleFileSelect(e.target.files)}
        className="hidden"
      />
      
      <Button
        variant="ghost"
        size="icon"
        onClick={openFileDialog}
        onKeyDown={handleKeyDown}
        disabled={isUploading}
        className="h-11 w-11 text-muted-foreground hover:text-foreground transition-colors"
        title="Upload image or PDF"
        type="button"
      >
        {isUploading ? (
          <div className="w-4 h-4 animate-spin rounded-full border-2 border-primary border-t-transparent" />
        ) : (
          <Paperclip className="w-4 h-4" />
        )}
      </Button>

      {/* Drag and Drop Overlay */}
      {dragActive && (
        <div
          className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm flex items-center justify-center"
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
        >
          <Card className="border-dashed border-2 border-primary p-8 max-w-md mx-4">
            <CardContent className="text-center space-y-4">
              <Upload className="w-12 h-12 mx-auto text-primary" />
              <div>
                <h3 className="text-lg font-semibold">Drop your file here</h3>
                <p className="text-sm text-muted-foreground">
                  Images (JPG, PNG, WebP, GIF) or PDF files up to 20MB
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
};