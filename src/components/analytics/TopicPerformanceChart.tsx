import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Tooltip } from 'recharts';

interface TopicPerformance {
  name: string;
  questionCount: number;
  averageConfidence: number;
}

interface TopicPerformanceChartProps {
  topicCoverage: TopicPerformance[];
}

export const TopicPerformanceChart: React.FC<TopicPerformanceChartProps> = ({ topicCoverage }) => {
  const topPerformingTopics = topicCoverage
    .filter(tc => tc.questionCount > 0)
    .sort((a, b) => b.averageConfidence - a.averageConfidence)
    .slice(0, 5);

  return (
    <div className="space-y-6">
      {/* Top Performing Topics List */}
      <Card>
        <CardHeader>
          <CardTitle>Top Performing Topics</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {topPerformingTopics.map((topic, index) => (
              <div key={topic.name} className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                <div className="flex items-center gap-3">
                  <Badge variant="secondary" className="text-xs">#{index + 1}</Badge>
                  <span className="font-medium">{topic.name}</span>
                </div>
                <div className="flex items-center gap-3 text-sm">
                  <span className="text-muted-foreground">{topic.questionCount} questions</span>
                  <Badge className={topic.averageConfidence >= 0.8 ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' : 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200'}>
                    {(topic.averageConfidence * 100).toFixed(1)}%
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Topic Coverage Chart */}
      <Card>
        <CardHeader>
          <CardTitle>Topic Coverage Details</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={400}>
            <BarChart data={topicCoverage.slice(0, 10)} margin={{ top: 20, right: 30, left: 20, bottom: 60 }}>
              <XAxis 
                dataKey="name" 
                angle={-45}
                textAnchor="end"
                height={80}
                interval={0}
                fontSize={12}
              />
              <YAxis />
              <Tooltip 
                formatter={(value, name) => [
                  typeof value === 'number' ? value.toFixed(1) : value,
                  name === 'questionCount' ? 'Questions' : 'Confidence %'
                ]}
              />
              <Bar dataKey="questionCount" fill="hsl(var(--primary))" name="questionCount" />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  );
};
