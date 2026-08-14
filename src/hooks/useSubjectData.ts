import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { useAuth } from './useAuth';

interface Subject {
  id: string;
  name: string;
  description?: string;
  color?: string;
  created_at: string;
  updated_at: string;
}

interface Document {
  id: string;
  name: string;
  type: string;
  file_size: number;
  file_path?: string;
  created_at: string;
  analysis_status?: string;
}

interface Topic {
  id: string;
  name: string;
  frequency_count: number;
  created_at: string;
}

export const useSubjectData = (subjectId: string) => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [subject, setSubject] = useState<Subject | null>(null);
  const [documents, setDocuments] = useState<Document[]>([]);
  const [topics, setTopics] = useState<Topic[]>([]);
  const [loading, setLoading] = useState(true);
  const [topicsLoading, setTopicsLoading] = useState(true);
  const [analysisStatus, setAnalysisStatus] = useState<'idle' | 'completed'>('idle');

  const fetchSubject = async () => {
    try {
      if (!user) {
        console.log('No user found, redirecting to auth');
        navigate('/auth');
        return;
      }

      console.log('Fetching subject with ID:', subjectId, 'for user:', user.id);
      const { data, error } = await supabase
        .from('subjects')
        .select('*')
        .eq('id', subjectId)
        .eq('user_id', user.id)
        .maybeSingle();

      if (error) {
        console.error('Subject fetch error:', error);
        throw error;
      }

      if (!data) {
        console.log('No subject found with this ID for this user');
        setSubject(null);
        setLoading(false);
        return;
      }

      console.log('Subject found:', data);
      setSubject(data);
    } catch (error) {
      console.error('Error fetching subject:', error);
      toast.error('Failed to load subject');
      setSubject(null);
    } finally {
      setLoading(false);
    }
  };

  const fetchDocuments = async () => {
    try {
      const { data, error } = await supabase
        .from('documents')
        .select('*')
        .eq('subject_id', subjectId)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setDocuments(data || []);
    } catch (error) {
      console.error('Error fetching documents:', error);
    }
  };

  const fetchTopics = async () => {
    try {
      setTopicsLoading(true);
      const { data, error } = await supabase
        .from('topics')
        .select('*')
        .eq('subject_id', subjectId)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setTopics(data || []);

      // Update analysis status based on topics existence
      if (data && data.length > 0) {
        setAnalysisStatus('completed');
      } else {
        setAnalysisStatus('idle');
      }
    } catch (error) {
      console.error('Error fetching topics:', error);
    } finally {
      setTopicsLoading(false);
    }
  };

  const handleAnalysisComplete = async () => {
    try {
      // Update analysis status for all pending documents
      const { error: updateError } = await supabase
        .from('documents')
        .update({ 
          analysis_status: 'completed'
        })
        .eq('subject_id', subjectId)
        .eq('analysis_status', 'pending');
      
      if (updateError) {
        console.error('Error updating document analysis status:', updateError);
      } else {
        console.log('✅ Updated analysis status for all subject documents');
      }
      
      await fetchDocuments();
      await fetchTopics();
      
      // Single refresh after completion - no more multiple calls
      setTimeout(async () => {
        await fetchTopics();
      }, 1000);
      
      // Only show toast once on completion
      toast.success('Analysis complete! View your mind map below.');
    } catch (error) {
      console.error('Error in handleAnalysisComplete:', error);
    }
  };

  const handleDocumentView = async (doc: Document) => {
    try {
      if (doc.file_path === 'semantic_text_input' || doc.file_path === 'semantic_file_upload') {
        toast.info('This document was created from text input and cannot be viewed as a file');
        return;
      }

      const { data, error } = await supabase.storage
        .from('documents')
        .createSignedUrl(doc.file_path, 3600);

      if (error) {
        console.error('Error creating signed URL:', error);
        toast.error('Unable to access document');
        return;
      }

      if (data?.signedUrl) {
        window.open(data.signedUrl, '_blank');
      } else {
        toast.error('Unable to open document');
      }
    } catch (error) {
      console.error('Error opening document:', error);
      toast.error('Error opening document');
    }
  };

  useEffect(() => {
    if (user?.id && subjectId && !subject) {
      fetchSubject();
      fetchDocuments();
      fetchTopics();
    }
  }, [subjectId, user?.id]);

  return {
    subject,
    documents,
    topics,
    loading,
    topicsLoading,
    analysisStatus,
    fetchSubject,
    fetchDocuments,
    fetchTopics,
    handleAnalysisComplete,
    handleDocumentView
  };
};
