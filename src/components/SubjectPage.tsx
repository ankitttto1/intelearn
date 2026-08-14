import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { DocumentUpload } from "@/components/DocumentUpload";
import { TopicMindMap } from "@/components/TopicMindMap";
import { StudyProgressCard } from "@/components/subject/StudyProgressCard";
import { SemanticSearch } from "@/components/SemanticSearch";
import { useGlobalExtractionState } from "@/hooks/useGlobalExtractionState";
import { AnalyticsContainer } from "@/components/analytics/AnalyticsContainer";
import { BrainLoader } from "@/components/ui/brain-loader";
import { Target } from "lucide-react";

// New imports for refactored components
import { SubjectPageHeader } from "@/components/subject/SubjectPageHeader";
import { MaterialsTab } from "@/components/subject/MaterialsTab";
import { useSubjectData } from "@/hooks/useSubjectData";
export const SubjectPage = () => {
  const { id: subjectId } = useParams<{ id: string }>();
  const [activeTab, setActiveTab] = useState<string>('mindmap');
  const [completionTriggered, setCompletionTriggered] = useState(false); // Prevent multiple completions
  const { isExtracting, extractionState } = useGlobalExtractionState(subjectId);
  const navigate = useNavigate();
  
  const {
    subject,
    documents,
    topics,
    loading,
    topicsLoading,
    analysisStatus,
    handleAnalysisComplete,
    handleDocumentView
  } = useSubjectData(subjectId!);
  const handleAnalysisCompleteWithTab = async () => {
    if (completionTriggered) return; // Prevent multiple calls
    setCompletionTriggered(true);
    
    await handleAnalysisComplete();
    setActiveTab('mindmap');
    
    // Reset completion flag after a delay
    setTimeout(() => setCompletionTriggered(false), 3000);
  };

  const handleTopicClick = (topicId: string) => {
    navigate(`/subject/${subjectId}/topic/${topicId}`);
  };
  if (loading || topicsLoading) {
    return <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <BrainLoader size="lg" />
      </div>;
  }
  if (!subject) {
    return <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <div className="text-center max-w-md mx-auto">
          <h2 className="text-xl font-bold text-foreground mb-2">Subject not found</h2>
          <p className="text-muted-foreground mb-4 text-sm">The subject you're looking for doesn't exist.</p>
          <Button onClick={() => navigate('/dashboard')} className="w-full">
            Back to Dashboard
          </Button>
        </div>
      </div>;
  }
  return (
    <div className="min-h-screen bg-background">
      <SubjectPageHeader subject={subject} analysisStatus={analysisStatus} />


      {/* Main Content */}
      <main className="px-4 py-6 sm:px-6 sm:py-8">
        {topics.length === 0 && !loading && <div className="space-y-6 sm:space-y-8">
            

            <div className="grid gap-4 sm:gap-6 max-w-4xl mx-auto">
              <DocumentUpload 
                subjectId={subjectId!} 
                onAnalysisComplete={handleAnalysisCompleteWithTab}
                onCancel={() => {}}
              />
            </div>
          </div>}

        {topics.length > 0 && <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <TabsList className="grid w-full grid-cols-5 max-w-3xl mx-auto mb-6 sm:mb-8">
              <TabsTrigger value="mindmap" className="text-xs sm:text-sm">Mind Map</TabsTrigger>
              <TabsTrigger value="search" className="text-xs sm:text-sm">Search</TabsTrigger>
              <TabsTrigger value="analytics" className="text-xs sm:text-sm">Analytics</TabsTrigger>
              <TabsTrigger value="materials" className="text-xs sm:text-sm">Materials</TabsTrigger>
              <TabsTrigger value="progress" className="text-xs sm:text-sm">Progress</TabsTrigger>
            </TabsList>
            
            <TabsContent value="mindmap" className="space-y-4 sm:space-y-6">
              <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mb-4 sm:mb-6">
                <div>
                  <h2 className="text-xl sm:text-2xl font-bold text-foreground mb-1">
                    Interactive Study Mind Map
                  </h2>
                  <p className="text-muted-foreground text-sm">
                    Click on any topic node to start an AI-powered learning session
                  </p>
                </div>
                <Button 
                  onClick={() => navigate('/mock-test', { state: { subject: subject.name, subjectId: subjectId } })}
                  className="bg-primary hover:bg-primary/90 text-xs sm:text-sm flex items-center gap-2 shadow-sm"
                >
                  <Target className="w-4 h-4" />
                  Generate Mock Test
                </Button>
              </div>
              
              <div className="h-[50vh] sm:h-[60vh]">
                <TopicMindMap subjectId={subjectId!} onTopicClick={handleTopicClick} />
              </div>
            </TabsContent>
            
            <TabsContent value="search" className="space-y-4 sm:space-y-6">
              
              {isExtracting ? (
                <div className="space-y-6">
                  <div className="text-center py-12 opacity-50">
                    <div className="text-muted-foreground">
                      Enhanced question extraction is in progress...
                    </div>
                    <div className="text-sm text-muted-foreground mt-2">
                      Search will be available once extraction completes
                    </div>
                  </div>
                </div>
              ) : (
                <SemanticSearch subjectId={subjectId!} />
              )}
            </TabsContent>
            
            <TabsContent value="analytics" className="space-y-4 sm:space-y-6">
              <AnalyticsContainer subjectId={subjectId!} />
            </TabsContent>
            
            <TabsContent value="materials" className="space-y-4 sm:space-y-6">
              <MaterialsTab 
                subject={subject} 
                documents={documents} 
                onDocumentView={handleDocumentView} 
              />
            </TabsContent>

            <TabsContent value="progress" className="space-y-4 sm:space-y-6">
              <div className="space-y-4 sm:space-y-6">
                <StudyProgressCard 
                  subjectId={subjectId!} 
                  documentsCount={documents.length} 
                  analysisStatus={analysisStatus} 
                />
              </div>
            </TabsContent>
          </Tabs>}
      </main>
    </div>
  );
};
