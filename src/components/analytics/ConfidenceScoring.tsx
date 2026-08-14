import React, { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Tooltip, Legend } from 'recharts';
import { Target, TrendingUp, AlertCircle, CheckCircle } from 'lucide-react';
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { BlockMath, InlineMath } from 'react-katex';

interface ConfidenceScoringProps {
  subjectId: string;
}

interface ConfidenceMetrics {
  averageConfidence: number;
  highConfidenceMatches: number;
  mediumConfidenceMatches: number;
  lowConfidenceMatches: number;
  totalMatches: number;
  confidenceByTopic: Array<{
    topicName: string;
    averageConfidence: number;
    matchCount: number;
    reliability: 'high' | 'medium' | 'low';
  }>;
  questionConfidenceDistribution: Array<{
    questionId: string;
    questionText: string;
    topicName: string;
    confidence: number;
    year?: number;
  }>;
}

export const ConfidenceScoring: React.FC<ConfidenceScoringProps> = ({ subjectId }) => {
  const [metrics, setMetrics] = useState<ConfidenceMetrics | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchConfidenceMetrics();
  }, [subjectId]);

  const fetchConfidenceMetrics = async () => {
    setLoading(true);
    try {
      // Fetch all topic-question matches with confidence scores
      const { data: matches, error } = await supabase
        .from('topic_question_matches')
        .select('topic_id, question_id, similarity')
        .eq('subject_id', subjectId)
        .eq('matched', true);

      if (error) throw error;

      // Fetch topics separately
      const { data: topics, error: topicsError } = await supabase
        .from('topics')
        .select('id, name')
        .eq('subject_id', subjectId);

      if (topicsError) throw topicsError;

      // Fetch questions separately
      const { data: questions, error: questionsError } = await supabase
        .from('pyq_questions')
        .select('id, question_text, year')
        .eq('subject_id', subjectId);

      if (questionsError) throw questionsError;

      // Create lookup maps
      const topicMap = new Map(topics?.map(t => [t.id, t]) || []);
      const questionMap = new Map(questions?.map(q => [q.id, q]) || []);

      if (!matches || matches.length === 0) {
        setMetrics({
          averageConfidence: 0,
          highConfidenceMatches: 0,
          mediumConfidenceMatches: 0,
          lowConfidenceMatches: 0,
          totalMatches: 0,
          confidenceByTopic: [],
          questionConfidenceDistribution: []
        });
        setLoading(false);
        return;
      }

      // Calculate confidence metrics
      const totalConfidence = matches.reduce((sum, match) => sum + match.similarity, 0);
      const averageConfidence = totalConfidence / matches.length;

      const highConfidenceMatches = matches.filter(m => m.similarity >= 0.8).length;
      const mediumConfidenceMatches = matches.filter(m => m.similarity >= 0.6 && m.similarity < 0.8).length;
      const lowConfidenceMatches = matches.filter(m => m.similarity < 0.6).length;

      // Group by topic for topic-level confidence analysis
      const topicGroups = new Map();
      matches.forEach(match => {
        const topic = topicMap.get(match.topic_id);
        const topicName = topic?.name || 'Unknown Topic';
        if (!topicGroups.has(topicName)) {
          topicGroups.set(topicName, []);
        }
        topicGroups.get(topicName).push(match);
      });

      const confidenceByTopic = Array.from(topicGroups.entries()).map(([topicName, topicMatches]) => {
        const avgConfidence = topicMatches.reduce((sum, m) => sum + m.similarity, 0) / topicMatches.length;
        let reliability: 'high' | 'medium' | 'low' = 'low';
        
        if (avgConfidence >= 0.8) reliability = 'high';
        else if (avgConfidence >= 0.6) reliability = 'medium';

        return {
          topicName,
          averageConfidence: avgConfidence,
          matchCount: topicMatches.length,
          reliability
        };
      }).sort((a, b) => b.averageConfidence - a.averageConfidence);

      // Create question confidence distribution
      const questionConfidenceDistribution = matches.map(match => {
        const topic = topicMap.get(match.topic_id);
        const question = questionMap.get(match.question_id);
        return {
          questionId: match.question_id,
          questionText: question?.question_text.substring(0, 100) + '...' || 'Unknown Question',
          topicName: topic?.name || 'Unknown Topic',
          confidence: match.similarity,
          year: question?.year
        };
      }).sort((a, b) => b.confidence - a.confidence);

      setMetrics({
        averageConfidence,
        highConfidenceMatches,
        mediumConfidenceMatches,
        lowConfidenceMatches,
        totalMatches: matches.length,
        confidenceByTopic,
        questionConfidenceDistribution
      });

    } catch (error) {
      console.error('Error fetching confidence metrics:', error);
      toast.error('Failed to load confidence metrics');
    } finally {
      setLoading(false);
    }
  };

  const getReliabilityColor = (reliability: string) => {
    switch (reliability) {
      case 'high': return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200';
      case 'medium': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200';
      case 'low': return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200';
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-200';
    }
  };

  const getConfidenceColor = (confidence: number) => {
    if (confidence >= 0.8) return 'text-green-600';
    if (confidence >= 0.6) return 'text-yellow-600';
    return 'text-red-600';
  };

  if (loading) {
    return (
      <div className="grid gap-6">
        {[1, 2, 3].map(i => (
          <Card key={i} className="animate-pulse">
            <div className="h-48 bg-muted/50 rounded-lg"></div>
          </Card>
        ))}
      </div>
    );
  }

  if (!metrics) return null;

  return (
    <div className="space-y-6">
      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-primary/10 rounded-lg">
                <Target className="w-5 h-5 text-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Avg Confidence</p>
                <p className="text-2xl font-bold">{(metrics.averageConfidence * 100).toFixed(1)}%</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-green-500/10 rounded-lg">
                <CheckCircle className="w-5 h-5 text-green-500" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">High Confidence</p>
                <p className="text-2xl font-bold">{metrics.highConfidenceMatches}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-yellow-500/10 rounded-lg">
                <TrendingUp className="w-5 h-5 text-yellow-500" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Medium Confidence</p>
                <p className="text-2xl font-bold">{metrics.mediumConfidenceMatches}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-red-500/10 rounded-lg">
                <AlertCircle className="w-5 h-5 text-red-500" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Low Confidence</p>
                <p className="text-2xl font-bold">{metrics.lowConfidenceMatches}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Confidence Distribution */}
      <Card>
        <CardHeader>
          <CardTitle>Confidence Distribution by Topic</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={400}>
            <BarChart data={metrics.confidenceByTopic.slice(0, 10)} margin={{ top: 20, right: 30, left: 20, bottom: 60 }}>
              <XAxis 
                dataKey="topicName" 
                angle={-45}
                textAnchor="end"
                height={80}
                interval={0}
                fontSize={12}
              />
              <YAxis domain={[0, 1]} tickFormatter={(value) => `${(value * 100).toFixed(0)}%`} />
              <Tooltip 
                formatter={(value: number) => [`${(value * 100).toFixed(1)}%`, 'Confidence']}
                labelFormatter={(label) => `Topic: ${label}`}
              />
              <Bar dataKey="averageConfidence" fill="hsl(var(--primary))" />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Topic Reliability Analysis */}
      <Card>
        <CardHeader>
          <CardTitle>Topic Reliability Analysis</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {metrics.confidenceByTopic.map((topic) => (
              <div
                key={topic.topicName}
                className="p-4 rounded-lg border bg-card/50"
              >
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h4 className="font-medium">{topic.topicName}</h4>
                      <Badge className={getReliabilityColor(topic.reliability)}>
                        {topic.reliability.toUpperCase()}
                      </Badge>
                    </div>
                    <div className="flex items-center gap-4 text-sm text-muted-foreground">
                      <span>Matches: {topic.matchCount}</span>
                      <span className={getConfidenceColor(topic.averageConfidence)}>
                        Confidence: {(topic.averageConfidence * 100).toFixed(1)}%
                      </span>
                    </div>
                  </div>
                  <div className="w-24">
                    <Progress value={topic.averageConfidence * 100} className="h-2" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Low Confidence Questions */}
      {metrics.questionConfidenceDistribution.filter(q => q.confidence < 0.6).length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-orange-600">
              <AlertCircle className="w-5 h-5" />
              Low Confidence Question Matches
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground mb-4">
              These question-topic matches have low confidence scores and may need review:
            </p>
            <div className="space-y-3">
              {metrics.questionConfidenceDistribution
                .filter(q => q.confidence < 0.6)
                .slice(0, 10)
                .map((question) => (
                  <div
                    key={question.questionId}
                    className="p-3 rounded-lg border bg-orange-50 dark:bg-orange-950/20"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <p className="text-sm font-medium mb-1">{question.questionText}</p>
                        <div className="flex items-center gap-3 text-xs text-muted-foreground">
                          <span>Topic: {question.topicName}</span>
                          {question.year && <span>Year: {question.year}</span>}
                        </div>
                      </div>
                      <Badge className="bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200 text-xs">
                        {(question.confidence * 100).toFixed(1)}%
                      </Badge>
                    </div>
                  </div>
                ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};
