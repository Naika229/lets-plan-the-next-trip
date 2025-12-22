import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { BarChart3, Users, Eye, TrendingUp, Calendar, Globe, MapPin } from "lucide-react";

interface AnalyticsData {
  totalPageViews: number;
  uniqueVisitors: number;
  pageBreakdown: { page: string; count: number }[];
  partnerBreakdown: { partner: string; count: number }[];
  dailyViews: { date: string; count: number }[];
  topReferrers: { referrer: string; count: number }[];
  countryBreakdown: { country: string; count: number }[];
  cityBreakdown: { city: string; region: string; country: string; count: number }[];
}

export default function Analytics() {
  const { data, isLoading, error } = useQuery<AnalyticsData>({
    queryKey: ["/api/analytics"],
  });

  if (isLoading) {
    return (
      <div className="container mx-auto py-8 px-4">
        <h1 className="text-3xl font-bold mb-8">Analytics Dashboard</h1>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <Card key={i}>
              <CardHeader className="pb-2">
                <Skeleton className="h-4 w-24" />
              </CardHeader>
              <CardContent>
                <Skeleton className="h-8 w-16" />
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container mx-auto py-8 px-4">
        <h1 className="text-3xl font-bold mb-8">Analytics Dashboard</h1>
        <Card>
          <CardContent className="py-8 text-center text-muted-foreground">
            Unable to load analytics data. Please try again later.
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-8 px-4">
      <div className="flex items-center gap-3 mb-8">
        <BarChart3 className="h-8 w-8 text-primary" />
        <h1 className="text-3xl font-bold">Analytics Dashboard</h1>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4 mb-8">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Total Page Views
            </CardTitle>
            <Eye className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{data?.totalPageViews?.toLocaleString() || 0}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Unique Visitors
            </CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{data?.uniqueVisitors?.toLocaleString() || 0}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Pages Tracked
            </CardTitle>
            <Globe className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{data?.pageBreakdown?.length || 0}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Partner Sites
            </CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{data?.partnerBreakdown?.filter(p => p.partner !== 'direct')?.length || 0}</div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2 mb-8">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Eye className="h-5 w-5" />
              Page Views by Page
            </CardTitle>
          </CardHeader>
          <CardContent>
            {data?.pageBreakdown && data.pageBreakdown.length > 0 ? (
              <div className="space-y-3">
                {data.pageBreakdown.map((item) => (
                  <div key={item.page} className="flex items-center justify-between">
                    <span className="text-sm truncate max-w-[200px]">{item.page || "/"}</span>
                    <Badge variant="secondary">{item.count.toLocaleString()}</Badge>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-muted-foreground text-sm">No page view data yet</p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5" />
              Views by Partner
            </CardTitle>
          </CardHeader>
          <CardContent>
            {data?.partnerBreakdown && data.partnerBreakdown.length > 0 ? (
              <div className="space-y-3">
                {data.partnerBreakdown.map((item) => (
                  <div key={item.partner} className="flex items-center justify-between">
                    <span className="text-sm">{item.partner === 'direct' ? 'Direct (No Partner)' : item.partner}</span>
                    <Badge variant="secondary">{item.count.toLocaleString()}</Badge>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-muted-foreground text-sm">No partner data yet</p>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2 mb-8">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="h-5 w-5" />
              Daily Views (Last 7 Days)
            </CardTitle>
          </CardHeader>
          <CardContent>
            {data?.dailyViews && data.dailyViews.length > 0 ? (
              <div className="space-y-3">
                {data.dailyViews.map((item) => (
                  <div key={item.date} className="flex items-center justify-between">
                    <span className="text-sm">{new Date(item.date).toLocaleDateString()}</span>
                    <Badge variant="secondary">{item.count.toLocaleString()}</Badge>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-muted-foreground text-sm">No daily data yet</p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Globe className="h-5 w-5" />
              Top Referrers
            </CardTitle>
          </CardHeader>
          <CardContent>
            {data?.topReferrers && data.topReferrers.length > 0 ? (
              <div className="space-y-3">
                {data.topReferrers.map((item) => (
                  <div key={item.referrer} className="flex items-center justify-between">
                    <span className="text-sm truncate max-w-[200px]">{item.referrer || "Direct"}</span>
                    <Badge variant="secondary">{item.count.toLocaleString()}</Badge>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-muted-foreground text-sm">No referrer data yet</p>
            )}
          </CardContent>
        </Card>
      </div>

      <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
        <MapPin className="h-5 w-5" />
        Visitor Locations
      </h2>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card data-testid="card-visitors-by-country">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Globe className="h-5 w-5" />
              Visitors by Country
            </CardTitle>
          </CardHeader>
          <CardContent>
            {data?.countryBreakdown && data.countryBreakdown.length > 0 ? (
              <div className="space-y-3">
                {data.countryBreakdown.map((item, index) => (
                  <div 
                    key={item.country} 
                    className="flex items-center justify-between"
                    data-testid={`row-country-${index}`}
                  >
                    <span className="text-sm" data-testid={`text-country-${index}`}>{item.country}</span>
                    <Badge variant="secondary" data-testid={`badge-country-count-${index}`}>{item.count.toLocaleString()}</Badge>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-muted-foreground text-sm" data-testid="text-no-country-data">No location data yet. New visits will show locations.</p>
            )}
          </CardContent>
        </Card>

        <Card data-testid="card-visitors-by-city">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MapPin className="h-5 w-5" />
              Visitors by City
            </CardTitle>
          </CardHeader>
          <CardContent>
            {data?.cityBreakdown && data.cityBreakdown.length > 0 ? (
              <div className="space-y-3">
                {data.cityBreakdown.filter(item => item.city !== 'Unknown').slice(0, 15).map((item, index) => (
                  <div 
                    key={`${item.city}-${item.region}-${index}`} 
                    className="flex items-center justify-between"
                    data-testid={`row-city-${index}`}
                  >
                    <div className="flex flex-col">
                      <span className="text-sm font-medium" data-testid={`text-city-${index}`}>{item.city}</span>
                      {(item.region || item.country) && (
                        <span className="text-xs text-muted-foreground" data-testid={`text-city-region-${index}`}>
                          {[item.region, item.country].filter(Boolean).join(', ')}
                        </span>
                      )}
                    </div>
                    <Badge variant="secondary" data-testid={`badge-city-count-${index}`}>{item.count.toLocaleString()}</Badge>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-muted-foreground text-sm" data-testid="text-no-city-data">No city data yet. New visits will show locations.</p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
