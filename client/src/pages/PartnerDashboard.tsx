/**
 * Partner Dashboard Page
 * 
 * Authenticated dashboard for partners to:
 * - View their analytics
 * - Generate and manage QR codes
 * - Download QR code images
 * - Track QR scan counts
 * 
 * Future QR Types (extensible):
 * - "general": Links to partner's branded homepage
 * - "trip": Link to a specific trip itinerary
 * - "event": Link to a specific event or promotion
 * - "program": Link to a loyalty/rewards program
 */

import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import OnboardingWizard from "@/components/OnboardingWizard";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { queryClient } from "@/lib/queryClient";
import { 
  QrCode, 
  Download, 
  Plus, 
  Eye, 
  BarChart3, 
  Users, 
  MousePointerClick,
  Calendar,
  Link as LinkIcon,
  Loader2,
  LogIn,
  RefreshCw,
} from "lucide-react";

interface QRCodeData {
  id: string;
  label: string;
  shortCode: string;
  targetUrl: string;
  scanCount: number;
  isActive: boolean;
  createdAt: string;
  imagePath?: string;
  downloadUrl?: string;
  qrUrl?: string;
  scansByDay?: Array<{ date: string; scans: number }>;
}

interface AnalyticsData {
  summary: {
    totalVisits: number;
    totalPageViews: number;
    uniqueVisitors: number;
    avgSessionDuration: string;
    bounceRate: number;
    conversionRate: number;
  };
  trafficSources: Array<{ source: string; visits: number; percentage: number }>;
  deviceBreakdown: Array<{ device: string; visits: number; percentage: number }>;
  dataSource: "real" | "demo";
}

export default function PartnerDashboard() {
  const { toast } = useToast();
  const [token, setToken] = useState<string | null>(
    () => localStorage.getItem("partnerToken")
  );
  const [partnerId, setPartnerId] = useState<string | null>(
    () => localStorage.getItem("partnerId")
  );
  
  // Login form state
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  
  // Generate QR form state
  const [newQRLabel, setNewQRLabel] = useState("");
  const [newQRUrl, setNewQRUrl] = useState("");
  const [newQRType, setNewQRType] = useState("general");
  const [isGenerateOpen, setIsGenerateOpen] = useState(false);
  const [showOnboarding, setShowOnboarding] = useState(true);

  // Fetch partner info
  const { data: partnerInfo, isLoading: isLoadingPartner } = useQuery({
    queryKey: ["/api/partners/me"],
    enabled: !!token,
    queryFn: async () => {
      const res = await fetch("/api/partners/me", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) {
        if (res.status === 401) {
          localStorage.removeItem("partnerToken");
          localStorage.removeItem("partnerId");
          setToken(null);
          setPartnerId(null);
        }
        throw new Error("Failed to fetch partner info");
      }
      return res.json();
    },
  });

  // Fetch QR codes
  const { data: qrCodesData, isLoading: isLoadingQR } = useQuery({
    queryKey: ["/api/dashboard", partnerId, "qr-codes"],
    enabled: !!token && !!partnerId,
    queryFn: async () => {
      const res = await fetch(`/api/dashboard/${partnerId}/qr-codes`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error("Failed to fetch QR codes");
      return res.json();
    },
  });

  // Fetch analytics summary
  const { data: analyticsData, isLoading: isLoadingAnalytics } = useQuery<AnalyticsData>({
    queryKey: ["/api/dashboard", partnerId, "analytics"],
    enabled: !!token && !!partnerId,
    queryFn: async () => {
      const res = await fetch(`/api/dashboard/${partnerId}/analytics`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error("Failed to fetch analytics");
      return res.json();
    },
  });

  // Fetch onboarding status
  interface OnboardingData {
    onboardingStatus: {
      qrPrinted?: boolean;
      brandingUploaded?: boolean;
      firstPlanCreated?: boolean;
      setupCompleted?: boolean;
    };
    completionPercentage: number;
  }
  
  const { data: onboardingData, refetch: refetchOnboarding } = useQuery<OnboardingData>({
    queryKey: ["/api/dashboard", partnerId, "onboarding"],
    enabled: !!token && !!partnerId,
    queryFn: async () => {
      const res = await fetch(`/api/dashboard/${partnerId}/onboarding`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error("Failed to fetch onboarding status");
      return res.json();
    },
  });

  // Generate QR mutation
  const generateQRMutation = useMutation({
    mutationFn: async (data: { label: string; targetUrl?: string; qrType: string }) => {
      const res = await fetch(`/api/dashboard/${partnerId}/generate-qr`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(data),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "Failed to generate QR code");
      }
      return res.json();
    },
    onSuccess: () => {
      toast({ title: "QR Code Generated", description: "Your new QR code is ready to download" });
      setNewQRLabel("");
      setNewQRUrl("");
      setNewQRType("general");
      setIsGenerateOpen(false);
      queryClient.invalidateQueries({ queryKey: ["/api/dashboard", partnerId, "qr-codes"] });
    },
    onError: (error: any) => {
      toast({ 
        title: "Generation Failed", 
        description: error.message || "Could not generate QR code",
        variant: "destructive",
      });
    },
  });

  // Login handler
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoggingIn(true);
    
    try {
      const res = await fetch("/api/partners/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      
      const data = await res.json();
      
      if (!res.ok) {
        throw new Error(data.error || "Login failed");
      }
      
      localStorage.setItem("partnerToken", data.token);
      localStorage.setItem("partnerId", data.partner.id);
      setToken(data.token);
      setPartnerId(data.partner.id);
      setEmail("");
      setPassword("");
      
      toast({ title: "Welcome back!", description: `Logged in as ${data.partner.name}` });
    } catch (error: any) {
      toast({ 
        title: "Login Failed", 
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setIsLoggingIn(false);
    }
  };

  // Logout handler
  const handleLogout = () => {
    localStorage.removeItem("partnerToken");
    localStorage.removeItem("partnerId");
    setToken(null);
    setPartnerId(null);
    queryClient.clear();
    toast({ title: "Logged out", description: "See you next time!" });
  };

  // Generate QR handler
  const handleGenerateQR = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newQRLabel.trim()) {
      toast({ title: "Label required", description: "Please enter a label for the QR code", variant: "destructive" });
      return;
    }
    
    generateQRMutation.mutate({
      label: newQRLabel.trim(),
      targetUrl: newQRUrl.trim() || undefined,
      qrType: newQRType,
    });
  };

  // Download QR handler
  const handleDownloadQR = (qr: QRCodeData) => {
    if (qr.downloadUrl) {
      const link = document.createElement("a");
      link.href = qr.downloadUrl;
      link.download = `qr_${qr.shortCode}.png`;
      link.click();
    }
  };

  // If not logged in, show login form
  if (!token) {
    return (
      <div className="container mx-auto px-4 py-16 max-w-md">
        <Card>
          <CardHeader className="text-center">
            <CardTitle className="text-2xl">Partner Dashboard</CardTitle>
            <CardDescription>Login to manage your QR codes and analytics</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleLogin} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="partner@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  data-testid="input-email"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <Input
                  id="password"
                  type="password"
                  placeholder="Your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  data-testid="input-password"
                />
              </div>
              <Button 
                type="submit" 
                className="w-full" 
                disabled={isLoggingIn}
                data-testid="button-login"
              >
                {isLoggingIn ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Logging in...
                  </>
                ) : (
                  <>
                    <LogIn className="w-4 h-4 mr-2" />
                    Login
                  </>
                )}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Loading state
  if (isLoadingPartner) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="space-y-4">
          <Skeleton className="h-8 w-64" />
          <div className="grid gap-4 md:grid-cols-3">
            <Skeleton className="h-32" />
            <Skeleton className="h-32" />
            <Skeleton className="h-32" />
          </div>
        </div>
      </div>
    );
  }

  // Check if onboarding is not complete - show wizard
  const setupCompleted = onboardingData?.onboardingStatus?.setupCompleted;
  
  if (showOnboarding && !setupCompleted && partnerId && token && partnerInfo) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="flex justify-end mb-4">
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={() => setShowOnboarding(false)}
            data-testid="button-skip-onboarding"
          >
            Skip to Dashboard
          </Button>
        </div>
        <OnboardingWizard
          partnerId={partnerId}
          token={token}
          partnerName={partnerInfo.name || "Partner"}
          subdomain={partnerInfo.subdomain || ""}
          onComplete={() => {
            setShowOnboarding(false);
            refetchOnboarding();
            queryClient.invalidateQueries({ queryKey: ["/api/dashboard", partnerId, "qr-codes"] });
          }}
        />
      </div>
    );
  }

  const qrCodes: QRCodeData[] = qrCodesData?.qrCodes || [];
  const totalScans = qrCodesData?.totalScans || 0;

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold">{partnerInfo?.name || "Partner"} Dashboard</h1>
          <p className="text-muted-foreground">Manage your QR codes and track analytics</p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="outline">{partnerInfo?.subdomain}</Badge>
          <Button variant="ghost" size="sm" onClick={handleLogout} data-testid="button-logout">
            Logout
          </Button>
        </div>
      </div>

      {/* Analytics Summary Cards */}
      <div className="grid gap-4 md:grid-cols-4 mb-8">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Visits</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {isLoadingAnalytics ? (
              <Skeleton className="h-8 w-20" />
            ) : (
              <div className="text-2xl font-bold" data-testid="text-total-visits">
                {analyticsData?.summary?.totalVisits?.toLocaleString() || 0}
              </div>
            )}
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">QR Scans</CardTitle>
            <QrCode className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="text-total-scans">
              {totalScans.toLocaleString()}
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Page Views</CardTitle>
            <Eye className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {isLoadingAnalytics ? (
              <Skeleton className="h-8 w-20" />
            ) : (
              <div className="text-2xl font-bold" data-testid="text-page-views">
                {analyticsData?.summary?.totalPageViews?.toLocaleString() || 0}
              </div>
            )}
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Conversion Rate</CardTitle>
            <MousePointerClick className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {isLoadingAnalytics ? (
              <Skeleton className="h-8 w-20" />
            ) : (
              <div className="text-2xl font-bold" data-testid="text-conversion">
                {analyticsData?.summary?.conversionRate || 0}%
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Data Source Indicator */}
      {analyticsData?.dataSource === "demo" && (
        <div className="mb-4 p-3 bg-muted rounded-md text-sm text-muted-foreground">
          Showing demo analytics data. Real data will appear once visitors start using your branded page.
        </div>
      )}

      {/* QR Codes Section */}
      <div className="mb-8">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
          <div>
            <h2 className="text-xl font-semibold">Your QR Codes</h2>
            <p className="text-sm text-muted-foreground">Generate and manage tracking QR codes</p>
          </div>
          
          <Dialog open={isGenerateOpen} onOpenChange={setIsGenerateOpen}>
            <DialogTrigger asChild>
              <Button data-testid="button-generate-qr">
                <Plus className="w-4 h-4 mr-2" />
                Generate New QR
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Generate New QR Code</DialogTitle>
                <DialogDescription>
                  Create a trackable QR code for your marketing materials
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleGenerateQR} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="qr-label">Label *</Label>
                  <Input
                    id="qr-label"
                    placeholder="e.g., Hotel Lobby Display"
                    value={newQRLabel}
                    onChange={(e) => setNewQRLabel(e.target.value)}
                    required
                    data-testid="input-qr-label"
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="qr-type">QR Type</Label>
                  {/* 
                    FUTURE QR TYPES:
                    To add new QR types, update this select and the backend route.
                    - "trip": Link to a specific trip itinerary
                    - "event": Link to a specific event or promotion
                    - "program": Link to a loyalty/rewards program
                  */}
                  <Select value={newQRType} onValueChange={setNewQRType}>
                    <SelectTrigger data-testid="select-qr-type">
                      <SelectValue placeholder="Select type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="general">General (Homepage)</SelectItem>
                      <SelectItem value="trip">Trip (Coming Soon)</SelectItem>
                      <SelectItem value="event">Event (Coming Soon)</SelectItem>
                      <SelectItem value="program">Program (Coming Soon)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="qr-url">Custom URL (optional)</Label>
                  <Input
                    id="qr-url"
                    type="url"
                    placeholder="https://..."
                    value={newQRUrl}
                    onChange={(e) => setNewQRUrl(e.target.value)}
                    data-testid="input-qr-url"
                  />
                  <p className="text-xs text-muted-foreground">
                    Leave blank to use your branded homepage
                  </p>
                </div>
                
                <Button 
                  type="submit" 
                  className="w-full" 
                  disabled={generateQRMutation.isPending}
                  data-testid="button-submit-qr"
                >
                  {generateQRMutation.isPending ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Generating...
                    </>
                  ) : (
                    <>
                      <QrCode className="w-4 h-4 mr-2" />
                      Generate QR Code
                    </>
                  )}
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        {/* QR Codes Grid */}
        {isLoadingQR ? (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-64" />
            ))}
          </div>
        ) : qrCodes.length === 0 ? (
          <Card className="text-center py-12">
            <CardContent>
              <QrCode className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
              <h3 className="text-lg font-medium mb-2">No QR Codes Yet</h3>
              <p className="text-muted-foreground mb-4">
                Generate your first QR code to start tracking scans
              </p>
              <Button onClick={() => setIsGenerateOpen(true)} data-testid="button-first-qr">
                <Plus className="w-4 h-4 mr-2" />
                Generate First QR Code
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {qrCodes.map((qr) => (
              <Card key={qr.id}>
                <CardHeader className="pb-2">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <CardTitle className="text-base">{qr.label}</CardTitle>
                      <p className="text-xs text-muted-foreground font-mono mt-1">
                        {qr.shortCode}
                      </p>
                    </div>
                    <Badge variant={qr.isActive ? "default" : "secondary"}>
                      {qr.isActive ? "Active" : "Inactive"}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* QR Code Preview */}
                  <div className="flex justify-center">
                    {qr.imagePath ? (
                      <div className="bg-white p-2 rounded-md border">
                        <img 
                          src={qr.imagePath} 
                          alt={`QR Code: ${qr.label}`}
                          className="w-32 h-32 object-contain"
                          data-testid={`img-qr-${qr.shortCode}`}
                        />
                      </div>
                    ) : (
                      <div className="w-32 h-32 bg-muted rounded-md flex items-center justify-center">
                        <QrCode className="w-12 h-12 text-muted-foreground" />
                      </div>
                    )}
                  </div>

                  {/* Stats */}
                  <div className="grid grid-cols-2 gap-2 text-center">
                    <div className="bg-muted rounded-md p-2">
                      <div className="text-lg font-bold" data-testid={`text-scans-${qr.shortCode}`}>
                        {qr.scanCount || 0}
                      </div>
                      <div className="text-xs text-muted-foreground">Scans</div>
                    </div>
                    <div className="bg-muted rounded-md p-2">
                      <div className="text-xs font-medium flex items-center justify-center gap-1">
                        <Calendar className="w-3 h-3" />
                        {new Date(qr.createdAt).toLocaleDateString()}
                      </div>
                      <div className="text-xs text-muted-foreground">Created</div>
                    </div>
                  </div>

                  {/* Target URL */}
                  <div className="text-xs text-muted-foreground truncate flex items-center gap-1">
                    <LinkIcon className="w-3 h-3 flex-shrink-0" />
                    <span className="truncate">{qr.targetUrl}</span>
                  </div>

                  {/* Actions */}
                  <div className="flex gap-2">
                    <Button 
                      variant="outline" 
                      size="sm" 
                      className="flex-1"
                      onClick={() => handleDownloadQR(qr)}
                      disabled={!qr.downloadUrl}
                      data-testid={`button-download-${qr.shortCode}`}
                    >
                      <Download className="w-4 h-4 mr-1" />
                      Download
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => {
                        queryClient.invalidateQueries({ 
                          queryKey: ["/api/dashboard", partnerId, "qr-codes"] 
                        });
                      }}
                      data-testid={`button-refresh-${qr.shortCode}`}
                    >
                      <RefreshCw className="w-4 h-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Traffic Sources Section */}
      {analyticsData?.trafficSources && analyticsData.trafficSources.length > 0 && (
        <div className="grid gap-4 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <BarChart3 className="w-5 h-5" />
                Traffic Sources
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {analyticsData.trafficSources.map((source) => (
                  <div key={source.source} className="flex items-center justify-between">
                    <span className="text-sm">{source.source}</span>
                    <div className="flex items-center gap-2">
                      <div className="w-20 h-2 bg-muted rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-primary rounded-full"
                          style={{ width: `${source.percentage}%` }}
                        />
                      </div>
                      <span className="text-sm text-muted-foreground w-12 text-right">
                        {source.percentage}%
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Users className="w-5 h-5" />
                Device Breakdown
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {analyticsData.deviceBreakdown.map((device) => (
                  <div key={device.device} className="flex items-center justify-between">
                    <span className="text-sm">{device.device}</span>
                    <div className="flex items-center gap-2">
                      <div className="w-20 h-2 bg-muted rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-primary rounded-full"
                          style={{ width: `${device.percentage}%` }}
                        />
                      </div>
                      <span className="text-sm text-muted-foreground w-12 text-right">
                        {device.percentage}%
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
