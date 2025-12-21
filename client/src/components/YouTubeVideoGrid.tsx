import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Play, Clock, Eye, ExternalLink } from "lucide-react";
import { type YouTubeVideo } from "@shared/schema";
import { useState } from "react";

interface YouTubeVideoGridProps {
  videos: YouTubeVideo[];
  destination: string;
}

export function YouTubeVideoGrid({ videos, destination }: YouTubeVideoGridProps) {
  const [selectedVideo, setSelectedVideo] = useState<YouTubeVideo | null>(null);

  if (!videos || videos.length === 0) {
    return null;
  }

  return (
    <>
      <Card data-testid="youtube-video-grid">
        <CardHeader className="pb-4">
          <div className="flex items-center justify-between gap-4 flex-wrap">
            <CardTitle className="text-lg">Travel Inspiration for {destination}</CardTitle>
            <Badge variant="outline" className="gap-1">
              <Play className="h-3 w-3" />
              {videos.length} videos
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {videos.map((video) => (
              <div
                key={video.id}
                className="group cursor-pointer rounded-lg border border-border p-4 transition-all hover-elevate"
                onClick={() => setSelectedVideo(video)}
                data-testid={`video-card-${video.id}`}
              >
                <div className="flex items-start gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                    <Play className="h-5 w-5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="line-clamp-2 text-sm font-medium leading-snug">
                      {video.title}
                    </h4>
                    <p className="mt-1 text-xs text-muted-foreground truncate">
                      {video.channelName}
                    </p>
                    <div className="mt-2 flex items-center gap-3 text-xs text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {video.duration}
                      </span>
                      <span className="flex items-center gap-1">
                        <Eye className="h-3 w-3" />
                        {video.viewCount}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Dialog open={!!selectedVideo} onOpenChange={() => setSelectedVideo(null)}>
        <DialogContent className="max-w-4xl p-0">
          <DialogHeader className="p-4 pb-0">
            <DialogTitle className="line-clamp-2 pr-8 text-lg">
              {selectedVideo?.title}
            </DialogTitle>
          </DialogHeader>
          <div className="p-4">
            <div className="aspect-video w-full overflow-hidden rounded-lg bg-gradient-to-br from-gray-900 to-gray-800 flex flex-col items-center justify-center p-6 text-center">
              {selectedVideo && (
                <div className="space-y-4">
                  <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-red-600">
                    <Play className="h-10 w-10 text-white fill-white" />
                  </div>
                  <p className="text-white/80 text-sm">Click below to watch on YouTube</p>
                  <Button
                    size="lg"
                    className="bg-red-600 hover:bg-red-700 text-white"
                    asChild
                  >
                    <a
                      href={`https://www.youtube.com/results?search_query=${encodeURIComponent(selectedVideo.title + ' Puerto Rico')}`}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <ExternalLink className="mr-2 h-5 w-5" />
                      Watch on YouTube
                    </a>
                  </Button>
                </div>
              )}
            </div>
            <div className="mt-4 flex items-center justify-between gap-4 flex-wrap">
              <div className="space-y-1">
                <p className="font-medium">{selectedVideo?.channelName}</p>
                <div className="flex items-center gap-3 text-sm text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <Eye className="h-4 w-4" />
                    {selectedVideo?.viewCount} views
                  </span>
                  <span>{selectedVideo?.publishedAt}</span>
                </div>
              </div>
              <Button
                variant="outline"
                size="sm"
                asChild
              >
                <a
                  href={`https://www.youtube.com/results?search_query=${encodeURIComponent((selectedVideo?.title || '') + ' Puerto Rico')}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-testid="button-watch-youtube"
                >
                  <ExternalLink className="mr-2 h-4 w-4" />
                  Watch on YouTube
                </a>
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}

export function YouTubeVideoGridSkeleton() {
  return (
    <Card>
      <CardHeader className="pb-4">
        <div className="flex items-center justify-between">
          <div className="h-6 w-48 animate-pulse rounded bg-muted" />
          <div className="h-5 w-20 animate-pulse rounded bg-muted" />
        </div>
      </CardHeader>
      <CardContent>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="overflow-hidden rounded-lg border border-border">
              <div className="aspect-video w-full animate-pulse bg-muted" />
              <div className="space-y-2 p-3">
                <div className="h-4 w-full animate-pulse rounded bg-muted" />
                <div className="h-4 w-3/4 animate-pulse rounded bg-muted" />
                <div className="flex items-center justify-between">
                  <div className="h-3 w-20 animate-pulse rounded bg-muted" />
                  <div className="h-3 w-16 animate-pulse rounded bg-muted" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
