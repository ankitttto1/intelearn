import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Clock, CheckCircle, ArrowRight, Target, AlertTriangle } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { useAuth } from '@/hooks/useAuth';

interface Question {
  id: string;
  topic: string;
  questionText: string;
  options: string[];
  correctOptionIndex: number;
}

export default function MockTest() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [isGenerating, setIsGenerating] = useState(true);
  const [showResults, setShowResults] = useState(false);
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(3600); // 60 minutes
  const [planId, setPlanId] = useState<string | null>(null);

  useEffect(() => {
    if (user) {
      generateMockTest();
    }
  }, [user]);

  useEffect(() => {
    if (!isGenerating && !showResults && timeLeft > 0) {
      const timer = setInterval(() => setTimeLeft(prev => prev - 1), 1000);
      return () => clearInterval(timer);
    } else if (timeLeft === 0 && !showResults) {
      finishTest();
    }
  }, [timeLeft, isGenerating, showResults]);

  const generateMockTest = async () => {
    try {
      setIsGenerating(true);
      
      const searchParams = new URLSearchParams(location.search);
      let targetSubject = location.state?.subject || searchParams.get('subject');
      let targetSubjectId = location.state?.subjectId || searchParams.get('subjectId');

      if (!targetSubject && !targetSubjectId) {
        // Fetch active learning goal or latest subject
        const { data: goals } = await supabase
          .from('learning_goals')
          .select('*')
          .eq('user_id', user!.id)
          .order('created_at', { ascending: false })
          .limit(1);

        if (goals && goals.length > 0) {
          targetSubject = goals[0].subject;
          setPlanId(goals[0].id);
        } else {
          // Fallback to latest user subject
          const { data: subjects } = await supabase
            .from('subjects')
            .select('*')
            .eq('user_id', user!.id)
            .order('created_at', { ascending: false })
            .limit(1);

          if (subjects && subjects.length > 0) {
            targetSubject = subjects[0].name;
            targetSubjectId = subjects[0].id;
          }
        }
      }

      // Fetch questions from backend function
      const { data, error } = await supabase.functions.invoke('generate-mock-test', {
        body: { subject: targetSubject || 'General Knowledge', subjectId: targetSubjectId }
      });

      if (error) throw error;
      const questionList = data?.questions || data?.data?.questions || [];
      if (questionList.length === 0) {
        throw new Error('No questions generated');
      }

      setQuestions(questionList);
    } catch (err: any) {
      console.error('Error generating mock test:', err);
      toast.error('Failed to generate mock test. Loading standard test set.');
      // Direct emergency fallback to prevent blocking user
      setQuestions([
        {
          id: 'fb-1',
          topic: 'Subject Fundamentals',
          questionText: 'Which of the following best describes the primary objective of subject study?',
          options: ['Master core principles', 'Memorize answers', 'Skip key chapters', 'Ignore analysis'],
          correctOptionIndex: 0
        },
        {
          id: 'fb-2',
          topic: 'Concept Analysis',
          questionText: 'When analyzing question patterns, what strategy yields highest retention?',
          options: ['Repeated testing and conceptual application', 'Single superficial read', 'Random guessing', 'Skipping practice'],
          correctOptionIndex: 0
        }
      ]);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleNext = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex(currentIndex + 1);
    } else {
      finishTest();
    }
  };

  const finishTest = async () => {
    let finalScore = 0;
    questions.forEach((q, idx) => {
      if (answers[idx] === q.correctOptionIndex) finalScore++;
    });
    setScore(finalScore);
    setShowResults(true);

    try {
      await supabase.from('mock_tests').insert({
        user_id: user!.id,
        study_plan_id: planId,
        score: finalScore,
        total_questions: questions.length
      });
      toast.success('Results saved successfully!');
    } catch (error) {
      console.error('Failed to save test results:', error);
    }
  };

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  if (isGenerating) {
    return (
      <div className="min-h-screen bg-gradient-subtle flex flex-col items-center justify-center p-4">
        <Target className="w-16 h-16 text-primary animate-ping mb-6" />
        <h2 className="text-2xl font-bold">Generating Full Mock Test...</h2>
        <p className="text-muted-foreground mt-2">Compiling questions across your study plan topics.</p>
      </div>
    );
  }

  if (showResults) {
    const percentage = Math.round((score / questions.length) * 100);
    return (
      <div className="min-h-screen bg-gradient-subtle flex items-center justify-center p-4">
        <Card className="max-w-md w-full p-6 text-center shadow-elegant border-black/20">
          <CardHeader>
            <CardTitle className="text-2xl font-bold">Mock Test Results</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="relative w-40 h-40 mx-auto mb-6 flex items-center justify-center rounded-full border-8 border-primary/20">
              <div className="absolute inset-0 rounded-full border-8 border-primary" style={{ clipPath: `inset(${100 - percentage}% 0 0 0)` }}></div>
              <span className="text-4xl font-bold">{percentage}%</span>
            </div>
            <p className="text-lg mb-2">You scored {score} out of {questions.length}</p>
            <p className="text-muted-foreground mb-8">
              {percentage >= 80 ? 'Excellent performance! You are well prepared.' : 
               percentage >= 50 ? 'Good effort, but there is room for improvement on specific topics.' :
               'We need to review some core concepts.'}
            </p>
            <div className="flex gap-4 justify-center">
              <Button variant="outline" onClick={() => navigate('/progress')}>View Analytics</Button>
              <Button onClick={() => navigate('/study-plan')}>Return to Plan</Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  const question = questions[currentIndex];
  
  return (
    <div className="min-h-screen bg-gradient-subtle flex items-center justify-center p-4 pt-20">
      <div className="w-full max-w-4xl">
        <div className="flex justify-between items-center mb-6 px-4">
          <h1 className="text-2xl font-bold">Comprehensive Mock Test</h1>
          <Badge variant={timeLeft < 300 ? "destructive" : "secondary"} className="text-lg px-4 py-1 flex items-center gap-2">
            <Clock className="w-5 h-5" />
            {formatTime(timeLeft)}
          </Badge>
        </div>

        <Card className="glass border border-black/20 shadow-lift">
          <CardHeader>
            <div className="flex justify-between items-center mb-4">
              <Badge variant="outline">{question?.topic}</Badge>
              <span className="text-sm font-medium text-muted-foreground">
                Question {currentIndex + 1} of {questions.length}
              </span>
            </div>
            <Progress value={((currentIndex + 1) / questions.length) * 100} className="h-2 mb-6" />
            <CardTitle className="text-xl leading-relaxed">{question?.questionText}</CardTitle>
          </CardHeader>
          <CardContent>
            <RadioGroup
              value={answers[currentIndex]?.toString()}
              onValueChange={(val) => setAnswers(prev => ({ ...prev, [currentIndex]: parseInt(val) }))}
              className="space-y-4"
            >
              {question?.options.map((opt, idx) => (
                <div key={idx} className={`flex items-center space-x-3 p-4 rounded-xl border transition-all duration-200 cursor-pointer ${answers[currentIndex] === idx ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/50'}`}>
                  <RadioGroupItem value={idx.toString()} id={`opt-${idx}`} />
                  <Label htmlFor={`opt-${idx}`} className="flex-grow cursor-pointer font-medium">
                    {opt}
                  </Label>
                </div>
              ))}
            </RadioGroup>

            <div className="mt-8 flex justify-between items-center">
              <Button variant="ghost" onClick={() => navigate('/study-plan')} className="text-muted-foreground">
                <AlertTriangle className="w-4 h-4 mr-2" /> Abort Test
              </Button>
              <Button 
                onClick={handleNext}
                disabled={answers[currentIndex] === undefined}
                className="bg-primary hover:bg-primary/90 min-w-[120px]"
              >
                {currentIndex < questions.length - 1 ? (
                  <>Next <ArrowRight className="ml-2 w-4 h-4" /></>
                ) : (
                  <>Submit <CheckCircle className="ml-2 w-4 h-4" /></>
                )}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
