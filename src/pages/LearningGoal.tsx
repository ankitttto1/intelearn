import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Brain, GraduationCap, Target, Clock, CalendarDays, BookOpen } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { useAuth } from '@/hooks/useAuth';

export default function LearningGoal() {
  const { user } = useAuth();
  const navigate = useNavigate();
  
  const [subject, setSubject] = useState('');
  const [topic, setTopic] = useState('');
  const [exam, setExam] = useState('');
  const [deadline, setDeadline] = useState('');
  const [hours, setHours] = useState('');
  const [knowledgeLevel, setKnowledgeLevel] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!user) {
      toast.error('You must be logged in to create a learning goal');
      return;
    }
    
    if (!subject || !exam || !deadline || !hours || !knowledgeLevel) {
      toast.error('Please fill in all required fields');
      return;
    }

    setIsLoading(true);

    try {
      const { error } = await supabase
        .from('learning_goals')
        .insert({
          user_id: user.id,
          subject,
          target_exam: exam,
          deadline: new Date(deadline),
          available_study_hours: parseInt(hours, 10),
          knowledge_level: knowledgeLevel
        });

      if (error) throw error;

      toast.success('Learning goal created successfully!');
      navigate('/assessment'); // Redirect to the diagnostic assessment (Objective 3)
    } catch (error) {
      console.error('Error saving learning goal:', error);
      toast.error('Failed to save learning goal');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-subtle flex items-center justify-center p-4">
      <div className="w-full max-w-xl pt-16 lg:pt-0">
        <Card className="glass border border-black/20 rounded-xl shadow-elegant">
          <CardHeader className="text-center">
            <div className="flex items-center gap-3 justify-center mb-2">
              <Target className="w-8 h-8 text-primary" />
              <CardTitle className="text-2xl font-bold">Set Your Learning Goal</CardTitle>
            </div>
            <CardDescription className="text-md">
              Define what you want to study so we can create your personalized plan.
            </CardDescription>
          </CardHeader>

          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="subject" className="flex items-center gap-2">
                    <BookOpen className="w-4 h-4" /> Subject
                  </Label>
                  <Input
                    id="subject"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder="e.g. Mathematics"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="topic" className="flex items-center gap-2">
                    <Brain className="w-4 h-4" /> Specific Topic (Optional)
                  </Label>
                  <Input
                    id="topic"
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    placeholder="e.g. Calculus"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="exam" className="flex items-center gap-2">
                    <GraduationCap className="w-4 h-4" /> Target Exam
                  </Label>
                  <Input
                    id="exam"
                    value={exam}
                    onChange={(e) => setExam(e.target.value)}
                    placeholder="e.g. JEE Preparation"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="deadline" className="flex items-center gap-2">
                    <CalendarDays className="w-4 h-4" /> Deadline
                  </Label>
                  <Input
                    id="deadline"
                    type="date"
                    value={deadline}
                    onChange={(e) => setDeadline(e.target.value)}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="hours" className="flex items-center gap-2">
                    <Clock className="w-4 h-4" /> Daily Study Hours
                  </Label>
                  <Input
                    id="hours"
                    type="number"
                    min="1"
                    max="24"
                    value={hours}
                    onChange={(e) => setHours(e.target.value)}
                    placeholder="e.g. 3"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="knowledge" className="flex items-center gap-2">
                    <Brain className="w-4 h-4" /> Current Knowledge Level
                  </Label>
                  <Select value={knowledgeLevel} onValueChange={setKnowledgeLevel} required>
                    <SelectTrigger>
                      <SelectValue placeholder="Select level" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Beginner">Beginner</SelectItem>
                      <SelectItem value="Intermediate">Intermediate</SelectItem>
                      <SelectItem value="Advanced">Advanced</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <Button
                type="submit"
                className="w-full bg-primary hover:bg-primary/90 text-white shadow-glow transition-all duration-300"
                disabled={isLoading}
              >
                {isLoading ? 'Creating Goal...' : 'Generate Diagnostic Assessment'}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
