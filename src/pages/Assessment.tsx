import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Brain, CheckCircle, ArrowRight, BrainCircuit } from 'lucide-react';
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

export default function Assessment() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [isGenerating, setIsGenerating] = useState(true);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [goalId, setGoalId] = useState<string | null>(null);

  useEffect(() => {
    if (user) {
      fetchGoalAndGenerateAssessment();
    }
  }, [user]);

  const fetchGoalAndGenerateAssessment = async () => {
    try {
      setIsGenerating(true);
      // Fetch latest learning goal
      const { data: goals, error } = await supabase
        .from('learning_goals')
        .select('*')
        .eq('user_id', user!.id)
        .order('created_at', { ascending: false })
        .limit(1);

      if (error) throw error;
      if (!goals || goals.length === 0) {
        toast.error('No learning goal found. Please set one up first.');
        navigate('/learning-goal');
        return;
      }
      
      const goal = goals[0];
      setGoalId(goal.id);

      // Call backend function to generate diagnostic assessment
      const { data, error: fnError } = await supabase.functions.invoke('generate-diagnostic', {
        body: { subject: goal.subject, exam: goal.target_exam, level: goal.knowledge_level }
      });

      if (fnError) throw fnError;
      
      setQuestions(data.questions);
    } catch (err) {
      console.error(err);
      toast.error('Failed to generate diagnostic assessment');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleNext = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex(currentIndex + 1);
    } else {
      finishAssessment();
    }
  };

  const finishAssessment = async () => {
    setIsAnalyzing(true);
    try {
      // Calculate score and weak topics
      let score = 0;
      const weakTopics = new Set<string>();
      
      questions.forEach((q, idx) => {
        if (answers[idx] === q.correctOptionIndex) {
          score++;
        } else {
          weakTopics.add(q.topic);
        }
      });

      // We could save this to a DiagnosticResult model, but for now we'll just pass it to the study plan generator
      const { error } = await supabase.functions.invoke('generate-study-plan', {
        body: { 
          goalId,
          score,
          totalQuestions: questions.length,
          weakTopics: Array.from(weakTopics)
        }
      });

      if (error) throw error;

      toast.success('Assessment complete! Your personalized study plan is ready.');
      navigate('/study-plan');

    } catch (err) {
      console.error(err);
      toast.error('Failed to analyze results');
    } finally {
      setIsAnalyzing(false);
    }
  };

  if (isGenerating) {
    return (
      <div className="min-h-screen bg-gradient-subtle flex flex-col items-center justify-center p-4 space-y-6">
        <BrainCircuit className="w-20 h-20 text-primary animate-pulse" />
        <h2 className="text-2xl font-bold">Designing Your Diagnostic Assessment...</h2>
        <p className="text-muted-foreground max-w-md text-center">
          We are tailoring questions based on your target exam and knowledge level to identify exactly where you need to focus.
        </p>
      </div>
    );
  }

  if (isAnalyzing) {
    return (
      <div className="min-h-screen bg-gradient-subtle flex flex-col items-center justify-center p-4 space-y-6">
        <Brain className="w-20 h-20 text-accent animate-bounce" />
        <h2 className="text-2xl font-bold">Analyzing Your Responses...</h2>
        <p className="text-muted-foreground max-w-md text-center">
          Building your hyper-personalized study plan based on your weak areas and deadline.
        </p>
      </div>
    );
  }

  const question = questions[currentIndex];
  const progress = ((currentIndex + 1) / questions.length) * 100;

  return (
    <div className="min-h-screen bg-gradient-subtle flex items-center justify-center p-4">
      <div className="w-full max-w-3xl pt-16 lg:pt-0">
        <Card className="glass border border-black/20 rounded-xl shadow-lift">
          <CardHeader>
            <div className="flex justify-between items-center mb-4">
              <Badge variant="outline" className="text-primary border-primary/20">
                Diagnostic Assessment
              </Badge>
              <span className="text-sm font-medium text-muted-foreground">
                Question {currentIndex + 1} of {questions.length}
              </span>
            </div>
            <Progress value={progress} className="h-2 mb-6" />
            <CardTitle className="text-xl leading-relaxed">
              {question?.questionText}
            </CardTitle>
            <CardDescription>Topic: {question?.topic}</CardDescription>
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

            <div className="mt-8 flex justify-end">
              <Button 
                onClick={handleNext}
                disabled={answers[currentIndex] === undefined}
                className="bg-primary hover:bg-primary/90 text-white min-w-[120px]"
              >
                {currentIndex < questions.length - 1 ? (
                  <>Next Question <ArrowRight className="ml-2 w-4 h-4" /></>
                ) : (
                  <>Complete Assessment <CheckCircle className="ml-2 w-4 h-4" /></>
                )}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
