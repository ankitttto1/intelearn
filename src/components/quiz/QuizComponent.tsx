import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { HelpCircle, CheckCircle2, XCircle } from "lucide-react";

interface Quiz {
  question: string;
  options: string[];
  correct_answer: number;
  explanation: string;
  userAnswer?: number;
  isAnswered?: boolean;
}

interface QuizComponentProps {
  quiz: Quiz;
  onAnswer: (answerIndex: number) => void;
}

export const QuizComponent = ({ quiz, onAnswer }: QuizComponentProps) => {
  // Get variant based on answer state - using study-friendly colors
  const getVariant = (index: number) => {
    if (!quiz.isAnswered) return "outline";
    if (index === quiz.correct_answer) return "quiz-correct";
    if (index === quiz.userAnswer) return "quiz-incorrect";
    return "outline";
  };

  // Get icon for answered state
  const getIcon = (index: number) => {
    if (!quiz.isAnswered) return null;
    if (index === quiz.correct_answer) {
      return <CheckCircle2 className="w-4 h-4 flex-shrink-0" />;
    }
    if (index === quiz.userAnswer && index !== quiz.correct_answer) {
      return <XCircle className="w-4 h-4 flex-shrink-0" />;
    }
    return null;
  };

  return (
    <div className="flex justify-start px-2 sm:px-0">
      <div className="w-8 h-8 sm:w-10 sm:h-10 bg-primary rounded-xl flex items-center justify-center text-primary-foreground flex-shrink-0 mt-1">
        <HelpCircle className="w-4 h-4 sm:w-5 sm:h-5" />
      </div>
      <div className="max-w-[85%] sm:max-w-[80%] ml-3 sm:ml-4 min-w-0">
        <Card className="bg-card/95 backdrop-blur-sm border border-border/50 rounded-xl shadow-sm">
          <CardContent className="p-4 sm:p-5">
            <h3 className="font-semibold mb-4 text-sm sm:text-base leading-relaxed text-foreground">
              {quiz.question}
            </h3>
            <div className="space-y-2.5">
              {quiz.options.map((option, index) => (
                <Button
                  key={index}
                  variant={getVariant(index)}
                  className="w-full justify-start text-left h-auto py-3 px-4 text-sm break-words whitespace-normal transition-all duration-200"
                  onClick={() => onAnswer(index)}
                  disabled={quiz.isAnswered}
                >
                  <span className="font-medium mr-3 flex-shrink-0 w-6 h-6 rounded-full bg-muted flex items-center justify-center text-xs">
                    {String.fromCharCode(65 + index)}
                  </span>
                  <span className="flex-1 break-words">{option}</span>
                  {getIcon(index)}
                </Button>
              ))}
            </div>
            {quiz.isAnswered && (
              <div className="mt-4 p-4 bg-muted/50 rounded-lg border border-border/30">
                <p className="text-sm text-muted-foreground leading-relaxed">
                  <strong className="text-foreground">Explanation:</strong> {quiz.explanation}
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
