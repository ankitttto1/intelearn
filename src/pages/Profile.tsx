import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, User, Mail, GraduationCap, Target, Calendar, Edit3, Save, X, Camera, Upload } from "lucide-react";
import { BrainLoader } from "@/components/ui/brain-loader";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { ImageCropper } from "@/components/ImageCropper";
import { DesktopLayout } from "@/components/desktop/DesktopLayout";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useIsMobile } from "@/hooks/use-mobile";
import { toast } from "sonner";

interface ProfileData {
  id: string;
  full_name: string;
  email: string;
  education_level: string;
  target_exam: string;
  avatar_url?: string;
  created_at: string;
  updated_at: string;
}

const Profile = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const isMobile = useIsMobile();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [showCropper, setShowCropper] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [formData, setFormData] = useState({
    full_name: "",
    education_level: "",
    target_exam: "",
  });

  useEffect(() => {
    if (user) {
      fetchProfile();
    }
  }, [user]);

  const fetchProfile = async () => {
    try {
      if (!user) return;

      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('user_id', user.id)
        .maybeSingle();

      if (error) throw error;

      if (data) {
        setProfile(data);
        setFormData({
          full_name: data.full_name || "",
          education_level: data.education_level || "",
          target_exam: data.target_exam || "",
        });
      }
    } catch (error) {
      console.error('Error fetching profile:', error);
      toast.error('Failed to load profile');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      
      if (!user) return;

      const { error } = await supabase
        .from('profiles')
        .update({
          full_name: formData.full_name,
          education_level: formData.education_level,
          target_exam: formData.target_exam,
          updated_at: new Date().toISOString(),
        })
        .eq('user_id', user.id);

      if (error) throw error;

      setProfile(prev => prev ? {
        ...prev,
        ...formData,
        updated_at: new Date().toISOString()
      } : null);

      setEditing(false);
      toast.success('Profile updated successfully');
    } catch (error) {
      console.error('Error updating profile:', error);
      toast.error('Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    if (profile) {
      setFormData({
        full_name: profile.full_name || "",
        education_level: profile.education_level || "",
        target_exam: profile.target_exam || "",
      });
    }
    setEditing(false);
  };

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const handleAvatarUpload = () => {
    fileInputRef.current?.click();
  };

  const handleAvatarChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file || !user) return;

    // Validate file type
    if (!file.type.startsWith('image/')) {
      toast.error('Please select an image file');
      return;
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      toast.error('Image size must be less than 5MB');
      return;
    }

    // Open cropper instead of uploading directly
    setSelectedFile(file);
    setShowCropper(true);
  };

  const handleCropComplete = async (croppedBlob: Blob) => {
    if (!user) return;

    try {
      setUploading(true);
      
      // Create file path: user_id/avatar.jpg (always jpg for cropped images)
      const fileName = `${user.id}/avatar.jpg`;
      
      // Upload to Supabase Storage
      const { error: uploadError } = await supabase.storage
        .from('avatars')
        .upload(fileName, croppedBlob, {
          upsert: true // Replace if exists
        });

      if (uploadError) throw uploadError;

      // Get public URL
      const { data: { publicUrl } } = supabase.storage
        .from('avatars')
        .getPublicUrl(fileName);

      // Update profile with new avatar URL
      const { error: updateError } = await supabase
        .from('profiles')
        .update({
          avatar_url: publicUrl,
          updated_at: new Date().toISOString(),
        })
        .eq('user_id', user.id);

      if (updateError) throw updateError;

      // Update local state
      setProfile(prev => prev ? {
        ...prev,
        avatar_url: publicUrl,
        updated_at: new Date().toISOString()
      } : null);

      toast.success('Profile picture updated successfully!');
    } catch (error) {
      console.error('Error uploading avatar:', error);
      toast.error('Failed to update profile picture');
    } finally {
      setUploading(false);
      setSelectedFile(null);
      // Reset file input
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <BrainLoader size="lg" />
      </div>
    );
  }

  const ProfileContent = () => (
    <>
      {/* Main Content */}
      <main className={isMobile ? "px-4 py-6 sm:px-6 sm:py-8" : "p-8 max-w-6xl mx-auto"}>
        <div className="space-y-6">
          {/* Profile Header Card */}
           <Card className="bg-card/60 backdrop-blur-sm border border-border">
            <CardContent className="pt-6">
              <div className="flex flex-col sm:flex-row items-center gap-6">
                <div className="relative">
                  <Avatar className="h-24 w-24 sm:h-32 sm:w-32">
                    <AvatarImage src={profile?.avatar_url} />
                    <AvatarFallback className="bg-primary text-primary-foreground text-2xl">
                      {profile?.full_name ? getInitials(profile.full_name) : 'ST'}
                    </AvatarFallback>
                  </Avatar>
                  
                  {/* Upload Button Overlay */}
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={handleAvatarUpload}
                    disabled={uploading}
                    className="absolute bottom-0 right-0 rounded-full w-8 h-8 p-0 shadow-lg bg-background/80 backdrop-blur-sm hover:bg-background/90"
                  >
                    {uploading ? (
                      <div className="w-4 h-4 animate-spin rounded-full border-2 border-primary border-t-transparent" />
                    ) : (
                      <Camera className="w-4 h-4" />
                    )}
                  </Button>
                  
                  {/* Hidden File Input */}
                  <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleAvatarChange}
                    accept="image/*"
                    className="hidden"
                  />
                </div>
                
                <div className="text-center sm:text-left flex-1">
                  <h2 className="text-2xl sm:text-3xl font-bold text-foreground mb-2">
                    {profile?.full_name || 'Student'}
                  </h2>
                  <p className="text-muted-foreground mb-4">{profile?.email}</p>
                  
                  <div className="flex flex-wrap gap-2 justify-center sm:justify-start">
                    {profile?.education_level && (
                      <Badge variant="secondary" className="bg-secondary/60 backdrop-blur-sm">
                        <GraduationCap className="w-3 h-3 mr-1" />
                        {profile.education_level}
                      </Badge>
                    )}
                    {profile?.target_exam && (
                      <Badge variant="outline" className="bg-background/60 backdrop-blur-sm">
                        <Target className="w-3 h-3 mr-1" />
                        {profile.target_exam}
                      </Badge>
                    )}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Profile Information Card */}
         <Card className="bg-card/60 backdrop-blur-sm border border-border">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="w-5 h-5" />
                Personal Information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="full_name">Full Name</Label>
                  {editing ? (
                    <Input
                      id="full_name"
                      value={formData.full_name}
                      onChange={(e) => setFormData(prev => ({ ...prev, full_name: e.target.value }))}
                      placeholder="Enter your full name"
                      className="bg-background/50 backdrop-blur-sm"
                    />
                  ) : (
                    <div className="p-3 bg-muted/50 rounded-md">
                      {profile?.full_name || 'Not provided'}
                    </div>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="email">Email Address</Label>
                  <div className="p-3 bg-muted/30 rounded-md text-muted-foreground">
                    <Mail className="w-4 h-4 inline mr-2" />
                    {profile?.email}
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="education_level">Education Level</Label>
                  {editing ? (
                    <Select
                      value={formData.education_level}
                      onValueChange={(value) => setFormData(prev => ({ ...prev, education_level: value }))}
                    >
                      <SelectTrigger className="bg-background/50 backdrop-blur-sm">
                        <SelectValue placeholder="Select education level" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Class 9">Class 9</SelectItem>
                        <SelectItem value="Class 10">Class 10</SelectItem>
                        <SelectItem value="Class 11">Class 11</SelectItem>
                        <SelectItem value="Class 12">Class 12</SelectItem>
                        <SelectItem value="College 1st Year">College 1st Year</SelectItem>
                        <SelectItem value="College 2nd Year">College 2nd Year</SelectItem>
                        <SelectItem value="College 3rd Year">College 3rd Year</SelectItem>
                        <SelectItem value="College 4th Year">College 4th Year</SelectItem>
                        <SelectItem value="Graduate">Graduate</SelectItem>
                        <SelectItem value="Post Graduate">Post Graduate</SelectItem>
                        <SelectItem value="Other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                  ) : (
                    <div className="p-3 bg-muted/50 rounded-md">
                      {profile?.education_level || 'Not provided'}
                    </div>
                  )}
                </div>

                {editing && formData.education_level === 'Other' && (
                  <div className="space-y-2 md:col-span-2">
                    <Label htmlFor="custom_education">Specify Education Level</Label>
                    <Input
                      id="custom_education"
                      value={formData.education_level === 'Other' ? '' : formData.education_level}
                      onChange={(e) => setFormData(prev => ({ ...prev, education_level: e.target.value }))}
                      placeholder="Enter your education level"
                      className="bg-background/50 backdrop-blur-sm"
                    />
                  </div>
                )}

                <div className="space-y-2">
                  <Label htmlFor="target_exam">Target Exam</Label>
                  {editing ? (
                    <Input
                      id="target_exam"
                      value={formData.target_exam}
                      onChange={(e) => setFormData(prev => ({ ...prev, target_exam: e.target.value }))}
                      placeholder="e.g., JEE, NEET, CAT, etc."
                      className="bg-background/50 backdrop-blur-sm"
                    />
                  ) : (
                    <div className="p-3 bg-muted/50 rounded-md">
                      {profile?.target_exam || 'Not provided'}
                    </div>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Account Information Card */}
           <Card className="bg-card/60 backdrop-blur-sm border border-border">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="w-5 h-5" />
                Account Information
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex justify-between items-center py-2 border-b border-border">
                  <span className="text-sm font-medium">Member Since</span>
                  <span className="text-sm text-muted-foreground">
                    {profile?.created_at ? new Date(profile.created_at).toLocaleDateString() : 'N/A'}
                  </span>
                </div>
                <div className="flex justify-between items-center py-2 border-b border-border">
                  <span className="text-sm font-medium">Last Updated</span>
                  <span className="text-sm text-muted-foreground">
                    {profile?.updated_at ? new Date(profile.updated_at).toLocaleDateString() : 'N/A'}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>

      {/* Image Cropper Modal */}
      <ImageCropper
        open={showCropper}
        onClose={() => {
          setShowCropper(false);
          setSelectedFile(null);
        }}
        onCropComplete={handleCropComplete}
        imageFile={selectedFile}
      />
    </>
  );

  if (isMobile) {
    return (
      <div className="min-h-screen bg-background">
        {/* Header with Glass Effect */}
        <header className="border-b border-border bg-card/30 backdrop-blur-md sticky top-0 z-50">
          <div className="px-4 py-3 sm:px-6 sm:py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Button 
                  variant="ghost" 
                  size="icon"
                  onClick={() => navigate('/dashboard')}
                  className="h-8 w-8 sm:h-10 sm:w-10"
                >
                  <ArrowLeft className="w-4 h-4 sm:w-5 sm:h-5" />
                </Button>
                <h1 className="text-xl sm:text-2xl font-bold text-foreground">Profile</h1>
              </div>

              {!editing && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setEditing(true)}
                  className="bg-background/50 backdrop-blur-sm"
                >
                  <Edit3 className="w-4 h-4 mr-2" />
                  Edit
                </Button>
              )}

              {editing && (
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleCancel}
                    className="bg-background/50 backdrop-blur-sm"
                  >
                    <X className="w-4 h-4 mr-2" />
                    Cancel
                  </Button>
                  <Button
                    size="sm"
                    onClick={handleSave}
                    disabled={saving}
                    className="bg-primary backdrop-blur-sm"
                  >
                    <Save className="w-4 h-4 mr-2" />
                    {saving ? 'Saving...' : 'Save'}
                  </Button>
                </div>
              )}
            </div>
          </div>
        </header>

        <ProfileContent />
      </div>
    );
  } else {
    return (
      <DesktopLayout>
        <div className="border-b border-border bg-card/30 backdrop-blur-md sticky top-0 z-10 px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-foreground">Profile</h1>
              <p className="text-muted-foreground">Manage your personal information</p>
            </div>

            {!editing && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => setEditing(true)}
                className="bg-background/50 backdrop-blur-sm"
              >
                <Edit3 className="w-4 h-4 mr-2" />
                Edit Profile
              </Button>
            )}

            {editing && (
              <div className="flex items-center gap-3">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleCancel}
                  className="bg-background/50 backdrop-blur-sm"
                >
                  <X className="w-4 h-4 mr-2" />
                  Cancel
                </Button>
                <Button
                  size="sm"
                  onClick={handleSave}
                  disabled={saving}
                  className="bg-primary backdrop-blur-sm"
                >
                  <Save className="w-4 h-4 mr-2" />
                  {saving ? 'Saving...' : 'Save Changes'}
                </Button>
              </div>
            )}
          </div>
        </div>
        <ProfileContent />
      </DesktopLayout>
    );
  }
};

export default Profile;
