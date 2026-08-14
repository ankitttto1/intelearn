import { extractVideoId, type StudyVideo } from '@/lib/youtube';

interface VideoDisplayProps {
  videos: StudyVideo[];
  className?: string;
}

export const VideoDisplay = ({ videos, className }: VideoDisplayProps) => {
  if (!videos?.length) return null;

  return (
    <div className={`space-y-4 w-full ${className || ''}`}>
      {videos.map((video) => {
        const videoId = extractVideoId(video);
        if (!videoId) return null;

        const origin =
          typeof window !== 'undefined' ? encodeURIComponent(window.location.origin) : '';
        const embedSrc = `https://www.youtube.com/embed/${videoId}?rel=0&modestbranding=1&playsinline=1&enablejsapi=1&origin=${origin}`;

        return (
          <div
            key={videoId}
            className="w-full rounded-xl overflow-hidden border border-border bg-black"
          >
            {/* Fixed height so the player never collapses inside chat bubbles */}
            <div className="relative w-full bg-black" style={{ height: 315 }}>
              <iframe
                src={embedSrc}
                title={video.title || 'YouTube video'}
                className="absolute inset-0 w-full h-full border-0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
                referrerPolicy="origin"
              />
            </div>
            <div className="bg-card px-3 py-2">
              <p className="text-sm font-medium line-clamp-2">{video.title}</p>
              {video.channelTitle && (
                <p className="text-xs text-muted-foreground mt-0.5">{video.channelTitle}</p>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
};
