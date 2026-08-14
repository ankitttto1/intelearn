import { useState } from "react";
import { Download, Image, FileText, Eye, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { toast } from "sonner";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { motion } from "framer-motion";

interface FileMessageProps {
  fileName: string;
  fileUrl: string;
  fileType: string;
  fileSize: number;
  userName: string;
  timestamp: string;
  isOwn: boolean;
}

export const FileMessage = ({
  fileName,
  fileUrl,
  fileType,
  fileSize,
  userName,
  timestamp,
  isOwn
}: FileMessageProps) => {
  const [showPreview, setShowPreview] = useState(false);
  const [imageError, setImageError] = useState(false);

  const isImage = fileType.startsWith('image/');
  const isPDF = fileType === 'application/pdf';

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const handleDownload = async () => {
    try {
      // For mobile and better compatibility
      const link = document.createElement('a');
      link.href = fileUrl;
      link.download = fileName;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      
      // For IE/Edge compatibility
      if ((window.navigator as any).msSaveOrOpenBlob) {
        const response = await fetch(fileUrl);
        const blob = await response.blob();
        (window.navigator as any).msSaveOrOpenBlob(blob, fileName);
      } else {
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      }
      
      toast.success('Download started!');
    } catch (error) {
      console.error('Download error:', error);
      // Fallback: open in new tab
      window.open(fileUrl, '_blank');
      toast.info('File opened in new tab');
    }
  };

  const handlePreview = () => {
    if (isImage || isPDF) {
      setShowPreview(true);
    }
  };

  const FileIcon = () => {
    if (isImage) return <Image className="w-4 h-4 sm:w-5 sm:h-5" />;
    if (isPDF) return <FileText className="w-4 h-4 sm:w-5 sm:h-5" />;
    return <FileText className="w-4 h-4 sm:w-5 sm:h-5" />;
  };

  const userInitials = userName.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);

  return (
    <>
      <motion.div 
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className={`flex gap-3 mb-4 ${isOwn ? 'justify-end' : 'justify-start'}`}
      >
        {!isOwn && (
          <Avatar className="w-9 h-9 flex-shrink-0 shadow-sm">
            <AvatarFallback className="text-xs bg-muted">{userInitials}</AvatarFallback>
          </Avatar>
        )}
        
        <div className={`flex flex-col ${isOwn ? 'items-end' : 'items-start'} w-full max-w-[85%] sm:max-w-[75%] md:max-w-[65%]`}>
          {!isOwn && (
            <p className="text-xs font-medium text-muted-foreground mb-1.5 px-1">
              {userName}
            </p>
          )}
          
          <div className={`rounded-2xl overflow-hidden shadow-md w-full ${
            isOwn 
              ? 'bg-primary text-primary-foreground rounded-tr-sm' 
              : 'bg-muted/50 text-foreground rounded-tl-sm border border-border/50'
          }`}>
            {/* File Preview */}
            {isImage && !imageError && (
              <div className="cursor-pointer" onClick={handlePreview}>
                <img
                  src={fileUrl}
                  alt={fileName}
                  className="w-full max-h-64 object-cover"
                  onError={() => setImageError(true)}
                  loading="lazy"
                />
              </div>
            )}
            
            {/* File Info */}
            <div className="px-3 py-2.5 sm:px-4 sm:py-3">
              <div className="flex items-center gap-2 sm:gap-3">
                <div className={`p-2 sm:p-2.5 rounded-xl flex-shrink-0 ${
                  isOwn ? 'bg-primary-foreground/15' : 'bg-background/60'
                }`}>
                  <FileIcon />
                </div>
                
                <div className="flex-1 min-w-0 overflow-hidden">
                  <p className="text-sm sm:text-[15px] font-medium truncate">
                    {fileName}
                  </p>
                  <p className={`text-xs mt-0.5 ${
                    isOwn ? 'text-primary-foreground/70' : 'text-muted-foreground'
                  }`}>
                    {formatFileSize(fileSize)}
                  </p>
                </div>
                
                <div className="flex gap-0.5 sm:gap-1 flex-shrink-0">
                  {(isImage || isPDF) && (
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={handlePreview}
                      className={`h-8 w-8 sm:h-9 sm:w-9 rounded-full ${
                        isOwn 
                          ? 'text-primary-foreground/80 hover:text-primary-foreground hover:bg-primary-foreground/20' 
                          : 'text-muted-foreground hover:text-foreground hover:bg-background/80'
                      }`}
                      title="Preview"
                    >
                      <Eye className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                    </Button>
                  )}
                  
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={handleDownload}
                    className={`h-8 w-8 sm:h-9 sm:w-9 rounded-full ${
                      isOwn 
                        ? 'text-primary-foreground/80 hover:text-primary-foreground hover:bg-primary-foreground/20' 
                        : 'text-muted-foreground hover:text-foreground hover:bg-background/80'
                    }`}
                    title="Download"
                  >
                    <Download className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                  </Button>
                </div>
              </div>
              
              <p className={`text-[11px] mt-2 ${
                isOwn ? 'text-primary-foreground/70' : 'text-muted-foreground'
              }`}>
                {timestamp}
              </p>
            </div>
          </div>
        </div>
        
        {isOwn && (
          <Avatar className="w-9 h-9 flex-shrink-0 shadow-sm">
            <AvatarFallback className="text-xs bg-primary/20">{userInitials}</AvatarFallback>
          </Avatar>
        )}
      </motion.div>

      {/* Preview Dialog - Mobile Responsive */}
      <Dialog open={showPreview} onOpenChange={setShowPreview}>
        <DialogContent className="w-[90vw] max-w-4xl max-h-[90vh] mx-auto bg-background/80 backdrop-blur-[30px] border border-white/10 rounded-xl shadow-2xl p-0">
          <DialogHeader className="px-4 sm:px-6 py-3 sm:py-4 border-b">
            <div className="flex items-center justify-between">
              <DialogTitle className="text-base sm:text-lg font-semibold truncate pr-2">
                {fileName}
              </DialogTitle>
              <div className="flex gap-1 sm:gap-2 flex-shrink-0">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleDownload}
                  className="flex items-center gap-1 sm:gap-2 text-xs sm:text-sm"
                >
                  <Download className="w-3 h-3 sm:w-4 sm:h-4" />
                  <span className="hidden sm:inline">Download</span>
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setShowPreview(false)}
                  className="h-8 w-8 sm:h-10 sm:w-10"
                >
                  <X className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </DialogHeader>
          
          <div className="p-3 sm:p-6 overflow-auto">
            {isImage && (
              <img
                src={fileUrl}
                alt={fileName}
                className="w-full h-auto max-h-[60vh] sm:max-h-[70vh] object-contain rounded-lg"
              />
            )}
            
            {isPDF && (
              <div className="flex flex-col items-center justify-center h-[60vh] sm:h-[70vh] gap-4">
                <FileText className="w-16 h-16 text-muted-foreground" />
                <p className="text-muted-foreground text-center px-4">
                  PDF preview in browser. Click the button below to open.
                </p>
                <Button
                  onClick={() => window.open(fileUrl, '_blank', 'noopener,noreferrer')}
                  className="gap-2"
                >
                  <Eye className="w-4 h-4" />
                  Open PDF in New Tab
                </Button>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
};