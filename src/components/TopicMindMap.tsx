import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  useNodesState,
  useEdgesState,
  Node,
  Edge,
  ConnectionLineType,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import '@/components/mindmap/mindmap-controls.css';
import { supabase } from '@/integrations/supabase/client';
import { BrainLoader } from '@/components/ui/brain-loader';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import GlassNode from '@/components/mindmap/GlassNode';
import { useIsMobile } from '@/hooks/use-mobile';

interface Topic {
  id: string;
  name: string;
  frequency_count: number;
  relevance_count: number;
  subtopics: string[];
  position_x: number;
  position_y: number;
}

interface TopicMindMapProps {
  subjectId: string;
  onTopicClick: (topicId: string) => void;
}

const nodeTypes = {
  glassNode: GlassNode,
};

// Sequential edge styling - connect topics in order (highest to lowest frequency)
const createSmartEdges = (topics: Topic[]): Edge[] => {
  const edges: Edge[] = [];
  
  // Get all topics with frequency > 0, sorted by frequency (descending)
  const validTopics = topics
    .filter(t => t.frequency_count > 0)
    .sort((a, b) => b.frequency_count - a.frequency_count);
  
  if (validTopics.length < 2) return edges;
  
  // Connect topics sequentially: 1st → 2nd → 3rd → etc.
  for (let i = 0; i < validTopics.length - 1; i++) {
    const currentTopic = validTopics[i];
    const nextTopic = validTopics[i + 1];
    
    // Calculate connection strength based on frequency
    const connectionStrength = Math.min(
      (currentTopic.frequency_count + nextTopic.frequency_count) / 15, 
      2
    );
    
    // Create sequential connection
    edges.push({
      id: `${currentTopic.id}-${nextTopic.id}`,
      source: currentTopic.id,
      target: nextTopic.id,
      type: 'smoothstep',
      animated: connectionStrength > 1,
      style: {
        stroke: '#64748b', // Fixed slate color - visible in both light and dark modes
        strokeWidth: Math.max(2, connectionStrength),
        opacity: 0.9,
        filter: 'drop-shadow(0 1px 3px rgba(100, 116, 139, 0.3))',
      },
      data: { strength: connectionStrength }
    });
  }
  
  return edges;
};

// Calculate similarity between topic names for smart connections
const calculateTopicSimilarity = (name1: string, name2: string): number => {
  const words1 = name1.toLowerCase().split(/\s+/);
  const words2 = name2.toLowerCase().split(/\s+/);
  
  let commonWords = 0;
  for (const word1 of words1) {
    if (words2.some(word2 => 
      word1.includes(word2) || word2.includes(word1) || word1 === word2
    )) {
      commonWords++;
    }
  }
  
  return commonWords / Math.max(words1.length, words2.length);
};

// Calculate enhanced relevance points for display
const calculateRelevancePoints = (frequency: number, relevance: number): number => {
  const baseScore = frequency * 10;
  const relevanceBonus = Math.max(0, (relevance - frequency) * 5);
  return Math.min(100, Math.max(0, baseScore + relevanceBonus));
};

export const TopicMindMap: React.FC<TopicMindMapProps> = ({ 
  subjectId, 
  onTopicClick 
}) => {
  const [topics, setTopics] = useState<Topic[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);
  const [stats, setStats] = useState({
    total: 0,
    highValue: 0,
    totalFrequency: 0,
    totalRelevance: 0
  });
  const isMobile = useIsMobile();

  // Fetch topics with enhanced error handling
  const fetchTopics = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const { data: topicsData, error: topicsError } = await supabase
        .from('topics')
        .select('*')
        .eq('subject_id', subjectId)
        .gt('frequency_count', 0) // Only show topics with frequency > 0
        .order('frequency_count', { ascending: false });

      if (topicsError) {
        throw new Error(`Failed to fetch topics: ${topicsError.message}`);
      }

      if (!topicsData || topicsData.length === 0) {
        setError('No topics found. Please upload and analyze documents first.');
        return;
      }

      // Transform data to match Topic interface
      const transformedTopics = topicsData.map(topic => ({
        ...topic,
        subtopics: Array.isArray(topic.subtopics) 
          ? topic.subtopics.map(st => String(st))
          : []
      }));
      setTopics(transformedTopics);
      
      // Calculate statistics
      const totalFreq = topicsData.reduce((sum, t) => sum + t.frequency_count, 0);
      const totalRel = topicsData.reduce((sum, t) => sum + t.relevance_count, 0);
      const highValueCount = topicsData.filter(t => t.frequency_count > 0 || t.relevance_count > 3).length;
      
      setStats({
        total: topicsData.length,
        highValue: highValueCount,
        totalFrequency: totalFreq,
        totalRelevance: totalRel
      });

    } catch (err) {
      console.error('Error fetching topics:', err);
      setError(err instanceof Error ? err.message : 'Failed to load topics');
    } finally {
      setLoading(false);
    }
  }, [subjectId]);

  // Create enhanced nodes with smart positioning and styling
  const createEnhancedNodes = useMemo(() => {
    if (!topics.length) return [];

    // Sort topics by frequency (DECREASING order - highest first)
    const sortedTopics = [...topics].sort((a, b) => b.frequency_count - a.frequency_count);

    return sortedTopics.map((topic, index) => {
      const relevancePoints = calculateRelevancePoints(
        topic.frequency_count, 
        topic.relevance_count
      );
      
      const baseSize = 120;
      const nodeWidth = baseSize;

      // Zigzag layout inspired by reference image
      const isEven = index % 2 === 0;
      const x = isEven ? 150 : 350; // Alternate left and right
      const y = 50 + index * 100; // Vertical spacing

      return {
        id: topic.id,
        type: 'glassNode',
        position: { x, y },
        data: {
          id: topic.id,
          label: topic.name,
          frequency: topic.frequency_count,
          importance: relevancePoints,
          description: topic.subtopics?.length > 0 
            ? `Subtopics: ${topic.subtopics.slice(0, 3).join(', ')}`
            : `Frequency: ${topic.frequency_count}, Relevance: ${topic.relevance_count}`,
          onTopicClick,
          subtopics: topic.subtopics || [],
          relevancePoints: relevancePoints
        },
        style: {
          width: nodeWidth,
          height: 50, // Reduced from 60
        },
        draggable: true,
      } as Node;
    });
  }, [topics, onTopicClick]);

  // Create smart edges between related topics
  const createEnhancedEdges = useMemo(() => {
    if (!topics.length) return [];
    return createSmartEdges(topics);
  }, [topics]);

  // Update nodes and edges when topics change
  useEffect(() => {
    const enhancedNodes = createEnhancedNodes;
    const enhancedEdges = createEnhancedEdges;
    
    setNodes(enhancedNodes);
    setEdges(enhancedEdges);
  }, [createEnhancedNodes, createEnhancedEdges, setNodes, setEdges]);

  // Initial fetch
  useEffect(() => {
    if (subjectId) {
      fetchTopics();
    }
  }, [subjectId, fetchTopics]);

  // Auto-refresh only once if no topics found initially (prevent continuous refreshing)
  useEffect(() => {
    if (!loading && topics.length === 0) {
      let retryCount = 0;
      const maxRetries = 3; // Limit retries to prevent infinite refreshing
      
      const interval = setInterval(() => {
        retryCount++;
        console.log(`🔄 Auto-retry ${retryCount}/${maxRetries} for topics`);
        
        if (retryCount >= maxRetries) {
          console.log('🛑 Max retries reached, stopping auto-refresh');
          clearInterval(interval);
          return;
        }
        
        fetchTopics();
      }, 5000);
      
      return () => clearInterval(interval);
    }
  }, [loading, topics.length, fetchTopics]);

 if (loading) {
    return (
      <div className="w-full h-[600px] flex items-center justify-center bg-card rounded-lg border">
        <div className="text-center">
          <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center mx-auto mb-4 animate-pulse">
            <BrainLoader size="sm" />
          </div>
          <p className="text-muted-foreground">Generating your mind map...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="h-full flex items-center justify-center bg-gradient-to-br from-background/50 to-muted/30 rounded-lg">
        <Card className="p-6 max-w-md mx-auto text-center">
          <div className="text-destructive mb-3">⚠️</div>
          <h3 className="font-semibold mb-2">Unable to Load Mind Map</h3>
          <p className="text-sm text-muted-foreground mb-4">{error}</p>
          <button 
            onClick={fetchTopics}
            className="px-4 py-2 bg-primary text-primary-foreground rounded-md text-sm hover:bg-primary/90"
          >
            Try Again
          </button>
        </Card>
      </div>
    );
  }

  return (
    <div className="w-full h-[50vh] sm:h-[60vh] bg-gradient-to-br from-background to-muted/50 rounded-lg border overflow-hidden backdrop-blur-sm">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        nodeTypes={nodeTypes}
        connectionLineType={ConnectionLineType.SmoothStep}
        minZoom={0.02}
        maxZoom={2}
        fitView
        fitViewOptions={{
          padding: isMobile ? 0.5 : 0.3,
          includeHiddenNodes: false,
          minZoom: 0.02, // Extra zoom out allowed
          maxZoom: 2,
        }}
        defaultViewport={{ x: 0, y: 0, zoom: isMobile ? 0.2 : 0.35 }}
        className="bg-transparent"
        nodesDraggable={true}
        nodesConnectable={false}
        elementsSelectable={true}
      >
        <Background 
          color="hsl(var(--border))" 
          gap={16} 
          size={1}
        />
        <Controls 
          className="mindmap-controls bg-card/90 dark:bg-background/95 backdrop-blur-sm border border-border/50 rounded-lg"
        />
      </ReactFlow>
    </div>
  );
};
