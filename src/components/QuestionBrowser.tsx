import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Search, Calendar, Hash, Filter, FileText, ChevronLeft, ChevronRight } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { EnhancedMessage } from "@/components/chat/EnhancedMessage";

interface Question {
  id: string;
  question_text: string;
  year: number | null;
  question_number: string | null;
  created_at: string;
}

interface QuestionBrowserProps {
  subjectId: string;
}

export const QuestionBrowser: React.FC<QuestionBrowserProps> = ({ subjectId }) => {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [filteredQuestions, setFilteredQuestions] = useState<Question[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedYear, setSelectedYear] = useState<string>('all');
  const [availableYears, setAvailableYears] = useState<number[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [questionsPerPage] = useState(10);
  const [totalQuestions, setTotalQuestions] = useState(0);

  useEffect(() => {
    fetchQuestions();
    fetchAvailableYears();
  }, [subjectId]);

  useEffect(() => {
    filterQuestions();
  }, [questions, searchQuery, selectedYear]);

  const fetchQuestions = async () => {
    setLoading(true);
    try {
      console.log(`📚 Fetching questions for subject: ${subjectId}`);
      
      const { data, error, count } = await supabase
        .from('pyq_questions')
        .select('id, question_text, year, question_number, created_at', { count: 'exact' })
        .eq('subject_id', subjectId)
        .order('year', { ascending: false })
        .order('question_number', { ascending: true });

      if (error) throw error;

      setQuestions(data || []);
      setTotalQuestions(count || 0);
      console.log(`✅ Loaded ${data?.length || 0} questions for this subject`);
    } catch (error) {
      console.error('Error fetching questions:', error);
      toast.error('Failed to load questions');
    } finally {
      setLoading(false);
    }
  };

  const fetchAvailableYears = async () => {
    try {
      const { data, error } = await supabase
        .from('pyq_questions')
        .select('year')
        .eq('subject_id', subjectId)
        .not('year', 'is', null)
        .order('year', { ascending: false });

      if (error) throw error;

      const years = [...new Set(data?.map(item => item.year).filter(Boolean))] as number[];
      setAvailableYears(years.sort((a, b) => b - a));
    } catch (error) {
      console.error('Error fetching available years:', error);
    }
  };

  const filterQuestions = () => {
    let filtered = [...questions];

    // Apply text search filter
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(q => 
        q.question_text.toLowerCase().includes(query) ||
        q.question_number?.toLowerCase().includes(query)
      );
    }

    // Apply year filter
    if (selectedYear !== 'all') {
      const year = parseInt(selectedYear);
      filtered = filtered.filter(q => q.year === year);
    }

    setFilteredQuestions(filtered);
    setCurrentPage(1); // Reset to first page when filters change
  };

  const getPaginatedQuestions = () => {
    const startIndex = (currentPage - 1) * questionsPerPage;
    const endIndex = startIndex + questionsPerPage;
    return filteredQuestions.slice(startIndex, endIndex);
  };

  const totalPages = Math.ceil(filteredQuestions.length / questionsPerPage);

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  const formatQuestionPreview = (text: string) => {
    return text.length > 200 ? text.substring(0, 200) + '...' : text;
  };

  if (loading) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="animate-pulse space-y-4">
            <div className="h-4 bg-muted rounded w-1/3"></div>
            <div className="space-y-2">
              {[1, 2, 3, 4, 5].map(i => (
                <div key={i} className="h-16 bg-muted rounded"></div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Question Browser Header */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="w-5 h-5" />
            Question Browser
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Search and Filter Controls */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium flex items-center gap-2">
                <Search className="w-4 h-4" />
                Search Questions
              </label>
              <Input
                placeholder="Search question text..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full"
              />
            </div>
            
            <div className="space-y-2">
              <label className="text-sm font-medium flex items-center gap-2">
                <Calendar className="w-4 h-4" />
                Filter by Year
              </label>
              <Select value={selectedYear} onValueChange={setSelectedYear}>
                <SelectTrigger>
                  <SelectValue placeholder="All Years" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Years</SelectItem>
                  {availableYears.map(year => (
                    <SelectItem key={year} value={year.toString()}>
                      {year} ({questions.filter(q => q.year === year).length} questions)
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium flex items-center gap-2">
                <Hash className="w-4 h-4" />
                Results
              </label>
              <div className="p-2 bg-muted/50 rounded-md text-sm">
                {filteredQuestions.length} of {totalQuestions} questions
              </div>
            </div>
          </div>

          {/* Statistics */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 p-4 bg-muted/30 rounded-lg">
            <div className="text-center">
              <div className="text-2xl font-bold text-primary">{totalQuestions}</div>
              <div className="text-xs text-muted-foreground">Total Questions</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-primary">{availableYears.length}</div>
              <div className="text-xs text-muted-foreground">Years Covered</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-primary">
                {questions.filter(q => q.year).length}
              </div>
              <div className="text-xs text-muted-foreground">With Year Info</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-primary">
                {availableYears.length > 0 ? Math.max(...availableYears) - Math.min(...availableYears) + 1 : 0}
              </div>
              <div className="text-xs text-muted-foreground">Year Range</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Questions List */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span>Questions ({filteredQuestions.length})</span>
            <Badge variant="outline" className="text-xs">
              Subject-scoped
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent>
          {filteredQuestions.length === 0 ? (
            <div className="text-center py-8">
              <FileText className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
              <p className="text-muted-foreground">
                {searchQuery || selectedYear !== 'all' 
                  ? 'No questions match your filters' 
                  : 'No questions found for this subject'}
              </p>
              <p className="text-xs text-muted-foreground mt-2">
                {totalQuestions === 0 
                  ? 'Upload and analyze PYQ documents to see questions here'
                  : 'Try adjusting your search filters'}
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Questions List */}
              <ScrollArea className="h-[400px]">
                <div className="space-y-3 pr-4">
                  {getPaginatedQuestions().map((question, index) => (
                    <div
                      key={question.id}
                      className="p-4 rounded-lg border bg-card/50 hover:bg-card/80 transition-colors"
                    >
                      <div className="flex items-start gap-3">
                        <div className="p-2 rounded-lg bg-primary/10 flex-shrink-0">
                          <FileText className="w-4 h-4 text-primary" />
                        </div>
                        
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-2">
                            {question.question_number && (
                              <Badge variant="secondary" className="text-xs">
                                Q{question.question_number}
                              </Badge>
                            )}
                            
                            {question.year && (
                              <Badge variant="outline" className="text-xs">
                                {question.year}
                              </Badge>
                            )}
                            
                            <Badge variant="outline" className="text-xs">
                              #{(currentPage - 1) * questionsPerPage + index + 1}
                            </Badge>
                          </div>
                          
                          <div className="text-sm text-foreground leading-relaxed">
                            <div className="line-clamp-4">
                              <EnhancedMessage content={question.question_text} />
                            </div>
                          </div>
                          
                          <div className="mt-2 text-xs text-muted-foreground">
                            Added: {new Date(question.created_at).toLocaleDateString()}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </ScrollArea>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="flex items-center justify-between pt-4 border-t">
                  <div className="text-sm text-muted-foreground">
                    Showing {(currentPage - 1) * questionsPerPage + 1} to {Math.min(currentPage * questionsPerPage, filteredQuestions.length)} of {filteredQuestions.length} questions
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handlePageChange(currentPage - 1)}
                      disabled={currentPage === 1}
                    >
                      <ChevronLeft className="w-4 h-4" />
                      Previous
                    </Button>
                    
                    <div className="flex items-center gap-1">
                      {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                        const page = i + 1;
                        return (
                          <Button
                            key={page}
                            variant={currentPage === page ? "default" : "outline"}
                            size="sm"
                            onClick={() => handlePageChange(page)}
                            className="w-8 h-8 p-0"
                          >
                            {page}
                          </Button>
                        );
                      })}
                      {totalPages > 5 && (
                        <>
                          <span className="text-muted-foreground">...</span>
                          <Button
                            variant={currentPage === totalPages ? "default" : "outline"}
                            size="sm"
                            onClick={() => handlePageChange(totalPages)}
                            className="w-8 h-8 p-0"
                          >
                            {totalPages}
                          </Button>
                        </>
                      )}
                    </div>
                    
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handlePageChange(currentPage + 1)}
                      disabled={currentPage === totalPages}
                    >
                      Next
                      <ChevronRight className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};
