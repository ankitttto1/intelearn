import React from 'react';
import { CheckSquare } from 'lucide-react';
import { TopicValidation } from './TopicValidation';

interface AnalyticsContainerProps {
  subjectId: string;
}

export const AnalyticsContainer: React.FC<AnalyticsContainerProps> = ({ subjectId }) => {
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="p-2 bg-primary/10 rounded-lg">
          <CheckSquare className="w-6 h-6 text-primary" />
        </div>
        <div>
          <h2 className="text-2xl font-bold">Analytics & Insights</h2>
          <p className="text-muted-foreground">
            Topic validation and quality assessment
          </p>
        </div>
      </div>

      <TopicValidation subjectId={subjectId} />
    </div>
  );
};
