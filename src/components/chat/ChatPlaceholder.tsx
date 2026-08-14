import { useAuth } from "@/hooks/useAuth";

interface ChatPlaceholderProps {
  topicName?: string;
}

export const ChatPlaceholder: React.FC<ChatPlaceholderProps> = ({ topicName }) => {
  const { user } = useAuth();
  
  // Get the display name or fallback to "there"
  const displayName = user?.user_metadata?.full_name || 
                     user?.user_metadata?.name || 
                     user?.email?.split('@')[0] || 
                     "there";

  const greeting = topicName 
    ? `Ready to explore ${topicName}?`
    : `Hello, ${displayName}`;

  return (
    <div className="flex items-center justify-center min-h-[60vh] w-full">
      <div className="text-center px-4">
        <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-primary glow-text">
          {greeting}
        </h2>
        {!topicName && (
          <p className="text-muted-foreground mt-4 text-lg">
            Start a conversation to begin learning
          </p>
        )}
        {topicName && (
          <p className="text-muted-foreground mt-4 text-lg">
            Ask me anything about this topic
          </p>
        )}
      </div>
    </div>
  );
};
