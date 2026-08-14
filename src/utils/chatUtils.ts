import { supabase } from '@/integrations/supabase/client';

export const handleTextToSpeech = async (text: string) => {
  try {
    const { data, error } = await supabase.functions.invoke('text-to-speech', {
      body: { text: text }
    });

    if (error) {
      console.error('Text-to-Speech error:', error);
      return;
    }

    if (data?.success && data.data?.audioContent) {
      // Convert base64 audio to blob and play
      const audioBlob = new Blob([
        Uint8Array.from(atob(data.data.audioContent), c => c.charCodeAt(0))
      ], { type: 'audio/wav' });
      
      const audioUrl = URL.createObjectURL(audioBlob);
      const audio = new Audio(audioUrl);
      
      audio.onended = () => {
        URL.revokeObjectURL(audioUrl);
      };
      
      await audio.play();
    }
  } catch (error) {
    console.error('Error with Google TTS:', error);
  }
};

export const createFallbackResponse = (action: string, topicName?: string) => {
  switch (action) {
    case "explain":
      return `I'd be happy to explain **${topicName || 'this topic'}** for you! 📚

This is an important topic that requires understanding of key concepts and principles. Let me break it down:

• **Core concepts** - The fundamental ideas you need to know
• **Key applications** - How this applies in real situations  
• **Study tips** - Best ways to master this topic
• **Common mistakes** - What to watch out for

What specific aspect of **${topicName || 'this topic'}** would you like me to explain first? 🤔`;

    case "videos":
      return `Here are some search suggestions for **"${topicName || 'this topic'}"** videos: 🎥

🎥 Search for **"${topicName || 'this topic'} tutorial"** on YouTube
🎥 Look for **"${topicName || 'this topic'} explained"** videos
🎥 Find **"${topicName || 'this topic'} examples"** for practice
🎥 Try **"${topicName || 'this topic'} step by step"** guides

These searches will help you find excellent learning resources! 📚✨`;

    default:
      return `I'm here to help you master **${topicName || 'your studies'}**! ✨

Ask me about:
• Specific concepts you want explained
• Practice questions to test your knowledge
• Study strategies for this topic
• Real-world applications

What would you like to learn about? 💡`;
  }
};
