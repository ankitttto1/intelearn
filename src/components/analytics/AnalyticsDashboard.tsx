import React, { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { AlertCircle, CheckCircle } from 'lucide-react';
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { AnalyticsOverviewCards } from './AnalyticsOverviewCards';
import { TopicPerformanceChart } from './TopicPerformanceChart';

interface AnalyticsDashboardProps {
  subjectId: string;
}

interface AnalyticsData {
  totalTopics: number;
  totalQuestions: number;
  matchedQuestions: number;
  averageConfidence: number;
  topicCoverage: Array<{
    name: string;
    questionCount: number;
    averageConfidence: number;
    coverage: number;
  }>;
  confidenceDistribution: Array<{
    range: string;
    count: number;
    percentage: number;
  }>;
  unmatchedTopics: string[];
  topPerformingTopics: Array<{
    name: string;
    confidence: number;
    questions: number;
  }>;
}

export const AnalyticsDashboard: React.FC<AnalyticsDashboardProps> = ({ subjectId }) => {
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAnalytics();
  }, [subjectId]);

  const fetchAnalytics = async () => {
    setLoading(true);
    try {
      // Fetch topics
      const { data: topics, error: topicsError } = await supabase
        .from('topics')
        .select('id, name, frequency_count')
        .eq('subject_id', subjectId);

      if (topicsError) throw topicsError;

      // Fetch questions
      const { data: questions, error: questionsError } = await supabase
        .from('pyq_questions')
        .select('id')
        .eq('subject_id', subjectId);

      if (questionsError) throw questionsError;

      // Fetch topic-question matches with confidence scores
      const { data: matches, error: matchesError } = await supabase
        .from('topic_question_matches')
        .select('topic_id, question_id, similarity')
        .eq('subject_id', subjectId)
        .eq('matched', true);

      if (matchesError) throw matchesError;

      // Process data
      const topicMap = new Map(topics?.map(t => [t.id, t]) || []);
      const matchesByTopic = new Map();
      let totalConfidence = 0;
      let confidenceCount = 0;

      matches?.forEach(match => {
        const topicId = match.topic_id;
        if (!matchesByTopic.has(topicId)) {
          matchesByTopic.set(topicId, []);
        }
        matchesByTopic.get(topicId).push(match);
        totalConfidence += match.similarity;
        confidenceCount++;
      });

      // Calculate topic coverage
      const topicCoverage = topics?.map(topic => {
        const topicMatches = matchesByTopic.get(topic.id) || [];
        const avgConfidence = topicMatches.length > 0 
          ? topicMatches.reduce((sum, m) => sum + m.similarity, 0) / topicMatches.length 
          : 0;
        
        return {
          name: topic.name,
          questionCount: topicMatches.length,
          averageConfidence: avgConfidence,
          coverage: (topicMatches.length / (questions?.length || 1)) * 100
        };
      }) || [];

      // Calculate confidence distribution
      const confidenceRanges = [
        { range: '90-100%', min: 0.9, max: 1.0 },
        { range: '80-89%', min: 0.8, max: 0.89 },
        { range: '70-79%', min: 0.7, max: 0.79 },
        { range: '60-69%', min: 0.6, max: 0.69 },
        { range: '50-59%', min: 0.5, max: 0.59 },
        { range: 'Below 50%', min: 0, max: 0.49 }
      ];

      const confidenceDistribution = confidenceRanges.map(range => {
        const count = matches?.filter(m => 
          m.similarity >= range.min && m.similarity <= range.max
        ).length || 0;
        
        return {
          range: range.range,
          count,
          percentage: (count / (matches?.length || 1)) * 100
        };
      }).filter(d => d.count > 0);

      // Find unmatched topics
      const matchedTopicIds = new Set(matches?.map(m => m.topic_id) || []);
      const unmatchedTopics = topics?.filter(t => !matchedTopicIds.has(t.id)).map(t => t.name) || [];

      // Top performing topics
      const topPerformingTopics = topicCoverage
        .filter(tc => tc.questionCount > 0)
        .sort((a, b) => b.averageConfidence - a.averageConfidence)
        .slice(0, 5)
        .map(tc => ({
          name: tc.name,
          confidence: tc.averageConfidence,
          questions: tc.questionCount
        }));

      setAnalytics({
        totalTopics: topics?.length || 0,
        totalQuestions: questions?.length || 0,
        matchedQuestions: new Set(matches?.map(m => m.question_id) || []).size,
        averageConfidence: confidenceCount > 0 ? totalConfidence / confidenceCount : 0,
        topicCoverage,
        confidenceDistribution,
        unmatchedTopics,
        topPerformingTopics
      });

    } catch (error) {
      console.error('Error fetching analytics:', error);
      toast.error('Failed to load analytics');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="grid gap-6">
        {[1, 2, 3, 4].map(i => (
          <Card key={i} className="animate-pulse">
            <div className="h-48 bg-muted/50 rounded-lg"></div>
          </Card>
        ))}
      </div>
    );
  }

  if (!analytics) return null;

  const coveragePercentage = (analytics.matchedQuestions / analytics.totalQuestions) * 100;
  const confidenceColors = ['hsl(var(--chart-1))', 'hsl(var(--chart-2))', 'hsl(var(--chart-3))', 'hsl(var(--chart-4))', 'hsl(var(--chart-5))'];

  return (
    <div className="space-y-6">
      {/* Overview Cards */}
      <AnalyticsOverviewCards
        totalTopics={analytics.totalTopics}
        totalQuestions={analytics.totalQuestions}
        matchedQuestions={analytics.matchedQuestions}
        averageConfidence={analytics.averageConfidence}
      />

      {/* Coverage Progress */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CheckCircle className="w-5 h-5" />
            Question Coverage Analysis
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div>
              <div className="flex justify-between text-sm mb-2">
                <span>Matched Questions</span>
                <span>{analytics.matchedQuestions} / {analytics.totalQuestions}</span>
              </div>
              <Progress value={coveragePercentage} className="h-3" />
            </div>
            <p className="text-sm text-muted-foreground">
              {analytics.matchedQuestions} questions have been successfully mapped to syllabus topics
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Topic Performance Charts */}
      <TopicPerformanceChart topicCoverage={analytics.topicCoverage} />

      {/* Confidence Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Confidence Distribution</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={analytics.confidenceDistribution}
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="count"
                  label={({ range, percentage }) => `${range}: ${percentage.toFixed(1)}%`}
                >
                  {analytics.confidenceDistribution.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={confidenceColors[index % confidenceColors.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Unmatched Topics Alert */}
        {analytics.unmatchedTopics.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-orange-600">
                <AlertCircle className="w-5 h-5" />
                Topics Without Questions
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground mb-4">
                These syllabus topics don't have matching questions in your dataset:
              </p>
              <div className="space-y-2">
                {analytics.unmatchedTopics.map((topic) => (
                  <Badge key={topic} variant="outline" className="mr-2 mb-2">
                    {topic}
                  </Badge>
                ))}
              </div>
              <p className="text-xs text-muted-foreground mt-4">
                Consider adding more practice questions covering these topics.
              </p>
            </CardContent>
          </Card>
        )}
      </div>

    </div>
  );
};
