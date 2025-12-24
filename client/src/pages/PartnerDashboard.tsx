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

import { useState, useEffect } from "react";
import { useLocation, Link } from "wouter";
import { useLanguage } from "@/contexts/LanguageContext";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import OnboardingWizard from "@/components/OnboardingWizard";
import BrandPreview from "@/components/BrandPreview";
import { TenantId } from "@/lib/theme";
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
import { getToken, getPartnerData, clearAuth } from "@/lib/auth-utils";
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
  LogOut,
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
  const { t } = useLanguage();
  const [, setLocation] = useLocation();
  
  // Get auth data from centralized auth utils
  const [token, setToken] = useState<string | null>(() => getToken());
  const [partnerId, setPartnerId] = useState<string | null>(() => {
    const partnerData = getPartnerData();
    return partnerData?.id || null;
  });
  const [partnerRole, setPartnerRole] = useState<string | null>(() => {
    const partnerData = getPartnerData();
    return partnerData?.role || null;
  });
  
  // Redirect to login if not authenticated
  useEffect(() => {
    if (!token) {
      setLocation("/partner-login");
    }
  }, [token, setLocation]);
  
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
          clearAuth();
          setToken(null);
          setPartnerId(null);
          setLocation("/partner-login");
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
      toast({ title: t("partnerDashboard.qrGenerated"), description: t("partnerDashboard.readyToDownload") });
      setNewQRLabel("");
      setNewQRUrl("");
      setNewQRType("general");
      setIsGenerateOpen(false);
      queryClient.invalidateQueries({ queryKey: ["/api/dashboard", partnerId, "qr-codes"] });
    },
    onError: (error: any) => {
      toast({ 
        title: t("partnerDashboard.generationFailed"), 
        description: error.message || t("partnerDashboard.couldNotGenerate"),
        variant: "destructive",
      });
    },
  });

  // Logout handler
  const handleLogout = () => {
    clearAuth();
    setToken(null);
    setPartnerId(null);
    queryClient.clear();
    toast({ title: t("partnerDashboard.loggedOut"), description: t("partnerDashboard.seeYouNextTime") });
    setLocation("/partner-login");
  };

  // Generate QR handler
  const handleGenerateQR = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newQRLabel.trim()) {
      toast({ title: t("partnerDashboard.labelRequired"), variant: "destructive" });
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

  // If not logged in, redirect will happen in useEffect
  if (!token) {
    return null;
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
            {t("partnerDashboard.skipToDashboard")}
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
          <h1 className="text-3xl font-bold">{t("partnerDashboard.nameDashboard").replace("{name}", partnerInfo?.name || "Partner")}</h1>
          <p className="text-muted-foreground">{t("partnerDashboard.manageQRCodes")}</p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <Badge variant="outline">{partnerInfo?.subdomain}</Badge>
          <Link href="/partner-dashboard/team">
            <Button variant="outline" size="sm" data-testid="button-team">
              <Users className="w-4 h-4 mr-2" />
              {t("partnerDashboard.team")}
            </Button>
          </Link>
          <Button variant="ghost" size="sm" onClick={handleLogout} data-testid="button-logout">
            <LogOut className="w-4 h-4 mr-2" />
            {t("partnerDashboard.logout")}
          </Button>
        </div>
      </div>

      {/* Analytics Summary Cards */}
      <div className="grid gap-4 md:grid-cols-4 mb-8">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{t("partnerDashboard.totalVisits")}</CardTitle>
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
            <CardTitle className="text-sm font-medium">{t("partnerDashboard.qrScans")}</CardTitle>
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
            <CardTitle className="text-sm font-medium">{t("partnerDashboard.pageViews")}</CardTitle>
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
            <CardTitle className="text-sm font-medium">{t("partnerDashboard.conversionRate")}</CardTitle>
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
          {t("partnerDashboard.demoData")}
        </div>
      )}

      {/* QR Codes Section */}
      <div className="mb-8">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
          <div>
            <h2 className="text-xl font-semibold">{t("partnerDashboard.yourQRCodes")}</h2>
            <p className="text-sm text-muted-foreground">{t("partnerDashboard.generateAndManage")}</p>
          </div>
          
          <Dialog open={isGenerateOpen} onOpenChange={setIsGenerateOpen}>
            <DialogTrigger asChild>
              <Button data-testid="button-generate-qr">
                <Plus className="w-4 h-4 mr-2" />
                {t("partnerDashboard.generateNewQR")}
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>{t("partnerDashboard.generateNewQRCode")}</DialogTitle>
                <DialogDescription>
                  {t("partnerDashboard.createTrackableQR")}
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleGenerateQR} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="qr-label">{t("partnerDashboard.qrLabel")} *</Label>
                  <Input
                    id="qr-label"
                    placeholder={t("partnerDashboard.labelPlaceholder")}
                    value={newQRLabel}
                    onChange={(e) => setNewQRLabel(e.target.value)}
                    required
                    data-testid="input-qr-label"
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="qr-type">{t("partnerDashboard.qrType")}</Label>
                  {/* 
                    FUTURE QR TYPES:
                    To add new QR types, update this select and the backend route.
                    - "trip": Link to a specific trip itinerary
                    - "event": Link to a specific event or promotion
                    - "program": Link to a loyalty/rewards program
                  */}
                  <Select value={newQRType} onValueChange={setNewQRType}>
                    <SelectTrigger data-testid="select-qr-type">
                      <SelectValue placeholder={t("partnerDashboard.selectType")} />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="general">{t("partnerDashboard.typeGeneral")}</SelectItem>
                      <SelectItem value="trip">{t("partnerDashboard.typeTrip")}</SelectItem>
                      <SelectItem value="event">{t("partnerDashboard.typeEvent")}</SelectItem>
                      <SelectItem value="program">{t("partnerDashboard.typeProgram")}</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="qr-url">{t("partnerDashboard.qrUrl")}</Label>
                  <Input
                    id="qr-url"
                    type="url"
                    placeholder="https://..."
                    value={newQRUrl}
                    onChange={(e) => setNewQRUrl(e.target.value)}
                    data-testid="input-qr-url"
                  />
                  <p className="text-xs text-muted-foreground">
                    {t("partnerDashboard.leaveBlank")}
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
                      {t("partnerDashboard.generating")}
                    </>
                  ) : (
                    <>
                      <QrCode className="w-4 h-4 mr-2" />
                      {t("partnerDashboard.generate")}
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
              <h3 className="text-lg font-medium mb-2">{t("partnerDashboard.noQRCodesYet")}</h3>
              <p className="text-muted-foreground mb-4">
                {t("partnerDashboard.generateFirst")}
              </p>
              <Button onClick={() => setIsGenerateOpen(true)} data-testid="button-first-qr">
                <Plus className="w-4 h-4 mr-2" />
                {t("partnerDashboard.generateFirstQR")}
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
                      {qr.isActive ? t("partnerDashboard.active") : t("partnerDashboard.inactive")}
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
                      <div className="text-xs text-muted-foreground">{t("partnerDashboard.scans")}</div>
                    </div>
                    <div className="bg-muted rounded-md p-2">
                      <div className="text-xs font-medium flex items-center justify-center gap-1">
                        <Calendar className="w-3 h-3" />
                        {new Date(qr.createdAt).toLocaleDateString()}
                      </div>
                      <div className="text-xs text-muted-foreground">{t("partnerDashboard.created")}</div>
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
                      {t("partnerDashboard.download")}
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
                {t("partnerDashboard.trafficSources")}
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
                {t("partnerDashboard.deviceBreakdown")}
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

      {/* Brand Preview Section */}
      <div className="mt-8">
        <BrandPreview 
          tenantId={(partnerInfo?.type as TenantId) || "default"}
          onPublish={() => {
            toast({ 
              title: t("preview.publishChanges"), 
              description: t("preview.changesSaved")
            });
          }}
        />
      </div>
    </div>
  );
}
