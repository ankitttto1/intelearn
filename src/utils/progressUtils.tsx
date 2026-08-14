import { Brain, BookOpen, FileText, MessageSquare, Clock } from "lucide-react";
import { RecentActivity } from "@/hooks/useProgressData";
import { ReactElement } from "react";

export const getActivityIcon = (type: RecentActivity['type']): ReactElement => {
  switch (type) {
    case 'topic_studied':
      return <Brain className="w-4 h-4 text-green-500" />;
    case 'subject_created':
      return <BookOpen className="w-4 h-4 text-blue-500" />;
    case 'document_uploaded':
      return <FileText className="w-4 h-4 text-primary" />;
    case 'chat_session':
      return <MessageSquare className="w-4 h-4 text-purple-500" />;
    default:
      return <Clock className="w-4 h-4 text-muted-foreground" />;
  }
};

export const formatTimeAgo = (timestamp: string): string => {
  const now = new Date();
  const time = new Date(timestamp);
  const diffInHours = Math.floor((now.getTime() - time.getTime()) / (1000 * 60 * 60));
  
  if (diffInHours < 1) return 'Just now';
  if (diffInHours < 24) return `${diffInHours}h ago`;
  const diffInDays = Math.floor(diffInHours / 24);
  if (diffInDays < 7) return `${diffInDays}d ago`;
  const diffInWeeks = Math.floor(diffInDays / 7);
  return `${diffInWeeks}w ago`;
};
