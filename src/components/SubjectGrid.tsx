import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Plus, FolderOpen, BookOpen, Upload, Trash2, MoreVertical } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { CreateSubjectDialog } from "@/components/CreateSubjectDialog";
import { DeleteSubjectDialog } from "@/components/DeleteSubjectDialog";
import { useAuth } from "@/hooks/useAuth";

interface Subject {
  id: string;
  name: string;
  description?: string;
  color?: string;
  created_at: string;
  updated_at: string;
  user_id: string;
  topicsCount?: number;
  documentsCount?: number;
  studiedTopics?: number;
}

export const SubjectGrid = () => {
  const { user } = useAuth();
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [selectedSubject, setSelectedSubject] = useState<Subject | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (user) {
      fetchSubjects();
    }
  }, [user]);

  useEffect(() => {
    // Listen for create dialog event from bottom nav
    const handleCreateEvent = () => {
      setShowCreateDialog(true);
    };
    
    window.addEventListener('openCreateDialog', handleCreateEvent);
    return () => window.removeEventListener('openCreateDialog', handleCreateEvent);
  }, []);

  const fetchSubjects = async () => {
    try {
      if (!user) {
        setLoading(false);
        return;
      }

      const { data, error } = await supabase
        .from('subjects')
        .select('*')
        .eq('user_id', user.id)
        .order('updated_at', { ascending: false });

      if (error) throw error;
      
      // Fetch additional data for each subject
      const subjectsWithStats = await Promise.all(
        (data || []).map(async (subject) => {
          // Get topics count
          const { count: topicsCount } = await supabase
            .from('topics')
            .select('*', { count: 'exact', head: true })
            .eq('subject_id', subject.id);

          // Get documents count
          const { count: documentsCount } = await supabase
            .from('documents')
            .select('*', { count: 'exact', head: true })
            .eq('subject_id', subject.id);

          // Get studied topics count (topics with chat sessions)
          const { data: chatSessions } = await supabase
            .from('chat_sessions')
            .select('topic_id')
            .eq('user_id', user.id);

          const { data: subjectTopics } = await supabase
            .from('topics')
            .select('id')
            .eq('subject_id', subject.id);

          const subjectTopicIds = new Set(subjectTopics?.map(t => t.id) || []);
          const studiedTopicIds = new Set(
            chatSessions?.filter(cs => subjectTopicIds.has(cs.topic_id)).map(cs => cs.topic_id) || []
          );

          return {
            ...subject,
            topicsCount: topicsCount || 0,
            documentsCount: documentsCount || 0,
            studiedTopics: studiedTopicIds.size
          };
        })
      );
      
      setSubjects(subjectsWithStats);
    } catch (error) {
      console.error('Error fetching subjects:', error);
      toast.error('Failed to load subjects');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateSubject = () => {
    setShowCreateDialog(true);
  };

  const handleSubjectCreated = (newSubject: Subject) => {
    setSubjects(prev => [newSubject, ...prev]);
    setShowCreateDialog(false);
  };

  const handleDeleteSubject = (subject: Subject) => {
    setSelectedSubject(subject);
    setShowDeleteDialog(true);
  };

  const handleSubjectDeleted = () => {
    if (selectedSubject) {
      setSubjects(prev => prev.filter(s => s.id !== selectedSubject.id));
      setSelectedSubject(null);
    }
    fetchSubjects(); // Refresh the list
  };

  const getSubjectIcon = (name: string) => {
    const lowerName = name.toLowerCase();
    if (lowerName.includes('physics') || lowerName.includes('chemistry') || lowerName.includes('biology')) {
      return <BookOpen className="w-5 h-5" />;
    }
    return <FolderOpen className="w-5 h-5" />;
  };

  const getSubjectColor = (color?: string) => {
    return color || '#4DB6AC';
  };

  if (loading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6">
        {[...Array(8)].map((_, i) => (
          <Card key={i} className="animate-pulse">
            <CardContent className="p-4 sm:p-6">
              <div className="w-full h-24 sm:h-32 bg-muted rounded-lg mb-4"></div>
              <div className="h-4 bg-muted rounded mb-2"></div>
              <div className="h-3 bg-muted rounded w-2/3"></div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  const hasMultipleSubjects = subjects.length >= 4;
  
  return (
    <>
      <div className={`grid gap-4 ${hasMultipleSubjects 
        ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4' 
        : 'grid-cols-1 sm:grid-cols-2 gap-4'
      }`}>
        {/* Create New Subject Card - Only show if no subjects exist */}
        {subjects.length === 0 && (
          <Card 
            className="border-2 border-dashed border-primary/30 hover:border-primary/60 
              transition-all duration-300 cursor-pointer group
              hover:scale-[1.02] hover:-translate-y-1 hover:shadow-card-hover"
            onClick={handleCreateSubject}
          >
            <CardContent className="p-4 sm:p-6 flex flex-col items-center justify-center h-40 sm:h-48 text-center">
              <div className="w-12 h-12 sm:w-16 sm:h-16 bg-primary/10 rounded-2xl flex items-center justify-center mb-3 sm:mb-4 group-hover:bg-primary/20 transition-colors">
                <Plus className="w-6 h-6 sm:w-8 sm:h-8 text-primary" />
              </div>
              <h3 className="text-base sm:text-lg font-semibold text-foreground mb-2">
                Create New Subject
              </h3>
              <p className="text-xs sm:text-sm text-muted-foreground">
                Add a new subject folder to organize your study materials
              </p>
            </CardContent>
          </Card>
        )}

        {/* Subject Cards */}
        {subjects.map((subject) => (
          <Card
            key={subject.id}
            className={`transition-all duration-200 group relative cursor-pointer border-border/50
              hover:shadow-md hover:border-primary/20
              ${hasMultipleSubjects ? 'h-32' : 'h-20'}
            `}
            onClick={() => navigate(`/subject/${subject.id}`)}
          >
            <div 
              className={`p-4 h-full rounded-xl ${
                hasMultipleSubjects 
                  ? 'flex flex-col justify-between' 
                  : 'flex items-center gap-3'
              }`}
            >
              {hasMultipleSubjects ? (
                <>
                  {/* Vertical Layout for Multiple Subjects */}
                  <div className="flex items-center justify-between">
                    <div 
                      className="w-10 h-10 rounded-xl flex items-center justify-center text-primary-foreground group-hover:scale-105 transition-transform"
                      style={{ backgroundColor: getSubjectColor(subject.color) }}
                    >
                      {getSubjectIcon(subject.name)}
                    </div>
                    
                    <DropdownMenu modal={false}>
                      <DropdownMenuTrigger asChild>
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          className="h-7 w-7 z-10 hover:bg-accent"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <MoreVertical className="w-3.5 h-3.5" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="z-50 bg-background border border-border">
                        <DropdownMenuItem 
                          onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            handleDeleteSubject(subject);
                          }}
                          className="text-destructive focus:text-destructive"
                        >
                          <Trash2 className="w-4 h-4 mr-2" />
                          Delete Subject
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                  
                  <div>
                    <h3 className="text-sm font-semibold text-foreground mb-2 line-clamp-2">
                      {subject.name}
                    </h3>
                    <div className="flex items-center justify-between text-xs text-muted-foreground">
                      <div className="flex items-center gap-1">
                        <span>{subject.topicsCount || 0}</span>
                        <BookOpen className="w-3 h-3" />
                      </div>
                      <div className="flex items-center gap-1">
                        <span>{subject.documentsCount || 0}</span>
                        <Upload className="w-3 h-3" />
                      </div>
                      <Badge variant="secondary" className="text-xs px-2 py-0.5 bg-primary/10 text-primary border-0">
                        {subject.topicsCount > 0 ? Math.round((subject.studiedTopics || 0) / subject.topicsCount * 100) : 0}%
                      </Badge>
                    </div>
                  </div>
                </>
              ) : (
                <>
                  {/* Horizontal Layout for Few Subjects */}
                  <div 
                    className="w-9 h-9 rounded-lg flex items-center justify-center text-primary-foreground group-hover:scale-105 transition-transform flex-shrink-0"
                    style={{ backgroundColor: getSubjectColor(subject.color) }}
                  >
                    {getSubjectIcon(subject.name)}
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <h3 className="text-sm font-medium text-foreground truncate mb-1">
                      {subject.name.length > 20 ? `${subject.name.substring(0, 20)}...` : subject.name}
                    </h3>
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <span>{subject.topicsCount || 0} topics</span>
                      <span className="text-border">•</span>
                      <span>{subject.documentsCount || 0} docs</span>
                      <span className="text-border">•</span>
                      <span className="text-primary font-medium">
                        {subject.topicsCount > 0 ? Math.round((subject.studiedTopics || 0) / subject.topicsCount * 100) : 0}%
                      </span>
                    </div>
                  </div>

                  <DropdownMenu modal={false}>
                    <DropdownMenuTrigger asChild>
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        className="h-7 w-7 flex-shrink-0 z-10 hover:bg-accent"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <MoreVertical className="w-3.5 h-3.5" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="z-50 bg-background border border-border">
                      <DropdownMenuItem 
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          handleDeleteSubject(subject);
                        }}
                        className="text-destructive focus:text-destructive"
                      >
                        <Trash2 className="w-4 h-4 mr-2" />
                        Delete Subject
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </>
              )}
            </div>
          </Card>
        ))}
      </div>

      <CreateSubjectDialog 
        open={showCreateDialog}
        onOpenChange={setShowCreateDialog}
        onSubjectCreated={handleSubjectCreated}
      />
      
      {selectedSubject && (
        <DeleteSubjectDialog
          open={showDeleteDialog}
          onOpenChange={setShowDeleteDialog}
          subjectId={selectedSubject.id}
          subjectName={selectedSubject.name}
          onSubjectDeleted={handleSubjectDeleted}
        />
      )}
    </>
  );
};
