import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Slider } from "@/components/ui/slider";
import { Search, Brain, FileText, HelpCircle, Loader2, Calendar, Hash, Filter, Zap, Type } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { EnhancedMessage } from "@/components/chat/EnhancedMessage";
import { InlineMath, BlockMath } from 'react-katex';
import 'katex/dist/katex.min.css';
interface SearchResult {
  id: string;
  content: string;
  similarity: number;
  metadata: {
    type: 'topic' | 'question';
    year?: number;
    question_number?: string;
    topic_name?: string;
    syllabus_topics?: string[];
    question_type?: string;
    has_options?: boolean;
  };
}
interface SemanticSearchProps {
  subjectId: string;
}
export const SemanticSearch: React.FC<SemanticSearchProps> = ({
  subjectId
}) => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [searchType, setSearchType] = useState<'both' | 'topics' | 'questions'>('both');
  const [yearFilter, setYearFilter] = useState<string>('all');
  const [availableYears, setAvailableYears] = useState<number[]>([]);
  const [useHybridSearch, setUseHybridSearch] = useState(true);
  const [questionTypeFilter, setQuestionTypeFilter] = useState<string>('all');
  const [availableQuestionTypes, setAvailableQuestionTypes] = useState<string[]>([]);
  const [minSimilarity, setMinSimilarity] = useState([0.7]);
  useEffect(() => {
    fetchAvailableYears();
    fetchAvailableQuestionTypes();
  }, [subjectId]);
  const fetchAvailableYears = async () => {
    try {
      const {
        data,
        error
      } = await supabase.from('pyq_questions').select('year').eq('subject_id', subjectId).not('year', 'is', null).order('year', {
        ascending: false
      });
      if (error) throw error;
      const years = [...new Set(data?.map(item => item.year).filter(Boolean))] as number[];
      setAvailableYears(years.sort((a, b) => b - a));
    } catch (error) {
      console.error('Error fetching available years:', error);
    }
  };
  const fetchAvailableQuestionTypes = async () => {
    try {
      const {
        data,
        error
      } = await supabase.from('pyq_questions').select('question_text').eq('subject_id', subjectId);
      if (error) throw error;
      const types = ['mcq', 'short_answer', 'descriptive']; // Default types
      setAvailableQuestionTypes(types);
    } catch (error) {
      console.error('Error fetching available question types:', error);
    }
  };
  const handleSearch = async () => {
    if (!query.trim()) {
      toast.error('Please enter a search query');
      return;
    }
    setIsSearching(true);
    try {
      console.log(`🔍 Starting ENHANCED HYBRID search for: "${query.trim()}"`);
      console.log(`📂 Subject ID: ${subjectId}`);
      console.log(`🎯 Search type: ${searchType}`);
      console.log(`📅 Year filter: ${yearFilter}`);
      console.log(`🔄 Hybrid search: ${useHybridSearch ? 'enabled' : 'disabled'}`);
      console.log(`📝 Question type filter: ${questionTypeFilter}`);
      const {
        data,
        error
      } = await supabase.functions.invoke('semantic-search', {
        body: {
          query: query.trim(),
          subjectId,
          searchType,
          yearFilter: yearFilter !== 'all' ? parseInt(yearFilter) : null,
          questionTypeFilter: questionTypeFilter !== 'all' ? questionTypeFilter : null,
          useHybrid: useHybridSearch,
          limit: 20,
          minSimilarity: minSimilarity[0]
        }
      });
      if (error) {
        console.error('❌ Search error:', error);
        throw new Error(error.message || 'Search failed');
      }
      
      // Handle feature unavailable response
      if (data?.feature_unavailable) {
        toast.error(data.message || 'Semantic Search feature is currently unavailable.');
        setResults([]);
        return;
      }
      
      if (!data || !data.success) {
        console.error('❌ Search failed:', data?.error || 'Unknown error');
        throw new Error(data?.error || 'Search did not complete successfully');
      }
      const searchResults = data.results || [];
      console.log(`✅ Search completed: Found ${searchResults.length} results`);
      console.log(`🔄 Search method used: ${data.searchMethod || 'unknown'}`);
      setResults(searchResults);
      if (searchResults.length === 0) {
        toast.error('No results found. Try:\n• Different keywords or synonyms\n• Broader search terms\n• Check if documents have been analyzed\n• Toggle hybrid search mode');
      } else {
        toast.success(`Found ${searchResults.length} relevant results using ${data.searchMethod || 'enhanced'} search`);
      }
    } catch (error: any) {
      console.error('💥 Search failed:', error);
      toast.error(error.message || 'Search failed. Please try again.');
      setResults([]);
    } finally {
      setIsSearching(false);
    }
  };
  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !isSearching) {
      handleSearch();
    }
  };
  const getSimilarityColor = (similarity: number) => {
    if (similarity >= 0.8) return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200';
    if (similarity >= 0.7) return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200';
    return 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-200';
  };

  // Helper function to detect and render LaTeX math
  const renderMathContent = (text: string) => {
    // Enhanced math pattern detection
    const hasBlockMath = /\\begin\{.*?\}[\s\S]*?\\end\{.*?\}/.test(text);
    const hasInlineMath = /\$[^$\n]+\$/.test(text);
    const hasMatrixOrDeterminant = /\\begin\{(pmatrix|bmatrix|vmatrix|matrix|array)\}/.test(text);
    const hasAlgebraicExpression = /\b[xy][\d\s]*[+\-*/=][\d\s]*[xy]?\b|[+\-]?\d*[xy][\^]?\d*/.test(text);
    const hasFractions = /\\frac\{[^}]+\}\{[^}]+\}/.test(text);
    const hasSquareRoot = /\\sqrt(\[.*?\])?\{[^}]+\}/.test(text);

    if (hasBlockMath || hasMatrixOrDeterminant) {
      // Extract LaTeX expressions and render them
      const parts = text.split(/(\\begin\{.*?\}[\s\S]*?\\end\{.*?\})/);
      return <div className="space-y-2">
          {parts.map((part, index) => {
          if (/\\begin\{.*?\}[\s\S]*?\\end\{.*?\}/.test(part)) {
            try {
              return <div key={index} className="my-4 p-4 bg-muted/20 rounded-lg border border-border">
                    <BlockMath math={part} />
                  </div>;
            } catch (error) {
              console.warn('Failed to render LaTeX block:', part, error);
              return <div key={index} className="my-2 p-3 bg-destructive/10 border border-destructive/20 rounded-lg text-destructive text-sm">
                    <strong>Math Formula:</strong> {part}
                  </div>;
            }
          } else if (hasInlineMath && /\$[^$\n]+\$/.test(part)) {
            // Handle inline math within non-block parts
            return renderInlineMathInText(part, index);
          } else {
            return <span key={index}>{part}</span>;
          }
        })}
        </div>;
    } else if (hasInlineMath || hasFractions || hasSquareRoot || hasAlgebraicExpression) {
      return renderInlineMathInText(text, 0);
    }

    // No math content, return as regular text
    return <span className="whitespace-pre-wrap">{text}</span>;
  };

  // Helper function to render inline math within text
  const renderInlineMathInText = (text: string, baseKey: number) => {
    // Enhanced inline math detection
    const parts = text.split(/(\$[^$\n]+\$|\\frac\{[^}]+\}\{[^}]+\}|\\sqrt(\[.*?\])?\{[^}]+\})/);
    return <span key={baseKey}>
        {parts.map((part, index) => {
        if (/\$[^$\n]+\$/.test(part)) {
          const mathContent = part.replace(/\$/g, '');
          try {
            return <InlineMath key={`${baseKey}-${index}`} math={mathContent} />;
          } catch (error) {
            console.warn('Failed to render inline math:', mathContent, error);
            return <code key={`${baseKey}-${index}`} className="bg-muted px-1 py-0.5 rounded text-sm font-mono">
                {mathContent}
              </code>;
          }
        } else if (/\\(frac|sqrt)/.test(part)) {
          // Handle LaTeX expressions without $ delimiters
          try {
            return <InlineMath key={`${baseKey}-${index}`} math={part} />;
          } catch (error) {
            return <code key={`${baseKey}-${index}`} className="bg-muted px-1 py-0.5 rounded text-sm font-mono">
                {part}
              </code>;
          }
        }
        return part;
      })}
      </span>;
  };

  // Helper function to detect if content has tabular data or structured content
  const hasTabularContent = (content: string) => {
    const patterns = [
      /\b(table|matrix|determinant|array)\b/i,
      /\|\s*[^|]+\s*\|/,
      /\n.*?\|.*?\|/,
      /\\begin\{(array|matrix|pmatrix|bmatrix|vmatrix)\}/,
      /data.*?:\s*[^,]+,/i,
      /x:\s*\d+,?\s*\d+/i,
      /y:\s*\d+,?\s*\d+/i,
      /following data/i,
      /coefficient.*correlation/i
    ];
    return patterns.some(pattern => pattern.test(content));
  };

  // Helper function to extract and format tabular data
  const formatTableData = (content: string) => {
    // Look for numerical data patterns
    const dataPatterns = [
      // Pattern for X: values, Y: values
      /x:\s*([0-9,\s]+).*?y:\s*([0-9,\s]+)/i,
      // Pattern for data in format "X: 7, 8, 9, 2, 6, 4, 8 Y: 80, 60, 90, 50, 78, 65, 85"
      /data.*?x:\s*([0-9,\s]+).*?y:\s*([0-9,\s]+)/i
    ];

    for (const pattern of dataPatterns) {
      const match = content.match(pattern);
      if (match) {
        const xValues = match[1].split(/[,\s]+/).filter(v => v.trim() && !isNaN(Number(v)));
        const yValues = match[2].split(/[,\s]+/).filter(v => v.trim() && !isNaN(Number(v)));
        
        if (xValues.length > 0 && yValues.length > 0) {
          return {
            hasTable: true,
            xValues,
            yValues,
            cleanedContent: content.replace(pattern, '').trim()
          };
        }
      }
    }

    return { hasTable: false, cleanedContent: content };
  };

  // Helper function to render diagram descriptions and math content
  const renderDiagramDescription = (result: SearchResult) => {
    // Check if the question has a diagram description
    const diagramMatch = result.content.match(/\[DIAGRAM:\s*(.*?)\]/);
    if (diagramMatch) {
      const diagramDescription = diagramMatch[1];
      const questionWithoutDiagram = result.content.replace(/\[DIAGRAM:\s*.*?\]/, '').trim();
      return <div className="space-y-3">
          <div className="text-sm prose prose-sm dark:prose-invert max-w-none">
            {renderMathContent(questionWithoutDiagram)}
          </div>
          <div className="p-3 bg-blue-50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-800 rounded-lg">
            <div className="flex items-start gap-2">
              <div className="w-5 h-5 bg-blue-500 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm12 12H4l4-8 3 6 2-4 3 6z" clipRule="evenodd" />
                </svg>
              </div>
              <div className="flex-1">
                <div className="text-xs font-semibold text-blue-700 dark:text-blue-300 mb-1">
                  Diagram Description:
                </div>
                <div className="text-xs text-blue-600 dark:text-blue-400 leading-relaxed">
                  {renderMathContent(diagramDescription)}
                </div>
              </div>
            </div>
          </div>
        </div>;
    }

    // Check for tabular content
    if (hasTabularContent(result.content)) {
      const tableData = formatTableData(result.content);
      
      if (tableData.hasTable) {
        return <div className="space-y-4">
            <div className="text-sm prose prose-sm dark:prose-invert max-w-none">
              {renderMathContent(tableData.cleanedContent)}
            </div>
            <div className="overflow-x-auto">
              <div className="border border-border rounded-lg overflow-hidden shadow-sm">
                <table className="w-full text-xs">
                  <thead>
                    <tr className="bg-muted/50">
                      <th className="px-3 py-2 text-left font-semibold border-r border-border">Variable</th>
                      {Array.from({length: Math.max(tableData.xValues.length, tableData.yValues.length)}, (_, i) => (
                        <th key={i} className="px-3 py-2 text-center font-semibold border-r border-border last:border-r-0">
                          {i + 1}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    <tr className="border-t border-border">
                      <td className="px-3 py-2 font-medium bg-muted/30 border-r border-border">X</td>
                      {tableData.xValues.map((value, index) => (
                        <td key={index} className="px-3 py-2 text-center border-r border-border last:border-r-0">
                          {value}
                        </td>
                      ))}
                    </tr>
                    <tr className="border-t border-border">
                      <td className="px-3 py-2 font-medium bg-muted/30 border-r border-border">Y</td>
                      {tableData.yValues.map((value, index) => (
                        <td key={index} className="px-3 py-2 text-center border-r border-border last:border-r-0">
                          {value}
                        </td>
                      ))}
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>;
      }
    }

    // No diagram or table, just render the content with math support
    return <div className="text-sm prose prose-sm dark:prose-invert max-w-none break-words">
        {renderMathContent(result.content)}
      </div>;
  };
  return <div className="space-y-6">

      <Card className="shadow-elegant">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Zap className="w-5 h-5" />
            Hybrid Search
          </CardTitle>
          <p className="text-sm text-muted-foreground">Combines semantic understanding with keyword matching for best results for finding questions.</p>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Search Controls */}
          <div className="flex gap-2">
            <Input placeholder="Search for topics or questions..." value={query} onChange={e => setQuery(e.target.value)} onKeyPress={handleKeyPress} className="flex-1" />
            <Button onClick={handleSearch} disabled={isSearching || !query.trim()} className="px-6">
              {isSearching ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
            </Button>
          </div>

          {/* Advanced Filters */}
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4 p-4 bg-muted/30 rounded-lg">
            <div className="space-y-2">
              <Label className="text-xs font-medium">Search Mode</Label>
              <div className="flex items-center space-x-2">
                <Switch id="hybrid-search" checked={useHybridSearch} onCheckedChange={setUseHybridSearch} />
                <Label htmlFor="hybrid-search" className="text-xs">
                  {useHybridSearch ? 'Hybrid' : 'Semantic Only'}
                </Label>
              </div>
            </div>
            
            <div className="space-y-2">
              <Label className="text-xs font-medium">Content Type</Label>
              <Select value={searchType} onValueChange={(value: 'both' | 'topics' | 'questions') => setSearchType(value)}>
                <SelectTrigger className="h-8">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="both">Topics + Questions</SelectItem>
                  <SelectItem value="topics">Topics Only</SelectItem>
                  <SelectItem value="questions">Questions Only</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div className="space-y-2">
              <Label className="text-xs font-medium">Year Filter</Label>
              <Select value={yearFilter} onValueChange={setYearFilter}>
                <SelectTrigger className="h-8">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Years</SelectItem>
                  {availableYears.map(year => <SelectItem key={year} value={year.toString()}>
                      {year}
                    </SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            
            <div className="space-y-2">
              <Label className="text-xs font-medium">Question Type</Label>
              <Select value={questionTypeFilter} onValueChange={setQuestionTypeFilter}>
                <SelectTrigger className="h-8">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Types</SelectItem>
                  {availableQuestionTypes.map(type => <SelectItem key={type} value={type}>
                      {type.toUpperCase()}
                    </SelectItem>)}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label className="text-xs font-medium">
                Similarity Threshold: {(minSimilarity[0] * 100).toFixed(0)}%
              </Label>
              <Slider value={minSimilarity} onValueChange={setMinSimilarity} max={1} min={0.3} step={0.05} className="w-full" />
            </div>
          </div>
        </CardContent>
      </Card>


      {results.length > 0 && <Card className="shadow-elegant">
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Search className="w-5 h-5" />
                Search Results ({results.length})
              </div>
              <div className="flex items-center gap-2">
                <Badge variant="outline" className="text-xs">
                  {useHybridSearch ? 'Hybrid Search' : 'Semantic Only'}
                </Badge>
                <Badge variant="secondary" className="text-xs">
                  Subject-scoped
                </Badge>
              </div>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {results.map(result => <div key={result.id} className="p-4 rounded-lg border bg-card/50 hover:bg-card/80 transition-colors">
                  <div className="flex items-start gap-3">
                    <div className="p-2 rounded-lg bg-primary/10">
                      {result.metadata.type === 'topic' ? <Brain className="w-4 h-4 text-primary" /> : <Brain className="w-4 h-4 text-primary" />}
                    </div>
                    
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-2">
                        <Badge variant="secondary" className="text-xs">
                          {result.metadata.type.toUpperCase()}
                        </Badge>
                        
                        {result.metadata.has_options && <Badge variant="outline" className="text-xs bg-blue-50 text-blue-700">
                            MCQ
                          </Badge>}
                        
                        <Badge className={`text-xs font-medium ${getSimilarityColor(result.similarity)}`}>
                          {(result.similarity * 100).toFixed(0)}% match
                        </Badge>
                      </div>
                      
                      <div className="text-sm text-foreground line-clamp-3">
                        {renderDiagramDescription(result)}
                      </div>
                      
                      {/* Enhanced metadata display */}
                      {result.metadata.syllabus_topics && result.metadata.syllabus_topics.length > 0 && <div className="mt-2 pt-2 border-t border-border/50">
                          <div className="flex items-center gap-2 text-xs text-muted-foreground mb-1">
                            <Brain className="w-3 h-3" />
                            <span>Mapped Topics:</span>
                          </div>
                          <div className="flex flex-wrap gap-1">
                            {result.metadata.syllabus_topics.slice(0, 3).map((topic, index) => <Badge key={index} variant="outline" className="text-xs">
                                {topic}
                              </Badge>)}
                            {result.metadata.syllabus_topics.length > 3 && <Badge variant="outline" className="text-xs">
                                +{result.metadata.syllabus_topics.length - 3} more
                              </Badge>}
                          </div>
                        </div>}
                      
                      {/* Enhanced metadata display */}
                      {result.metadata.type === 'question' && <div className="mt-2 pt-2 border-t border-border/50">
                          <div className="flex items-center gap-2 text-xs text-muted-foreground">
                            <Calendar className="w-3 h-3" />
                            <span>Year: {result.metadata.year || 'Unknown'}</span>
                            {result.metadata.question_number && <>
                                <span>•</span>
                                <span>Q{result.metadata.question_number}</span>
                              </>}
                            {result.metadata.question_type && <>
                                <span>•</span>
                                <span>Type: {result.metadata.question_type}</span>
                              </>}
                          </div>
                        </div>}
                    </div>
                  </div>
                </div>)}
            </div>
          </CardContent>
        </Card>}

      {results.length === 0 && query && !isSearching && <Card>
          <CardContent className="py-8 text-center space-y-4">
            <Search className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
            <div className="space-y-2">
              <p className="text-muted-foreground">
                No results found for "{query}" in this subject.
              </p>
              <div className="text-sm text-muted-foreground space-y-1">
                <p>This enhanced search is limited to the current subject. Try:</p>
                <ul className="list-disc list-inside space-y-1 text-left max-w-md mx-auto">
                  <li>Different keywords or synonyms</li>
                  <li>Broader or more specific terms</li>
                  <li>Toggle between hybrid and semantic-only search</li>
                  <li>Adjust question type or year filters</li>
                  <li>Check if documents have been analyzed (see stats above)</li>
                </ul>
              </div>
              <div className="pt-4">
                <div className="flex justify-center gap-2">
                  <Badge variant="outline" className="text-xs">
                    <Hash className="w-3 h-3 mr-1" />
                    Subject-scoped
                  </Badge>
                  <Badge variant="outline" className="text-xs">
                    <Zap className="w-3 h-3 mr-1" />
                    {useHybridSearch ? 'Hybrid Mode' : 'Semantic Mode'}
                  </Badge>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>}
    </div>;
};
