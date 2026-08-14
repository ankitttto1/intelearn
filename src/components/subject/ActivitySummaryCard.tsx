import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { FileText, Brain } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

interface Document {
  id: string;
  name: string;
  type: string;
  file_size: number;
  created_at: string;
  analysis_status?: string;
}

interface ActivitySummaryCardProps {
  subjectId: string;
}

export const ActivitySummaryCard = ({ subjectId }: ActivitySummaryCardProps) => {
  const [recentDocs, setRecentDocs] = useState<Document[]>([]);
  const [recentTopics, setRecentTopics] = useState<any[]>([]);

  useEffect(() => {
    const fetchRecentActivity = async () => {
      try {
        // Fetch recent documents
        const { data: docs } = await supabase
          .from('documents')
          .select('*')
          .eq('subject_id', subjectId)
          .order('created_at', { ascending: false })
          .limit(2);

        // Fetch recent topics
        const { data: topics } = await supabase
          .from('topics')
          .select('*')
          .eq('subject_id', subjectId)
          .order('created_at', { ascending: false })
          .limit(2);

        setRecentDocs(docs || []);
        setRecentTopics(topics || []);
      } catch (error) {
        console.error('Error fetching recent activity:', error);
      }
    };

    fetchRecentActivity();
  }, [subjectId]);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg sm:text-xl">Recent Activity</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {recentDocs.map((doc) => (
            <div key={doc.id} className="flex items-center gap-3">
              <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center">
                <FileText className="w-4 h-4 text-primary" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium">Uploaded {doc.name}</p>
                <p className="text-xs text-muted-foreground">
                  {new Date(doc.created_at).toLocaleDateString()}
                </p>
              </div>
            </div>
          ))}
          {recentTopics.map((topic) => (
            <div key={topic.id} className="flex items-center gap-3">
              <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center">
                <Brain className="w-4 h-4 text-primary" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium">Topic: {topic.name}</p>
                <p className="text-xs text-muted-foreground">
                  Frequency: {topic.frequency_count} | Score: {topic.importance_score}
                </p>
              </div>
            </div>
          ))}
          {recentDocs.length === 0 && recentTopics.length === 0 && (
            <div className="text-center py-4">
              <p className="text-sm text-muted-foreground">No recent activity</p>
              <p className="text-xs text-muted-foreground mt-1">
                Upload documents and start analyzing to see activity here
              </p>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
};
