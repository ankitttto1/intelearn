import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Upload, FileText, X, Loader2, Brain, ExternalLink, Eye, Download } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { useAuth } from "@/hooks/useAuth";
import { AnalysisModal } from "./AnalysisModal";
import { logger } from "@/utils/logger";

import { useGlobalExtractionState } from "@/hooks/useGlobalExtractionState";

interface DocumentUploadProps {
  subjectId: string;
  onAnalysisComplete?: () => void;
  onComplete?: () => Promise<void>;
  onCancel?: () => void;
}

interface UploadedFile {
  file: File;
  name: string;
  size: string;
}

export const DocumentUpload: React.FC<DocumentUploadProps> = ({ 
  subjectId, 
  onAnalysisComplete, 
  onComplete, 
  onCancel
}) => {
  const { user } = useAuth();
  const { startExtraction, stopExtraction } = useGlobalExtractionState();
  const [syllabusFile, setSyllabusFile] = useState<UploadedFile | null>(null);
  const [pyqFiles, setPyqFiles] = useState<UploadedFile[]>([]);
  const [syllabusText, setSyllabusText] = useState('');
  const [pyqText, setPyqText] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisProgress, setAnalysisProgress] = useState(0);
  const [retryCount, setRetryCount] = useState(0);
  const [showRetryOption, setShowRetryOption] = useState(false);
  const [uploadedDocuments, setUploadedDocuments] = useState<any[]>([]);
  const [analysisSessionId, setAnalysisSessionId] = useState<string | null>(null);

  const sanitizeFileName = (fileName: string): string => {
    // Remove file extension temporarily
    const lastDotIndex = fileName.lastIndexOf('.');
    const name = lastDotIndex > 0 ? fileName.substring(0, lastDotIndex) : fileName;
    const extension = lastDotIndex > 0 ? fileName.substring(lastDotIndex) : '';
    
    // Sanitize the name part
    const sanitizedName = name
      .replace(/[^a-zA-Z0-9._-]/g, '_') // Replace invalid characters with underscore
      .replace(/_{2,}/g, '_') // Replace multiple underscores with single underscore
      .replace(/^_+|_+$/g, ''); // Remove leading/trailing underscores
    
    return sanitizedName + extension;
  };

  const fetchDocuments = async () => {
    try {
      const { data, error } = await supabase
        .from('documents')
        .select('*')
        .eq('subject_id', subjectId)
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('Error fetching documents:', error);
      return [];
    }
  };

  useEffect(() => {
    const loadDocuments = async () => {
      const docs = await fetchDocuments();
      setUploadedDocuments(docs);
    };
    if (subjectId) {
      loadDocuments();
    }
  }, [subjectId]);

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const handleDocumentClick = async (doc: any) => {
    try {
      if (doc.file_path === 'semantic_text_input' || doc.file_path === 'semantic_file_upload') {
        toast.info('This document was created from text input and cannot be viewed as a file');
        return;
      }

      const { data, error } = await supabase.storage
        .from('documents')
        .createSignedUrl(doc.file_path, 3600);
      
      if (error) {
        console.error('Error creating signed URL:', error);
        toast.error('Unable to access document');
        return;
      }
      
      if (data?.signedUrl) {
        window.open(data.signedUrl, '_blank');
      } else {
        toast.error('Unable to open document');
      }
    } catch (error) {
      console.error('Error opening document:', error);
      toast.error('Error opening document');
    }
  };

  const handleSyllabusFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (file.type !== 'application/pdf' && !file.type.startsWith('image/')) {
        toast.error('Please select a PDF file or image for syllabus');
        return;
      }
      setSyllabusFile({
        file,
        name: file.name,
        size: formatFileSize(file.size)
      });
    }
  };

  const handlePyqFilesSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    const validFiles = files.filter(file => 
      file.type === 'application/pdf' || file.type.startsWith('image/')
    );
    
    if (validFiles.length !== files.length) {
      toast.error('Please select only PDF files or images for PYQ papers');
      return;
    }

    const newFiles = validFiles.map(file => ({
      file,
      name: file.name,
      size: formatFileSize(file.size)
    }));
    
    setPyqFiles(prev => [...prev, ...newFiles]);
  };

  const removeSyllabusFile = () => {
    setSyllabusFile(null);
  };

  const removePyqFile = (index: number) => {
    setPyqFiles(prev => prev.filter((_, i) => i !== index));
  };

  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const result = reader.result as string;
        resolve(result.split(',')[1]);
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  };

  const analyzeDocuments = async () => {
    logger.log('🔍 Starting analysis with:', {
      syllabusText: syllabusText?.slice(0, 100) + (syllabusText?.length > 100 ? '...' : ''),
      syllabusFile: syllabusFile?.name,
      pyqText: pyqText?.slice(0, 100) + (pyqText?.length > 100 ? '...' : ''),
      pyqFilesCount: pyqFiles.length
    });

    if (!user) {
      toast.error('Please log in to analyze documents');
      return;
    }

    if (!syllabusText && !syllabusFile && pyqFiles.length === 0 && !pyqText) {
      toast.error('Please provide syllabus and PYQ documents to analyze');
      return;
    }

    setIsAnalyzing(true);
    setAnalysisProgress(0);
    setShowRetryOption(false);

    const progressInterval = setInterval(() => {
      setAnalysisProgress(prev => {
        if (prev >= 90) return prev;
        return prev + Math.random() * 15;
      });
    }, 1000);

    try {
      setAnalysisProgress(20);
      let finalSyllabusText = syllabusText;
      let syllabusFileAsBase64: string | null = null;
      let pyqFileAsBase64: string | null = null;
      let pyqTexts: string[] = [];
      let uploadedFiles: { name: string; path: string; type: string }[] = [];
      let pyqFilesAsBase64: { name: string; base64: string; type: string }[] = [];

      logger.log('📝 Processing text inputs:', {
        finalSyllabusText: finalSyllabusText?.length || 0,
        pyqTextLength: pyqText?.length || 0
      });

      if (syllabusFile) {
        const sanitizedFileName = sanitizeFileName(syllabusFile.file.name);
        const fileName = `${Date.now()}_${sanitizedFileName}`;
        const filePath = `${user.id}/${subjectId}/syllabus/${fileName}`;
        
        const { error: uploadError } = await supabase.storage
          .from('documents')
          .upload(filePath, syllabusFile.file);
        
        if (uploadError) {
          console.error('Error uploading syllabus file:', uploadError);
          toast.error('Failed to upload syllabus file');
        } else {
          uploadedFiles.push({
            name: syllabusFile.name,
            path: filePath,
            type: 'syllabus'
          });
          syllabusFileAsBase64 = await fileToBase64(syllabusFile.file);
          
          // Save document record immediately after successful upload
          const { error: saveError } = await supabase
            .from('documents')
            .insert({
              subject_id: subjectId,
              name: syllabusFile.name,
              type: 'syllabus',
              file_path: filePath,
              file_size: syllabusFile.file.size,
              analysis_status: 'pending',
              upload_status: 'completed'
            });
          
          if (saveError) {
            console.error('Error saving syllabus document record:', saveError);
          } else {
            logger.log('✅ Saved syllabus document record to database');
          }
        }
      }

      if (pyqFiles.length > 0) {
        for (const pyqFile of pyqFiles) {
          const sanitizedFileName = sanitizeFileName(pyqFile.file.name);
          const fileName = `${Date.now()}_${sanitizedFileName}`;
          const filePath = `${user.id}/${subjectId}/pyq/${fileName}`;
          
          const { error: uploadError } = await supabase.storage
            .from('documents')
            .upload(filePath, pyqFile.file);
          
          if (uploadError) {
            console.error('Error uploading PYQ file:', uploadError);
            toast.error(`Failed to upload ${pyqFile.name}`);
          } else {
            uploadedFiles.push({
              name: pyqFile.name,
              path: filePath,
              type: 'pyq'
            });
            
            // Save document record immediately after successful upload
            const { error: saveError } = await supabase
              .from('documents')
              .insert({
                subject_id: subjectId,
                name: pyqFile.name,
                type: 'pyq',
                file_path: filePath,
                file_size: pyqFile.file.size,
                analysis_status: 'pending',
                upload_status: 'completed'
              });
            
            if (saveError) {
              console.error('Error saving PYQ document record:', saveError);
            } else {
              logger.log('✅ Saved PYQ document record to database');
            }
          }
        }
        
        // Process ALL PYQ files as base64
        if (pyqFiles.length > 0) {
          for (let i = 0; i < pyqFiles.length; i++) {
            const pyqBase64 = await fileToBase64(pyqFiles[i].file);
            if (pyqBase64) {
              pyqFilesAsBase64.push({
                name: pyqFiles[i].name,
                base64: pyqBase64,
                type: 'pyq'
              });
              if (i === 0) {
                pyqFileAsBase64 = pyqBase64; // Keep first for backward compatibility
              }
            }
          }
        }
      }

      if (pyqText.trim()) {
        pyqTexts.push(pyqText);
        logger.log('✅ PYQ text added to analysis:', pyqText.length + ' characters');
        
        // Save PYQ text as virtual document
        const { error: textSaveError } = await supabase
          .from('documents')
          .insert({
            subject_id: subjectId,
            name: 'PYQ Text Input',
            type: 'pyq',
            file_path: 'semantic_text_input',
            file_size: pyqText.length,
            analysis_status: 'pending',
            upload_status: 'completed'
          });
        
        if (textSaveError) {
          console.error('Error saving PYQ text document record:', textSaveError);
        } else {
          logger.log('✅ Saved PYQ text document record to database');
        }
      }

      // Save syllabus text as virtual document if provided
      if (finalSyllabusText && finalSyllabusText.trim().length > 0) {
        const { error: syllabusSaveError } = await supabase
          .from('documents')
          .insert({
            subject_id: subjectId,
            name: 'Syllabus Text Input',
            type: 'syllabus',
            file_path: 'semantic_text_input',
            file_size: finalSyllabusText.length,
            analysis_status: 'pending',
            upload_status: 'completed'
          });
        
        if (syllabusSaveError) {
          console.error('Error saving syllabus text document record:', syllabusSaveError);
        } else {
          logger.log('✅ Saved syllabus text document record to database');
        }
      }

      setAnalysisProgress(50);

      const { data, error } = await supabase.functions.invoke('analyze-documents', {
        body: {
          subjectId,
          syllabusText: finalSyllabusText,
          syllabusFileAsBase64,
          pyqTexts: pyqTexts.length > 0 ? pyqTexts : null,
          pyqFileAsBase64,
          pyqFilesAsBase64, // Send all PYQ files
          uploadedFiles // Pass uploaded files info to the workflow
        }
      });

      // CONCURRENT PROCESS: Enhanced Question Extraction
      // Trigger when ANY data is available (text or files)
      const hasAnyData = (
        (finalSyllabusText && finalSyllabusText.trim().length > 0) || 
        (pyqText && pyqText.trim().length > 0) ||
        (pyqTexts && pyqTexts.length > 0) ||
        (uploadedFiles && uploadedFiles.length > 0)
      );

      if (hasAnyData) {
        logger.log('🚀 Starting enhanced extraction - data available:', {
          syllabusText: finalSyllabusText?.length || 0,
          pyqText: pyqText?.length || 0,
          pyqTexts: pyqTexts?.length || 0,
          uploadedFiles: uploadedFiles?.length || 0
        });
        
        // Prepare files for enhanced extraction with proper format (PYQ-only)
        let extractionFiles = [];
        
        if (uploadedFiles && uploadedFiles.length > 0) {
          extractionFiles = uploadedFiles
            .filter(file => file.type === 'pyq')
            .map(file => ({
              name: file.name,
              path: file.path,
              type: file.type
              // No mimeType here; let backend detect from base64
            }));
        }

        // Include only PYQ text data as virtual files if available
        if (pyqText && pyqText.trim().length > 0) {
          extractionFiles.push({
            name: 'pyq_text.txt', 
            content: pyqText,
            type: 'pyq',
            mimeType: 'text/plain'
          });
        }

        // Add pyqTexts as separate virtual files
        if (pyqTexts && pyqTexts.length > 0) {
          pyqTexts.forEach((text, index) => {
            if (text && text.trim().length > 0) {
              extractionFiles.push({
                name: `pyq_text_${index + 1}.txt`,
                content: text,
                type: 'pyq',
                mimeType: 'text/plain'
              });
            }
          });
        }

        logger.log(`📚 Enhanced extraction will process ${extractionFiles.length} items (files + text data)`);
        
        // Start global extraction state
        startExtraction(subjectId);
        
        // Run enhanced extraction
        (async () => {
          try {
            let totalSaved = 0;
            for (let i = 0; i < extractionFiles.length; i++) {
              logger.log(`📚 Enhanced extraction: processing ${i + 1}/${extractionFiles.length} -> ${extractionFiles[i].name}`);
              
              const { data: enhancedData, error: enhancedError } = await supabase.functions.invoke('enhanced-question-extraction', {
                body: {
                  subjectId,
                  uploadedFiles: [extractionFiles[i]]
                }
              });

              if (enhancedError) {
                console.error('❌ Enhanced question extraction failed:', extractionFiles[i].name, enhancedError);
                toast.error(`Enhanced extraction failed: ${extractionFiles[i].name}`);
                continue;
              }

              if (enhancedData?.success) {
                logger.log('✅ Enhanced extraction completed for', extractionFiles[i].name, enhancedData);
                const questionsCount = enhancedData?.stats?.questionsStoredInDatabase || 0;
                totalSaved += questionsCount;
              } else {
                logger.warn('⚠️ Enhanced extraction completed but with issues:', extractionFiles[i].name, enhancedData);
              }
            }
            // Removed toast to reduce notification spam during analysis
          } catch (error: any) {
            console.error('❌ Enhanced question extraction error:', error);
            toast.error('Enhanced extraction failed: ' + (error?.message || 'Unknown error'));
          } finally {
            stopExtraction();
          }
        })();
      }

      if (error) {
        console.error('Analysis error:', error);
        if (error.message?.includes('429') || data?.error?.includes('limit')) {
          setShowRetryOption(true);
          throw new Error('Google AI API usage limit reached. This is temporary - please try again in a few minutes or hours depending on your quota reset schedule.');
        }
        throw new Error(data?.error || error.message || 'Document analysis failed. Please try again.');
      }

      // Handle feature unavailable response
      if (data?.feature_unavailable) {
        clearInterval(progressInterval);
        setIsAnalyzing(false);
        setAnalysisProgress(0);
        toast.error(data.message || 'Document Analysis feature is currently unavailable. Please add GEMINI_API_KEY in Settings.', {
          duration: 6000
        });
        return;
      }

      if (!data || !data.success) {
        throw new Error(data?.error || 'Analysis did not complete successfully');
      }

      // Background processing path
      if (data.session_id) {
        setAnalysisProgress(70);
        setAnalysisSessionId(data.session_id);
        // Removed toast to reduce notification spam
        // Kick off the background job processor
        try {
          await supabase.functions.invoke('client-job-trigger', {
            body: { subjectId, batchId: data.session_id, action: 'process' }
          });
        } catch (triggerError) {
          console.warn('Failed to trigger background processor:', triggerError);
        }
        // Keep modal open; AnalysisModal will poll until completion
        return;
      }

      if (data.analysis_complete) {
        setAnalysisProgress(100);
        toast.success(data.message || `Analysis complete! Found ${data.topics?.length || 0} key topics`);
        
        // Update analysis status for all documents related to this subject
        const { error: updateError } = await supabase
          .from('documents')
          .update({ 
            analysis_status: 'completed'
          })
          .eq('subject_id', subjectId)
          .eq('analysis_status', 'pending');
        
        if (updateError) {
          console.error('Error updating document analysis status:', updateError);
        } else {
          console.log('✅ Updated analysis status for all subject documents');
          // Refresh the documents list
          const docs = await fetchDocuments();
          setUploadedDocuments(docs);
        }
        
        // Call completion callback only once
        onAnalysisComplete?.();
        // No need to call onComplete separately as it's the same function
      } else {
        throw new Error('Analysis completed but no topics were generated');
      }

    } catch (error: any) {
      console.error('Error analyzing documents:', error);
      
      if (error.message?.includes('limit') || error.message?.includes('quota')) {
        toast.error(error.message, {
          duration: 8000,
          description: "This is a temporary limitation from Google's AI service. Your quota will reset automatically."
        });
      } else {
        toast.error(error.message || 'Analysis failed. Please try again.');
      }
      setIsAnalyzing(false);
    } finally {
      clearInterval(progressInterval);
      setAnalysisProgress(0);
    }
  };

  const handleRetryAnalysis = () => {
    setRetryCount(prev => prev + 1);
    setShowRetryOption(false);
    analyzeDocuments();
  };

  const hasContent = syllabusText || syllabusFile || pyqFiles.length > 0 || pyqText;

  return (
    <div className="space-y-6">
      {/* Header Section */}
      <div className="text-center mb-8">
        <h2 className="text-2xl sm:text-3xl font-bold text-foreground mb-4">
          Let's analyze your materials
        </h2>
        <p className="text-muted-foreground text-sm sm:text-lg max-w-2xl mx-auto">
          Upload your syllabus and previous year question papers. Our AI will create 
          an interactive mind map to help you study more effectively.
        </p>
      </div>

      {/* Upload Syllabus Section */}
      <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
        <CardHeader className="pb-4">
          <CardTitle className="flex items-center gap-3 text-lg">
            <div className="p-2 rounded-lg bg-primary/10">
              <FileText className="w-5 h-5 text-primary" />
            </div>
            Upload Syllabus
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* File Upload Section */}
          <div className="space-y-3">
            <Label htmlFor="syllabus-file" className="text-sm font-medium">
              Upload Syllabus PDF / Images
            </Label>
            <div className="relative">
              <Input
                id="syllabus-file"
                type="file"
                accept=".pdf,.jpg,.jpeg,.png,.gif,.bmp,.webp"
                onChange={handleSyllabusFileSelect}
                className="file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-medium file:bg-primary file:text-primary-foreground hover:file:bg-primary/90 cursor-pointer"
              />
              <Upload className="absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
            </div>
            
            {syllabusFile && (
              <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg border">
                <div className="flex items-center gap-3">
                  <FileText className="w-4 h-4 text-primary" />
                  <div>
                    <span className="text-sm font-medium">{syllabusFile.name}</span>
                    <span className="text-xs text-muted-foreground ml-2">({syllabusFile.size})</span>
                  </div>
                </div>
                <Button variant="ghost" size="sm" onClick={removeSyllabusFile}>
                  <X className="w-4 h-4" />
                </Button>
              </div>
            )}
          </div>

          {/* Text Input Section */}
          <div className="space-y-3">
            <Label htmlFor="syllabus-text" className="text-sm font-medium">
              Or paste syllabus text
            </Label>
            <Textarea
              id="syllabus-text"
              placeholder="Paste your syllabus content here... (minimum 20 characters required, should contain at least 4 topics)"
              value={syllabusText}
              onChange={(e) => setSyllabusText(e.target.value)}
              rows={6}
              className="min-h-[120px] resize-y bg-background border border-border hover:border-border focus:border-primary/50 transition-colors"
            />
            {syllabusText && syllabusText.length < 20 && (
              <p className="text-sm text-amber-600 mt-1">
                ⚠️ Please provide at least 20 characters of syllabus content (current: {syllabusText.length})
              </p>
            )}
            {syllabusText && syllabusText.length >= 20 && (
              <p className="text-sm text-green-600 mt-1">
                ✅ Good! You have {syllabusText.length} characters of syllabus content. Make sure to include at least 4 different topics.
              </p>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Upload PYQs Section */}
      <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
        <CardHeader className="pb-4">
          <CardTitle className="flex items-center gap-3 text-lg">
            <div className="p-2 rounded-lg bg-primary/10">
              <FileText className="w-5 h-5 text-primary" />
            </div>
            Upload Previous Year Questions (PYQs)
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* File Upload Section */}
          <div className="space-y-3">
            <Label htmlFor="pyq-files" className="text-sm font-medium">
              Upload PYQ PDFs / Images
            </Label>
            <div className="relative">
              <Input
                id="pyq-files"
                type="file"
                accept=".pdf,.jpg,.jpeg,.png,.gif,.bmp,.webp"
                multiple
                onChange={handlePyqFilesSelect}
                className="file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-medium file:bg-primary file:text-primary-foreground hover:file:bg-primary/90 cursor-pointer"
              />
              <Upload className="absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
            </div>
            
            {pyqFiles.length > 0 && (
              <div className="space-y-2">
                {pyqFiles.map((file, index) => (
                  <div key={index} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg border">
                    <div className="flex items-center gap-3">
                      <FileText className="w-4 h-4 text-primary" />
                      <div>
                        <span className="text-sm font-medium">{file.name}</span>
                        <span className="text-xs text-muted-foreground ml-2">({file.size})</span>
                      </div>
                    </div>
                    <Button variant="ghost" size="sm" onClick={() => removePyqFile(index)}>
                      <X className="w-4 h-4" />
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Text Input Section */}
          <div className="space-y-3">
            <Label htmlFor="pyq-text" className="text-sm font-medium">
              Or paste PYQ text
            </Label>
            <Textarea
              id="pyq-text"
              placeholder="Paste your previous year questions here... (optional - helps improve analysis)"
              value={pyqText}
              onChange={(e) => setPyqText(e.target.value)}
              rows={6}
              className="min-h-[120px] resize-y bg-background border border-border hover:border-border focus:border-primary/50 transition-colors"
            />
            {pyqText && pyqText.length > 0 && (
              <p className="text-sm text-blue-600 mt-1">
                ✅ Added {pyqText.length} characters of PYQ content - great for better analysis!
              </p>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Analysis Modal */}
      {isAnalyzing && (
        <AnalysisModal 
          isOpen={isAnalyzing} 
          sessionId={analysisSessionId} 
          subjectId={subjectId}
          onComplete={() => {
            setIsAnalyzing(false);
            setAnalysisSessionId(null);
            onAnalysisComplete?.();
            onComplete?.();
          }} 
        />
      )}

      {/* Uploaded Documents Display */}
      {uploadedDocuments.length > 0 && (
        <Card className="bg-gradient-to-br from-background to-secondary/5">
          <CardHeader className="pb-4">
            <CardTitle className="flex items-center gap-2 text-lg">
              <div className="p-2 rounded-lg bg-primary/10">
                <FileText className="w-5 h-5 text-primary" />
              </div>
              Uploaded Documents
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="grid gap-4">
              {uploadedDocuments.map((doc) => (
                <div 
                  key={doc.id} 
                  className="group relative overflow-hidden rounded-xl border bg-card/50 backdrop-blur-sm transition-all duration-300 hover:shadow-md"
                >
                  <div className="p-4">
                    <div className="flex items-start gap-4">
                      <div className="p-3 rounded-lg bg-primary/10 group-hover:bg-primary/20 transition-colors">
                        <FileText className="w-6 h-6 text-primary" />
                      </div>
                      
                      <div className="flex-1 min-w-0">
                        <h3 className="font-semibold text-base text-card-foreground line-clamp-1">
                          {doc.name}
                        </h3>
                        
                        <div className="flex flex-wrap items-center gap-3 mt-2">
                          <Badge 
                            variant="secondary" 
                            className="text-xs font-medium px-2 py-1"
                          >
                            {doc.type.toUpperCase()}
                          </Badge>
                          
                          <div className="flex items-center gap-1 text-xs text-muted-foreground">
                            <span className="font-medium">{formatFileSize(doc.file_size || 0)}</span>
                          </div>
                          
                          <div className="text-xs text-muted-foreground">
                            {new Date(doc.created_at).toLocaleDateString('en-US', {
                              month: 'short',
                              day: 'numeric',
                              year: 'numeric'
                            })}
                          </div>
                        </div>
                        
                        <div className="flex items-center justify-between mt-3">
                          <Badge 
                            variant={doc.analysis_status === 'completed' ? 'default' : 'secondary'}
                            className="text-xs px-3 py-1"
                          >
                            {doc.analysis_status === 'completed' ? (
                              <>
                                <div className="w-2 h-2 bg-green-500 rounded-full mr-2" />
                                Analyzed
                              </>
                            ) : (
                              <>
                                <div className="w-2 h-2 bg-orange-500 rounded-full mr-2 animate-pulse" />
                                Processing
                              </>
                            )}
                          </Badge>
                          
                          <div className="flex items-center gap-2">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleDocumentClick(doc)}
                              className="h-8 px-3 hover:bg-primary/10"
                            >
                              <Eye className="w-4 h-4 mr-1" />
                              View
                            </Button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
              
              {/* Summary Card */}
              <div className="mt-4 p-4 rounded-xl bg-secondary/10 border-2 border-dashed border-secondary/30">
                <div className="flex items-center justify-center gap-8 text-center">
                  <div>
                    <div className="text-2xl font-bold text-primary">
                      {uploadedDocuments.length}
                    </div>
                    <div className="text-sm text-muted-foreground">
                      Documents
                    </div>
                  </div>
                  <div className="w-px h-8 bg-border" />
                  <div>
                    <div className="text-2xl font-bold text-green-600">
                      {uploadedDocuments.filter(doc => doc.analysis_status === 'completed').length}
                    </div>
                    <div className="text-sm text-muted-foreground">
                      Analyzed
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Analyze Button */}
      <div className="flex justify-center pt-6">
        <div className="flex flex-col items-center gap-4">
          <Button 
            onClick={analyzeDocuments}
            disabled={isAnalyzing || !hasContent}
            size="lg"
            className="px-8 py-3 bg-primary hover:bg-primary/90 text-primary-foreground font-medium border border-black"
          >
            {isAnalyzing ? (
              <>
                <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                Analyzing Documents...
              </>
            ) : (
              <>
                <Brain className="w-5 h-5 mr-2" />
                Analyze Documents
              </>
            )}
          </Button>
          
          {showRetryOption && (
            <div className="text-center space-y-2">
              <p className="text-sm text-muted-foreground">
                API limit reached. You can retry now or wait for quota reset.
              </p>
              <Button 
                onClick={handleRetryAnalysis}
                variant="outline"
                size="sm"
                disabled={isAnalyzing}
              >
                Retry Analysis {retryCount > 0 && `(${retryCount})`}
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
