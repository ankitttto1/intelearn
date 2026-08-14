import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Brain, GraduationCap, Target } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

interface OnboardingScreenProps {
  userId: string;
  onComplete: () => void;
}

export const OnboardingScreen = ({ userId, onComplete }: OnboardingScreenProps) => {
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [educationLevel, setEducationLevel] = useState('');
  const [targetExam, setTargetExam] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const educationLevels = [
    'Class 9',
    'Class 10',
    'Class 11',
    'Class 12',
    'College 1st Year',
    'College 2nd Year',
    'College 3rd Year',
    'College 4th Year',
    'Graduate',
    'Post Graduate'
  ];

  const targetExams = [
    'JEE (Mains + Advanced)',
    'NEET',
    'CBSE Board Exams',
    'State Board Exams',
    'UPSC',
    'College Exams',
    'Competitive Exams',
    'Professional Certification',
    'Other'
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!name.trim() || !educationLevel || !targetExam) {
      toast.error('Please fill in all fields');
      return;
    }

    setIsLoading(true);

    try {
      // First, check if a profile already exists
      const { data: existingProfile } = await supabase
        .from('profiles')
        .select('id')
        .eq('user_id', userId)
        .single();

      let error;
      
      if (existingProfile) {
        // Update existing profile
        const result = await supabase
          .from('profiles')
          .update({
            full_name: name.trim(),
            education_level: educationLevel,
            target_exam: targetExam,
            onboarding_completed: true
          })
          .eq('user_id', userId);
        error = result.error;
      } else {
        // Insert new profile
        const result = await supabase
          .from('profiles')
          .insert({
            user_id: userId,
            full_name: name.trim(),
            education_level: educationLevel,
            target_exam: targetExam,
            onboarding_completed: true
          });
        error = result.error;
      }

      if (error) throw error;

      toast.success('Welcome to Intelearn! Your profile has been set up.');
      onComplete();
      navigate('/learning-goal');
    } catch (error) {
      console.error('Error saving profile:', error);
      toast.error('Failed to save profile information');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-subtle flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <Card className="glass border border-black/20 rounded-xl">
          <CardHeader className="text-center">
            <div className="flex items-center gap-3 justify-center mb-4">
              <img 
                src="/favicon.ico" 
                alt="Intelearn Logo" 
                className="w-12 h-12 object-contain rounded-xl shadow-glow"
              />
              <CardTitle className="text-2xl">Welcome to Intelearn!</CardTitle>
            </div>
            <p className="text-muted-foreground">
              Let's personalize your learning experience
            </p>
          </CardHeader>

          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="name" className="flex items-center gap-2">
                  <GraduationCap className="w-4 h-4" />
                  What is your name?
                </Label>
                <Input
                  id="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter your full name"
                  required
                  className="w-full"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="education-level" className="flex items-center gap-2">
                  <Brain className="w-4 h-4" />
                  Education Level
                </Label>
                <Select value={educationLevel} onValueChange={setEducationLevel} required>
                  <SelectTrigger>
                    <SelectValue placeholder="Select your current education level" />
                  </SelectTrigger>
                  <SelectContent>
                    {educationLevels.map((level) => (
                      <SelectItem key={level} value={level}>
                        {level}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="target-exam" className="flex items-center gap-2">
                  <Target className="w-4 h-4" />
                  Target Exam
                </Label>
                <Select value={targetExam} onValueChange={setTargetExam} required>
                  <SelectTrigger>
                    <SelectValue placeholder="Select your target exam" />
                  </SelectTrigger>
                  <SelectContent>
                    {targetExams.map((exam) => (
                      <SelectItem key={exam} value={exam}>
                        {exam}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <Button
                type="submit"
                className="w-full bg-gradient-primary hover:shadow-glow transition-all duration-300 border border-green-500"
                disabled={isLoading}
              >
                {isLoading ? 'Setting up your profile...' : 'Complete Setup'}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
