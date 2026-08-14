export interface YouTubeVideo {
  title: string;
  description: string;
  url: string;
  thumbnail: string;
  channelTitle: string;
  publishedAt: string;
  duration: string;
  videoId: string;
  embedUrl: string;
}

function getApiKey(): string | null {
  return process.env.YOUTUBE_API_KEY || null;
}

function parseDuration(iso: string): string {
  const match = iso.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);
  if (!match) return '';
  const h = parseInt(match[1] || '0', 10);
  const m = parseInt(match[2] || '0', 10);
  const s = parseInt(match[3] || '0', 10);
  if (h > 0) return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  return `${m}:${String(s).padStart(2, '0')}`;
}

/** Strip filler words like "video on" so YouTube gets a clean topic */
export function cleanSearchTopic(raw: string): string {
  return raw
    .replace(
      /\b(find|show|get|search|play|watch)?\s*(me\s+)?(some\s+|a\s+|the\s+)?(youtube\s+)?(videos?|clips?)\s*(on|about|for|of|regarding)?\b/gi,
      ' '
    )
    .replace(/\b(please|now|here)\b/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim() || raw.trim();
}

function mapLanguage(language?: string): string | undefined {
  if (!language) return undefined;
  const map: Record<string, string> = {
    en: 'en',
    english: 'en',
    hi: 'hi',
    hindi: 'hi',
    hinglish: 'hi',
  };
  return map[language.toLowerCase()];
}

function buildSearchQuery(topicName: string, language?: string): string {
  const topic = cleanSearchTopic(topicName);
  const langHint = mapLanguage(language) === 'hi' ? ' hindi' : '';
  return `${topic}${langHint} tutorial explained`.trim();
}

async function youtubeSearch(query: string, apiKey: string, languageCode?: string) {
  const searchParams = new URLSearchParams({
    part: 'snippet',
    q: query,
    type: 'video',
    maxResults: '5',
    key: apiKey,
    safeSearch: 'moderate',
    order: 'relevance',
  });

  if (languageCode) {
    searchParams.set('relevanceLanguage', languageCode);
  }

  const searchRes = await fetch(
    `https://www.googleapis.com/youtube/v3/search?${searchParams}`
  );
  return searchRes.json();
}

export async function searchYouTubeVideos(
  topicName: string,
  language?: string
): Promise<{
  success: boolean;
  data?: { videos: YouTubeVideo[]; query: string };
  feature_unavailable?: boolean;
  error?: string;
}> {
  const apiKey = getApiKey();
  if (!apiKey) {
    return {
      success: false,
      feature_unavailable: true,
      error: 'YouTube API key is not configured. Add YOUTUBE_API_KEY to server/.env',
    };
  }

  const languageCode = mapLanguage(language);
  const query = buildSearchQuery(topicName, language);

  try {
    let searchData = await youtubeSearch(query, apiKey, languageCode);

    // Retry once with a simpler query if first attempt fails or is empty
    if (searchData.error || !searchData.items?.length) {
      const fallbackTopic = cleanSearchTopic(topicName);
      console.warn('YouTube first search failed/empty:', searchData.error?.message || 'no items');
      searchData = await youtubeSearch(fallbackTopic, apiKey);
    }

    if (searchData.error) {
      const msg = searchData.error.message || 'YouTube API error';
      console.error('YouTube API error:', msg);
      if (/API key|forbidden|disabled|quota/i.test(msg)) {
        return { success: false, feature_unavailable: true, error: msg };
      }
      return { success: false, error: msg };
    }

    const items = searchData.items || [];
    if (!items.length) {
      return { success: true, data: { videos: [], query } };
    }

    const videoIds = items.map((item: any) => item.id?.videoId).filter(Boolean).join(',');
    if (!videoIds) {
      return { success: true, data: { videos: [], query } };
    }

    const detailsParams = new URLSearchParams({
      part: 'contentDetails,snippet',
      id: videoIds,
      key: apiKey,
    });

    const detailsRes = await fetch(
      `https://www.googleapis.com/youtube/v3/videos?${detailsParams}`
    );
    const detailsData = await detailsRes.json();
    const detailsMap = new Map(
      (detailsData.items || []).map((item: any) => [item.id, item])
    );

    const videos: YouTubeVideo[] = items
      .map((item: any) => {
        const id = item.id?.videoId;
        if (!id) return null;

        const details = detailsMap.get(id) as any;
        const snippet = details?.snippet || item.snippet;

        return {
          title: snippet.title || 'Untitled',
          description: snippet.description || '',
          url: `https://www.youtube.com/watch?v=${id}`,
          videoId: id,
          embedUrl: `https://www.youtube.com/embed/${id}?rel=0&modestbranding=1&playsinline=1`,
          thumbnail:
            snippet.thumbnails?.high?.url ||
            snippet.thumbnails?.medium?.url ||
            snippet.thumbnails?.default?.url ||
            `https://img.youtube.com/vi/${id}/hqdefault.jpg`,
          channelTitle: snippet.channelTitle || 'Unknown',
          publishedAt: snippet.publishedAt || new Date().toISOString(),
          duration: details?.contentDetails?.duration
            ? parseDuration(details.contentDetails.duration)
            : '',
        };
      })
      .filter(Boolean) as YouTubeVideo[];

    return { success: true, data: { videos, query } };
  } catch (err: any) {
    console.error('YouTube search error:', err.message);
    return { success: false, error: err.message || 'Failed to fetch YouTube videos' };
  }
}
