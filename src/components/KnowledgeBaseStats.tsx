import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Brain, FileText, BookOpen, Database, Users, TrendingUp } from 'lucide-react';
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";

interface KnowledgeStats {
  total_subjects: number;
  total_topics: number;
  total_questions: number;
  total_documents: number;
  topics_with_embeddings: number;
  questions_with_embeddings: number;
  subjects_with_data: Array<{
    subject_name: string;
    subject_id: string;
    topics_count: number;
    questions_count: number;
    documents_count: number;
  }>;
}

interface KnowledgeBaseStatsProps {
  className?: string;
}

export const KnowledgeBaseStats: React.FC<KnowledgeBaseStatsProps> = ({ className }) => {
  const { user } = useAuth();
  const [stats, setStats] = useState<KnowledgeStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      fetchKnowledgeStats();
    }
  }, [user]);

  const fetchKnowledgeStats = async () => {
    try {
      if (!user) return;

      // Note: This RPC function may not exist yet in the database
      // For now, we'll use a fallback approach
      const { data, error } = await supabase.rpc('get_user_knowledge_stats' as any, {
        p_user_id: user.id
      });

      if (error) {
        console.error('RPC error:', error);
        return;
      }

      if (data && Array.isArray(data) && data.length > 0) {
        setStats(data[0]);
      }
    } catch (error) {
      console.error('Error fetching knowledge base stats:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <Card className={className}>
        <CardContent className="p-4">
          <div className="animate-pulse space-y-3">
            <div className="h-4 bg-muted rounded w-1/2"></div>
            <div className="grid grid-cols-2 gap-3">
              {[1, 2, 3, 4].map(i => (
                <div key={i} className="h-12 bg-muted rounded"></div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!stats) return null;

  const searchableItems = stats.topics_with_embeddings + stats.questions_with_embeddings;
  const totalItems = stats.total_topics + stats.total_questions;
  const searchCoverage = totalItems > 0 ? (searchableItems / totalItems) * 100 : 0;

  return (
    <Card className={className}>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-base">
          <Database className="w-4 h-4" />
          Your Knowledge Base
        </CardTitle>
        <p className="text-xs text-muted-foreground">
          AI can search across all your uploaded materials
        </p>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Overview Stats */}
        <div className="grid grid-cols-2 gap-3">
          <div className="text-center p-3 bg-primary/5 rounded-lg">
            <div className="text-lg font-bold text-primary">{stats.total_subjects}</div>
            <div className="text-xs text-muted-foreground">Subjects</div>
          </div>
          <div className="text-center p-3 bg-blue-50 dark:bg-blue-950/20 rounded-lg">
            <div className="text-lg font-bold text-blue-600">{searchableItems}</div>
            <div className="text-xs text-blue-600">Searchable Items</div>
          </div>
        </div>

        {/* Detailed Breakdown */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <div className="flex items-center gap-2">
              <Brain className="w-3 h-3 text-primary" />
              <span>Topics</span>
            </div>
            <Badge variant="secondary" className="text-xs">
              {stats.topics_with_embeddings}/{stats.total_topics}
            </Badge>
          </div>
          
          <div className="flex items-center justify-between text-sm">
            <div className="flex items-center gap-2">
              <FileText className="w-3 h-3 text-primary" />
              <span>Questions</span>
            </div>
            <Badge variant="secondary" className="text-xs">
              {stats.questions_with_embeddings}/{stats.total_questions}
            </Badge>
          </div>
          
          <div className="flex items-center justify-between text-sm">
            <div className="flex items-center gap-2">
              <BookOpen className="w-3 h-3 text-primary" />
              <span>Documents</span>
            </div>
            <Badge variant="secondary" className="text-xs">
              {stats.total_documents}
            </Badge>
          </div>
        </div>

        {/* Search Coverage */}
        <div className="pt-2 border-t border-border/50">
          <div className="flex items-center justify-between text-xs mb-2">
            <span className="font-medium">Search Coverage</span>
            <span className="text-primary font-bold">{searchCoverage.toFixed(1)}%</span>
          </div>
          <div className="w-full bg-muted rounded-full h-1.5">
            <div 
              className="bg-primary h-1.5 rounded-full transition-all duration-300" 
              style={{ width: `${searchCoverage}%` }}
            />
          </div>
          <p className="text-xs text-muted-foreground mt-1">
            {searchableItems} items ready for AI search
          </p>
        </div>

        {/* Subject Breakdown */}
        {stats.subjects_with_data && stats.subjects_with_data.length > 0 && (
          <div className="pt-2 border-t border-border/50">
            <div className="text-xs font-medium mb-2 flex items-center gap-1">
              <Users className="w-3 h-3" />
              By Subject
            </div>
            <div className="space-y-1 max-h-24 overflow-y-auto">
              {stats.subjects_with_data.slice(0, 3).map((subject) => (
                <div key={subject.subject_id} className="flex items-center justify-between text-xs">
                  <span className="truncate flex-1 mr-2">{subject.subject_name}</span>
                  <div className="flex items-center gap-1">
                    <Badge variant="outline" className="text-xs px-1 py-0">
                      {subject.topics_count}T
                    </Badge>
                    <Badge variant="outline" className="text-xs px-1 py-0">
                      {subject.questions_count}Q
                    </Badge>
                  </div>
                </div>
              ))}
              {stats.subjects_with_data.length > 3 && (
                <div className="text-xs text-muted-foreground text-center pt-1">
                  +{stats.subjects_with_data.length - 3} more subjects
                </div>
              )}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};
