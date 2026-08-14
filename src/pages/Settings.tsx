import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Globe, LogOut, User, TestTube, ChevronRight, CheckCircle2, XCircle, AlertCircle } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useLanguage, type Language } from "@/hooks/useLanguage";
import { useAuth } from "@/hooks/useAuth";
import { useIsMobile } from "@/hooks/use-mobile";
import { DesktopLayout } from "@/components/desktop/DesktopLayout";
import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";

interface FeatureStatus {
  name: string;
  available: boolean;
  description: string;
  requirement?: string;
}

const featureStatuses: FeatureStatus[] = [
  {
    name: "AI Chat",
    available: true,
    description: "Chat with AI tutor for study help",
    requirement: "Lovable AI (Included)"
  },
  {
    name: "Document Analysis",
    available: false,
    description: "Analyze syllabus and extract topics",
    requirement: "Requires GEMINI_API_KEY"
  },
  {
    name: "Semantic Search",
    available: false,
    description: "Search questions using AI embeddings",
    requirement: "Requires GEMINI_API_KEY"
  },
  {
    name: "PYQ Extraction",
    available: false,
    description: "Extract questions from PDF/images",
    requirement: "Requires GEMINI_API_KEY"
  },
  {
    name: "Text-to-Speech",
    available: false,
    description: "Listen to AI responses",
    requirement: "Requires Google TTS API Key"
  },
  {
    name: "YouTube Videos",
    available: false,
    description: "Get video recommendations for topics",
    requirement: "Requires YouTube API Key"
  }
];

export default function Settings() {
  const navigate = useNavigate();
  const { signOut, user } = useAuth();
  const { language, setLanguage, getLanguageOption, languageOptions } = useLanguage();
  const isMobile = useIsMobile();
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      fetchProfile();
    }
  }, [user]);

  const fetchProfile = async () => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('user_id', user?.id)
        .single();

      if (error && error.code !== 'PGRST116') {
        console.error('Error fetching profile:', error);
      } else {
        setProfile(data);
      }
    } catch (error) {
      console.error('Error fetching profile:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    await signOut();
    navigate('/auth');
  };

  const SettingsContent = () => (
    <main className={isMobile ? "px-4 py-6 sm:px-6 sm:py-8 pb-24" : "p-8 max-w-4xl mx-auto"}>
      <div className="space-y-4">
        
        {/* Profile Section */}
        <div 
          className="bg-card border border-border rounded-lg p-4 flex items-center justify-between cursor-pointer hover:bg-muted/50 transition-colors"
          onClick={() => navigate('/profile')}
        >
          <div className="flex items-center gap-3">
            <Avatar className="w-12 h-12">
              <AvatarImage src={profile?.avatar_url} alt="Profile" />
              <AvatarFallback className="bg-primary/10 text-primary">
                {loading ? (
                  <User className="w-6 h-6" />
                ) : (
                  (profile?.full_name || user?.email || 'U').slice(0, 1).toUpperCase()
                )}
              </AvatarFallback>
            </Avatar>
            <div>
              <p className="font-medium text-foreground">
                {loading ? 'Loading...' : (profile?.full_name || user?.email || 'User')}
              </p>
              <p className="text-sm text-muted-foreground">
                {loading ? 'Loading...' : (profile?.education_level || user?.email || 'Student')}
              </p>
            </div>
          </div>
          <ChevronRight className="w-5 h-5 text-muted-foreground" />
        </div>

        {/* Feature Status Section */}
        <Card className="shadow-elegant">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-lg">
              <AlertCircle className="w-5 h-5 text-primary" />
              Feature Status
            </CardTitle>
            <p className="text-sm text-muted-foreground">
              Some features require external API keys to function
            </p>
          </CardHeader>
          <CardContent className="space-y-3">
            {featureStatuses.map((feature) => (
              <div 
                key={feature.name}
                className="flex items-center justify-between p-3 bg-muted/30 rounded-lg"
              >
                <div className="flex items-center gap-3">
                  {feature.available ? (
                    <CheckCircle2 className="w-5 h-5 text-green-500" />
                  ) : (
                    <XCircle className="w-5 h-5 text-muted-foreground" />
                  )}
                  <div>
                    <p className="font-medium text-sm">{feature.name}</p>
                    <p className="text-xs text-muted-foreground">{feature.description}</p>
                  </div>
                </div>
                <Badge 
                  variant={feature.available ? "default" : "secondary"}
                  className={feature.available ? "bg-green-500/10 text-green-600 border-green-500/20" : ""}
                >
                  {feature.available ? "Available" : "Unavailable"}
                </Badge>
              </div>
            ))}
            
            <div className="pt-2 border-t border-border">
              <p className="text-xs text-muted-foreground">
                💡 To enable unavailable features, add the required API keys in your server environment variables.
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Other settings */}
        <p className="text-sm text-muted-foreground mt-6 mb-3 px-1">Other settings</p>

        {/* Learning Preferences */}
        <div className="bg-card border border-border rounded-lg p-4 shadow-elegant">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <Globe className="w-5 h-5 text-muted-foreground" />
              <div>
                <p className="font-medium text-foreground">Learning Language</p>
                <p className="text-sm text-muted-foreground">Choose your preferred language</p>
              </div>
            </div>
          </div>
          <Select value={language} onValueChange={(value: Language) => setLanguage(value)}>
            <SelectTrigger className="w-full bg-background border-border">
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="bg-popover border-border z-50">
              {languageOptions.map((option) => (
                <SelectItem key={option.value} value={option.value} className="hover:bg-accent">
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Test APIs */}
        <div 
          className="bg-card border border-border rounded-lg p-4 flex items-center justify-between cursor-pointer hover:bg-muted/50 transition-colors"
          onClick={() => navigate('/test-apis')}
        >
          <div className="flex items-center gap-3">
            <TestTube className="w-5 h-5 text-muted-foreground" />
            <div>
              <p className="font-medium text-foreground">Test Models</p>
              <p className="text-sm text-muted-foreground">Check model connection status</p>
            </div>
          </div>
          <ChevronRight className="w-5 h-5 text-muted-foreground" />
        </div>

        {/* Sign Out */}
        <div 
          className="bg-card border border-border rounded-lg p-4 flex items-center justify-between cursor-pointer hover:bg-destructive/5 transition-colors"
          onClick={handleLogout}
        >
          <div className="flex items-center gap-3">
            <LogOut className="w-5 h-5 text-destructive" />
            <div>
              <p className="font-medium text-destructive">Sign Out</p>
              <p className="text-sm text-muted-foreground">Sign out of your account</p>
            </div>
          </div>
          <ChevronRight className="w-5 h-5 text-muted-foreground" />
        </div>

      </div>
    </main>
  );

  if (isMobile) {
    return (
      <div className="min-h-screen bg-background">
        {/* Header */}
        <header className="border-b border-border bg-card/30 backdrop-blur-md sticky top-0 z-50">
          <div className="px-4 py-3 sm:px-6 sm:py-4">
            <div className="flex items-center gap-4">
              <Button 
                variant="ghost" 
                size="icon"
                onClick={() => navigate('/dashboard')}
              >
                <ArrowLeft className="w-4 h-4" />
              </Button>
              <div>
                <h1 className="text-2xl sm:text-3xl font-bold text-foreground">
                  Settings
                </h1>
                <p className="text-muted-foreground text-sm sm:text-base">Manage your account and preferences</p>
              </div>
            </div>
          </div>
        </header>
        <SettingsContent />
      </div>
    );
  } else {
    return (
      <DesktopLayout>
        <SettingsContent />
      </DesktopLayout>
    );
  }
}
