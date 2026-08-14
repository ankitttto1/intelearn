import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Mic, MessageSquare, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { VoiceInteraction } from '@/hooks/useProgressData';

interface VoiceActivityWidgetProps {
  interactions: VoiceInteraction[];
}

export const VoiceActivityWidget: React.FC<VoiceActivityWidgetProps> = ({ interactions }) => {
  const navigate = useNavigate();

  return (
    <Card className="bg-card border-border shadow-sm mt-4">
      <CardHeader className="pb-2.5 flex flex-row items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-purple-500/10 text-purple-600 dark:text-purple-400 flex items-center justify-center">
            <Mic className="w-4 h-4" />
          </div>
          <CardTitle className="text-sm font-semibold">Voice Assistant Activity</CardTitle>
        </div>

        <button 
          onClick={() => navigate('/chat')}
          className="text-xs text-primary hover:underline flex items-center gap-1 font-medium"
        >
          <span>Ask Voice</span>
          <ArrowRight className="w-3 h-3" />
        </button>
      </CardHeader>

      <CardContent className="pt-0">
        <div className="space-y-2">
          <div className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-1">
            <Mic className="w-3 h-3 text-purple-500" />
            <span>Recent voice questions:</span>
          </div>

          <div className="space-y-1.5">
            {interactions.map((item) => (
              <div 
                key={item.id}
                onClick={() => navigate('/chat')}
                className="flex items-center gap-2 p-2 rounded-md bg-accent/30 hover:bg-accent/60 cursor-pointer transition-colors text-xs"
              >
                <MessageSquare className="w-3.5 h-3.5 text-purple-500 flex-shrink-0" />
                <span className="truncate text-foreground font-medium flex-1">{item.question}</span>
                <span className="text-[10px] text-muted-foreground flex-shrink-0">
                  {new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
