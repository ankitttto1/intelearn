import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";

export interface LastStudiedTopic {
  id: string;
  name: string;
  subjectName: string;
  subjectId: string;
  lastStudied: string;
}

export interface PriorityTopic {
  id: string;
  name: string;
  subjectName: string;
  subjectId: string;
  reason: string;
  priority: 'high' | 'medium' | 'low';
}

export function useDashboardData() {
  const { user } = useAuth();
  const [lastStudiedTopic, setLastStudiedTopic] = useState<LastStudiedTopic | null>(null);
  const [priorityTopic, setPriorityTopic] = useState<PriorityTopic | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchDashboardData = async () => {
    try {
      if (!user) return;

      // Get last studied topic from most recent chat session
      const { data: lastChatSession } = await supabase
        .from('chat_sessions')
        .select(`
          id,
          created_at,
          topics!chat_sessions_topic_id_fkey (
            id,
            name,
            subjects!topics_subject_id_fkey (
              id,
              name
            )
          )
        `)
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(1);

      if (lastChatSession?.[0]?.topics) {
        const topic = lastChatSession[0].topics;
        setLastStudiedTopic({
          id: topic.id,
          name: topic.name,
          subjectName: topic.subjects.name,
          subjectId: topic.subjects.id,
          lastStudied: lastChatSession[0].created_at
        });
      }

      // Get priority topic - find topics with frequency > 0 and no chat sessions
      const { data: unstudiedTopics } = await supabase
        .from('topics')
        .select(`
          id,
          name,
          frequency_count,
          created_at,
          subjects!topics_subject_id_fkey (
            id,
            name
          )
        `)
        .eq('user_id', user.id)
        .gt('frequency_count', 0)
        .order('frequency_count', { ascending: false })
        .limit(10);

      if (unstudiedTopics?.length > 0) {
        // Check which topics have no chat sessions
        const topicIds = unstudiedTopics.map(t => t.id);
        const { data: studiedTopicIds } = await supabase
          .from('chat_sessions')
          .select('topic_id')
          .in('topic_id', topicIds)
          .eq('user_id', user.id);

        const studiedIds = new Set(studiedTopicIds?.map(s => s.topic_id) || []);
        const unstudied = unstudiedTopics.filter(t => !studiedIds.has(t.id));

        if (unstudied.length > 0) {
          const topic = unstudied[0];
          setPriorityTopic({
            id: topic.id,
            name: topic.name,
            subjectName: topic.subjects.name,
            subjectId: topic.subjects.id,
            reason: 'Not yet studied',
            priority: 'high'
          });
        }
      }

    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      fetchDashboardData();
    }
  }, [user]);

  return {
    lastStudiedTopic,
    priorityTopic,
    loading,
    refetch: fetchDashboardData
  };
}
