import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { BarChart3, Brain, FileText, MessageSquare } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";

interface StudyProgressCardProps {
  subjectId: string;
  documentsCount: number;
  analysisStatus: 'idle' | 'completed';
}

export const StudyProgressCard = ({ subjectId, documentsCount, analysisStatus }: StudyProgressCardProps) => {
  const { user } = useAuth();
  const [topicsCount, setTopicsCount] = useState(0);
  const [chatSessions, setChatSessions] = useState(0);
  const [studiedTopics, setStudiedTopics] = useState(0);

  useEffect(() => {
    const fetchProgressData = async () => {
      try {
        if (!user) return;
        
        // Fetch topics count (only topics with frequency > 0)
        const { count: topics } = await supabase
          .from('topics')
          .select('*', { count: 'exact', head: true })
          .eq('subject_id', subjectId)
          .gt('frequency_count', 0);

        // Fetch chat sessions for this subject's topics
        const { data: subjectTopics } = await supabase
          .from('topics')
          .select('id')
          .eq('subject_id', subjectId);

        const topicIds = subjectTopics?.map(t => t.id) || [];
        
        const { data: chatSessionsData } = await supabase
          .from('chat_sessions')
          .select('topic_id, created_at')
          .eq('user_id', user.id)
          .in('topic_id', topicIds);

        const uniqueStudiedTopics = new Set(chatSessionsData?.map(cs => cs.topic_id) || []);

        setTopicsCount(topics || 0);
        setChatSessions(chatSessionsData?.length || 0);
        setStudiedTopics(uniqueStudiedTopics.size);
      } catch (error) {
        console.error('Error fetching progress data:', error);
      }
    };

    if (user && subjectId) {
      fetchProgressData();
    }
  }, [subjectId, analysisStatus, user]);

  const overallProgress = topicsCount > 0 ? Math.round((studiedTopics / topicsCount) * 100) : 0;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg sm:text-xl flex items-center gap-2">
          <BarChart3 className="w-5 h-5" />
          Study Progress
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div>
            <div className="flex justify-between text-sm mb-2">
              <span>Overall Progress</span>
              <span className="font-medium">{overallProgress}%</span>
            </div>
            <Progress value={overallProgress} className="w-full border border-black" />
            <p className="text-xs text-muted-foreground mt-1">
              {studiedTopics} of {topicsCount} topics studied
            </p>
          </div>
          
          <div className="grid grid-cols-4 gap-3 text-center">
            <div className="p-3 bg-muted/50 rounded-lg">
              <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-2">
                <FileText className="w-4 h-4 text-primary" />
              </div>
              <div className="text-2xl font-bold text-primary">{documentsCount}</div>
              <div className="text-xs text-muted-foreground">Documents</div>
            </div>
            <div className="p-3 bg-muted/50 rounded-lg">
              <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-2">
                <Brain className="w-4 h-4 text-primary" />
              </div>
              <div className="text-2xl font-bold text-primary">{topicsCount}</div>
              <div className="text-xs text-muted-foreground">Topics</div>
            </div>
            <div className="p-3 bg-muted/50 rounded-lg">
              <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-2">
                <MessageSquare className="w-4 h-4 text-primary" />
              </div>
              <div className="text-2xl font-bold text-primary">{chatSessions}</div>
              <div className="text-xs text-muted-foreground">AI Chats</div>
            </div>
            <div className="p-3 bg-muted/50 rounded-lg">
              <div className="w-8 h-8 bg-green-500/10 rounded-full flex items-center justify-center mx-auto mb-2">
                <BarChart3 className="w-4 h-4 text-green-500" />
              </div>
              <div className="text-2xl font-bold text-green-500">{studiedTopics}</div>
              <div className="text-xs text-muted-foreground">Studied</div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
