import React, { useState } from 'react';
import { Copy, Check } from 'lucide-react';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { oneDark, oneLight } from 'react-syntax-highlighter/dist/esm/styles/prism';
import { Button } from './button';
import { toast } from 'sonner';
import { useTheme } from '@/hooks/useTheme';

interface SimpleCodeBlockProps {
  children: string;
  language?: string;
}

export const SimpleCodeBlock: React.FC<SimpleCodeBlockProps> = ({ 
  children, 
  language = 'plaintext' 
}) => {
  const [copied, setCopied] = useState(false);
  const { theme } = useTheme();
  
  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(children);
      setCopied(true);
      toast.success('Code copied!');
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      toast.error('Failed to copy code');
    }
  };

  // Determine appropriate style based on theme
  const codeStyle = theme === 'light' ? oneLight : oneDark;
  
  // Language display mapping
  const languageDisplayNames: Record<string, string> = {
    javascript: 'JavaScript',
    typescript: 'TypeScript',
    python: 'Python',
    java: 'Java',
    cpp: 'C++',
    c: 'C',
    csharp: 'C#',
    php: 'PHP',
    ruby: 'Ruby',
    go: 'Go',
    rust: 'Rust',
    sql: 'SQL',
    html: 'HTML',
    css: 'CSS',
    json: 'JSON',
    xml: 'XML',
    yaml: 'YAML',
    bash: 'Bash',
    shell: 'Shell',
    powershell: 'PowerShell',
    plaintext: 'Text'
  };

  const displayLanguage = languageDisplayNames[language.toLowerCase()] || language;

  return (
    <div className="group relative my-2 sm:my-3 rounded-lg border border-border/50 bg-card/30 backdrop-blur-sm overflow-hidden">
      {/* Compact header */}
      <div className="flex items-center justify-between px-2 sm:px-3 py-1.5 sm:py-2 bg-muted/30 border-b border-border/50">
        <div className="flex items-center gap-1 sm:gap-1.5">
          <div className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-red-500"></div>
          <div className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-yellow-500"></div>
          <div className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-green-500"></div>
          <span className="text-xs font-medium text-muted-foreground ml-1 sm:ml-2">
            {displayLanguage}
          </span>
        </div>
        
        <Button
          variant="ghost"
          size="icon-xs"
          className="opacity-60 group-hover:opacity-100 transition-opacity duration-200 text-muted-foreground hover:text-foreground"
          onClick={handleCopy}
          title="Copy code"
        >
          {copied ? (
            <Check className="w-2 h-2 sm:w-2.5 sm:h-2.5 text-green-500" />
          ) : (
            <Copy className="w-2 h-2 sm:w-2.5 sm:h-2.5" />
          )}
        </Button>
      </div>

      {/* Code content */}
      <div className="relative">
        <SyntaxHighlighter
          language={language}
          style={codeStyle}
          customStyle={{
            margin: 0,
            padding: '8px 12px',
            background: 'transparent',
            fontSize: '12px',
            lineHeight: '1.4',
            borderRadius: 0,
          }}
          codeTagProps={{
            style: {
              fontSize: '12px',
              fontFamily: 'ui-monospace, SFMono-Regular, "SF Mono", Monaco, Consolas, "Liberation Mono", "Courier New", monospace',
            }
          }}
          showLineNumbers={false}
          wrapLines={true}
          wrapLongLines={true}
        >
          {children}
        </SyntaxHighlighter>
      </div>
    </div>
  );
};
