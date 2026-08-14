import { QuizComponent } from '@/components/quiz/QuizComponent';

interface Quiz {
  question: string;
  options: string[];
  correct_answer: number;
  explanation: string;
  userAnswer?: number;
  isAnswered?: boolean;
}

interface QuizManagerProps {
  currentQuiz: Quiz | null;
  onQuizAnswer: (answerIndex: number) => void;
}

export const QuizManager = ({ currentQuiz, onQuizAnswer }: QuizManagerProps) => {
  if (!currentQuiz) return null;

  return (
    <div className="mt-4">
      <QuizComponent
        quiz={currentQuiz}
        onAnswer={onQuizAnswer}
      />
    </div>
  );
};
