import { Card, CardContent } from "@/components/ui/card";
import { RoughProgressBar } from "@/components/ui/rough-progress-bar";
import { Brain, FileText, Sparkles, CheckCircle, Clock, AlertCircle, Zap, Target } from "lucide-react";
import { useEffect, useState, useRef } from 'react';
import { supabase } from "@/integrations/supabase/client";
import { logger } from "@/utils/logger";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface AnalysisModalProps {
  isOpen: boolean;
  sessionId: string | null;
  subjectId?: string;
  onComplete?: () => void;
}

interface ProgressData {
  percentage: number;
  completed: number;
  total: number;
  pending: number;
  processing: number;
  failed: number;
  isComplete: boolean;
}

interface JobStatus {
  message: string;
  phase: string;
  currentJob?: {
    batch: number;
    totalBatches: number;
    topics: string;
    topicCount: number;
    processingForSeconds: number;
  };
  mindMapStatus: string;
  finalizationProgress?: number;
}

interface TimingData {
  estimatedRemainingSeconds: number;
  averageJobTime: number;
  totalElapsed: number;
  phaseStartTime: number;
  expectedCompletionTime: string;
}

interface DebugInfo {
  lastResponseTime: string;
  apiCallCount: number;
  progressEndpoint: string;
  lastError?: string;
  rawResponse?: any;
}

export const AnalysisModal = ({ isOpen, sessionId, subjectId, onComplete }: AnalysisModalProps) => {
  const [progress, setProgress] = useState<ProgressData>({
    percentage: 0,
    completed: 0,
    total: 1,
    pending: 0,
    processing: 0,
    failed: 0,
    isComplete: false
  });
  
  const [smoothProgress, setSmoothProgress] = useState(0); // For smooth UI progression
  
  const [status, setStatus] = useState<JobStatus>({
    message: 'Preparing analysis...',
    phase: 'Initializing smart analysis',
    mindMapStatus: 'not_started'
  });
  
  const [timing, setTiming] = useState<TimingData>({
    estimatedRemainingSeconds: 60,
    averageJobTime: 25,
    totalElapsed: 0,
    phaseStartTime: Date.now(),
    expectedCompletionTime: 'Calculating...'
  });

  const [isClosing, setIsClosing] = useState(false);
  const [debugInfo, setDebugInfo] = useState<DebugInfo>({
    lastResponseTime: 'Never',
    apiCallCount: 0,
    progressEndpoint: 'invoke:check-analysis-progress (POST)'
  });

  const hasCompletedRef = useRef(false);
  const [targetProgress, setTargetProgress] = useState(0);

  const computeOverallTarget = (progressData: ProgressData, currentStatus: JobStatus, closing: boolean) => {
    const jobProgress = Math.max(0, progressData.percentage || 0);

    if ((progressData.pending + progressData.processing) === 0 && progressData.completed > 0) {
      if (currentStatus.mindMapStatus === 'completed' || closing) return 100;
      if (currentStatus.mindMapStatus === 'in_progress') return Math.max(jobProgress, 95);
      return Math.max(jobProgress, 85);
    }

    return Math.min(jobProgress, 70);
  };

  // Calculate more accurate timing
  const calculateTiming = (progressData: ProgressData, currentTiming: TimingData) => {
    const now = Date.now();
    const elapsedMs = now - currentTiming.phaseStartTime;
    const elapsedSeconds = Math.floor(elapsedMs / 1000);
    
    let estimatedRemaining = 60;
    let expectedCompletion = 'Calculating...';
    
    // Better estimation based on actual progress
    if (progressData.completed > 0 && progressData.total > 0) {
      const avgTimePerJob = elapsedMs / progressData.completed;
      const remainingJobs = progressData.pending + progressData.processing;
      
      if (remainingJobs > 0) {
        estimatedRemaining = Math.ceil((avgTimePerJob * remainingJobs) / 1000);
        
        // Add buffer for finalization (30-45 seconds)
        const finalizationBuffer = progressData.pending === 0 ? 45 : 0;
        estimatedRemaining += finalizationBuffer;
        
        const completionTime = new Date(now + (estimatedRemaining * 1000));
        expectedCompletion = completionTime.toLocaleTimeString();
      } else {
        // All jobs done, just finalization remaining
        estimatedRemaining = status.mindMapStatus === 'completed' ? 5 : 30;
        expectedCompletion = 'Almost done!';
      }
    }
    
    return {
      estimatedRemainingSeconds: Math.max(5, estimatedRemaining),
      averageJobTime: progressData.completed > 0 ? Math.ceil(elapsedMs / progressData.completed / 1000) : 25,
      totalElapsed: elapsedSeconds,
      phaseStartTime: currentTiming.phaseStartTime,
      expectedCompletionTime: expectedCompletion
    };
  };

  useEffect(() => {
    if (!isOpen || !sessionId) return;

    let pollInterval: NodeJS.Timeout;
    let maxPollCount = 0;
    const MAX_POLLS = 150; // 20+ minutes max
    
    const checkProgress = async () => {
      try {
        // Prevent polling if already completed
        if (hasCompletedRef.current || isClosing) {
          logger.log('🛑 Skipping poll - analysis already completed');
          if (pollInterval) clearInterval(pollInterval);
          return;
        }

        maxPollCount++;
        logger.log(`🔍 Poll #${maxPollCount}: Checking progress for session ${sessionId}`);
        
        // Safety check - prevent infinite polling
        if (maxPollCount > MAX_POLLS) {
          logger.log('⚠️ Max poll count reached, closing modal...');
          clearInterval(pollInterval);
          hasCompletedRef.current = true;
          onComplete?.();
          return;
        }

        // Trigger job processing first if needed
        if (subjectId && !isClosing && !hasCompletedRef.current) {
          try {
            logger.log(`🔄 Triggering job processor for subject ${subjectId}`);
            await supabase.functions.invoke('client-job-trigger', {
              body: { subjectId, batchId: sessionId, action: 'process' }
            });
          } catch (triggerError) {
            logger.log('⚠️ Job trigger failed (non-critical):', triggerError);
          }
        }

        logger.log(`📡 Invoking edge function: check-analysis-progress`);
        
        const { data, error } = await supabase.functions.invoke('check-analysis-progress', {
          body: { session_id: sessionId }
        });
        
        if (error) {
          throw new Error(error.message || 'Function invoke failed');
        }
        logger.log('📊 Raw progress response:', data);
        
        // Update debug info
        setDebugInfo(prev => ({
          ...prev,
          lastResponseTime: new Date().toLocaleTimeString(),
          apiCallCount: prev.apiCallCount + 1,
          rawResponse: data,
          lastError: undefined
        }));
        
        if (data.success) {
          logger.log(`✅ Progress update: ${data.progress.completed}/${data.progress.total} jobs, ${data.progress.percentage}% complete`);
          
          setProgress(data.progress);
          setStatus(data.status);
          // Update target progress for smooth animation
          const newTarget = computeOverallTarget(data.progress, data.status, isClosing);
          setTargetProgress(prev => Math.max(prev, newTarget));
          
          // Update timing with better calculations (use server estimate when available)
          const computedTiming = calculateTiming(data.progress, timing);
          if (data.timing && typeof data.timing.estimatedRemainingSeconds === 'number') {
            const est = Math.max(0, data.timing.estimatedRemainingSeconds);
            const completionTime = new Date(Date.now() + est * 1000).toLocaleTimeString();
            computedTiming.estimatedRemainingSeconds = est;
            computedTiming.expectedCompletionTime = completionTime;
          }
          setTiming(computedTiming);
          
          // CLEAR COMPLETION DETECTION
          const isAnalysisComplete = data.progress.isComplete === true || 
                                    data.workflow?.canClose === true ||
                                    data.status.mindMapStatus === 'completed';
          
          logger.log(`🎯 Completion check: isComplete=${data.progress.isComplete}, canClose=${data.workflow?.canClose}, mindMapStatus=${data.status.mindMapStatus}`);
          
          // Start closing sequence when truly complete (ONLY ONCE)
          if (isAnalysisComplete && !isClosing && !hasCompletedRef.current) {
            logger.log('🎉 Analysis truly complete, starting closure sequence...');
            hasCompletedRef.current = true; // Mark as completed immediately
            setIsClosing(true);
            setTargetProgress(100);
            
            // Stop polling immediately
            if (pollInterval) {
              clearInterval(pollInterval);
              pollInterval = null;
            }
            
            // Show completion for 1.5 seconds, then close
            setTimeout(() => {
              onComplete?.();
            }, 1500);
            
            return;
          }
          
          // Auto-trigger finalization if suggested by workflow (only if not completed)
          if (data.workflow?.shouldTriggerFinalization && subjectId && !isClosing && !hasCompletedRef.current) {
            logger.log('🚀 Auto-triggering finalization as suggested by workflow...');
            
            try {
              const { error: finalizeError } = await supabase.functions.invoke('finalize-background-analysis', {
                body: { 
                  subjectId: subjectId, 
                  batchId: sessionId 
                }
              });
              
              if (!finalizeError) {
                logger.log('✅ Finalization triggered successfully');
              } else {
                logger.log('⚠️ Finalization trigger failed:', finalizeError.message);
              }
            } catch (finalizeError) {
              console.error('Failed to trigger finalization:', finalizeError);
            }
          }
        } else {
          console.error('❌ Progress check failed:', data.error);
          setDebugInfo(prev => ({
            ...prev,
            lastError: data.error
          }));
        }
        
      } catch (error) {
        console.error(`❌ Progress check error (poll #${maxPollCount}):`, error);
        
        setDebugInfo(prev => ({
          ...prev,
          lastError: error.message
        }));
        
        // If too many consecutive errors, close modal
        if (maxPollCount > 10 && error.message.includes('HTTP')) {
          console.log('⚠️ Too many HTTP errors, closing modal...');
          hasCompletedRef.current = true;
          clearInterval(pollInterval);
          onComplete?.();
        }
      }
    };

    // Reset timing and smooth progress
    setTiming(prev => ({ ...prev, phaseStartTime: Date.now() }));
    setSmoothProgress(0);
    setTargetProgress(0);
    
    // Initial check after 1 second to show smooth loading first
    setTimeout(checkProgress, 1000);
    
    // Poll every 12 seconds per spec (10-15s)
    pollInterval = setInterval(checkProgress, 12000);

    return () => {
      if (pollInterval) {
        clearInterval(pollInterval);
        pollInterval = null;
      }
    };
  }, [isOpen, sessionId, subjectId, onComplete, isClosing]);

  // Smoothly animate progress towards target
  useEffect(() => {
    if (targetProgress <= smoothProgress) return;
    const interval = setInterval(() => {
      setSmoothProgress(prev => {
        if (prev >= targetProgress) {
          clearInterval(interval);
          return prev;
        }
        const delta = targetProgress - prev;
        const increment = Math.max(0.5, delta * 0.08); // ease-out
        return Math.min(prev + increment, targetProgress);
      });
    }, 16); // ~60fps
    return () => clearInterval(interval);
  }, [targetProgress]);

  if (!isOpen) return null;

  const getAnalysisIcon = () => {
    if (isClosing || progress.isComplete) {
      return <CheckCircle className="w-8 h-8 text-green-500 animate-pulse" />;
    }
    if (progress.processing > 0) {
      return <Brain className="w-8 h-8 text-primary animate-bounce" />;
    }
    if ((progress.pending + progress.processing) === 0 && progress.completed > 0) {
      return <Zap className="w-8 h-8 text-blue-500 animate-spin" />; // Finalization icon
    }
    if (progress.failed > 0) {
      return <AlertCircle className="w-8 h-8 text-amber-500 animate-pulse" />;
    }
    return <Sparkles className="w-8 h-8 text-primary animate-spin" />;
  };

  const getProgressColor = () => {
    if (progress.failed > 0) return "bg-amber-500";
    if (isClosing || progress.isComplete) return "bg-green-500";
    if ((progress.pending + progress.processing) === 0 && progress.completed > 0) return "bg-blue-500";
    return "bg-primary";
  };

  const getPhaseMessage = () => {
    if (isClosing) return "Analysis Complete! Redirecting...";
    if ((progress.pending + progress.processing) === 0 && progress.completed > 0) {
      return status.mindMapStatus === 'completed' ? "Mind map ready!" : "Generating mind map visualization...";
    }
    return status.phase;
  };

  const getStatusMessage = () => {
    if (isClosing) return "🎉 All done! Your analysis is ready.";
    if ((progress.pending + progress.processing) === 0 && progress.completed > 0) {
      return "Background analysis complete! Creating interactive mind map...";
    }
    return status.message;
  };

  // Calculate overall progress including finalization
  const getOverallProgress = () => {
    const jobProgress = progress.percentage;
    const displayProgress = Math.max(smoothProgress, jobProgress); // Use smooth progress when higher
    
    if ((progress.pending + progress.processing) === 0 && progress.completed > 0) {
      // Jobs done, in finalization phase
      if (status.mindMapStatus === 'completed') return 100;
      if (status.mindMapStatus === 'in_progress') return Math.max(displayProgress, 85);
      return Math.max(displayProgress, 75); // Starting finalization
    }
    
    return Math.min(displayProgress, 70); // Cap job progress at 70% to leave room for finalization
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onComplete?.()}>
      <DialogContent className="w-[85vw] max-w-lg mx-auto glass border border-black/20 rounded-xl">
        <DialogHeader className="sr-only">
          <DialogTitle>
            {isClosing ? 'Analysis Complete!' : 'AI Analysis in Progress'}
          </DialogTitle>
          <DialogDescription>
            {getPhaseMessage()}
          </DialogDescription>
        </DialogHeader>
        <div className="p-6 space-y-4 text-center">
          <div className="w-16 h-16 bg-gradient-to-br from-primary/20 to-primary/10 rounded-xl flex items-center justify-center mx-auto mb-4 border border-black">
            {getAnalysisIcon()}
          </div>
          
          <div className="mb-4">
            <h3 className="text-xl font-bold mb-2 text-foreground">
              {isClosing ? 'Analysis Complete!' : 'AI Analysis in Progress'}
            </h3>
            
          </div>
          
          {/* Overall Progress Bar */}
          <div className="space-y-4">
            <div className="flex items-center justify-between text-sm">
              <span className="font-medium">
                Overall Progress
              </span>
              <span className="text-primary font-bold">{Math.round(smoothProgress)}%</span>
            </div>
            
            <RoughProgressBar 
              progress={smoothProgress} 
              height={12}
              className="transition-all duration-500 ease-out" 
            />
            
            
            {/* Current Job Details */}
            {status.currentJob && !isClosing && (
              <div className="bg-muted/30 rounded-lg p-3 text-left">
                <div className="text-sm font-medium text-foreground mb-1">
                  Processing Batch {status.currentJob.batch} of {status.currentJob.totalBatches}
                </div>
                <div className="text-xs text-muted-foreground mb-1">
                  Topics: {status.currentJob.topics} ({status.currentJob.topicCount} total)
                </div>
                <div className="text-xs text-muted-foreground">
                  Running for {status.currentJob.processingForSeconds}s
                </div>
              </div>
            )}
          </div>
          
          {/* Status Summary */}
          <div className="grid grid-cols-2 gap-4 text-center">
            <div className="p-3 bg-muted/20 rounded-lg">
              <div className="text-lg font-bold text-green-600">{progress.completed}</div>
              <div className="text-xs text-muted-foreground">Completed</div>
            </div>
            <div className="p-3 bg-muted/20 rounded-lg">
              <div className="text-lg font-bold text-blue-600">
                {isClosing ? 0 : (progress.pending + progress.processing)}
              </div>
              <div className="text-xs text-muted-foreground">Remaining</div>
            </div>
          </div>
          
          {/* Enhanced Timing Information */}
          <div className="p-4 bg-muted/30 rounded-lg">
            <div className="flex items-center justify-center gap-2 text-xs text-muted-foreground mb-2">
              <Clock className="w-3 h-3" />
              <span>
                {isClosing 
                  ? 'Analysis completed successfully!' 
                  : `Expected completion: ${timing.expectedCompletionTime}`
                }
              </span>
            </div>
            
            {!isClosing && (
              <>
                <div className="text-xs text-muted-foreground mb-2">
                  Elapsed: {Math.floor(timing.totalElapsed / 60)}m {timing.totalElapsed % 60}s | 
                  ETA: ~{Math.ceil(timing.estimatedRemainingSeconds / 60)} minutes
                </div>
                
                {(progress.pending + progress.processing) === 0 && progress.completed > 0 && (
                  <div className="text-xs text-blue-600 font-medium">
                    🗺️ Generating interactive mind map with {progress.completed} job results...
                  </div>
                )}
                
                {(progress.pending + progress.processing) > 0 && (
                  <div className="text-xs text-muted-foreground">
                    Background processing: Vector search → Exact matching → AI analysis
                  </div>
                )}
              </>
            )}
            
            {progress.failed > 0 && (
              <div className="text-center mt-2 text-amber-600">
                <p className="text-xs">
                  ⚠️ {progress.failed} jobs failed - continuing with available results
                </p>
              </div>
            )}
          </div>

          {/* Debug Information - Only show if there are issues */}
          {debugInfo.lastError && (
            <div className="p-3 bg-red-50 rounded-lg border border-red-200">
              <div className="text-xs text-red-600 font-medium mb-1">Debug Info:</div>
              <div className="text-xs text-red-500">
                Last Error: {debugInfo.lastError}
              </div>
              <div className="text-xs text-muted-foreground">
                API Calls: {debugInfo.apiCallCount} | Last Response: {debugInfo.lastResponseTime}
              </div>
            </div>
          )}

          {/* Phase Indicator */}
          <div className="flex justify-center space-x-4">
            <div className={`flex items-center space-x-1 ${progress.completed > 0 ? 'text-green-500' : 'text-muted-foreground'}`}>
              <Target className="w-3 h-3" />
              <span className="text-xs">Jobs</span>
            </div>
            <div className={`flex items-center space-x-1 ${
              (progress.pending + progress.processing) === 0 && progress.completed > 0 
                ? 'text-blue-500' : 'text-muted-foreground'
            }`}>
              <Brain className="w-3 h-3" />
              <span className="text-xs">Mind Map</span>
            </div>
            <div className={`flex items-center space-x-1 ${isClosing ? 'text-green-500' : 'text-muted-foreground'}`}>
              <CheckCircle className="w-3 h-3" />
              <span className="text-xs">Complete</span>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
