import React from 'react';
import { Handle, Position } from '@xyflow/react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

interface EnhancedGlassNodeData {
  label: string;
  frequency: number;
  importance: number;
  relevancePoints?: number;
  description?: string;
  subtopics?: string[];
  onTopicClick: (id: string) => void;
  id: string;
  
}

interface EnhancedGlassNodeProps {
  data: EnhancedGlassNodeData;
}

// Enhanced topic-based color schemes with more subjects
const topicColors = {
  // Programming & Computer Science
  'Programming': 'from-card/80 via-blue-500/20 to-card/60 border-blue-500/30',
  'OOP': 'from-card/80 via-purple-500/20 to-card/60 border-purple-500/30',
  'DataStructures': 'from-card/80 via-green-500/20 to-card/60 border-green-500/30',
  'Algorithms': 'from-card/80 via-orange-500/20 to-card/60 border-orange-500/30',
  'Database': 'from-card/80 via-cyan-500/20 to-card/60 border-cyan-500/30',
  
  // Physics
  'Mechanics': 'from-card/80 via-red-500/20 to-card/60 border-red-500/30',
  'Thermodynamics': 'from-card/80 via-orange-600/20 to-card/60 border-orange-600/30',
  'Electromagnetism': 'from-card/80 via-yellow-500/20 to-card/60 border-yellow-500/30',
  'Waves': 'from-card/80 via-indigo-500/20 to-card/60 border-indigo-500/30',
  'Optics': 'from-card/80 via-pink-500/20 to-card/60 border-pink-500/30',
  'Quantum': 'from-card/80 via-purple-600/20 to-card/60 border-purple-600/30',
  'Nuclear': 'from-card/80 via-red-600/20 to-card/60 border-red-600/30',
  
  // Mathematics
  'Calculus': 'from-card/80 via-blue-600/20 to-card/60 border-blue-600/30',
  'Algebra': 'from-card/80 via-green-600/20 to-card/60 border-green-600/30',
  'Geometry': 'from-card/80 via-purple-400/20 to-card/60 border-purple-400/30',
  'Statistics': 'from-card/80 via-teal-500/20 to-card/60 border-teal-500/30',
  
  // Chemistry
  'Organic': 'from-card/80 via-green-700/20 to-card/60 border-green-700/30',
  'Inorganic': 'from-card/80 via-red-500/20 to-card/60 border-red-500/30',
  'Physical': 'from-card/80 via-blue-700/20 to-card/60 border-blue-700/30',
  
  // Biology
  'Cell': 'from-card/80 via-green-400/20 to-card/60 border-green-400/30',
  'Genetics': 'from-card/80 via-purple-300/20 to-card/60 border-purple-300/30',
  'Ecology': 'from-card/80 via-emerald-500/20 to-card/60 border-emerald-500/30',
  
  default: 'from-card/80 via-primary/20 to-card/60 border-primary/30'
};

// Enhanced glow effects
const glowEffects = {
  'Programming': 'shadow-[0_0_20px_rgb(59,130,246,0.3)]',
  'OOP': 'shadow-[0_0_20px_rgb(147,51,234,0.3)]',
  'DataStructures': 'shadow-[0_0_20px_rgb(34,197,94,0.3)]',
  'Algorithms': 'shadow-[0_0_20px_rgb(249,115,22,0.3)]',
  'Database': 'shadow-[0_0_20px_rgb(6,182,212,0.3)]',
  'Mechanics': 'shadow-[0_0_20px_rgb(239,68,68,0.3)]',
  'Thermodynamics': 'shadow-[0_0_20px_rgb(234,88,12,0.3)]',
  'Electromagnetism': 'shadow-[0_0_20px_rgb(234,179,8,0.4)]',
  'Waves': 'shadow-[0_0_20px_rgb(99,102,241,0.4)]',
  'Optics': 'shadow-[0_0_20px_rgb(236,72,153,0.4)]',
  'Quantum': 'shadow-[0_0_20px_rgb(147,51,234,0.4)]',
  'Nuclear': 'shadow-[0_0_20px_rgb(220,38,38,0.4)]',
  'Calculus': 'shadow-[0_0_20px_rgb(37,99,235,0.3)]',
  'Algebra': 'shadow-[0_0_20px_rgb(22,163,74,0.3)]',
  'Geometry': 'shadow-[0_0_20px_rgb(168,85,247,0.3)]',
  'Statistics': 'shadow-[0_0_20px_rgb(20,184,166,0.3)]',
  'Organic': 'shadow-[0_0_20px_rgb(21,128,61,0.3)]',
  'Inorganic': 'shadow-[0_0_20px_rgb(239,68,68,0.3)]',
  'Physical': 'shadow-[0_0_20px_rgb(29,78,216,0.3)]',
  'Cell': 'shadow-[0_0_20px_rgb(74,222,128,0.3)]',
  'Genetics': 'shadow-[0_0_20px_rgb(196,181,253,0.3)]',
  'Ecology': 'shadow-[0_0_20px_rgb(52,211,153,0.3)]',
  default: 'shadow-[0_0_20px_hsl(var(--primary)/0.3)]'
};

// Smart topic key detection with enhanced algorithms
const getTopicKey = (label: string): keyof typeof topicColors => {
  const lowerLabel = label.toLowerCase();
  
  // Programming & CS
  if (lowerLabel.includes('class') || lowerLabel.includes('object') || 
      lowerLabel.includes('inherit') || lowerLabel.includes('polymorph')) return 'OOP';
  if (lowerLabel.includes('array') || lowerLabel.includes('list') || 
      lowerLabel.includes('stack') || lowerLabel.includes('queue') ||
      lowerLabel.includes('tree') || lowerLabel.includes('graph')) return 'DataStructures';
  if (lowerLabel.includes('algorithm') || lowerLabel.includes('sort') || 
      lowerLabel.includes('search') || lowerLabel.includes('complexity')) return 'Algorithms';
  if (lowerLabel.includes('database') || lowerLabel.includes('sql') || 
      lowerLabel.includes('query') || lowerLabel.includes('table')) return 'Database';
  if (lowerLabel.includes('program') || lowerLabel.includes('code') || 
      lowerLabel.includes('function') || lowerLabel.includes('method')) return 'Programming';
  
  // Physics
  if (lowerLabel.includes('mechanic') || lowerLabel.includes('force') || 
      lowerLabel.includes('motion') || lowerLabel.includes('dynamics')) return 'Mechanics';
  if (lowerLabel.includes('thermo') || lowerLabel.includes('heat') || 
      lowerLabel.includes('entropy') || lowerLabel.includes('temperature')) return 'Thermodynamics';
  if (lowerLabel.includes('electro') || lowerLabel.includes('magnetic') || 
      lowerLabel.includes('field') || lowerLabel.includes('current')) return 'Electromagnetism';
  if (lowerLabel.includes('wave') || lowerLabel.includes('frequency') || 
      lowerLabel.includes('amplitude')) return 'Waves';
  if (lowerLabel.includes('optic') || lowerLabel.includes('light') || 
      lowerLabel.includes('lens') || lowerLabel.includes('reflection')) return 'Optics';
  if (lowerLabel.includes('quantum') || lowerLabel.includes('photon') || 
      lowerLabel.includes('particle')) return 'Quantum';
  if (lowerLabel.includes('nuclear') || lowerLabel.includes('atomic') || 
      lowerLabel.includes('radioactive')) return 'Nuclear';
  
  // Mathematics
  if (lowerLabel.includes('calculus') || lowerLabel.includes('derivative') || 
      lowerLabel.includes('integral') || lowerLabel.includes('limit')) return 'Calculus';
  if (lowerLabel.includes('algebra') || lowerLabel.includes('equation') || 
      lowerLabel.includes('matrix') || lowerLabel.includes('vector')) return 'Algebra';
  if (lowerLabel.includes('geometry') || lowerLabel.includes('triangle') || 
      lowerLabel.includes('circle') || lowerLabel.includes('angle')) return 'Geometry';
  if (lowerLabel.includes('statistics') || lowerLabel.includes('probability') || 
      lowerLabel.includes('distribution')) return 'Statistics';
  
  // Chemistry
  if (lowerLabel.includes('organic') || lowerLabel.includes('carbon') || 
      lowerLabel.includes('hydrocarbon')) return 'Organic';
  if (lowerLabel.includes('inorganic') || lowerLabel.includes('metal') || 
      lowerLabel.includes('salt')) return 'Inorganic';
  if (lowerLabel.includes('physical chemistry') || lowerLabel.includes('thermodynamics')) return 'Physical';
  
  // Biology
  if (lowerLabel.includes('cell') || lowerLabel.includes('membrane') || 
      lowerLabel.includes('organelle')) return 'Cell';
  if (lowerLabel.includes('genetic') || lowerLabel.includes('dna') || 
      lowerLabel.includes('gene') || lowerLabel.includes('chromosome')) return 'Genetics';
  if (lowerLabel.includes('ecology') || lowerLabel.includes('environment') || 
      lowerLabel.includes('ecosystem')) return 'Ecology';
  
  return 'default';
};

// Get importance level for visual indicators
const getImportanceLevel = (relevancePoints: number): { level: string; color: string; icon: string } => {
  if (relevancePoints >= 80) return { level: 'Critical', color: 'bg-red-500', icon: '🔥' };
  if (relevancePoints >= 60) return { level: 'High', color: 'bg-orange-500', icon: '⭐' };
  if (relevancePoints >= 40) return { level: 'Medium', color: 'bg-yellow-500', icon: '📍' };
  if (relevancePoints >= 20) return { level: 'Low', color: 'bg-blue-500', icon: '📌' };
  return { level: 'Minimal', color: 'bg-gray-400', icon: '📋' };
};

const EnhancedGlassNode: React.FC<EnhancedGlassNodeProps> = ({ data }) => {
  const topicKey = getTopicKey(data.label);
  const colorClass = topicColors[topicKey];
  const glowClass = glowEffects[topicKey];
  
  // Use relevance points for better accuracy
  const relevancePoints = data.relevancePoints || data.importance || 0;
  const importanceLevel = getImportanceLevel(relevancePoints);
  
  // Smaller, more consistent node width
 const nodeWidth = Math.max(180, Math.min(300, 180 + (data.frequency * 3)));
  
  return (
    <div
      className={`
        relative
        group
        cursor-pointer
        transition-all
        duration-300
        ease-out
        hover:scale-105
        hover:z-20
      `}
      style={{ width: nodeWidth }}
      onClick={() => data.onTopicClick(data.id)}
    >
      {/* Enhanced Frequency Badge */}
      <div className="absolute -top-3 -right-3 z-20">
        <div className="bg-gradient-to-br from-card/80 to-card/60 backdrop-blur-[30px] border border-white/20 rounded-full text-xs font-bold flex items-center justify-center min-w-[28px] h-7 px-2 text-foreground shadow-lg">
          {data.frequency}
        </div>
      </div>

      {/* Importance Level Indicator */}
      {relevancePoints > 0 && (
        <div className="absolute -top-3 -left-3 z-20">
          <div className={`${importanceLevel.color} rounded-full w-6 h-6 flex items-center justify-center text-xs shadow-lg`}>
            {importanceLevel.icon}
          </div>
        </div>
      )}


      {/* Enhanced Main Glass Node */}
      <Card 
        className={`
          relative
          h-16
          p-4
          bg-gradient-to-br
          ${colorClass}
          backdrop-blur-[30px]
          border
          rounded-xl
          flex
          items-center
          justify-center
          text-foreground
          dark:text-foreground
          font-semibold
          text-sm
          transition-all
          duration-300
          ease-out
          group-hover:${glowClass.replace('shadow-[0_0_20px_', 'shadow-[0_0_30px_')}
          group-hover:border-opacity-80
          group-hover:bg-opacity-50
          overflow-hidden
        `}
      >
        {/* Enhanced Background Pattern */}
        <div className="absolute inset-0 bg-gradient-to-br from-foreground/5 to-transparent opacity-50" />
        <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/5 to-white/10 opacity-30" />
        
        {/* Content */}
        <div className="relative z-10 text-center leading-tight w-full">
          <div className="truncate max-w-full font-medium text-gray-900 dark:text-foreground">
            {data.label.length > 24 ? `${data.label.substring(0, 24)}...` : data.label}
          </div>
          
          {data.subtopics && data.subtopics.length > 0 ? (
            <div className="flex items-center justify-center text-xs text-gray-600 dark:text-muted-foreground/90 mt-1 truncate">
              <span className="font-medium truncate">
                {data.subtopics.slice(0, 2).join(', ')}
              </span>
            </div>
          ) : (
            <div className="flex items-center justify-center text-xs text-gray-600 dark:text-muted-foreground/90 mt-1">
              <span className="font-medium">
                Points: {relevancePoints.toFixed(1)}
              </span>
            </div>
          )}
        </div>

        {/* Enhanced Handles */}
        <Handle 
          type="target" 
          position={Position.Top} 
          className="w-3 h-3 bg-card border-2 border-primary/70 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-200" 
        />
        <Handle 
          type="source" 
          position={Position.Bottom} 
          className="w-3 h-3 bg-card border-2 border-primary/70 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-200" 
        />
      </Card>

      {/* Enhanced Hover Tooltip */}
      <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none z-30">
        <div className="bg-background/75 backdrop-blur-xl border border-white/20 rounded-lg p-3 shadow-lg min-w-[200px] text-center">
          <div className="font-semibold text-sm text-gray-900 dark:text-foreground mb-1">{data.label}</div>
          <div className="text-xs text-gray-600 dark:text-muted-foreground space-y-1">
            <div>Frequency: {data.frequency} | Relevance: {relevancePoints.toFixed(1)}</div>
            <div>Importance: {importanceLevel.level}</div>
            {data.subtopics && data.subtopics.length > 0 && (
              <div className="border-t border-border/30 pt-1 mt-1">
                <div className="font-medium">Key Subtopics:</div>
                <div>{data.subtopics.slice(0, 3).join(', ')}</div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default EnhancedGlassNode;
