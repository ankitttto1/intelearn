import React from 'react';
import { Card, CardContent } from "@/components/ui/card";
import { AlertCircle } from "lucide-react";

interface InlineQuestionExtractionProps {
  isVisible: boolean;
}

export const InlineQuestionExtraction: React.FC<InlineQuestionExtractionProps> = ({ 
  isVisible 
}) => {
  if (!isVisible) return null;

  // Feature is currently unavailable
  return (
    <Card className="w-full max-w-2xl mx-auto bg-muted/30 border-muted">
      <CardContent className="p-6">
        <div className="text-center space-y-4">
          {/* Icon */}
          <div className="mx-auto w-12 h-12 rounded-full bg-muted flex items-center justify-center">
            <AlertCircle className="w-6 h-6 text-muted-foreground" />
          </div>

          {/* Status Message */}
          <div className="space-y-2">
            <h3 className="text-lg font-semibold text-foreground">
              Feature Unavailable
            </h3>
            <p className="text-sm text-muted-foreground">
              Question extraction requires Gemini API Key to be configured.
            </p>
          </div>

          {/* Info */}
          <p className="text-xs text-muted-foreground">
            Please add GEMINI_API_KEY in Settings to enable this feature.
          </p>
        </div>
      </CardContent>
    </Card>
  );
};
