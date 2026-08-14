import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Calendar, Clock, BookOpen, CheckCircle, Circle, PlayCircle, Upload, FileText, Brain, Target, ArrowRight, Zap, ListChecks } from 'lucide-react';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';

type WorkspaceStep = 'UPLOAD' | 'ANALYZING' | 'PREFERENCES' | 'GENERATING' | 'DASHBOARD';

export default function StudyPlan() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [step, setStep] = useState<WorkspaceStep>('UPLOAD');
  const [file, setFile] = useState<File | null>(null);
  const [analysis, setAnalysis] = useState<any>(null);
  
  // Preferences
  const [examDate, setExamDate] = useState<string>('');
  const [studyHours, setStudyHours] = useState<number[]>([3]);
  const [knowledgeLevel, setKnowledgeLevel] = useState<string>('Intermediate');
  const [studyStyle, setStudyStyle] = useState<string>('Visual');

  // Dashboard Data
  const [sessions, setSessions] = useState<any[]>([]);
  const [missedSessions, setMissedSessions] = useState<boolean>(false);
  const [uploading, setUploading] = useState(false);

  // Auto-check if they already have an active plan for this document
  useEffect(() => {
    // In a real app we'd fetch the latest plan. For the hackathon flow, we start at UPLOAD.
  }, [user]);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (!selectedFile) return;
    
    const allowedTypes = ['application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'application/vnd.openxmlformats-officedocument.presentationml.presentation', 'text/plain'];
    if (!allowedTypes.includes(selectedFile.type)) {
      toast.error('Unsupported file format. Please upload PDF, DOCX, PPTX, or TXT.');
      return;
    }

    setFile(selectedFile);
    setUploading(true);

    try {
      // Simulate file upload to Supabase storage
      await new Promise(resolve => setTimeout(resolve, 1500));
      setStep('ANALYZING');
      
      // Call backend AI analysis
      const { data, error } = await supabase.functions.invoke('analyze-study-material', {
        body: { documentId: 'simulated-doc-id' }
      });

      if (error) throw error;
      
      setTimeout(() => {
        setAnalysis(data.analysis);
        setStep('PREFERENCES');
      }, 3000); // Simulate "Thinking" time for UX
      
    } catch (err) {
      console.error(err);
      toast.error('Failed to process document');
      setStep('UPLOAD');
    } finally {
      setUploading(false);
    }
  };

  const handleGeneratePlan = async () => {
    if (!examDate) {
      toast.error("Please select an exam date");
      return;
    }

    setStep('GENERATING');
    
    try {
      const { data, error } = await supabase.functions.invoke('generate-document-plan', {
        body: { 
          documentId: 'simulated-doc-id',
          examDate,
          studyHours: studyHours[0],
          knowledgeLevel,
          studyStyle,
          topics: analysis.topics
        }
      });

      if (error) throw error;

      setTimeout(() => {
        setSessions(data.sessions);
        setMissedSessions(true); // Simulate a missed session for demonstration
        setStep('DASHBOARD');
        toast.success("AI Study Plan Generated Successfully!");
      }, 2500);

    } catch (err) {
      console.error(err);
      toast.error('Failed to generate study plan');
      setStep('PREFERENCES');
    }
  };

  const toggleSessionCompletion = (id: string) => {
    setSessions(prev => prev.map(s => 
      s.id === id ? { ...s, completed: !s.completed } : s
    ));
    toast.success('Progress updated!');
  };

  const renderUpload = () => (
    <div className="max-w-2xl mx-auto text-center space-y-6">
      <div className="mb-8">
        <h1 className="text-4xl font-bold mb-4">AI Document Intelligence</h1>
        <p className="text-muted-foreground text-lg">Upload your syllabus, lecture notes, or textbook. AI will build your personalized roadmap.</p>
      </div>

      <Card className="border-2 border-dashed border-primary/50 hover:border-primary transition-colors bg-background/50 backdrop-blur-sm cursor-pointer relative overflow-hidden group">
        <input 
          type="file" 
          accept=".pdf,.docx,.pptx,.txt"
          onChange={handleFileUpload}
          disabled={uploading}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
        />
        <CardContent className="p-12 flex flex-col items-center justify-center">
          <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
            <Upload className="w-10 h-10 text-primary" />
          </div>
          <h3 className="text-2xl font-semibold mb-2">Drag and drop your file here</h3>
          <p className="text-muted-foreground mb-6">or click to browse files</p>
          <div className="flex gap-2">
            <Badge variant="outline">PDF</Badge>
            <Badge variant="outline">DOCX</Badge>
            <Badge variant="outline">PPTX</Badge>
            <Badge variant="outline">TXT</Badge>
          </div>
          {uploading && (
            <div className="mt-8 w-full max-w-xs space-y-2">
              <Progress value={45} className="h-2" />
              <p className="text-sm font-medium">Uploading {file?.name}...</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );

  const renderAnalyzing = () => (
    <div className="max-w-xl mx-auto text-center space-y-8 py-12">
      <div className="relative w-32 h-32 mx-auto">
        <div className="absolute inset-0 border-4 border-primary/20 rounded-full animate-spin border-t-primary"></div>
        <Brain className="absolute inset-0 m-auto w-12 h-12 text-primary animate-pulse" />
      </div>
      <div className="space-y-4">
        <h2 className="text-2xl font-bold">AI is analyzing your document...</h2>
        <div className="space-y-2 text-muted-foreground">
          <p className="animate-fade-in opacity-0" style={{ animationDelay: '0.5s', animationFillMode: 'forwards' }}>✓ Extracting text and layout...</p>
          <p className="animate-fade-in opacity-0" style={{ animationDelay: '1.5s', animationFillMode: 'forwards' }}>✓ Identifying core topics and chapters...</p>
          <p className="animate-fade-in opacity-0" style={{ animationDelay: '2.5s', animationFillMode: 'forwards' }}>✓ Estimating complexity and study hours...</p>
        </div>
      </div>
    </div>
  );

  const renderPreferences = () => (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-1 space-y-4">
          <Card className="bg-primary/5 border-primary/20">
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><Zap className="w-5 h-5 text-primary" /> AI Insights</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-sm">
              <div>
                <span className="font-semibold block text-muted-foreground mb-1">Topics Found</span>
                <ul className="list-disc list-inside space-y-1">
                  {analysis?.topics.map((t: string) => <li key={t}>{t}</li>)}
                </ul>
              </div>
              <div className="pt-2 border-t">
                <span className="font-semibold block text-muted-foreground mb-1">Estimated Effort</span>
                <p className="text-lg font-bold">{analysis?.estimatedHours} Hours</p>
                <Badge variant="secondary" className="mt-1">{analysis?.difficulty} Difficulty</Badge>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="md:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Personalize Your Plan</CardTitle>
              <CardDescription>Configure your availability and learning style to generate the perfect schedule.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-3">
                <Label className="text-base">📅 When is your exam?</Label>
                <Input type="date" value={examDate} onChange={e => setExamDate(e.target.value)} />
              </div>

              <div className="space-y-4">
                <Label className="text-base flex justify-between">
                  <span>⏱ How many hours can you study each day?</span>
                  <span className="font-bold text-primary">{studyHours[0]} Hours</span>
                </Label>
                <Slider value={studyHours} onValueChange={setStudyHours} max={12} min={1} step={1} className="py-4" />
              </div>

              <div className="space-y-3">
                <Label className="text-base">🎓 What's your current knowledge level?</Label>
                <RadioGroup value={knowledgeLevel} onValueChange={setKnowledgeLevel} className="flex gap-4">
                  {['Beginner', 'Intermediate', 'Advanced'].map(lvl => (
                    <div key={lvl} className="flex items-center space-x-2 border rounded-lg p-3 flex-1 cursor-pointer hover:border-primary">
                      <RadioGroupItem value={lvl} id={lvl} />
                      <Label htmlFor={lvl} className="cursor-pointer">{lvl}</Label>
                    </div>
                  ))}
                </RadioGroup>
              </div>

              <div className="space-y-3">
                <Label className="text-base">📖 Preferred learning style</Label>
                <RadioGroup value={studyStyle} onValueChange={setStudyStyle} className="grid grid-cols-2 gap-4">
                  {['Reading', 'Visual', 'Practical', 'Mixed'].map(style => (
                    <div key={style} className="flex items-center space-x-2 border rounded-lg p-3 cursor-pointer hover:border-primary">
                      <RadioGroupItem value={style} id={style} />
                      <Label htmlFor={style} className="cursor-pointer">{style}</Label>
                    </div>
                  ))}
                </RadioGroup>
              </div>

              <Button onClick={handleGeneratePlan} className="w-full text-lg h-14 mt-4" size="lg">
                Generate My Study Plan <ArrowRight className="ml-2 w-5 h-5" />
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );

  const renderDashboard = () => {
    const todaySession = sessions[0];
    const completedCount = todaySession?.topics.filter((_:any, i:number) => todaySession.completed).length || 0; // simplistic
    const progress = todaySession?.completed ? 100 : 0;

    return (
      <div className="max-w-5xl mx-auto space-y-6">
        <div className="flex justify-between items-end">
          <div>
            <h1 className="text-3xl font-bold mb-2">Your AI Study Dashboard</h1>
            <p className="text-muted-foreground flex items-center gap-2">
              <FileText className="w-4 h-4" /> {file?.name || 'Database_Management_System.pdf'}
            </p>
          </div>
          <div className="flex gap-3">
            <Button variant="outline" onClick={() => navigate('/mock-test')}>
              <Target className="w-4 h-4 mr-2" /> Mock Test
            </Button>
            <Button onClick={() => navigate('/chat')}>
              <Brain className="w-4 h-4 mr-2" /> AI Tutor
            </Button>
          </div>
        </div>

        {missedSessions && (
          <div className="bg-destructive/10 border border-destructive/20 text-destructive p-4 rounded-xl flex items-start gap-3">
            <Zap className="w-5 h-5 mt-0.5 flex-shrink-0" />
            <div>
              <h4 className="font-semibold">⚠️ Study Plan Automatically Updated</h4>
              <p className="text-sm opacity-90">We noticed you missed yesterday's session. The AI has redistributed the unfinished topics to ensure you still hit your goal by the exam date.</p>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <Card className="border-primary shadow-glow shadow-primary/20">
              <CardHeader className="bg-primary/5 border-b pb-4">
                <div className="flex justify-between items-center">
                  <CardTitle className="text-xl">Today's Focus: {todaySession?.title}</CardTitle>
                  <Badge variant="default" className="text-sm"><Clock className="w-3 h-3 mr-1"/> {todaySession?.duration / 60}h</Badge>
                </div>
              </CardHeader>
              <CardContent className="pt-6">
                <div className="mb-6 space-y-2">
                  <div className="flex justify-between text-sm font-medium">
                    <span>Progress</span>
                    <span>{progress}%</span>
                  </div>
                  <Progress value={progress} className="h-3" />
                </div>
                
                <div className="space-y-3">
                  {todaySession?.topics.map((topic: string, i: number) => (
                    <div key={i} className="flex items-center justify-between p-3 border rounded-lg hover:bg-muted/50 transition-colors">
                      <div className="flex items-center gap-3">
                        <ListChecks className="w-5 h-5 text-muted-foreground" />
                        <span className="font-medium">{topic}</span>
                      </div>
                      <Button variant={todaySession.completed ? "default" : "outline"} size="sm" onClick={() => toggleSessionCompletion(todaySession.id)}>
                        {todaySession.completed ? <CheckCircle className="w-4 h-4 mr-1" /> : <Circle className="w-4 h-4 mr-1" />}
                        {todaySession.completed ? 'Done' : 'Mark Complete'}
                      </Button>
                    </div>
                  ))}
                </div>
                
                <Button className="w-full mt-6" size="lg" variant={todaySession?.completed ? "secondary" : "default"}>
                  <PlayCircle className="w-5 h-5 mr-2" /> 
                  {todaySession?.completed ? 'Review Material' : 'Start Studying Now'}
                </Button>
              </CardContent>
            </Card>

            <h3 className="text-xl font-bold mt-8 mb-4">Upcoming Schedule</h3>
            <div className="space-y-3">
              {sessions.slice(1, 5).map((session, idx) => (
                <Card key={idx} className={`border ${session.type === 'revision' ? 'bg-secondary/10 border-secondary' : 'bg-card'}`}>
                  <CardContent className="p-4 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className={`w-12 h-12 rounded-full flex items-center justify-center font-bold ${session.type === 'revision' ? 'bg-secondary text-secondary-foreground' : 'bg-primary/10 text-primary'}`}>
                        Day {session.day}
                      </div>
                      <div>
                        <h4 className="font-semibold">{session.title}</h4>
                        <p className="text-sm text-muted-foreground flex gap-2">
                          <Calendar className="w-3 h-3 mt-0.5" /> {new Date(session.date).toLocaleDateString()} 
                          <span className="mx-1">•</span>
                          {session.topics.length} Modules
                        </p>
                      </div>
                    </div>
                    {session.type === 'revision' && <Badge variant="secondary">Spaced Repetition</Badge>}
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>

          <div className="lg:col-span-1 space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">AI Document Context</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <h5 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-2">Important Concepts</h5>
                  <div className="flex flex-wrap gap-2">
                    {analysis?.importantConcepts?.map((c: string) => (
                      <Badge key={c} variant="outline" className="bg-background">{c}</Badge>
                    ))}
                  </div>
                </div>
                <div className="pt-4 border-t">
                  <h5 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-2">Prerequisites</h5>
                  <ul className="list-disc list-inside text-sm space-y-1">
                    {analysis?.prerequisites?.map((p: string) => <li key={p}>{p}</li>)}
                  </ul>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-background p-4 md:p-8 pt-24 pb-32">
      {step === 'UPLOAD' && renderUpload()}
      {(step === 'ANALYZING' || step === 'GENERATING') && renderAnalyzing()}
      {step === 'PREFERENCES' && renderPreferences()}
      {step === 'DASHBOARD' && renderDashboard()}
    </div>
  );
}
