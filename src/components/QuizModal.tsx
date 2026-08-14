import { useState, useEffect } from "react";
import { RoughProgressBar } from "@/components/ui/rough-progress-bar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { X, Trophy, CheckCircle, XCircle, ArrowRight, Brain, Clock } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";

interface QuizQuestion {
  question: string;
  options: string[];
  correct_answer: number;
  explanation: string;
}

interface QuizModalProps {
  topicId: string;
  topicName: string;
  onClose: () => void;
  onComplete: (score: number, totalQuestions: number) => void;
}

export const QuizModal = ({ topicId, topicName, onClose, onComplete }: QuizModalProps) => {
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<number[]>([]);
  const [showResults, setShowResults] = useState(false);
  const [score, setScore] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [timeStarted, setTimeStarted] = useState<Date>(new Date());

  useEffect(() => {
    generateQuiz();
    setTimeStarted(new Date());
  }, [topicId, topicName]);

  const generateQuiz = async () => {
    setIsLoading(true);
    try {
      // Use vertex-chat function for quiz generation
      const { data, error } = await supabase.functions.invoke('vertex-chat', {
        body: { 
          topicName,
          actionType: 'quiz'
        }
      });

      if (error) {
        console.error('Quiz generation error:', error);
        throw new Error(error.message || 'Failed to generate quiz questions');
      }

      if (!data || !data.success) {
        throw new Error(data?.error || 'Invalid quiz response format');
      }

      // Generate multiple questions by calling the API multiple times
      const allQuestions: QuizQuestion[] = [];
      const questionCount = 5;
      
      for (let i = 0; i < questionCount; i++) {
        try {
          const { data: questionData, error: questionError } = await supabase.functions.invoke('vertex-chat', {
            body: { 
              topicName,
              actionType: 'quiz'
            }
          });

          if (questionError || !questionData?.success || !questionData?.data) {
            console.warn(`Failed to generate question ${i + 1}:`, questionError);
            continue;
          }

          allQuestions.push(questionData.data);
        } catch (error) {
          console.warn(`Error generating question ${i + 1}:`, error);
        }
      }

      if (allQuestions.length === 0) {
        throw new Error('No quiz questions could be generated');
      }

      setQuestions(allQuestions);
      setSelectedAnswers(new Array(allQuestions.length).fill(-1));
    } catch (error) {
      console.error('Error generating quiz:', error);
      toast.error('Failed to generate quiz. Please try again.');
      onClose();
    } finally {
      setIsLoading(false);
    }
  };

  const handleAnswerSelect = (answerIndex: number) => {
    const newAnswers = [...selectedAnswers];
    newAnswers[currentQuestionIndex] = answerIndex;
    setSelectedAnswers(newAnswers);
  };

  const handleNext = () => {
    if (selectedAnswers[currentQuestionIndex] === -1) {
      toast.error('Please select an answer before proceeding');
      return;
    }

    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
    }
  };

  const handleSubmitQuiz = async () => {
    if (selectedAnswers[currentQuestionIndex] === -1) {
      toast.error('Please select an answer before submitting');
      return;
    }

    setIsSubmitting(true);

    try {
      // Calculate score
      let correctAnswers = 0;
      questions.forEach((question, index) => {
        if (selectedAnswers[index] === question.correct_answer) {
          correctAnswers++;
        }
      });

      setScore(correctAnswers);
      setShowResults(true);

      // Note: Quiz results will be saved when user completes the quiz (in handleComplete)

    } catch (error) {
      console.error('Error submitting quiz:', error);
      toast.error('Failed to submit quiz');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleComplete = async () => {
    try {
      const timeElapsed = Math.floor((new Date().getTime() - timeStarted.getTime()) / 1000);
      
      // Save quiz results to database
      const { error } = await supabase.functions.invoke('save-quiz-results', {
        body: {
          topicId,
          score,
          totalQuestions: questions.length,
          answers: {
            time_taken: timeElapsed,
            selected_answers: selectedAnswers
          }
        }
      });

      if (error) {
        console.error('Error saving quiz results:', error);
        toast.error('Failed to save quiz results');
      } else {
        toast.success('Quiz results saved successfully!');
      }
    } catch (error) {
      console.error('Error saving quiz results:', error);
    }

    onComplete(score, questions.length);
    onClose();
  };

  if (isLoading) {
    return (
      <div className="fixed inset-0 z-50">
        <div className="fixed inset-0 bg-background/80 backdrop-blur-sm" />
        <div className="fixed inset-0 flex items-center justify-center p-2 sm:p-4">
          <Card className="relative w-[85vw] max-w-sm mx-auto bg-background/80 backdrop-blur-[30px] border border-white/10 rounded-xl shadow-2xl">
          <CardContent className="p-4 sm:p-8 text-center">
            <div className="w-12 h-12 sm:w-16 sm:h-16 bg-gradient-to-br from-primary to-primary/70 rounded-2xl flex items-center justify-center mx-auto mb-4 sm:mb-6 animate-pulse">
              <Brain className="w-8 h-8 text-green-500" />
            </div>
            <h3 className="text-lg sm:text-xl font-semibold mb-2 text-foreground">Preparing Your Quiz</h3>
            <p className="text-sm sm:text-base text-muted-foreground px-2">Generating personalized questions for {topicName}...</p>
            <div className="mt-3 sm:mt-4">
              <RoughProgressBar 
                progress={60} 
                width={300} 
                height={16}
                className="mx-auto"
              />
            </div>
          </CardContent>
        </Card>
        </div>
      </div>
    );
  }

  if (showResults) {
    const percentage = Math.round((score / questions.length) * 100);
    const timeElapsed = Math.round((new Date().getTime() - timeStarted.getTime()) / 1000);
    
    return (
      <div className="fixed inset-0 z-50">
        <div className="fixed inset-0 bg-background/80 backdrop-blur-sm" />
        <div className="fixed inset-0 flex items-center justify-center p-2 sm:p-4">
          <Card className="relative w-[90vw] max-w-2xl mx-auto bg-background/80 backdrop-blur-[30px] border border-white/10 rounded-xl shadow-2xl max-h-[95vh] sm:max-h-[90vh] overflow-y-auto">
          <CardHeader className="pb-3 sm:pb-4 px-3 sm:px-6 pt-3 sm:pt-6">
            <div className="flex items-center justify-between mb-4">
              <div className="w-8"></div>
              <div className="flex items-center gap-2">
                <Trophy className="w-6 h-6 text-yellow-500" />
                <CardTitle className="text-lg sm:text-2xl font-bold">Quiz Complete!</CardTitle>
              </div>
              <Button variant="ghost" size="icon" onClick={onClose} className="hover:bg-muted">
                <X className="w-5 h-5" />
              </Button>
            </div>
          </CardHeader>
          
          <CardContent className="space-y-4 sm:space-y-8 px-3 sm:px-6 pb-3 sm:pb-6">
            {/* Score Circle - Compact */}
            <div className="text-center">
              <div className="relative w-24 h-24 sm:w-32 sm:h-32 mx-auto mb-3 sm:mb-4">
                <svg className="w-full h-full transform -rotate-90">
                  <circle
                    cx="50%"
                    cy="50%"
                    r="45%"
                    stroke="currentColor"
                    strokeWidth="6"
                    fill="transparent"
                    className="text-muted/30"
                  />
                  <circle
                    cx="50%"
                    cy="50%"
                    r="45%"
                    stroke="hsl(var(--quiz-correct))"
                    strokeWidth="6"
                    fill="transparent"
                    strokeDasharray={`${2 * Math.PI * 45}`}
                    strokeDashoffset={`${2 * Math.PI * 45 * (1 - percentage / 100)}`}
                    className="transition-all duration-1000 ease-out"
                    strokeLinecap="round"
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-xl sm:text-3xl font-bold text-foreground">{percentage}%</span>
                  <span className="text-xs sm:text-sm text-muted-foreground">{score}/{questions.length}</span>
                </div>
              </div>

              <div className="space-y-2">
                <h3 className="text-lg sm:text-2xl font-bold text-foreground">
                  {percentage >= 80 ? '🎉 Excellent!' : percentage >= 60 ? '👏 Good Job!' : percentage >= 40 ? '📚 Keep Going!' : '💪 Try Again!'}
                </h3>
                <p className="text-sm sm:text-base text-muted-foreground px-2">
                  You scored {percentage}% on {topicName}
                </p>
                <div className="flex items-center justify-center gap-4 text-xs sm:text-sm text-muted-foreground">
                  <div className="flex items-center gap-1.5">
                    <Clock className="w-4 h-4" />
                    {Math.floor(timeElapsed / 60)}:{(timeElapsed % 60).toString().padStart(2, '0')}
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Brain className="w-4 h-4" />
                    {questions.length} questions
                  </div>
                </div>
              </div>
            </div>

            {/* Question Review - Study-friendly feedback colors */}
            <div className="space-y-3 sm:space-y-4">
              <h4 className="text-sm sm:text-lg font-semibold text-center mb-2 sm:mb-3">Question Review</h4>
              <div className="grid gap-2 sm:gap-3 max-h-80 sm:max-h-96 overflow-y-auto pr-1 sm:pr-2">
                {questions.map((question, index) => {
                  const userAnswer = selectedAnswers[index];
                  const isCorrect = userAnswer === question.correct_answer;
                  
                  return (
                    <div key={index} className="p-3 sm:p-4 bg-muted/10 border border-border/50 rounded-lg transition-all">
                      <div className="flex items-start gap-2 sm:gap-3">
                        <div className="flex-shrink-0 mt-0.5">
                          {isCorrect ? (
                            <CheckCircle className="w-5 h-5 text-quiz-correct" />
                          ) : (
                            <XCircle className="w-5 h-5 text-quiz-incorrect" />
                          )}
                        </div>
                        <div className="flex-1 space-y-1 sm:space-y-2">
                          <p className="font-medium text-xs sm:text-sm leading-relaxed text-foreground">{question.question}</p>
                          <div className="space-y-1.5 text-xs">
                            <div className={`p-2 rounded border ${isCorrect ? 'bg-quiz-correct/10 border-quiz-correct/30' : 'bg-quiz-incorrect/10 border-quiz-incorrect/30'}`}>
                              <strong className="text-foreground">Your answer:</strong> <span className="text-muted-foreground">{question.options[userAnswer]}</span>
                            </div>
                            {!isCorrect && (
                              <div className="p-2 bg-quiz-correct/10 border border-quiz-correct/30 rounded">
                                <strong className="text-foreground">Correct:</strong> <span className="text-quiz-correct">{question.options[question.correct_answer]}</span>
                              </div>
                            )}
                            <div className="p-2 bg-muted/30 border border-border/30 rounded text-muted-foreground">
                              <strong className="text-foreground">Explanation:</strong> {question.explanation}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Action Buttons - Compact Mobile */}
            <div className="flex flex-col sm:flex-row gap-2 sm:gap-3 pt-2 sm:pt-4">
              <Button variant="outline" onClick={() => window.location.reload()} className="flex-1 h-8 sm:h-auto text-xs sm:text-sm">
                Retake Quiz
              </Button>
              <Button onClick={handleComplete} className="flex-1 h-8 sm:h-auto text-xs sm:text-sm bg-gradient-to-r from-primary to-primary/80 hover:from-primary/90 hover:to-primary/70">
                Continue Learning
              </Button>
            </div>
          </CardContent>
        </Card>
        </div>
      </div>
    );
  }

  const currentQuestion = questions[currentQuestionIndex];
  const progress = ((currentQuestionIndex + 1) / questions.length) * 100;
  const isLastQuestion = currentQuestionIndex === questions.length - 1;

  return (
    <div className="fixed inset-0 z-50">
      <div className="fixed inset-0 bg-background/80 backdrop-blur-sm" />
      <div className="fixed inset-0 flex items-center justify-center p-2 sm:p-4">
        <Card className="relative w-[90vw] max-w-2xl mx-auto bg-background/80 backdrop-blur-[30px] border border-white/10 rounded-xl shadow-2xl max-h-[95vh] sm:max-h-[90vh] overflow-y-auto">
        <CardHeader className="pb-3 sm:pb-4 px-3 sm:px-6 pt-3 sm:pt-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-primary to-primary/70 rounded-xl flex items-center justify-center">
                <Brain className="w-5 h-5 text-white" />
              </div>
              <div>
                <CardTitle className="text-base sm:text-xl font-bold">Quiz: {topicName}</CardTitle>
                <p className="text-xs sm:text-sm text-muted-foreground">Test your knowledge</p>
              </div>
            </div>
            <Button variant="ghost" size="icon" onClick={onClose} className="hover:bg-muted">
              <X className="w-5 h-5" />
            </Button>
          </div>
          
          <div className="space-y-2 sm:space-y-3">
            <div className="flex justify-between items-center text-xs sm:text-sm">
              <span className="font-medium">Question {currentQuestionIndex + 1} of {questions.length}</span>
              <span className="text-muted-foreground">{Math.round(progress)}% Complete</span>
            </div>
            <Progress value={progress} className="w-full h-1.5 sm:h-2" />
          </div>
        </CardHeader>
        
        <CardContent className="space-y-4 sm:space-y-8 px-3 sm:px-6 pb-3 sm:pb-6">
          <div className="space-y-4 sm:space-y-6">
            <div className="p-3 space-y-3 bg-muted/10 border rounded-xl">
              <h3 className="font-semibold text-base sm:text-lg leading-relaxed mb-4 sm:mb-6 text-foreground">
                {currentQuestion.question}
              </h3>
              
              <RadioGroup
                value={selectedAnswers[currentQuestionIndex]?.toString() || ""}
                onValueChange={(value) => handleAnswerSelect(parseInt(value))}
                className="space-y-2 sm:space-y-3"
              >
                {currentQuestion.options.map((option, index) => (
                  <div key={index} className="group">
                    <div className="flex items-center space-x-2 sm:space-x-3 p-1.5 sm:p-3 rounded-md sm:rounded-lg border border-transparent hover:border-primary/20 hover:bg-primary/5 transition-all cursor-pointer">
                      <RadioGroupItem value={index.toString()} id={`option-${index}`} className="flex-shrink-0 h-3 w-3 sm:h-4 sm:w-4" />
                      <Label htmlFor={`option-${index}`} className="flex-1 cursor-pointer">
                        <div className="flex items-center gap-2">
                          <span className="flex-shrink-0 w-4 h-4 sm:w-5 sm:h-5 rounded-full bg-primary/10 text-primary font-medium text-xs flex items-center justify-center">
                            {String.fromCharCode(65 + index)}
                          </span>
                          <span className="text-xs sm:text-sm leading-relaxed break-words">{option}</span>
                        </div>
                      </Label>
                    </div>
                  </div>
                ))}
              </RadioGroup>
            </div>
          </div>
          
          <div className="flex flex-col sm:flex-row justify-between items-center gap-2 sm:gap-0 pt-2 sm:pt-4">
            <Button 
              variant="ghost"
              onClick={() => setCurrentQuestionIndex(Math.max(0, currentQuestionIndex - 1))}
              disabled={currentQuestionIndex === 0}
              className="hover:bg-muted w-full sm:w-auto order-2 sm:order-1 h-7 sm:h-auto text-xs sm:text-sm"
            >
              ← Previous
            </Button>
            
            <div className="flex items-center gap-1 sm:gap-2 text-xs sm:text-sm text-muted-foreground order-1 sm:order-2">
              <div className="flex gap-1">
                {questions.map((_, index) => (
                  <div
                    key={index}
                    className={`w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full ${
                      index < currentQuestionIndex ? 'bg-green-500' :
                      index === currentQuestionIndex ? 'bg-primary' :
                      'bg-muted'
                    }`}
                  />
                ))}
              </div>
            </div>
            
            {isLastQuestion ? (
              <Button 
                onClick={handleSubmitQuiz}
                disabled={selectedAnswers[currentQuestionIndex] === -1 || isSubmitting}
                className="bg-gradient-to-r from-primary to-primary/80 hover:from-primary/90 hover:to-primary/70 font-medium w-full sm:w-auto order-3 h-7 sm:h-auto text-xs sm:text-sm"
              >
                {isSubmitting ? (
                  <>
                    <div className="w-3 h-3 sm:w-4 sm:h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-1 sm:mr-2" />
                    Submitting...
                  </>
                ) : (
                  <>
                    Submit Quiz
                    <Trophy className="w-3 h-3 sm:w-4 sm:h-4 ml-1 sm:ml-2" />
                  </>
                )}
              </Button>
            ) : (
              <Button 
                onClick={handleNext}
                disabled={selectedAnswers[currentQuestionIndex] === -1}
                className="font-medium w-full sm:w-auto order-3 h-7 sm:h-auto text-xs sm:text-sm"
              >
                Next
                <ArrowRight className="w-3 h-3 sm:w-4 sm:h-4 ml-1 sm:ml-2" />
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
      </div>
    </div>
  );
};
