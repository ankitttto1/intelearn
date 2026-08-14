import { useState } from 'react';
import { toast } from 'sonner';

interface Quiz {
  question: string;
  options: string[];
  correct_answer: number;
  explanation: string;
  userAnswer?: number;
  isAnswered?: boolean;
}

export const useQuizLogic = () => {
  const [currentQuiz, setCurrentQuiz] = useState<Quiz | null>(null);
  const [showQuizResult, setShowQuizResult] = useState(false);
  const [quizScore, setQuizScore] = useState(0);
  const [totalQuizzes, setTotalQuizzes] = useState(0);

  const handleQuizAnswer = (answerIndex: number, onAddMessage?: (content: string) => void) => {
    if (!currentQuiz || currentQuiz.isAnswered) return;

    const updatedQuiz = {
      ...currentQuiz,
      userAnswer: answerIndex,
      isAnswered: true
    };
    
    setCurrentQuiz(updatedQuiz);
    setTotalQuizzes(prev => prev + 1);
    
    const isCorrect = answerIndex === currentQuiz.correct_answer;
    
    if (isCorrect) {
      setQuizScore(prev => prev + 1);
      setShowQuizResult(true);
      toast.success("Correct! Well done!");
    } else {
      setShowQuizResult(true);
      toast.error("Not quite right. Check the explanation below.");
    }

    // Add explanation message
    setTimeout(() => {
      if (onAddMessage) {
        const explanationMessage = `**${isCorrect ? 'Correct!' : 'Incorrect.'}**\n\n${currentQuiz.explanation}`;
        onAddMessage(explanationMessage);
      }
      
      setTimeout(() => {
        setCurrentQuiz(null);
      }, 100);
    }, 300);
  };

  const setQuizFromData = (quizData: any) => {
    setCurrentQuiz(null);
    setTimeout(() => {
      setCurrentQuiz({ ...quizData, isAnswered: false });
    }, 100);
  };

  const createFallbackQuiz = () => {
    const fallbackQuiz = {
      question: `What study technique involves reviewing material at increasing intervals over time?`,
      options: ["Cramming", "Spaced Repetition", "Rote Learning", "Speed Reading"],
      correct_answer: 1,
      explanation: "Spaced repetition is a learning technique that incorporates increasing intervals of time between subsequent review of previously learned material.",
      isAnswered: false
    };
    
    setQuizFromData(fallbackQuiz);
  };

  return {
    currentQuiz,
    showQuizResult,
    quizScore,
    totalQuizzes,
    handleQuizAnswer,
    setQuizFromData,
    createFallbackQuiz,
    setCurrentQuiz
  };
};
