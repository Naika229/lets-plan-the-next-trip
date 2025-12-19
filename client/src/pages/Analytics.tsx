import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { BarChart3, Users, Eye, TrendingUp, Calendar, Globe, Smartphone } from "lucide-react";

interface AnalyticsData {
  totalPageViews: number;
  uniqueVisitors: number;
  pageBreakdown: { page: string; count: number }[];
  partnerBreakdown: { partner: string; count: number }[];
  dailyViews: { date: string; count: number }[];
  topReferrers: { referrer: string; count: number }[];
  deviceBreakdown: { device: string; count: number }[];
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

      <div className="grid gap-6 lg:grid-cols-2">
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
    </div>
  );
}
