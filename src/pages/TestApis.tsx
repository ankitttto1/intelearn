import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CheckCircle, XCircle, Loader2, ArrowLeft } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";

interface APITest {
  name: string;
  status: 'idle' | 'testing' | 'success' | 'error';
  error?: string;
}

export default function TestApis() {
  const navigate = useNavigate();
  const [apiTests, setApiTests] = useState<APITest[]>([
    { name: 'MongoDB Connection', status: 'idle' },
    { name: 'Advanced Chat Model', status: 'idle' },
    { name: 'Text to Speech Model', status: 'idle' }
  ]);
  const [testing, setTesting] = useState(false);

  const updateTestStatus = (index: number, status: APITest['status'], error?: string) => {
    setApiTests(prev => prev.map((test, i) => 
      i === index ? { ...test, status, error } : test
    ));
  };

  const testDatabaseConnection = async (index: number) => {
    updateTestStatus(index, 'testing');
    try {
      const { data, error } = await supabase.from('profiles').select('id').limit(1);
      if (error) throw error;
      updateTestStatus(index, 'success');
    } catch (error: any) {
      updateTestStatus(index, 'error', error.message);
    }
  };

  const testVertexChat = async (index: number) => {
    updateTestStatus(index, 'testing');
    try {
      const { data, error } = await supabase.functions.invoke('vertex-chat', {
        body: { 
          test: true,
          topicName: 'Test Topic',
          actionType: 'explain'
        }
      });
      if (error) throw error;
      if (data && data.success) {
        updateTestStatus(index, 'success');
      } else {
        throw new Error(data?.error || 'Test failed');
      }
    } catch (error: any) {
      updateTestStatus(index, 'error', error.message);
    }
  };

  const testTextToSpeech = async (index: number) => {
    updateTestStatus(index, 'testing');
    try {
      const { data, error } = await supabase.functions.invoke('text-to-speech', {
        body: { test: true }
      });
      if (error) throw error;
      if (data && data.success) {
        updateTestStatus(index, 'success');
      } else {
        throw new Error(data?.error || 'Test failed');
      }
    } catch (error: any) {
      updateTestStatus(index, 'error', error.message);
    }
  };

  const testAllModels = async () => {
    setTesting(true);
    try {
      await testDatabaseConnection(0);
      await testVertexChat(1);
      await testTextToSpeech(2);
      
      const successCount = apiTests.filter(test => test.status === 'success').length;
      toast.success(`Testing complete! ${successCount}/${apiTests.length} models working`);
    } catch (error) {
      toast.error('Model testing failed');
    } finally {
      setTesting(false);
    }
  };

  const testFunctions = [
    testDatabaseConnection,
    testVertexChat,
    testTextToSpeech
  ];

  const getStatusIcon = (status: APITest['status']) => {
    switch (status) {
      case 'testing':
        return <Loader2 className="w-4 h-4 animate-spin text-primary" />;
      case 'success':
        return <CheckCircle className="w-4 h-4 text-green-500" />;
      case 'error':
        return <XCircle className="w-4 h-4 text-destructive" />;
      default:
        return <div className="w-4 h-4 rounded-full border-2 border-muted-foreground" />;
    }
  };

  const getStatusBadge = (status: APITest['status']) => {
    switch (status) {
      case 'testing':
        return <Badge variant="secondary">Testing...</Badge>;
      case 'success':
        return <Badge className="bg-green-500/90 text-green-50 dark:bg-green-600 dark:text-green-50">Working</Badge>;
      case 'error':
        return <Badge variant="destructive">Error</Badge>;
      default:
        return <Badge variant="outline">Not Tested</Badge>;
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card/30 backdrop-blur-md sticky top-0 z-50">
        <div className="px-4 py-3 sm:px-6 sm:py-4">
          <div className="flex items-center gap-4">
            <Button 
              variant="ghost" 
              size="icon"
              onClick={() => navigate('/settings')}
            >
              <ArrowLeft className="w-4 h-4" />
            </Button>
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-foreground">
                Test Models
              </h1>
              <p className="text-muted-foreground text-sm sm:text-base">Test all model integrations</p>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="px-4 py-6 sm:px-6 sm:py-8 pb-24">
        <div className="max-w-2xl mx-auto space-y-6">
          
          <Button onClick={testAllModels} disabled={testing} className="w-full mb-6 border border-success">
            {testing ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Testing All Models...
              </>
            ) : (
              'Test All Models'
            )}
          </Button>

          <div className="space-y-3">
            {apiTests.map((test, index) => (
              <div key={test.name} className="bg-card border border-border rounded-lg p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    {getStatusIcon(test.status)}
                    <div>
                      <p className="font-medium text-foreground">{test.name}</p>
                      {test.error && (
                        <p className="text-sm text-destructive mt-1">{test.error}</p>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {getStatusBadge(test.status)}
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => testFunctions[index](index)}
                      disabled={test.status === 'testing'}
                    >
                      Test
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
