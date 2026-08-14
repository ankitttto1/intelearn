import { Response } from '@/components/ui/shadcn-io/ai/response';

interface EnhancedMessageProps {
  content: string;
}

export const EnhancedMessage = ({ content }: EnhancedMessageProps) => {
  return (
    <div className="prose prose-sm dark:prose-invert max-w-none break-words overflow-wrap-anywhere word-break-break-word text-sm leading-relaxed">
      <Response className="max-w-none">
        {content}
      </Response>
    </div>
  );
};
