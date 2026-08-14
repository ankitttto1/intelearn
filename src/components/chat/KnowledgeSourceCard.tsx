import React from 'react';
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Brain, FileText, HelpCircle, BookOpen } from "lucide-react";

interface KnowledgeSource {
  type: 'topic' | 'question' | 'document';
  title: string;
  subject?: string;
  similarity?: number;
  year?: number;
  preview?: string;
}

interface KnowledgeSourceCardProps {
  sources: KnowledgeSource[];
  totalRelevance?: number;
}

export const KnowledgeSourceCard: React.FC<KnowledgeSourceCardProps> = ({ 
  sources, 
  totalRelevance 
}) => {
  if (!sources || sources.length === 0) return null;

  const getIcon = (type: string) => {
    switch (type) {
      case 'topic':
        return <Brain className="w-3 h-3" />;
      case 'question':
        return <HelpCircle className="w-3 h-3" />;
      case 'document':
        return <FileText className="w-3 h-3" />;
      default:
        return <BookOpen className="w-3 h-3" />;
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'topic':
        return 'bg-blue-50 text-blue-700 border-blue-200';
      case 'question':
        return 'bg-green-50 text-green-700 border-green-200';
      case 'document':
        return 'bg-purple-50 text-purple-700 border-purple-200';
      default:
        return 'bg-gray-50 text-gray-700 border-gray-200';
    }
  };

  return (
    <Card className="bg-muted/30 border-dashed">
      <CardContent className="p-3">
        <div className="flex items-center gap-2 mb-2">
          <Brain className="w-4 h-4 text-primary" />
          <span className="text-sm font-medium text-muted-foreground">
            Knowledge Sources Used
          </span>
          {totalRelevance && (
            <Badge variant="secondary" className="text-xs">
              {Math.round(totalRelevance)}% relevance
            </Badge>
          )}
        </div>
        
        <div className="space-y-2">
          {sources.slice(0, 3).map((source, index) => (
            <div key={index} className="flex items-start gap-2 text-xs">
              <div className={`p-1 rounded-full ${getTypeColor(source.type)}`}>
                {getIcon(source.type)}
              </div>
              <div className="flex-1 min-w-0">
                <div className="font-medium text-foreground truncate">
                  {source.title}
                </div>
                {source.subject && (
                  <div className="text-muted-foreground">
                    {source.subject} {source.year && `(${source.year})`}
                  </div>
                )}
                {source.preview && (
                  <div className="text-muted-foreground mt-1 line-clamp-2">
                    {source.preview}
                  </div>
                )}
              </div>
              {source.similarity && (
                <Badge variant="outline" className="text-xs">
                  {Math.round(source.similarity * 100)}%
                </Badge>
              )}
            </div>
          ))}
          
          {sources.length > 3 && (
            <div className="text-xs text-muted-foreground text-center pt-1 border-t border-dashed">
              + {sources.length - 3} more sources
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
};
