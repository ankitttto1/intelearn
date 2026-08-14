import { Card, CardContent } from "@/components/ui/card";
import { Brain } from "lucide-react";

export const LoadingIndicator = () => {
  return (
    <div className="flex justify-start">
      <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center text-primary-foreground flex-shrink-0 mt-1">
        <Brain className="w-4 h-4" />
      </div>
      <div className="max-w-[85%] sm:max-w-[80%] ml-3">
        <Card className="bg-card">
          <CardContent className="p-3 sm:p-4">
            <div className="flex items-center gap-2 text-sm text-foreground">
              <div className="loader"></div>
              <span className="ml-2 font-medium">Thinking...</span>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
