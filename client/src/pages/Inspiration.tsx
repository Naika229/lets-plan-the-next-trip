import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Play,
  Clock,
  Eye,
  ExternalLink,
  Search,
  MapPin,
  TrendingUp,
  Utensils,
  Camera,
  Plane,
} from "lucide-react";
import { type YouTubeVideo, popularDestinations } from "@shared/schema";

const trendingCities = [
  "San Juan",
  "Vieques",
  "Culebra",
  "El Yunque",
  "Paris",
  "Tokyo",
  "Bali",
  "Rome",
  "Barcelona",
  "New York",
];

function VideoCard({ video, onClick }: { video: YouTubeVideo; onClick: () => void }) {
  return (
    <div
      className="group cursor-pointer overflow-hidden rounded-lg border border-border transition-all hover-elevate"
      onClick={onClick}
      data-testid={`video-card-${video.id}`}
    >
      <div className="relative aspect-video w-full overflow-hidden">
        <img
          src={video.thumbnail}
          alt={video.title}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          loading="lazy"
        />
        <div className="absolute inset-0 flex items-center justify-center bg-black/30 opacity-0 transition-opacity group-hover:opacity-100">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary text-primary-foreground">
            <Play className="h-6 w-6 fill-current" />
          </div>
        </div>
        <Badge className="absolute bottom-2 right-2 bg-black/80 text-white">
          <Clock className="mr-1 h-3 w-3" />
          {video.duration}
        </Badge>
      </div>
      <div className="p-3">
        <h4 className="line-clamp-2 text-sm font-medium leading-snug">
          {video.title}
        </h4>
        <div className="mt-2 flex items-center justify-between gap-2 text-xs text-muted-foreground">
          <span className="truncate">{video.channelName}</span>
          <div className="flex items-center gap-1 shrink-0">
            <Eye className="h-3 w-3" />
            {video.viewCount}
          </div>
        </div>
      </div>
    </div>
  );
}

function VideoGrid({ videos, onVideoClick, isLoading, selectedCity }: {
  videos: YouTubeVideo[] | undefined;
  onVideoClick: (video: YouTubeVideo) => void;
  isLoading: boolean;
  selectedCity: string;
}) {
  if (isLoading) {
    return (
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="overflow-hidden rounded-lg border border-border">
            <Skeleton className="aspect-video w-full" />
            <div className="space-y-2 p-3">
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-3/4" />
              <div className="flex items-center justify-between">
                <Skeleton className="h-3 w-20" />
                <Skeleton className="h-3 w-16" />
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (!videos || videos.length === 0) {
    return (
      <div className="py-12 text-center">
        <Play className="mx-auto h-12 w-12 text-muted-foreground/50 mb-4" />
        <p className="text-muted-foreground">
          No videos found for {selectedCity}. Try another destination!
        </p>
      </div>
    );
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {videos.map((video) => (
        <VideoCard key={video.id} video={video} onClick={() => onVideoClick(video)} />
      ))}
    </div>
  );
}

export function Inspiration() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCity, setSelectedCity] = useState<string | null>(null);
  const [selectedVideo, setSelectedVideo] = useState<YouTubeVideo | null>(null);
  const [activeTab, setActiveTab] = useState("all");

  const { data: videos, isLoading } = useQuery<YouTubeVideo[]>({
    queryKey: ["/api/videos", selectedCity],
    enabled: !!selectedCity,
  });

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      setSelectedCity(searchQuery.trim());
    }
  };

  const handleCityClick = (city: string) => {
    setSearchQuery(city);
    setSelectedCity(city);
  };

  const filteredVideos = videos?.filter((video) => {
    if (activeTab === "all") return true;
    return video.category === activeTab;
  });

  const travelVideos = videos?.filter((v) => v.category === "travel" || !v.category);
  const foodVideos = videos?.filter((v) => v.category === "food");
  const placesVideos = videos?.filter((v) => v.category === "places");

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 lg:py-16">
      <div className="mb-8 text-center">
        <Badge variant="outline" className="mb-4">
          <Play className="mr-1 h-3 w-3" />
          Video Inspiration
        </Badge>
        <h1 className="font-serif text-3xl font-bold sm:text-4xl">
          Get Inspired for Your Next Trip
        </h1>
        <p className="mx-auto mt-4 max-w-2xl text-muted-foreground">
          Watch curated travel videos from top creators. Featured: Puerto Rico's bioluminescent bays and rainforests. 
          Or search any destination worldwide.
        </p>
      </div>

      <form onSubmit={handleSearch} className="mx-auto mb-8 max-w-xl">
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="search"
              placeholder="Search any destination... (e.g., San Juan, Paris, Tokyo)"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="h-12 pl-10"
              data-testid="input-city-search"
            />
          </div>
          <Button type="submit" className="h-12 px-6" data-testid="button-search-videos">
            Search
          </Button>
        </div>
      </form>

      <div className="mb-8">
        <div className="flex items-center gap-2 mb-4">
          <TrendingUp className="h-5 w-5 text-primary" />
          <h2 className="font-semibold">Trending Destinations</h2>
        </div>
        <div className="flex flex-wrap gap-2">
          {trendingCities.map((city) => (
            <Badge
              key={city}
              variant={selectedCity === city ? "default" : "outline"}
              className="cursor-pointer"
              onClick={() => handleCityClick(city)}
              data-testid={`badge-trending-${city.toLowerCase().replace(/\s+/g, '-')}`}
            >
              <MapPin className="mr-1 h-3 w-3" />
              {city}
            </Badge>
          ))}
        </div>
      </div>

      {selectedCity && (
        <Card className="mb-8" data-testid="video-results">
          <CardHeader className="pb-4">
            <div className="flex items-center justify-between gap-4 flex-wrap">
              <CardTitle className="text-lg flex items-center gap-2">
                <Play className="h-5 w-5 text-primary" />
                Videos for {selectedCity}
              </CardTitle>
              {videos && (
                <Badge variant="secondary">
                  {videos.length} videos found
                </Badge>
              )}
            </div>
          </CardHeader>
          <CardContent>
            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
              <TabsList className="mb-6 grid w-full grid-cols-4 max-w-md">
                <TabsTrigger value="all" className="gap-1" data-testid="tab-all">
                  All
                </TabsTrigger>
                <TabsTrigger value="travel" className="gap-1" data-testid="tab-travel">
                  <Plane className="h-3 w-3" />
                  Travel
                </TabsTrigger>
                <TabsTrigger value="food" className="gap-1" data-testid="tab-food">
                  <Utensils className="h-3 w-3" />
                  Food
                </TabsTrigger>
                <TabsTrigger value="places" className="gap-1" data-testid="tab-places">
                  <Camera className="h-3 w-3" />
                  Places
                </TabsTrigger>
              </TabsList>

              <TabsContent value="all">
                <VideoGrid 
                  videos={videos} 
                  onVideoClick={setSelectedVideo} 
                  isLoading={isLoading} 
                  selectedCity={selectedCity} 
                />
              </TabsContent>

              <TabsContent value="travel">
                <VideoGrid 
                  videos={travelVideos} 
                  onVideoClick={setSelectedVideo} 
                  isLoading={isLoading} 
                  selectedCity={selectedCity} 
                />
              </TabsContent>

              <TabsContent value="food">
                <div className="mb-4">
                  <h3 className="text-lg font-semibold flex items-center gap-2">
                    <Utensils className="h-5 w-5 text-primary" />
                    Food Videos - {selectedCity}
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    Discover the best food tours, restaurants, and local cuisine
                  </p>
                </div>
                <VideoGrid 
                  videos={foodVideos} 
                  onVideoClick={setSelectedVideo} 
                  isLoading={isLoading} 
                  selectedCity={selectedCity} 
                />
              </TabsContent>

              <TabsContent value="places">
                <div className="mb-4">
                  <h3 className="text-lg font-semibold flex items-center gap-2">
                    <Camera className="h-5 w-5 text-primary" />
                    Places to Visit - {selectedCity}
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    Explore top attractions, landmarks, and hidden gems
                  </p>
                </div>
                <VideoGrid 
                  videos={placesVideos} 
                  onVideoClick={setSelectedVideo} 
                  isLoading={isLoading} 
                  selectedCity={selectedCity} 
                />
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      )}

      {!selectedCity && (
        <Card className="text-center py-12">
          <CardContent>
            <Play className="mx-auto h-12 w-12 text-muted-foreground/50 mb-4" />
            <h3 className="text-lg font-semibold mb-2">Search for a destination</h3>
            <p className="text-muted-foreground">
              Enter a city name above or click on a trending destination to discover travel videos.
            </p>
          </CardContent>
        </Card>
      )}

      <div className="mt-12">
        <h2 className="font-serif text-2xl font-bold mb-6 text-center">
          Explore All Destinations
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {popularDestinations.map((dest, index) => (
            <Card
              key={`${dest.code}-${index}`}
              className="cursor-pointer hover-elevate overflow-hidden"
              onClick={() => handleCityClick(dest.city)}
              data-testid={`destination-card-${dest.code}-${index}`}
            >
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
                    <MapPin className="h-5 w-5 text-primary" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium truncate">{dest.city}</p>
                    <p className="text-sm text-muted-foreground truncate">{dest.country}</p>
                  </div>
                  <Play className="h-5 w-5 text-muted-foreground shrink-0" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      <Dialog open={!!selectedVideo} onOpenChange={() => setSelectedVideo(null)}>
        <DialogContent className="max-w-4xl p-0">
          <DialogHeader className="p-4 pb-0">
            <DialogTitle className="line-clamp-2 pr-8 text-lg">
              {selectedVideo?.title}
            </DialogTitle>
          </DialogHeader>
          <div className="p-4">
            <div className="aspect-video w-full overflow-hidden rounded-lg bg-black">
              {selectedVideo && (
                <iframe
                  src={`https://www.youtube.com/embed/${selectedVideo.id}?autoplay=1`}
                  title={selectedVideo.title}
                  className="h-full w-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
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
              <Button variant="outline" size="sm" asChild>
                <a
                  href={`https://www.youtube.com/watch?v=${selectedVideo?.id}`}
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
    </div>
  );
}
