import { useState, useEffect } from "react";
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
  Star,
  Users,
} from "lucide-react";
import { type YouTubeVideo, popularDestinations } from "@shared/schema";

const trendingCities = [
  "San Juan",
  "Vieques",
  "Culebra",
  "El Yunque",
  "Ponce",
  "Rincon",
  "Cabo Rojo",
  "Fajardo",
  "Arecibo",
  "Mayaguez",
];

// Featured Puerto Rico content from top influencers and channels
const featuredPuertoRicoVideos: YouTubeVideo[] = [
  {
    id: "PR-featured-1",
    title: "Ultimate Puerto Rico Travel Guide - Best Things to Do",
    thumbnail: "https://images.unsplash.com/photo-1579687196544-39c92a7e79e4?w=640&h=360&fit=crop",
    channelName: "Discover Puerto Rico",
    viewCount: "2.5M",
    duration: "18:32",
    publishedAt: "2024-06-15",
    category: "travel",
  },
  {
    id: "PR-featured-2",
    title: "Bioluminescent Bay Kayaking in Vieques - AMAZING Experience",
    thumbnail: "https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=640&h=360&fit=crop",
    channelName: "Lost LeBlanc",
    viewCount: "1.8M",
    duration: "14:45",
    publishedAt: "2024-05-20",
    category: "travel",
  },
  {
    id: "PR-featured-3",
    title: "El Yunque Rainforest - Complete Hiking Guide Puerto Rico",
    thumbnail: "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=640&h=360&fit=crop",
    channelName: "Kara and Nate",
    viewCount: "1.2M",
    duration: "22:10",
    publishedAt: "2024-04-10",
    category: "places",
  },
  {
    id: "PR-featured-4",
    title: "Old San Juan Food Tour - Best Puerto Rican Cuisine",
    thumbnail: "https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=640&h=360&fit=crop",
    channelName: "Mark Wiens",
    viewCount: "3.1M",
    duration: "25:18",
    publishedAt: "2024-03-25",
    category: "food",
  },
  {
    id: "PR-featured-5",
    title: "Flamenco Beach Culebra - Top 10 Beach in the World",
    thumbnail: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=640&h=360&fit=crop",
    channelName: "The Bucket List Family",
    viewCount: "980K",
    duration: "12:33",
    publishedAt: "2024-07-01",
    category: "places",
  },
  {
    id: "PR-featured-6",
    title: "Mofongo, Lechon & More - Puerto Rico Street Food Tour",
    thumbnail: "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=640&h=360&fit=crop",
    channelName: "Best Ever Food Review Show",
    viewCount: "2.8M",
    duration: "28:45",
    publishedAt: "2024-02-14",
    category: "food",
  },
  {
    id: "PR-featured-7",
    title: "Surfing in Rincon Puerto Rico - Epic Waves",
    thumbnail: "https://images.unsplash.com/photo-1502680390469-be75c86b636f?w=640&h=360&fit=crop",
    channelName: "Surfline",
    viewCount: "750K",
    duration: "10:22",
    publishedAt: "2024-01-30",
    category: "travel",
  },
  {
    id: "PR-featured-8",
    title: "Ponce History & Architecture Tour - La Perla del Sur",
    thumbnail: "https://images.unsplash.com/photo-1533929736458-ca588d08c8be?w=640&h=360&fit=crop",
    channelName: "Rick Steves Europe",
    viewCount: "620K",
    duration: "16:50",
    publishedAt: "2024-08-05",
    category: "places",
  },
  {
    id: "PR-featured-9",
    title: "Cabo Rojo Salt Flats & Lighthouse - Hidden Gem",
    thumbnail: "https://images.unsplash.com/photo-1544551763-77ef2d0cfc6c?w=640&h=360&fit=crop",
    channelName: "Hey Nadine",
    viewCount: "450K",
    duration: "13:15",
    publishedAt: "2024-09-12",
    category: "places",
  },
];

// Top Puerto Rico influencers and channels
const topInfluencers = [
  { name: "Discover Puerto Rico", subscribers: "500K+", specialty: "Official Tourism" },
  { name: "Mark Wiens", subscribers: "10M+", specialty: "Food & Culture" },
  { name: "Lost LeBlanc", subscribers: "3M+", specialty: "Travel & Adventure" },
  { name: "Kara and Nate", subscribers: "4M+", specialty: "Travel Vlogs" },
  { name: "The Bucket List Family", subscribers: "2.5M+", specialty: "Family Travel" },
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
      {/* Hero Section */}
      <div className="mb-12 text-center">
        <Badge className="mb-4 bg-[#DC143C] text-white">
          <Star className="mr-1 h-3 w-3" />
          Puerto Rico Video Guide
        </Badge>
        <h1 className="font-serif text-3xl font-bold sm:text-4xl lg:text-5xl">
          Discover Puerto Rico Through Video
        </h1>
        <p className="mx-auto mt-4 max-w-2xl text-lg text-muted-foreground">
          Watch curated videos from top travel influencers featuring bioluminescent bays, 
          El Yunque rainforest, historic Old San Juan, and authentic Puerto Rican cuisine.
        </p>
      </div>

      {/* Featured Videos Section - Large and Prominent */}
      <section className="mb-12">
        <div className="flex items-center justify-between gap-4 mb-6">
          <div>
            <h2 className="font-serif text-2xl font-bold flex items-center gap-2">
              <Play className="h-6 w-6 text-[#DC143C]" />
              Featured Puerto Rico Videos
            </h2>
            <p className="text-muted-foreground mt-1">
              Hand-picked content from top travel creators
            </p>
          </div>
          <Badge variant="outline" className="hidden sm:flex">
            {featuredPuertoRicoVideos.length} Videos
          </Badge>
        </div>
        
        {/* Large Featured Video Grid */}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {featuredPuertoRicoVideos.slice(0, 6).map((video) => (
            <div
              key={video.id}
              className="group cursor-pointer overflow-hidden rounded-xl border-2 border-border transition-all hover-elevate"
              onClick={() => setSelectedVideo(video)}
              data-testid={`featured-video-${video.id}`}
            >
              <div className="relative aspect-video w-full overflow-hidden">
                <img
                  src={video.thumbnail}
                  alt={video.title}
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  loading="lazy"
                />
                <div className="absolute inset-0 flex items-center justify-center bg-black/30 opacity-0 transition-opacity group-hover:opacity-100">
                  <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#DC143C] text-white shadow-lg">
                    <Play className="h-8 w-8 fill-current" />
                  </div>
                </div>
                <Badge className="absolute top-3 left-3 bg-[#0039A6] text-white">
                  <Star className="mr-1 h-3 w-3" />
                  Featured
                </Badge>
                <Badge className="absolute bottom-3 right-3 bg-black/80 text-white">
                  <Clock className="mr-1 h-3 w-3" />
                  {video.duration}
                </Badge>
              </div>
              <div className="p-4">
                <h4 className="line-clamp-2 text-base font-semibold leading-snug">
                  {video.title}
                </h4>
                <div className="mt-3 flex items-center justify-between gap-2 text-sm text-muted-foreground">
                  <span className="truncate font-medium">{video.channelName}</span>
                  <div className="flex items-center gap-1 shrink-0">
                    <Eye className="h-4 w-4" />
                    {video.viewCount}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Show More Featured */}
        {featuredPuertoRicoVideos.length > 6 && (
          <div className="mt-6 grid gap-4 sm:grid-cols-3">
            {featuredPuertoRicoVideos.slice(6).map((video) => (
              <VideoCard key={video.id} video={video} onClick={() => setSelectedVideo(video)} />
            ))}
          </div>
        )}
      </section>

      {/* Top Influencers Section */}
      <section className="mb-12 rounded-xl bg-muted/50 p-6">
        <h3 className="font-serif text-xl font-bold mb-4 flex items-center gap-2">
          <Users className="h-5 w-5 text-[#DC143C]" />
          Top Puerto Rico Content Creators
        </h3>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {topInfluencers.map((influencer, i) => (
            <div key={i} className="flex items-center gap-3 rounded-lg bg-background p-3 border border-border">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#DC143C]/10 text-[#DC143C] font-bold">
                {influencer.name.charAt(0)}
              </div>
              <div className="min-w-0 flex-1">
                <p className="font-medium text-sm truncate">{influencer.name}</p>
                <p className="text-xs text-muted-foreground">{influencer.subscribers}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Search Section */}
      <div className="mb-8 text-center">
        <h2 className="font-serif text-xl font-bold mb-4">Search More Destinations</h2>
      </div>

      <form onSubmit={handleSearch} className="mx-auto mb-8 max-w-xl">
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="search"
              placeholder="Search Puerto Rico destinations... (e.g., San Juan, Vieques, Rincon)"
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
        <Card className="text-center py-12 border-2 border-dashed">
          <CardContent>
            <MapPin className="mx-auto h-12 w-12 text-[#DC143C]/50 mb-4" />
            <h3 className="text-lg font-semibold mb-2">Explore a Municipality</h3>
            <p className="text-muted-foreground">
              Click on a trending destination above or search for any of Puerto Rico's 78 municipalities.
            </p>
          </CardContent>
        </Card>
      )}

      <div className="mt-12">
        <h2 className="font-serif text-2xl font-bold mb-2 text-center">
          All 78 Puerto Rico Municipalities
        </h2>
        <p className="text-center text-muted-foreground mb-6">
          Click any municipality to discover video content
        </p>
        <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {popularDestinations.map((dest) => (
            <div
              key={dest.code}
              className="cursor-pointer rounded-lg border border-border p-3 hover-elevate flex items-center gap-2"
              onClick={() => handleCityClick(dest.city)}
              data-testid={`destination-${dest.code}`}
            >
              <MapPin className="h-4 w-4 text-[#DC143C] shrink-0" />
              <span className="font-medium text-sm truncate">{dest.city}</span>
              <Play className="h-3 w-3 text-muted-foreground shrink-0 ml-auto" />
            </div>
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
