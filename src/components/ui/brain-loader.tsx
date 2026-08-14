import React from 'react';
import { useTheme } from '@/hooks/useTheme';

interface BrainLoaderProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export const BrainLoader: React.FC<BrainLoaderProps> = ({ size = 'md', className = '' }) => {
  const { theme } = useTheme();
  
  const getSizeProps = () => {
    switch (size) {
      case 'sm':
        return { width: 20, fontSize: 20 };
      case 'lg':
        return { width: 45, fontSize: 45 };
      default:
        return { width: 32, fontSize: 32 };
    }
  };

  const { width, fontSize } = getSizeProps();
  
  // Determine current theme - check if dark mode is active
  const isDark = document.documentElement.classList.contains('dark') || 
    (theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches) ||
    theme === 'dark';
  
  const shadowColor = isDark ? '#ccc' : '#9ca3af';

  const styles = `
    .brain-loader {
      width: ${width}px;
      aspect-ratio: 1;
      display: grid;
      transform: translateY(100%);
    }
    .brain-loader::before,
    .brain-loader::after {
      content: "";
      grid-area: 1/1;
      transform-origin: bottom;
      position: relative;
    }
    .brain-loader::before {
      content: '🧠';
      font-size: ${fontSize}px;
      line-height: 1;
      text-align: center;
      transform: scaleY(0.65);
      top: 0;
      animation: 
        brain-bounce-1 2s cubic-bezier(0,400,1,400) infinite, 
        brain-bounce-2 2s ease infinite;
    }
    .brain-loader::after {
      background: ${shadowColor};
      border-radius: 50%;
      filter: blur(8px);
      transform: scaleY(0.3) translate(0px,0px);
      left: 0;
      animation: brain-bounce-3 2s cubic-bezier(0,400,1,400) infinite;
    }
    @keyframes brain-bounce-1 {
      100% {top:-0.2px}
    }
    @keyframes brain-bounce-2 {
      4%,96% {transform: scaleY(1)}
    }
    @keyframes brain-bounce-3 {
      100% {transform: scaleY(0.3) translate(0.1px,-0.1px)}
    }
  `;

  return (
    <div className={className}>
      <style>{styles}</style>
      <div className="brain-loader"></div>
    </div>
  );
};
