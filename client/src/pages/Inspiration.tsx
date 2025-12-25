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
  Video,
} from "lucide-react";
import { type YouTubeVideo, popularDestinations } from "@shared/schema";
import { setVideoRedirectContext } from "@/components/ReturnBanner";
import { useLanguage } from "@/contexts/LanguageContext";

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

// Featured Puerto Rico content from top Puerto Rican influencers and channels
// All images are Puerto Rico-specific locations
const featuredPuertoRicoVideos: YouTubeVideo[] = [
  {
    id: "PR-featured-1",
    title: "Los Mejores Lugares de Puerto Rico - Guia Completa",
    thumbnail: "https://images.unsplash.com/photo-1579687196544-08ae57ab5966?w=640&h=360&fit=crop",
    channelName: "Jaime Mayol",
    viewCount: "1.2M",
    duration: "22:15",
    publishedAt: "2024-06-15",
    category: "travel",
  },
  {
    id: "PR-featured-2",
    title: "Bahia Bioluminiscente Vieques - Una Experiencia Magica",
    thumbnail: "https://images.unsplash.com/photo-1548444461-bbff8c1c0400?w=640&h=360&fit=crop",
    channelName: "La Gringa Boricua",
    viewCount: "890K",
    duration: "14:45",
    publishedAt: "2024-05-20",
    category: "travel",
  },
  {
    id: "PR-featured-3",
    title: "El Yunque Rainforest - Cascadas y Senderos Secretos",
    thumbnail: "https://images.unsplash.com/photo-1591604466107-ec97de577aff?w=640&h=360&fit=crop",
    channelName: "Spicy Mofongo",
    viewCount: "750K",
    duration: "18:30",
    publishedAt: "2024-04-10",
    category: "places",
  },
  {
    id: "PR-featured-4",
    title: "Comida Criolla en el Viejo San Juan - Mofongo y Mas",
    thumbnail: "https://images.unsplash.com/photo-1599974579688-8dbdd335c77f?w=640&h=360&fit=crop",
    channelName: "Chef Piolo",
    viewCount: "1.5M",
    duration: "25:18",
    publishedAt: "2024-03-25",
    category: "food",
  },
  {
    id: "PR-featured-5",
    title: "Flamenco Beach Culebra - Paradise in Puerto Rico",
    thumbnail: "https://images.unsplash.com/photo-1548444461-bbff8c1c0400?w=640&h=360&fit=crop",
    channelName: "Descubre Puerto Rico",
    viewCount: "680K",
    duration: "12:33",
    publishedAt: "2024-07-01",
    category: "places",
  },
  {
    id: "PR-featured-6",
    title: "Ruta del Lechon en Guavate - El Mejor Lechon Asado",
    thumbnail: "https://images.unsplash.com/photo-1529692236671-f1f6cf9683ba?w=640&h=360&fit=crop",
    channelName: "Wilo Vazquez",
    viewCount: "2.1M",
    duration: "20:45",
    publishedAt: "2024-02-14",
    category: "food",
  },
  {
    id: "PR-featured-7",
    title: "Surfing Rincon - Best Waves in the Caribbean",
    thumbnail: "https://images.unsplash.com/photo-1455729552865-3658a5d39692?w=640&h=360&fit=crop",
    channelName: "Brian Toth Surfer",
    viewCount: "520K",
    duration: "15:22",
    publishedAt: "2024-01-30",
    category: "travel",
  },
  {
    id: "PR-featured-8",
    title: "Molusco Visita Ponce - Aventuras en La Perla del Sur",
    thumbnail: "https://images.unsplash.com/photo-1580974928064-f0aeef70895a?w=640&h=360&fit=crop",
    channelName: "Molusco TV",
    viewCount: "1.8M",
    duration: "28:50",
    publishedAt: "2024-08-05",
    category: "travel",
  },
  {
    id: "PR-featured-9",
    title: "Cabo Rojo - Salinas, Faro y Playas Escondidas",
    thumbnail: "https://images.unsplash.com/photo-1548444461-bbff8c1c0400?w=640&h=360&fit=crop",
    channelName: "Yolanda Rosaly",
    viewCount: "650K",
    duration: "16:15",
    publishedAt: "2024-09-12",
    category: "places",
  },
];

// Top Puerto Rican influencers and channels (5 Spanish + 5 English)
const topInfluencers = [
  // Spanish-speaking creators
  { name: "Molusco TV", subscribers: "2.5M+", specialty: "Cultura & Entretenimiento", language: "Spanish" },
  { name: "Jaime Mayol", subscribers: "800K+", specialty: "Turismo Boricua", language: "Spanish" },
  { name: "Chef Piolo", subscribers: "1.2M+", specialty: "Comida Criolla", language: "Spanish" },
  { name: "Wilo Vazquez", subscribers: "600K+", specialty: "Comedia & Viajes", language: "Spanish" },
  { name: "Yolanda Rosaly", subscribers: "450K+", specialty: "Lifestyle & Puerto Rico", language: "Spanish" },
  // English-speaking creators
  { name: "La Gringa Boricua", subscribers: "500K+", specialty: "Travel & Culture", language: "English" },
  { name: "Spicy Mofongo", subscribers: "350K+", specialty: "Adventures & Food", language: "English" },
  { name: "Discover Puerto Rico", subscribers: "200K+", specialty: "Official Tourism", language: "English" },
  { name: "Lost LeBlanc PR", subscribers: "180K+", specialty: "Travel Vlogs", language: "English" },
  { name: "The Boricua Traveler", subscribers: "150K+", specialty: "Hidden Gems", language: "English" },
];

function VideoCard({ video, onClick }: { video: YouTubeVideo; onClick: () => void }) {
  return (
    <div
      className="group cursor-pointer rounded-lg border border-border p-4 transition-all hover-elevate"
      onClick={onClick}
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
  );
}

function VideoGrid({ videos, onVideoClick, isLoading, selectedCity, noVideosFoundText }: {
  videos: YouTubeVideo[] | undefined;
  onVideoClick: (video: YouTubeVideo) => void;
  isLoading: boolean;
  selectedCity: string;
  noVideosFoundText: string;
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
          {noVideosFoundText}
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
  const { t } = useLanguage();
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
        <Badge className="mb-4 bg-primary text-primary-foreground">
          <Star className="mr-1 h-3 w-3" />
          {t("inspiration.videoGuide")}
        </Badge>
        <h1 className="font-serif text-3xl font-bold sm:text-4xl lg:text-5xl">
          {t("inspiration.discoverThroughVideo")}
        </h1>
        <p className="mx-auto mt-4 max-w-2xl text-lg text-muted-foreground">
          {t("inspiration.watchCurated")}
        </p>
      </div>

      {/* Platform Demo Section */}
      <section className="mb-12">
        <div className="flex items-center justify-between gap-4 mb-6">
          <div>
            <h2 className="font-serif text-2xl font-bold flex items-center gap-2">
              <Video className="h-6 w-6 text-primary" />
              {t("inspiration.infrastructureDemo") || "Infrastructure Demo"}
            </h2>
            <p className="text-muted-foreground mt-1">
              {t("inspiration.seePlatformInAction") || "See the platform in action"}
            </p>
          </div>
          <Badge variant="outline" className="hidden sm:flex">
            Demo Video
          </Badge>
        </div>
        <Card className="overflow-hidden" data-testid="infrastructure-demo-video">
          <CardContent className="p-0">
            <video
              controls
              className="w-full aspect-video"
              poster="/videos/infrastructure-demo-poster.jpg"
              data-testid="video-infrastructure-demo"
            >
              <source src="/videos/infrastructure-demo.mp4" type="video/mp4" />
              Your browser does not support the video tag.
            </video>
          </CardContent>
        </Card>
      </section>

      {/* Featured Videos Section - Large and Prominent */}
      <section className="mb-12">
        <div className="flex items-center justify-between gap-4 mb-6">
          <div>
            <h2 className="font-serif text-2xl font-bold flex items-center gap-2">
              <Play className="h-6 w-6 text-primary" />
              {t("inspiration.featuredVideos")}
            </h2>
            <p className="text-muted-foreground mt-1">
              {t("inspiration.handPicked")}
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
              className="group cursor-pointer rounded-xl border-2 border-border p-5 transition-all hover-elevate"
              onClick={() => setSelectedVideo(video)}
              data-testid={`featured-video-${video.id}`}
            >
              <div className="flex items-start gap-4">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                  <Play className="h-7 w-7" />
                </div>
                <div className="flex-1 min-w-0">
                  <Badge className="mb-2 bg-secondary text-secondary-foreground">
                    <Star className="mr-1 h-3 w-3" />
                    {t("inspiration.featured")}
                  </Badge>
                  <h4 className="line-clamp-2 text-base font-semibold leading-snug">
                    {video.title}
                  </h4>
                  <p className="mt-1 text-sm text-muted-foreground truncate font-medium">
                    {video.channelName}
                  </p>
                  <div className="mt-2 flex items-center gap-4 text-sm text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {video.duration}
                    </span>
                    <span className="flex items-center gap-1">
                      <Eye className="h-4 w-4" />
                      {video.viewCount}
                    </span>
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
          <Users className="h-5 w-5 text-primary" />
          {t("inspiration.topContentCreators")}
        </h3>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {topInfluencers.map((influencer, i) => (
            <a 
              key={i} 
              href={`https://www.youtube.com/results?search_query=${encodeURIComponent(influencer.name + ' Puerto Rico')}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-3 rounded-lg bg-background p-3 border border-border hover-elevate cursor-pointer"
              data-testid={`influencer-${i}`}
              onClick={() => setVideoRedirectContext("/inspiration")}
            >
              <div className={`flex h-10 w-10 items-center justify-center rounded-full font-bold ${influencer.language === "Spanish" ? "bg-primary/10 text-primary" : "bg-secondary/10 text-secondary-foreground"}`}>
                {influencer.name.charAt(0)}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <p className="font-medium text-sm truncate">{influencer.name}</p>
                  <Badge variant="outline" className={`text-xs shrink-0 ${influencer.language === "Spanish" ? "border-primary/50 text-primary" : "border-secondary/50 text-secondary-foreground"}`}>
                    {influencer.language === "Spanish" ? "ES" : "EN"}
                  </Badge>
                </div>
                <p className="text-xs text-muted-foreground">{influencer.subscribers} - {influencer.specialty}</p>
              </div>
              <ExternalLink className="h-4 w-4 text-muted-foreground shrink-0" />
            </a>
          ))}
        </div>
      </section>

      {/* Search Section */}
      <div className="mb-8 text-center">
        <h2 className="font-serif text-xl font-bold mb-4">{t("inspiration.searchMore")}</h2>
      </div>

      <form onSubmit={handleSearch} className="mx-auto mb-8 max-w-xl">
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="search"
              placeholder={t("inspiration.searchPlaceholder")}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="h-12 pl-10"
              data-testid="input-city-search"
            />
          </div>
          <Button type="submit" className="h-12 px-6" data-testid="button-search-videos">
            {t("inspiration.search")}
          </Button>
        </div>
      </form>

      <div className="mb-8">
        <div className="flex items-center gap-2 mb-4">
          <TrendingUp className="h-5 w-5 text-primary" />
          <h2 className="font-semibold">{t("inspiration.trendingDestinations")}</h2>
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
                {t("inspiration.videosFor").replace("{city}", selectedCity)}
              </CardTitle>
              {videos && (
                <Badge variant="secondary">
                  {t("inspiration.videosFound").replace("{count}", String(videos.length))}
                </Badge>
              )}
            </div>
          </CardHeader>
          <CardContent>
            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
              <TabsList className="mb-6 grid w-full grid-cols-4 max-w-md">
                <TabsTrigger value="all" className="gap-1" data-testid="tab-all">
                  {t("inspiration.allCategories")}
                </TabsTrigger>
                <TabsTrigger value="travel" className="gap-1" data-testid="tab-travel">
                  <Plane className="h-3 w-3" />
                  {t("inspiration.travel")}
                </TabsTrigger>
                <TabsTrigger value="food" className="gap-1" data-testid="tab-food">
                  <Utensils className="h-3 w-3" />
                  {t("inspiration.food")}
                </TabsTrigger>
                <TabsTrigger value="places" className="gap-1" data-testid="tab-places">
                  <Camera className="h-3 w-3" />
                  {t("inspiration.places")}
                </TabsTrigger>
              </TabsList>

              <TabsContent value="all">
                <VideoGrid 
                  videos={videos} 
                  onVideoClick={setSelectedVideo} 
                  isLoading={isLoading} 
                  selectedCity={selectedCity}
                  noVideosFoundText={t("inspiration.noVideosFound").replace("{city}", selectedCity)}
                />
              </TabsContent>

              <TabsContent value="travel">
                <VideoGrid 
                  videos={travelVideos} 
                  onVideoClick={setSelectedVideo} 
                  isLoading={isLoading} 
                  selectedCity={selectedCity}
                  noVideosFoundText={t("inspiration.noVideosFound").replace("{city}", selectedCity)}
                />
              </TabsContent>

              <TabsContent value="food">
                <div className="mb-4">
                  <h3 className="text-lg font-semibold flex items-center gap-2">
                    <Utensils className="h-5 w-5 text-primary" />
                    {t("inspiration.foodVideosFor").replace("{city}", selectedCity)}
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    {t("inspiration.discoverBestFood")}
                  </p>
                </div>
                <VideoGrid 
                  videos={foodVideos} 
                  onVideoClick={setSelectedVideo} 
                  isLoading={isLoading} 
                  selectedCity={selectedCity}
                  noVideosFoundText={t("inspiration.noVideosFound").replace("{city}", selectedCity)}
                />
              </TabsContent>

              <TabsContent value="places">
                <div className="mb-4">
                  <h3 className="text-lg font-semibold flex items-center gap-2">
                    <Camera className="h-5 w-5 text-primary" />
                    {t("inspiration.placesToVisit").replace("{city}", selectedCity)}
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    {t("inspiration.exploreTopAttractions")}
                  </p>
                </div>
                <VideoGrid 
                  videos={placesVideos} 
                  onVideoClick={setSelectedVideo} 
                  isLoading={isLoading} 
                  selectedCity={selectedCity}
                  noVideosFoundText={t("inspiration.noVideosFound").replace("{city}", selectedCity)}
                />
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      )}

      {!selectedCity && (
        <Card className="text-center py-12 border-2 border-dashed">
          <CardContent>
            <MapPin className="mx-auto h-12 w-12 text-primary/50 mb-4" />
            <h3 className="text-lg font-semibold mb-2">{t("inspiration.exploreMunicipality")}</h3>
            <p className="text-muted-foreground">
              {t("inspiration.clickTrending")}
            </p>
          </CardContent>
        </Card>
      )}

      <div className="mt-12">
        <h2 className="font-serif text-2xl font-bold mb-2 text-center">
          {t("inspiration.all78")}
        </h2>
        <p className="text-center text-muted-foreground mb-6">
          {t("inspiration.clickAny")}
        </p>
        <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {popularDestinations.map((dest) => (
            <div
              key={dest.code}
              className="cursor-pointer rounded-lg border border-border p-3 hover-elevate flex items-center gap-2"
              onClick={() => handleCityClick(dest.city)}
              data-testid={`destination-${dest.code}`}
            >
              <MapPin className="h-4 w-4 text-primary shrink-0" />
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
            <div className="aspect-video w-full overflow-hidden rounded-lg bg-gradient-to-br from-gray-900 to-gray-800 flex flex-col items-center justify-center p-6 text-center">
              {selectedVideo && (
                <div className="space-y-4">
                  <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-red-600">
                    <Play className="h-10 w-10 text-white fill-white" />
                  </div>
                  <p className="text-white/80 text-sm">{t("inspiration.clickToWatch")}</p>
                  <Button
                    size="lg"
                    className="bg-red-600 hover:bg-red-700 text-white"
                    asChild
                  >
                    <a
                      href={`https://www.youtube.com/results?search_query=${encodeURIComponent(selectedVideo.title + ' Puerto Rico')}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => setVideoRedirectContext("/inspiration")}
                    >
                      <ExternalLink className="mr-2 h-5 w-5" />
                      {t("inspiration.watchOnYouTube")}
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
              <Button variant="outline" size="sm" asChild>
                <a
                  href={`https://www.youtube.com/results?search_query=${encodeURIComponent((selectedVideo?.title || '') + ' Puerto Rico')}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-testid="button-watch-youtube"
                  onClick={() => setVideoRedirectContext("/inspiration")}
                >
                  <ExternalLink className="mr-2 h-4 w-4" />
                  {t("inspiration.watchOnYouTube")}
                </a>
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
