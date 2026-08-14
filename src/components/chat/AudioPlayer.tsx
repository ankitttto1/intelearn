import React, { useState, useRef, useEffect } from 'react';
import { Volume2, VolumeX, Loader2, Play, Pause } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { logger } from '@/utils/logger';

interface AudioPlayerProps {
  text: string;
  className?: string;
  showOnlyAfterComplete?: boolean;
  isComplete?: boolean;
}

export const AudioPlayer: React.FC<AudioPlayerProps> = ({ 
  text, 
  className, 
  showOnlyAfterComplete = false,
  isComplete = true 
}) => {
  const [isLoading, setIsLoading] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [hasError, setHasError] = useState(false);
  const [featureUnavailable, setFeatureUnavailable] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const generateSpeech = async () => {
    if (isLoading || !text?.trim()) return;
    
    // Check text length and warn user
    const maxLength = 3000;
    if (text.trim().length > maxLength) {
      logger.warn(`🔊 Text is ${text.trim().length} characters, will be truncated to ${maxLength} characters for speech generation`);
    }
    
    setIsLoading(true);
    setHasError(false);
    
    try {
      logger.log('🔊 Starting text-to-speech generation...');
      
      const { data, error } = await supabase.functions.invoke('text-to-speech', {
        body: { text: text.trim() }
      });

      if (error) {
        logger.error('Text-to-Speech error:', error);
        setHasError(true);
        return;
      }

      // Handle feature unavailable response
      if (data?.feature_unavailable) {
        logger.info('🔊 Text-to-Speech feature is currently unavailable');
        toast.info('Text-to-Speech feature is currently unavailable');
        setFeatureUnavailable(true);
        setHasError(true);
        return;
      }

      if (data?.success && data.data?.audioContent) {
        logger.log('✅ Audio content received, creating audio blob...');
        
        // Convert base64 audio to blob and create URL
        const audioBlob = new Blob([
          Uint8Array.from(atob(data.data.audioContent), c => c.charCodeAt(0))
        ], { type: 'audio/wav' });
        
        const url = URL.createObjectURL(audioBlob);
        setAudioUrl(url);
        
        // Create audio element
        const audio = new Audio(url);
        audioRef.current = audio;
        
        audio.addEventListener('ended', () => {
          logger.log('🔊 Audio playback ended');
          setIsPlaying(false);
          setIsPaused(false);
        });

        audio.addEventListener('error', (e) => {
          logger.error('🔊 Audio playback error:', e);
          setIsPlaying(false);
          setIsPaused(false);
          setHasError(true);
        });

        // Auto-play after generation
        try {
          await audio.play();
          setIsPlaying(true);
          setIsPaused(false);
          logger.log('🔊 Audio playback started');
        } catch (playError) {
          logger.error('🔊 Auto-play failed:', playError);
          setHasError(true);
        }
      } else {
        logger.error('🔊 No audio content in response:', data);
        setHasError(true);
      }
    } catch (error: any) {
      logger.error('🔊 Error with Google TTS:', error);
      setHasError(true);
    } finally {
      setIsLoading(false);
    }
  };

  const togglePlayPause = async () => {
    if (!audioRef.current) return;

    try {
      if (isPlaying && !isPaused) {
        // Pause
        audioRef.current.pause();
        setIsPaused(true);
        console.log('🔊 Audio paused');
      } else if (isPaused) {
        // Resume
        await audioRef.current.play();
        setIsPaused(false);
        console.log('🔊 Audio resumed');
      }
    } catch (error) {
      console.error('🔊 Error controlling audio:', error);
      setHasError(true);
    }
  };

  const stopAudio = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      setIsPlaying(false);
      setIsPaused(false);
      console.log('🔊 Audio stopped');
    }
  };

  // Cleanup on unmount
  useEffect(() => {
    const currentAudio = audioRef.current;
    return () => {
      if (audioUrl) {
        URL.revokeObjectURL(audioUrl);
      }
      if (currentAudio) {
        currentAudio.pause();
      }
    };
  }, [audioUrl]);

  // Get button state and styling
  const getButtonState = () => {
    if (isLoading) {
      return {
        icon: <Loader2 className="w-2 h-2 sm:w-2.5 sm:h-2.5 animate-spin" />,
        title: "Generating speech...",
        className: "",
        disabled: true
      };
    }
    
    if (hasError) {
      return {
        icon: <VolumeX className="w-2 h-2 sm:w-2.5 sm:h-2.5" />,
        title: "Speech failed - click to retry",
        className: "",
        disabled: false
      };
    }
    
    if (isPlaying && !isPaused) {
      return {
        icon: <Pause className="w-2 h-2 sm:w-2.5 sm:h-2.5" />,
        title: "Pause speech",
        className: "",
        disabled: false
      };
    }
    
    if (isPlaying && isPaused) {
      return {
        icon: <Play className="w-2 h-2 sm:w-2.5 sm:h-2.5" fill="currentColor" />,
        title: "Resume speech",
        className: "",
        disabled: false
      };
    }
    
    // Default state
    return {
      icon: <Volume2 className="w-2 h-2 sm:w-2.5 sm:h-2.5" />,
      title: "Text to Speech",
      className: "",
      disabled: false
    };
  };

  const handleClick = () => {
    if (hasError) {
      // Reset error state and try again
      setHasError(false);
      generateSpeech();
    } else if (!isPlaying && !isLoading) {
      generateSpeech();
    } else if (isPlaying) {
      togglePlayPause();
    }
  };

  const buttonState = getButtonState();

  // Don't render if feature is unavailable or if we should wait for completion
  if (featureUnavailable || (showOnlyAfterComplete && !isComplete)) {
    return null;
  }

  return (
    <div className={`relative ${className}`}>
      {/* Main Button with Enhanced Visual States */}
       <Button
         variant="ghost"
         size="sm"
         className={`
           h-8 w-8 p-1
           flex-shrink-0 
           transition-all 
           duration-300 
           text-muted-foreground/70 hover:text-foreground
           hover:bg-accent/50 rounded-md
           ${buttonState.className}
          ${isLoading ? 'cursor-wait' : 'cursor-pointer'}
        `}
        onClick={handleClick}
        disabled={buttonState.disabled}
        title={buttonState.title}
      >
        {/* Icon with enhanced animations */}
        <div className="relative flex items-center justify-center w-full h-full">
          {buttonState.icon}
        </div>
      </Button>

    </div>
  );
};
