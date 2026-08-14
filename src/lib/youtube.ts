import { supabase } from '@/integrations/supabase/client';

export interface StudyVideo {
  title: string;
  description?: string;
  url: string;
  thumbnail?: string;
  channelTitle?: string;
  publishedAt?: string;
  duration?: string;
  videoId?: string;
  embedUrl?: string;
}

export function extractVideoId(video: Partial<StudyVideo> | string): string | null {
  if (!video) return null;
  if (typeof video === 'string') {
    const match = video.match(/(?:v=|embed\/|shorts\/|youtu\.be\/)([a-zA-Z0-9_-]{11})/);
    return match?.[1] || (/^[a-zA-Z0-9_-]{11}$/.test(video) ? video : null);
  }
  if (video.videoId && /^[a-zA-Z0-9_-]{11}$/.test(video.videoId)) return video.videoId;
  const fromUrl = (video.url || video.embedUrl || '').match(
    /(?:v=|embed\/|shorts\/|youtu\.be\/)([a-zA-Z0-9_-]{11})/
  );
  return fromUrl?.[1] || null;
}

export function extractVideos(payload: unknown): StudyVideo[] {
  if (!payload || typeof payload !== 'object') return [];
  const root = payload as Record<string, unknown>;
  const nested = (root.data as Record<string, unknown> | undefined) || root;
  const deeper = (nested.data as Record<string, unknown> | undefined) || nested;
  const list = deeper.videos ?? nested.videos ?? root.videos;
  if (!Array.isArray(list)) return [];
  return list
    .map((item) => {
      const video = item as StudyVideo;
      const videoId = extractVideoId(video);
      if (!videoId) return null;
      return {
        ...video,
        videoId,
        url: video.url || `https://www.youtube.com/watch?v=${videoId}`,
        embedUrl:
          video.embedUrl ||
          `https://www.youtube.com/embed/${videoId}?rel=0&modestbranding=1&playsinline=1&enablejsapi=1`,
      };
    })
    .filter(Boolean) as StudyVideo[];
}

export async function fetchStudyVideos(
  topic: string,
  language?: string
): Promise<{ videos: StudyVideo[]; error?: string }> {
  const { data, error } = await supabase.functions.invoke('youtube-videos', {
    body: {
      topicName: topic,
      query: topic,
      language,
      useKnowledgeBase: true,
    },
  });

  if (error) {
    console.error('YouTube fetch error:', error, data);
  }

  const videos = extractVideos(data);
  if (videos.length) return { videos };

  const apiError =
    (data as any)?.error ||
    (data as any)?.data?.error ||
    error?.message ||
    'No videos found';

  return { videos: [], error: String(apiError) };
}

export function isVideoRequest(text: string): boolean {
  return /\b(video|videos|youtube|watch)\b/i.test(text);
}
