import { useState, useEffect, useRef } from 'react';

interface TypingAnimationProps {
  text: string;
  speed?: number;
  onComplete?: () => void;
  children: (displayText: string, isComplete: boolean) => React.ReactNode;
}

export const TypingAnimation = ({ 
  text, 
  speed = 8, 
  onComplete, 
  children 
}: TypingAnimationProps) => {
  const [displayText, setDisplayText] = useState('');
  const [isComplete, setIsComplete] = useState(false);
  const timeoutRef = useRef<number | null>(null);

  useEffect(() => {
    // Reset state for each new text
    setDisplayText('');
    setIsComplete(false);

    if (!text) {
      setIsComplete(true);
      return;
    }

    // Grapheme-safe segmentation (avoids splitting emojis/complex scripts)
    let segments: string[];
    try {
      // @ts-ignore - Segmenter may not be typed in some TS configs
      const seg = (typeof Intl !== 'undefined' && (Intl as any).Segmenter)
        // @ts-ignore
        ? Array.from(new (Intl as any).Segmenter(undefined, { granularity: 'grapheme' }).segment(text), (s: any) => s.segment)
        : Array.from(text);
      segments = seg;
    } catch {
      segments = Array.from(text);
    }

    let index = 0;
    const tick = () => {
      if (index < segments.length) {
        // Natural, ChatGPT-like streaming with larger chunks for faster speed
        const chunk = Math.random() > 0.7 ? 3 + Math.floor(Math.random() * 3) : 2;
        index = Math.min(index + chunk, segments.length);
        setDisplayText(segments.slice(0, index).join(''));

        // Faster pace with minimal jitter
        const base = Math.max(5, speed);
        const jitter = base * 0.2 * (Math.random() - 0.5); // ±10%
        const delay = Math.max(5, base + jitter);
        if (timeoutRef.current) clearTimeout(timeoutRef.current);
        timeoutRef.current = window.setTimeout(tick, delay);
      } else {
        setIsComplete(true);
        if (timeoutRef.current) {
          clearTimeout(timeoutRef.current);
          timeoutRef.current = null;
        }
        onComplete?.();
      }
    };

    tick();

    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
        timeoutRef.current = null;
      }
    };
  }, [text, speed, onComplete]);

  if (!text) {
    return <>{children('', true)}</>;
  }

  return (
    <div className="animate-fade-in">
      {children(displayText, isComplete)}
    </div>
  );
};
