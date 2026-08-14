import { Eye, FileText, BarChart3, Target } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { SubjectDescriptionCard } from "./SubjectDescriptionCard";

interface Document {
  id: string;
  name: string;
  type: string;
  file_size: number;
  file_path?: string;
  created_at: string;
  analysis_status?: string;
}

interface Subject {
  id?: string;
  name: string;
  description?: string;
}

interface MaterialsTabProps {
  subject: Subject;
  documents: Document[];
  onDocumentView: (doc: Document) => void;
}

export const MaterialsTab = ({ subject, documents, onDocumentView }: MaterialsTabProps) => {
  const navigate = useNavigate();
  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const handleGenerateMockTest = () => {
    navigate('/mock-test', { state: { subject: subject.name, subjectId: subject.id } });
  };

  return (
    <div className="space-y-4 sm:space-y-6">
      <SubjectDescriptionCard subjectName={subject.name} description={subject.description} />
      
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-lg sm:text-xl flex items-center gap-2">
            <FileText className="w-5 h-5" />
            Uploaded Documents
          </CardTitle>
          <Button 
            onClick={handleGenerateMockTest}
            className="bg-primary hover:bg-primary/90 text-xs sm:text-sm flex items-center gap-2"
          >
            <Target className="w-4 h-4" />
            Generate Mock Test
          </Button>
        </CardHeader>
        <CardContent className="pt-4">
          <div className="space-y-3 sm:space-y-4">
            {documents.length === 0 ? (
              <div className="text-center py-8">
                <FileText className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground text-sm">
                  No documents uploaded yet
                </p>
                <p className="text-xs text-muted-foreground mt-2">
                  Upload syllabus and PYQ documents to get started
                </p>
              </div>
            ) : (
              documents.map(doc => (
                <div 
                  key={doc.id} 
                  className="flex items-center gap-3 p-2 bg-muted/30 rounded-lg border hover:bg-muted/50 transition-colors"
                >
                  <div className="w-8 h-8 bg-primary/10 rounded-md flex items-center justify-center flex-shrink-0">
                    <FileText className="w-4 h-4 text-primary" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-sm truncate text-foreground">{doc.name}</p>
                    <span className="text-xs text-muted-foreground">
                      {formatFileSize(doc.file_size)}
                    </span>
                  </div>
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    className="h-7 px-2" 
                    onClick={() => onDocumentView(doc)}
                  >
                    <Eye className="w-3 h-3" />
                  </Button>
                </div>
              ))
            )}
          </div>
          
          {documents.length > 0 && (
            <div className="mt-6 p-4 bg-primary/5 rounded-lg border border-primary/20 flex items-center justify-between">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <BarChart3 className="w-4 h-4 text-primary" />
                  <h4 className="font-medium text-sm">Analysis Summary</h4>
                </div>
                <div className="flex gap-6 text-center">
                  <div>
                    <div className="text-lg font-bold text-primary">{documents.length}</div>
                    <div className="text-xs text-muted-foreground">Documents</div>
                  </div>
                  <div>
                    <div className="text-lg font-bold text-primary">
                      {documents.filter(d => d.analysis_status === 'completed').length}
                    </div>
                    <div className="text-xs text-muted-foreground">Analyzed</div>
                  </div>
                </div>
              </div>
              <Button onClick={handleGenerateMockTest} variant="secondary" className="gap-2">
                <Target className="w-4 h-4" />
                Start Mock Test
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};
