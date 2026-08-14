import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { CheckCircle2, AlertTriangle, Brain } from 'lucide-react';
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

interface TopicValidationProps {
  subjectId: string;
}

interface ValidationResult {
  topicName: string;
  topicId: string;
  status: 'valid' | 'uncertain' | 'invalid';
  confidence: number;
  syllabusMatch: boolean;
  suggestions?: string[];
}

export const TopicValidation: React.FC<TopicValidationProps> = ({ subjectId }) => {
  const [validationResults, setValidationResults] = useState<ValidationResult[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchValidationResults();
  }, [subjectId]);

  const fetchValidationResults = async () => {
    setLoading(true);
    try {
      // Fetch topics and related PYQ questions for the subject in parallel
      const topicsQuery = supabase
        .from('topics')
        .select('id, name, frequency_count, relevance_count, description')
        .eq('subject_id', subjectId);

      const questionsQuery = supabase
        .from('pyq_questions')
        .select('id, question_text')
        .eq('subject_id', subjectId)
        .limit(500);

      const [{ data: topics, error: topicsError }, { data: questions, error: questionsError }] = await Promise.all([
        topicsQuery,
        questionsQuery,
      ]);

      if (topicsError) throw topicsError;
      if (questionsError) throw questionsError;

      console.log('Analytics Debug - Total topics:', topics?.length);
      console.log('Analytics Debug - Topics data:', topics);
      console.log('Analytics Debug - PYQ questions analyzed:', questions?.length);

      // Safely handle questions array
      const safeQuestions = Array.isArray(questions) ? questions : [];
      const safeTopics = Array.isArray(topics) ? topics : [];

      // Build a combined lowercased text of all questions for quick keyword checks
      const allQuestionText = safeQuestions
        .filter(q => q && typeof q.question_text === 'string')
        .map(q => q.question_text.toLowerCase())
        .join(' ');

      const normalize = (s: string) => (s || '').toLowerCase().trim();
      
      // Ensure synonyms is properly defined with arrays
      const synonyms: Record<string, string[]> = {
        'file pointers': ['file pointer', 'seekg', 'seekp', 'tellg', 'tellp'],
        'pointers': ['pointer', 'pointers'],
        'virtual function': ['virtual function', 'virtual functions', 'override'],
        'runtime polymorphism': ['runtime polymorphism', 'dynamic polymorphism', 'polymorphism'],
      };

      const questionMentions = (topicName: string): boolean => {
        if (!topicName || typeof topicName !== 'string') return false;
        
        const key = normalize(topicName);
        const base = key.split(' ').filter(w => w && w.length > 3);
        const synonymsForKey = Array.isArray(synonyms[key]) ? synonyms[key] : [];
        const needles = [...synonymsForKey, key, ...base].filter(n => n && n.length > 0);
        
        return needles.some(n => allQuestionText.includes(n));
      };

      // Helper function to extract points from description
      const extractPointsFromDescription = (description: string | null): number => {
        if (!description || typeof description !== 'string') return 0;
        
        try {
          // Look for patterns like "relevance points", "points:", etc.
          const pointsMatch = description.match(/(\d+\.?\d*)\s*(?:relevance\s*)?points?/i);
          if (pointsMatch) {
            const value = parseFloat(pointsMatch[1]);
            return isNaN(value) ? 0 : value;
          }
          
          // Look for standalone decimal numbers that could be relevance points
          const numberMatch = description.match(/(\d+\.\d+)/);
          if (numberMatch) {
            const num = parseFloat(numberMatch[1]);
            // Accept reasonable relevance point values (typically 0-5 range)
            if (!isNaN(num) && num >= 0 && num <= 5) return num;
          }
        } catch (e) {
          console.warn('Error parsing description:', e);
        }
        
        return 0;
      };
      
      // Process validation results with proper error handling
      const results: ValidationResult[] = safeTopics.map((topic: any) => {
        try {
          // Safely extract values with defaults
          const topicName = topic?.name || 'Unknown Topic';
          const topicId = topic?.id || '';
          const frequencyCount = typeof topic?.frequency_count === 'number' ? topic.frequency_count : 0;
          
          // Extract relevance points from description (don't use importance_score)
          const relevancePoints = extractPointsFromDescription(topic?.description);
          const keywordHit = questionMentions(topicName);
          
          let status: 'valid' | 'uncertain' | 'invalid';
          
          // Classification based on user requirements
          if (frequencyCount > 0) {
            status = 'valid';
          } else if (relevancePoints >= 0.5) {
            status = 'uncertain';
          } else {
            status = 'invalid';
          }
          
          // Calculate confidence score (weights: frequency 0.6, points 0.25, keyword 0.15)
          const frequencyBoost = frequencyCount > 0 ? 1 : 0;
          const pointsBoost = Math.min(relevancePoints / 2, 1); // Normalize to 0-1 (assuming max ~2 points)
          const keywordBoost = keywordHit ? 1 : 0;
          const confidence = 0.6 * frequencyBoost + 0.25 * pointsBoost + 0.15 * keywordBoost;
          
          // Syllabus match logic: frequency OR points >= 0.5 OR keyword appears in PYQs
          const syllabusMatch = frequencyCount > 0 || relevancePoints >= 0.5 || keywordHit;

          console.log(`Analytics Debug - ${topicName}: freq=${frequencyCount}, relevance_points=${relevancePoints.toFixed(2)}, keywordHit=${keywordHit}, conf=${confidence.toFixed(3)}, status=${status}`);

          return {
            topicName,
            topicId,
            status,
            confidence: isNaN(confidence) ? 0 : confidence,
            syllabusMatch,
            suggestions: status !== 'valid' ? generateSuggestions(topicName, status) : undefined
          };
        } catch (topicError) {
          console.error('Error processing topic:', topic, topicError);
          // Return a safe default object
          return {
            topicName: topic?.name || 'Unknown Topic',
            topicId: topic?.id || '',
            status: 'invalid' as const,
            confidence: 0,
            syllabusMatch: false,
            suggestions: ['Error processing this topic']
          };
        }
      });

      console.log('Analytics Debug - Validation results:', results);
      console.log('Analytics Debug - Valid count:', results.filter(r => r.status === 'valid').length);

      setValidationResults(results);
    } catch (error) {
      console.error('Error fetching validation results:', error);
      toast.error('Failed to load validation results');
      // Set empty array as fallback
      setValidationResults([]);
    } finally {
      setLoading(false);
    }
  };

  const generateSuggestions = (topicName: string, status: string): string[] => {
    const suggestions = [];
    
    if (status === 'invalid') {
      suggestions.push('Consider removing this topic if it\'s not in your syllabus');
      suggestions.push('Check if this should be merged with a similar topic');
    } else if (status === 'uncertain') {
      suggestions.push('Topic has semantic relevance but no direct PYQ matches');
      suggestions.push('Review syllabus to confirm this topic belongs');
      suggestions.push('Consider studying this topic as supporting knowledge');
    }
    
    return suggestions;
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'valid': return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200';
      case 'uncertain': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200';
      case 'invalid': return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200';
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-200';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'valid': return <CheckCircle2 className="w-4 h-4 text-green-600" />;
      case 'uncertain': case 'invalid': return <AlertTriangle className="w-4 h-4 text-orange-600" />;
      default: return null;
    }
  };

  const validCount = Array.isArray(validationResults) ? validationResults.filter(r => r.status === 'valid').length : 0;
  const uncertainCount = Array.isArray(validationResults) ? validationResults.filter(r => r.status === 'uncertain').length : 0;
  const invalidCount = Array.isArray(validationResults) ? validationResults.filter(r => r.status === 'invalid').length : 0;
  const totalCount = Array.isArray(validationResults) ? validationResults.length : 0;
  const progress = totalCount > 0 ? (validCount / totalCount) * 100 : 0;

  if (loading) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="animate-pulse space-y-4">
            <div className="h-4 bg-muted rounded w-1/3"></div>
            <div className="h-20 bg-muted rounded"></div>
            <div className="space-y-2">
              {[1, 2, 3].map(i => (
                <div key={i} className="h-12 bg-muted rounded"></div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Validation Summary */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Brain className="w-5 h-5" />
            Topic Validation Summary
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <div className="text-center p-4 rounded-lg bg-green-50 dark:bg-green-950">
              <div className="text-2xl font-bold text-green-600">{validCount}</div>
              <div className="text-sm text-green-600">Valid Topics</div>
            </div>
            <div className="text-center p-4 rounded-lg bg-yellow-50 dark:bg-yellow-950">
              <div className="text-2xl font-bold text-yellow-600">{uncertainCount}</div>
              <div className="text-sm text-yellow-600">Uncertain</div>
            </div>
            <div className="text-center p-4 rounded-lg bg-red-50 dark:bg-red-950">
              <div className="text-2xl font-bold text-red-600">{invalidCount}</div>
              <div className="text-sm text-red-600">Invalid</div>
            </div>
          </div>
          
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span>Validation Progress</span>
              <span>{totalCount} topics analyzed</span>
            </div>
            <Progress value={progress} className="h-2" />
            <p className="text-xs text-muted-foreground">
              {progress.toFixed(1)}% of topics validated successfully
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Detailed Results */}
      <Card>
        <CardHeader>
          <CardTitle>Detailed Validation Results</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {Array.isArray(validationResults) && validationResults
              .sort((a, b) => {
                // Custom sort: valid first, then uncertain, then invalid
                const statusOrder = { 'valid': 0, 'uncertain': 1, 'invalid': 2 };
                const aOrder = statusOrder[a.status] ?? 3;
                const bOrder = statusOrder[b.status] ?? 3;
                
                if (aOrder !== bOrder) {
                  return aOrder - bOrder;
                }
                
                // Within same status, sort by confidence (highest first)
                return b.confidence - a.confidence;
              })
              .map((result) => (
              <div
                key={result.topicId}
                className="p-3 rounded-lg border bg-card/50 hover:bg-card/80 transition-colors"
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-2 flex-1 min-w-0">
                    {getStatusIcon(result.status)}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1 flex-wrap">
                        <h4 className="font-medium truncate text-sm">{result.topicName}</h4>
                        <Badge className={`${getStatusColor(result.status)} text-xs px-2 py-0`}>
                          {result.status.toUpperCase()}
                        </Badge>
                      </div>
                      
                      <div className="flex items-center gap-3 text-xs text-muted-foreground mb-2 flex-wrap">
                        <span>Confidence: {(result.confidence * 100).toFixed(1)}%</span>
                        <span>Syllabus Match: {result.syllabusMatch ? 'Yes' : 'No'}</span>
                      </div>

                      {result.suggestions && result.suggestions.length > 0 && (
                        <div className="mt-2">
                          <p className="text-xs font-medium text-orange-600 mb-1">Suggestions:</p>
                          <ul className="text-xs text-muted-foreground space-y-0.5">
                            {result.suggestions.map((suggestion, index) => (
                              <li key={index} className="flex items-start gap-1">
                                <span className="text-orange-400 mt-0.5 text-xs">•</span>
                                <span className="leading-tight">{suggestion}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
