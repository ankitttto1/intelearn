'use client';

import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Check, Copy } from 'lucide-react';
import { HTMLAttributes, useState } from 'react';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { oneDark } from 'react-syntax-highlighter/dist/esm/styles/prism';
import { toast } from 'sonner';

interface CodeBlockProps extends HTMLAttributes<HTMLDivElement> {
  code: string;
  language?: string;
}

interface CodeBlockCopyButtonProps {
  onCopy?: () => void;
  onError?: () => void;
  code?: string;
}

export function CodeBlock({
  code,
  language = 'javascript',
  className,
  children,
  ...props
}: CodeBlockProps) {
  return (
    <div className={cn('relative group', className)} {...props}>
      <div className="overflow-hidden rounded-lg border bg-zinc-950">
        <div className="flex items-center justify-between bg-zinc-800 px-4 py-2">
          <span className="text-xs font-medium text-zinc-400">
            {language}
          </span>
          {children}
        </div>
        <SyntaxHighlighter
          style={oneDark}
          language={language}
          PreTag="div"
          className="!m-0 !bg-zinc-950"
          showLineNumbers={false}
          wrapLines={true}
          wrapLongLines={true}
        >
          {code}
        </SyntaxHighlighter>
      </div>
    </div>
  );
}

export function CodeBlockCopyButton({
  onCopy,
  onError,
  code,
}: CodeBlockCopyButtonProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      // Use the passed code or try to get it from parent element
      let textToCopy = code;
      if (!textToCopy) {
        const codeElement = document.querySelector('.group')?.querySelector('code');
        textToCopy = codeElement?.textContent || '';
      }
      
      await navigator.clipboard.writeText(textToCopy);
      setCopied(true);
      toast.success('Code copied to clipboard!');
      onCopy?.();
      
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      console.error('Failed to copy code:', error);
      toast.error('Failed to copy code');
      onError?.();
    }
  };

  return (
    <Button
      variant="ghost"
      size="sm"
      className="h-8 px-2 text-zinc-400 hover:text-zinc-100"
      onClick={handleCopy}
    >
      {copied ? (
        <Check className="h-4 w-4" />
      ) : (
        <Copy className="h-4 w-4" />
      )}
    </Button>
  );
}
