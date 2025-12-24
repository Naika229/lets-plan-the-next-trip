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
import OnboardingHybrid from "@/components/OnboardingHybrid";
import BrandPreview from "@/components/BrandPreview";
import PartnerAITemplateGenerator from "@/components/PartnerAITemplateGenerator";
import { TenantId, hexToHsl, hslToHex } from "@/lib/theme";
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
  EyeOff,
  BarChart3, 
  Users, 
  MousePointerClick,
  Calendar,
  Link as LinkIcon,
  Loader2,
  LogIn,
  LogOut,
  RefreshCw,
  Map,
  Pencil,
  Trash2,
  Globe,
  Clock,
  Sparkles,
  Settings,
  Palette,
  Image,
  ExternalLink,
  Save,
  Lock,
  CreditCard,
  Crown,
  CheckCircle,
  ArrowUpCircle,
  ALargeSmall,
  Square,
  Upload,
  XCircle,
} from "lucide-react";
import { Textarea } from "@/components/ui/textarea";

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

interface TripTemplate {
  id: string;
  partnerId: string;
  title: string;
  description: string | null;
  duration: number;
  coverImage: string | null;
  itinerary: any[];
  category: string;
  tags: string[];
  isPublished: boolean;
  isFeatured: boolean;
  viewCount: number;
  useCount: number;
  createdAt: string;
  updatedAt: string;
}

interface PlanDetails {
  id: string;
  name: string;
  price: number;
  billingPeriod: string;
  description: string;
  features: string[];
  limits: {
    categories: number | string;
    qrCodes: number | string;
    teamMembers: number | string;
    analyticsHistory: string;
  };
}

interface SubscriptionData {
  success: boolean;
  subscription: {
    partnerId: string;
    plan: string;
    planDetails: PlanDetails;
    status: string;
    subscriptionStartDate: string | null;
    subscriptionEndDate: string | null;
    trialEndsAt: string | null;
    daysRemaining: number | null;
    nextBillingDate: string | null;
    usage: {
      categories: number;
      qrCodes: number;
      teamMembers: number;
    };
    limits: {
      categories: number | string;
      qrCodes: number | string;
      teamMembers: number | string;
      analyticsHistory: string;
    };
  };
}

interface PlansData {
  success: boolean;
  plans: PlanDetails[];
  trialDays: number;
  defaultPlan: string;
}

export default function PartnerDashboard() {
  const { toast } = useToast();
  const { t, language } = useLanguage();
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

  // Trip Templates state
  const [isTemplateDialogOpen, setIsTemplateDialogOpen] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState<TripTemplate | null>(null);
  const [templateForm, setTemplateForm] = useState({
    title: "",
    description: "",
    duration: 3,
    category: "general",
  });
  
  // Branding settings state
  const [isBrandingOpen, setIsBrandingOpen] = useState(false);
  const [brandingForm, setBrandingForm] = useState({
    tagline_en: "",
    tagline_es: "",
    primaryColor: "",
    accentColor: "",
    logoUrl: "",
    heroImageUrl: "",
    welcomeText: "",
    colorPalette: "custom" as "ocean" | "sunset" | "forest" | "lavender" | "coral" | "midnight" | "custom",
    fontFamily: "inter" as "inter" | "roboto" | "poppins" | "open-sans" | "lato" | "montserrat",
    headingFont: "playfair" as "playfair" | "merriweather" | "lora" | "crimson" | "source-serif" | "same",
    buttonShape: "rounded" as "rounded" | "pill" | "square",
    buttonVariant: "solid" as "solid" | "outline" | "ghost",
  });
  const [isUploadingLogo, setIsUploadingLogo] = useState(false);
  
  // Password change state
  const [isPasswordDialogOpen, setIsPasswordDialogOpen] = useState(false);
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Fetch trip templates
  const { data: templatesData, isLoading: isLoadingTemplates } = useQuery<TripTemplate[]>({
    queryKey: ["/api/partner-templates/partner", partnerId],
    enabled: !!partnerId,
    queryFn: async () => {
      const res = await fetch(`/api/partner-templates/partner/${partnerId}`);
      if (!res.ok) throw new Error("Failed to fetch templates");
      return res.json();
    },
  });

  // Fetch subscription status
  const { data: subscriptionData, isLoading: isLoadingSubscription } = useQuery<SubscriptionData>({
    queryKey: ["/api/billing/subscription-status", partnerId],
    enabled: !!partnerId,
    queryFn: async () => {
      const res = await fetch(`/api/billing/subscription-status/${partnerId}`);
      if (!res.ok) throw new Error("Failed to fetch subscription");
      return res.json();
    },
  });

  // Fetch available plans
  const { data: plansData } = useQuery<PlansData>({
    queryKey: ["/api/billing/plans"],
    queryFn: async () => {
      const res = await fetch("/api/billing/plans");
      if (!res.ok) throw new Error("Failed to fetch plans");
      return res.json();
    },
  });

  // Create template mutation
  const createTemplateMutation = useMutation({
    mutationFn: async (data: { title: string; description: string; duration: number; category: string; partnerId: string }) => {
      const res = await fetch("/api/partner-templates", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Failed to create template");
      return res.json();
    },
    onSuccess: () => {
      toast({ title: t("partnerDashboard.templateCreated") });
      setIsTemplateDialogOpen(false);
      setTemplateForm({ title: "", description: "", duration: 3, category: "general" });
      queryClient.invalidateQueries({ queryKey: ["/api/partner-templates/partner", partnerId] });
    },
    onError: () => {
      toast({ title: t("partnerDashboard.templateCreateFailed"), variant: "destructive" });
    },
  });

  // Update template mutation
  const updateTemplateMutation = useMutation({
    mutationFn: async ({ id, ...data }: { id: string; isPublished?: boolean; title?: string; description?: string; duration?: number; category?: string }) => {
      const res = await fetch(`/api/partner-templates/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Failed to update template");
      return res.json();
    },
    onSuccess: () => {
      toast({ title: t("partnerDashboard.templateUpdated") });
      setIsTemplateDialogOpen(false);
      setEditingTemplate(null);
      setTemplateForm({ title: "", description: "", duration: 3, category: "general" });
      queryClient.invalidateQueries({ queryKey: ["/api/partner-templates/partner", partnerId] });
    },
    onError: () => {
      toast({ title: t("partnerDashboard.templateUpdateFailed"), variant: "destructive" });
    },
  });

  // Delete template mutation
  const deleteTemplateMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await fetch(`/api/partner-templates/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to delete template");
      return res.json();
    },
    onSuccess: () => {
      toast({ title: t("partnerDashboard.templateDeleted") });
      queryClient.invalidateQueries({ queryKey: ["/api/partner-templates/partner", partnerId] });
    },
    onError: () => {
      toast({ title: t("partnerDashboard.templateDeleteFailed"), variant: "destructive" });
    },
  });
  
  // Change password mutation
  const changePasswordMutation = useMutation({
    mutationFn: async (data: { currentPassword: string; newPassword: string }) => {
      const res = await fetch("/api/partners/change-password", {
        method: "POST",
        headers: { 
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(data),
      });
      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.error || "Failed to change password");
      }
      return res.json();
    },
    onSuccess: () => {
      toast({ title: "Password changed successfully" });
      setIsPasswordDialogOpen(false);
      setPasswordForm({ currentPassword: "", newPassword: "", confirmPassword: "" });
    },
    onError: (error: Error) => {
      toast({ title: error.message, variant: "destructive" });
    },
  });
  
  const handlePasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      toast({ title: "Passwords do not match", variant: "destructive" });
      return;
    }
    if (passwordForm.newPassword.length < 6) {
      toast({ title: "Password must be at least 6 characters", variant: "destructive" });
      return;
    }
    changePasswordMutation.mutate({
      currentPassword: passwordForm.currentPassword,
      newPassword: passwordForm.newPassword,
    });
  };
  
  // Generate AI templates mutation
  const generateAITemplatesMutation = useMutation({
    mutationFn: async () => {
      const res = await fetch(`/api/partners/${partnerId}/generate-templates`, { 
        method: "POST",
        headers: { 
          "Content-Type": "application/json",
          "Authorization": `Bearer ${localStorage.getItem("partnerToken")}`,
        },
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to generate templates");
      }
      return res.json();
    },
    onSuccess: (data) => {
      toast({ 
        title: t("partnerDashboard.aiTemplatesGenerated"), 
        description: t("partnerDashboard.aiTemplatesGeneratedDesc").replace("{count}", String(data.generated || 3)),
      });
      queryClient.invalidateQueries({ queryKey: ["/api/partner-templates/partner", partnerId] });
    },
    onError: (error: Error) => {
      toast({ 
        title: t("partnerDashboard.aiTemplatesGenerateFailed"), 
        description: error.message,
        variant: "destructive" 
      });
    },
  });

  // Update branding mutation
  const updateBrandingMutation = useMutation({
    mutationFn: async (data: typeof brandingForm) => {
      const res = await fetch(`/api/dashboard/${partnerId}/branding`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(data),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "Failed to update branding");
      }
      return res.json();
    },
    onSuccess: () => {
      toast({ title: t("partnerDashboard.brandingSaved") });
      setIsBrandingOpen(false);
      queryClient.invalidateQueries({ queryKey: ["/api/partners/me"] });
      queryClient.invalidateQueries({ queryKey: ["/api/dashboard", partnerId, "onboarding"] });
    },
    onError: (error: Error) => {
      toast({ 
        title: t("partnerDashboard.brandingSaveFailed"), 
        description: error.message,
        variant: "destructive" 
      });
    },
  });

  // Populate branding form when partner info loads
  useEffect(() => {
    if (partnerInfo?.partner?.branding) {
      const branding = partnerInfo.partner.branding;
      setBrandingForm({
        tagline_en: branding.tagline_en || branding.tagline || "",
        tagline_es: branding.tagline_es || "",
        primaryColor: branding.primaryColor || "",
        accentColor: branding.accentColor || "",
        logoUrl: branding.logoUrl || "",
        heroImageUrl: branding.heroImageUrl || "",
        welcomeText: branding.welcomeText || "",
        colorPalette: branding.colorPalette || "custom",
        fontFamily: branding.fontFamily || "inter",
        headingFont: branding.headingFont || "playfair",
        buttonShape: branding.buttonShape || "rounded",
        buttonVariant: branding.buttonVariant || "solid",
      });
    }
  }, [partnerInfo]);

  // Handle branding form submission
  const handleBrandingSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateBrandingMutation.mutate(brandingForm);
  };

  // Handle template form submission
  const handleTemplateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!templateForm.title.trim() || !partnerId) return;

    if (editingTemplate) {
      updateTemplateMutation.mutate({
        id: editingTemplate.id,
        title: templateForm.title.trim(),
        description: templateForm.description.trim(),
        duration: templateForm.duration,
        category: templateForm.category,
      });
    } else {
      createTemplateMutation.mutate({
        ...templateForm,
        partnerId,
      });
    }
  };

  // Open edit dialog
  const handleEditTemplate = (template: TripTemplate) => {
    setEditingTemplate(template);
    setTemplateForm({
      title: template.title,
      description: template.description || "",
      duration: template.duration,
      category: template.category,
    });
    setIsTemplateDialogOpen(true);
  };

  // Toggle publish status
  const handleTogglePublish = (template: TripTemplate) => {
    updateTemplateMutation.mutate({
      id: template.id,
      isPublished: !template.isPublished,
    });
  };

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

  // Check approval status - show pending message if not approved
  const approvalStatus = partnerInfo?.partner?.approvalStatus || "pending";
  
  if (approvalStatus === "pending") {
    return (
      <div className="container mx-auto px-4 py-8">
        <Card className="max-w-lg mx-auto">
          <CardHeader className="text-center">
            <div className="mx-auto mb-4 w-16 h-16 rounded-full bg-yellow-100 dark:bg-yellow-900/30 flex items-center justify-center">
              <Clock className="w-8 h-8 text-yellow-600 dark:text-yellow-400" />
            </div>
            <CardTitle className="text-2xl">{t("partnerDashboard.accountPending")}</CardTitle>
          </CardHeader>
          <CardContent className="text-center space-y-4">
            <p className="text-muted-foreground">
              {t("partnerDashboard.accountPendingMessage")}
            </p>
            <p className="text-sm text-muted-foreground">
              {t("partnerDashboard.accountPendingNote")}
            </p>
            <Button variant="outline" onClick={handleLogout} data-testid="button-logout-pending">
              <LogOut className="w-4 h-4 mr-2" />
              {t("partnerDashboard.logout")}
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }
  
  if (approvalStatus === "rejected") {
    return (
      <div className="container mx-auto px-4 py-8">
        <Card className="max-w-lg mx-auto">
          <CardHeader className="text-center">
            <div className="mx-auto mb-4 w-16 h-16 rounded-full bg-red-100 dark:bg-red-900/30 flex items-center justify-center">
              <XCircle className="w-8 h-8 text-red-600 dark:text-red-400" />
            </div>
            <CardTitle className="text-2xl">{t("partnerDashboard.accountRejected")}</CardTitle>
          </CardHeader>
          <CardContent className="text-center space-y-4">
            <p className="text-muted-foreground">
              {t("partnerDashboard.accountRejectedMessage")}
            </p>
            <Button variant="outline" onClick={handleLogout} data-testid="button-logout-rejected">
              <LogOut className="w-4 h-4 mr-2" />
              {t("partnerDashboard.logout")}
            </Button>
          </CardContent>
        </Card>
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

      {/* Onboarding Progress */}
      {setupCompleted && partnerId && token && (
        <div className="mb-8">
          <OnboardingHybrid partnerId={partnerId} token={token} />
        </div>
      )}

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

                  {/* Target URL - display path only for cleaner look */}
                  <div className="text-xs text-muted-foreground truncate flex items-center gap-1">
                    <LinkIcon className="w-3 h-3 flex-shrink-0" />
                    <span className="truncate">
                      {(() => {
                        try {
                          const url = new URL(qr.targetUrl);
                          return url.pathname;
                        } catch {
                          return qr.targetUrl;
                        }
                      })()}
                    </span>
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

      {/* Trip Templates Section */}
      <div className="mb-8">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
          <div>
            <h2 className="text-xl font-semibold">{t("partnerDashboard.tripTemplates")}</h2>
            <p className="text-sm text-muted-foreground">{t("partnerDashboard.createTripTemplates")}</p>
          </div>
          
          <Dialog open={isTemplateDialogOpen} onOpenChange={(open) => {
            setIsTemplateDialogOpen(open);
            if (!open) {
              setEditingTemplate(null);
              setTemplateForm({ title: "", description: "", duration: 3, category: "general" });
            }
          }}>
            <DialogTrigger asChild>
              <Button data-testid="button-create-template">
                <Plus className="w-4 h-4 mr-2" />
                {t("partnerDashboard.createTemplate")}
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>
                  {editingTemplate ? t("partnerDashboard.editTemplate") : t("partnerDashboard.createNewTemplate")}
                </DialogTitle>
                <DialogDescription>
                  {t("partnerDashboard.templateDescription")}
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleTemplateSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="template-title">{t("partnerDashboard.templateTitle")} *</Label>
                  <Input
                    id="template-title"
                    placeholder={t("partnerDashboard.templateTitlePlaceholder")}
                    value={templateForm.title}
                    onChange={(e) => setTemplateForm(prev => ({ ...prev, title: e.target.value }))}
                    required
                    data-testid="input-template-title"
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="template-description">{t("partnerDashboard.templateDescLabel")}</Label>
                  <Input
                    id="template-description"
                    placeholder={t("partnerDashboard.templateDescPlaceholder")}
                    value={templateForm.description}
                    onChange={(e) => setTemplateForm(prev => ({ ...prev, description: e.target.value }))}
                    data-testid="input-template-description"
                  />
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="template-duration">{t("partnerDashboard.duration")}</Label>
                    <Select 
                      value={String(templateForm.duration)} 
                      onValueChange={(v) => setTemplateForm(prev => ({ ...prev, duration: parseInt(v) }))}
                    >
                      <SelectTrigger data-testid="select-template-duration">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {[1, 2, 3, 4, 5, 6, 7, 10, 14].map(d => (
                          <SelectItem key={d} value={String(d)}>{d} {d === 1 ? t("partnerDashboard.day") : t("partnerDashboard.days")}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="template-category">{t("partnerDashboard.category")}</Label>
                    <Select 
                      value={templateForm.category} 
                      onValueChange={(v) => setTemplateForm(prev => ({ ...prev, category: v }))}
                    >
                      <SelectTrigger data-testid="select-template-category">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="general">{t("partnerDashboard.categoryGeneral")}</SelectItem>
                        <SelectItem value="adventure">{t("partnerDashboard.categoryAdventure")}</SelectItem>
                        <SelectItem value="relaxation">{t("partnerDashboard.categoryRelaxation")}</SelectItem>
                        <SelectItem value="cultural">{t("partnerDashboard.categoryCultural")}</SelectItem>
                        <SelectItem value="family">{t("partnerDashboard.categoryFamily")}</SelectItem>
                        <SelectItem value="romantic">{t("partnerDashboard.categoryRomantic")}</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                
                <Button 
                  type="submit" 
                  className="w-full" 
                  disabled={createTemplateMutation.isPending || updateTemplateMutation.isPending}
                  data-testid="button-submit-template"
                >
                  {(createTemplateMutation.isPending || updateTemplateMutation.isPending) ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      {t("partnerDashboard.saving")}
                    </>
                  ) : (
                    <>
                      <Map className="w-4 h-4 mr-2" />
                      {editingTemplate ? t("partnerDashboard.updateTemplate") : t("partnerDashboard.createTemplate")}
                    </>
                  )}
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        {/* Templates Grid */}
        {isLoadingTemplates ? (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-48" />
            ))}
          </div>
        ) : !templatesData || templatesData.length === 0 ? (
          <Card className="text-center py-12">
            <CardContent>
              <Map className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
              <h3 className="text-lg font-medium mb-2">{t("partnerDashboard.noTemplatesYet")}</h3>
              <p className="text-muted-foreground mb-4">
                {t("partnerDashboard.createFirstTemplate")}
              </p>
              <div className="flex flex-wrap justify-center gap-3">
                <Button 
                  onClick={() => generateAITemplatesMutation.mutate()}
                  disabled={generateAITemplatesMutation.isPending}
                  data-testid="button-generate-ai-templates"
                >
                  {generateAITemplatesMutation.isPending ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      {t("partnerDashboard.generatingAI")}
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4 mr-2" />
                      {t("partnerDashboard.generateWithAI")}
                    </>
                  )}
                </Button>
                <Button variant="outline" onClick={() => setIsTemplateDialogOpen(true)} data-testid="button-first-template">
                  <Plus className="w-4 h-4 mr-2" />
                  {t("partnerDashboard.createFirstTemplateBtn")}
                </Button>
              </div>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {templatesData.map((template) => (
              <Card key={template.id} data-testid={`card-template-${template.id}`}>
                <CardHeader className="pb-2">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <CardTitle className="text-base">{template.title}</CardTitle>
                      {template.description && (
                        <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{template.description}</p>
                      )}
                    </div>
                    <Badge variant={template.isPublished ? "default" : "secondary"}>
                      {template.isPublished ? t("partnerDashboard.published") : t("partnerDashboard.draft")}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {template.duration} {template.duration === 1 ? t("partnerDashboard.day") : t("partnerDashboard.days")}
                    </span>
                    <Badge variant="outline" className="text-xs">{template.category}</Badge>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-2 text-center">
                    <div className="bg-muted rounded-md p-2">
                      <div className="text-lg font-bold">{template.viewCount || 0}</div>
                      <div className="text-xs text-muted-foreground">{t("partnerDashboard.views")}</div>
                    </div>
                    <div className="bg-muted rounded-md p-2">
                      <div className="text-lg font-bold">{template.useCount || 0}</div>
                      <div className="text-xs text-muted-foreground">{t("partnerDashboard.uses")}</div>
                    </div>
                  </div>
                  
                  <div className="flex gap-2">
                    <Button 
                      variant="outline" 
                      size="sm" 
                      className="flex-1"
                      onClick={() => handleEditTemplate(template)}
                      data-testid={`button-edit-template-${template.id}`}
                    >
                      <Pencil className="w-4 h-4 mr-1" />
                      {t("partnerDashboard.edit")}
                    </Button>
                    <Button
                      variant={template.isPublished ? "secondary" : "default"}
                      size="sm"
                      onClick={() => handleTogglePublish(template)}
                      data-testid={`button-publish-template-${template.id}`}
                    >
                      <Globe className="w-4 h-4 mr-1" />
                      {template.isPublished ? t("partnerDashboard.unpublish") : t("partnerDashboard.publish")}
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => deleteTemplateMutation.mutate(template.id)}
                      data-testid={`button-delete-template-${template.id}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
        
        {/* AI Template Generator */}
        <div className="mt-6">
          <PartnerAITemplateGenerator />
        </div>
      </div>

      {/* Branding & Settings Section */}
      <div className="mb-8">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
          <div>
            <h2 className="text-xl font-semibold">{t("partnerDashboard.brandingSettings")}</h2>
            <p className="text-sm text-muted-foreground">{t("partnerDashboard.customizePartnerPage")}</p>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <Link href={`/partner/${partnerInfo?.partner?.subdomain || partnerInfo?.subdomain}`} target="_blank">
              <Button variant="outline" data-testid="button-preview-page">
                <ExternalLink className="w-4 h-4 mr-2" />
                {t("partnerDashboard.previewPage")}
              </Button>
            </Link>
            <Dialog open={isPasswordDialogOpen} onOpenChange={setIsPasswordDialogOpen}>
              <DialogTrigger asChild>
                <Button variant="outline" data-testid="button-change-password">
                  <Lock className="w-4 h-4 mr-2" />
                  Change Password
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-md">
                <DialogHeader>
                  <DialogTitle>Change Password</DialogTitle>
                  <DialogDescription>
                    Enter your current password and a new password to update your login credentials.
                  </DialogDescription>
                </DialogHeader>
                <form onSubmit={handlePasswordSubmit} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="current-password">Current Password</Label>
                    <div className="relative">
                      <Input
                        id="current-password"
                        type={showCurrentPassword ? "text" : "password"}
                        value={passwordForm.currentPassword}
                        onChange={(e) => setPasswordForm(prev => ({ ...prev, currentPassword: e.target.value }))}
                        className="pr-10"
                        data-testid="input-current-password"
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="absolute right-0 top-0 h-full px-3"
                        onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                        data-testid="button-toggle-current-password"
                      >
                        {showCurrentPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </Button>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="new-password">New Password</Label>
                    <div className="relative">
                      <Input
                        id="new-password"
                        type={showNewPassword ? "text" : "password"}
                        value={passwordForm.newPassword}
                        onChange={(e) => setPasswordForm(prev => ({ ...prev, newPassword: e.target.value }))}
                        className="pr-10"
                        data-testid="input-new-password"
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="absolute right-0 top-0 h-full px-3"
                        onClick={() => setShowNewPassword(!showNewPassword)}
                        data-testid="button-toggle-new-password"
                      >
                        {showNewPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </Button>
                    </div>
                    <p className="text-xs text-muted-foreground">Must be at least 6 characters</p>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="confirm-password">Confirm New Password</Label>
                    <div className="relative">
                      <Input
                        id="confirm-password"
                        type={showConfirmPassword ? "text" : "password"}
                        value={passwordForm.confirmPassword}
                        onChange={(e) => setPasswordForm(prev => ({ ...prev, confirmPassword: e.target.value }))}
                        className="pr-10"
                        data-testid="input-confirm-password"
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="absolute right-0 top-0 h-full px-3"
                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                        data-testid="button-toggle-confirm-password"
                      >
                        {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </Button>
                    </div>
                  </div>
                  <div className="flex justify-end gap-2 pt-4">
                    <Button type="button" variant="outline" onClick={() => setIsPasswordDialogOpen(false)}>
                      Cancel
                    </Button>
                    <Button type="submit" disabled={changePasswordMutation.isPending}>
                      {changePasswordMutation.isPending ? (
                        <>
                          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                          Changing...
                        </>
                      ) : (
                        "Change Password"
                      )}
                    </Button>
                  </div>
                </form>
              </DialogContent>
            </Dialog>
            <Dialog open={isBrandingOpen} onOpenChange={setIsBrandingOpen}>
              <DialogTrigger asChild>
                <Button data-testid="button-edit-branding">
                  <Settings className="w-4 h-4 mr-2" />
                  {t("partnerDashboard.editBranding")}
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>{t("partnerDashboard.brandingSettings")}</DialogTitle>
                  <DialogDescription>
                    {t("partnerDashboard.brandingDescription")}
                  </DialogDescription>
                </DialogHeader>
                <form onSubmit={handleBrandingSubmit} className="space-y-6">
                  {/* Taglines */}
                  <div className="space-y-4">
                    <h3 className="text-sm font-medium flex items-center gap-2">
                      <Palette className="w-4 h-4" />
                      {t("partnerDashboard.taglines")}
                    </h3>
                    <div className="grid gap-4 md:grid-cols-2">
                      <div className="space-y-2">
                        <Label htmlFor="tagline-en">{t("partnerDashboard.taglineEnglish")}</Label>
                        <Input
                          id="tagline-en"
                          placeholder="Your Complimentary Trip Planner"
                          value={brandingForm.tagline_en}
                          onChange={(e) => setBrandingForm(prev => ({ ...prev, tagline_en: e.target.value }))}
                          data-testid="input-tagline-en"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="tagline-es">{t("partnerDashboard.taglineSpanish")}</Label>
                        <Input
                          id="tagline-es"
                          placeholder="Tu Planificador de Viajes Gratuito"
                          value={brandingForm.tagline_es}
                          onChange={(e) => setBrandingForm(prev => ({ ...prev, tagline_es: e.target.value }))}
                          data-testid="input-tagline-es"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Color Palettes */}
                  <div className="space-y-4">
                    <h3 className="text-sm font-medium flex items-center gap-2">
                      <Palette className="w-4 h-4" />
                      Color Palette
                    </h3>
                    <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                      {[
                        { id: "ocean", name: "Ocean", primary: "#0EA5E9", accent: "#06B6D4" },
                        { id: "sunset", name: "Sunset", primary: "#F97316", accent: "#EAB308" },
                        { id: "forest", name: "Forest", primary: "#22C55E", accent: "#84CC16" },
                        { id: "lavender", name: "Lavender", primary: "#8B5CF6", accent: "#A855F7" },
                        { id: "coral", name: "Coral", primary: "#F43F5E", accent: "#FB7185" },
                        { id: "midnight", name: "Midnight", primary: "#3B82F6", accent: "#6366F1" },
                      ].map((palette) => (
                        <button
                          key={palette.id}
                          type="button"
                          className={`p-3 rounded-md border-2 transition-all ${brandingForm.colorPalette === palette.id ? "border-primary ring-2 ring-primary/20" : "border-border hover:border-primary/50"}`}
                          onClick={() => setBrandingForm(prev => ({ 
                            ...prev, 
                            colorPalette: palette.id as typeof prev.colorPalette,
                            primaryColor: hexToHsl(palette.primary),
                            accentColor: hexToHsl(palette.accent),
                          }))}
                          data-testid={`button-palette-${palette.id}`}
                        >
                          <div className="flex gap-1 mb-1">
                            <div className="w-4 h-4 rounded-full" style={{ backgroundColor: palette.primary }} />
                            <div className="w-4 h-4 rounded-full" style={{ backgroundColor: palette.accent }} />
                          </div>
                          <span className="text-xs">{palette.name}</span>
                        </button>
                      ))}
                      <button
                        type="button"
                        className={`p-3 rounded-md border-2 transition-all ${brandingForm.colorPalette === "custom" ? "border-primary ring-2 ring-primary/20" : "border-border hover:border-primary/50"}`}
                        onClick={() => setBrandingForm(prev => ({ ...prev, colorPalette: "custom" }))}
                        data-testid="button-palette-custom"
                      >
                        <div className="flex gap-1 mb-1">
                          <div className="w-4 h-4 rounded-full bg-gradient-to-r from-red-500 via-green-500 to-blue-500" />
                        </div>
                        <span className="text-xs">Custom</span>
                      </button>
                    </div>
                    
                    {brandingForm.colorPalette === "custom" && (
                      <div className="grid gap-4 md:grid-cols-2 pt-2">
                        <div className="space-y-2">
                          <Label htmlFor="primary-color">{t("partnerDashboard.primaryColor")}</Label>
                          <div className="flex items-center gap-3">
                            <input
                              type="color"
                              id="primary-color"
                              className="w-12 h-9 rounded-md border cursor-pointer"
                              value={brandingForm.primaryColor ? hslToHex(brandingForm.primaryColor) : "#3B82F6"}
                              onChange={(e) => setBrandingForm(prev => ({ 
                                ...prev, 
                                primaryColor: hexToHsl(e.target.value) 
                              }))}
                              data-testid="input-primary-color"
                            />
                            <div 
                              className="flex-1 h-9 rounded-md border flex items-center justify-center text-sm"
                              style={{ backgroundColor: brandingForm.primaryColor ? `hsl(${brandingForm.primaryColor})` : "hsl(var(--primary))" }}
                            >
                              <span className="px-2 py-1 bg-background/80 rounded text-xs">
                                {brandingForm.primaryColor || t("partnerDashboard.default")}
                              </span>
                            </div>
                          </div>
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="accent-color">{t("partnerDashboard.accentColor")}</Label>
                          <div className="flex items-center gap-3">
                            <input
                              type="color"
                              id="accent-color"
                              className="w-12 h-9 rounded-md border cursor-pointer"
                              value={brandingForm.accentColor ? hslToHex(brandingForm.accentColor) : "#10B981"}
                              onChange={(e) => setBrandingForm(prev => ({ 
                                ...prev, 
                                accentColor: hexToHsl(e.target.value) 
                              }))}
                              data-testid="input-accent-color"
                            />
                            <div 
                              className="flex-1 h-9 rounded-md border flex items-center justify-center text-sm"
                              style={{ backgroundColor: brandingForm.accentColor ? `hsl(${brandingForm.accentColor})` : "hsl(var(--accent))" }}
                            >
                              <span className="px-2 py-1 bg-background/80 rounded text-xs">
                                {brandingForm.accentColor || t("partnerDashboard.default")}
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Typography */}
                  <div className="space-y-4">
                    <h3 className="text-sm font-medium flex items-center gap-2">
                      <ALargeSmall className="w-4 h-4" />
                      Typography
                    </h3>
                    <div className="grid gap-4 md:grid-cols-2">
                      <div className="space-y-2">
                        <Label>Body Font</Label>
                        <div className="grid grid-cols-3 gap-2">
                          {[
                            { id: "inter", name: "Inter" },
                            { id: "roboto", name: "Roboto" },
                            { id: "poppins", name: "Poppins" },
                            { id: "open-sans", name: "Open Sans" },
                            { id: "lato", name: "Lato" },
                            { id: "montserrat", name: "Montserrat" },
                          ].map((font) => (
                            <button
                              key={font.id}
                              type="button"
                              className={`p-2 rounded-md border text-sm transition-all ${brandingForm.fontFamily === font.id ? "border-primary bg-primary/10" : "border-border hover:border-primary/50"}`}
                              onClick={() => setBrandingForm(prev => ({ ...prev, fontFamily: font.id as typeof prev.fontFamily }))}
                              data-testid={`button-font-${font.id}`}
                            >
                              {font.name}
                            </button>
                          ))}
                        </div>
                      </div>
                      <div className="space-y-2">
                        <Label>Heading Font</Label>
                        <div className="grid grid-cols-3 gap-2">
                          {[
                            { id: "playfair", name: "Playfair" },
                            { id: "merriweather", name: "Merriweather" },
                            { id: "lora", name: "Lora" },
                            { id: "crimson", name: "Crimson" },
                            { id: "source-serif", name: "Source Serif" },
                            { id: "same", name: "Same as Body" },
                          ].map((font) => (
                            <button
                              key={font.id}
                              type="button"
                              className={`p-2 rounded-md border text-sm transition-all ${brandingForm.headingFont === font.id ? "border-primary bg-primary/10" : "border-border hover:border-primary/50"}`}
                              onClick={() => setBrandingForm(prev => ({ ...prev, headingFont: font.id as typeof prev.headingFont }))}
                              data-testid={`button-heading-${font.id}`}
                            >
                              {font.name}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Button Styles */}
                  <div className="space-y-4">
                    <h3 className="text-sm font-medium flex items-center gap-2">
                      <Square className="w-4 h-4" />
                      Button Style
                    </h3>
                    <div className="grid gap-4 md:grid-cols-2">
                      <div className="space-y-2">
                        <Label>Shape</Label>
                        <div className="flex gap-2">
                          {[
                            { id: "rounded", name: "Rounded", radius: "rounded-md" },
                            { id: "pill", name: "Pill", radius: "rounded-full" },
                            { id: "square", name: "Square", radius: "rounded-none" },
                          ].map((shape) => (
                            <button
                              key={shape.id}
                              type="button"
                              className={`flex-1 p-2 border text-sm transition-all ${shape.radius} ${brandingForm.buttonShape === shape.id ? "border-primary bg-primary text-primary-foreground" : "border-border hover:border-primary/50"}`}
                              onClick={() => setBrandingForm(prev => ({ ...prev, buttonShape: shape.id as typeof prev.buttonShape }))}
                              data-testid={`button-shape-${shape.id}`}
                            >
                              {shape.name}
                            </button>
                          ))}
                        </div>
                      </div>
                      <div className="space-y-2">
                        <Label>Variant</Label>
                        <div className="flex gap-2">
                          {[
                            { id: "solid", name: "Solid" },
                            { id: "outline", name: "Outline" },
                            { id: "ghost", name: "Ghost" },
                          ].map((variant) => (
                            <Button
                              key={variant.id}
                              type="button"
                              variant={variant.id === "solid" ? "default" : variant.id as "outline" | "ghost"}
                              className={`flex-1 ${brandingForm.buttonVariant === variant.id ? "ring-2 ring-primary/50" : ""}`}
                              onClick={() => setBrandingForm(prev => ({ ...prev, buttonVariant: variant.id as typeof prev.buttonVariant }))}
                              data-testid={`button-variant-${variant.id}`}
                            >
                              {variant.name}
                            </Button>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Images */}
                  <div className="space-y-4">
                    <h3 className="text-sm font-medium flex items-center gap-2">
                      <Image className="w-4 h-4" />
                      {t("partnerDashboard.images")}
                    </h3>
                    <div className="space-y-4">
                      <div className="space-y-2">
                        <Label htmlFor="logo-upload">Logo</Label>
                        <div className="flex items-center gap-3">
                          <Input
                            id="logo-url"
                            type="url"
                            placeholder="https://example.com/logo.png"
                            value={brandingForm.logoUrl}
                            onChange={(e) => setBrandingForm(prev => ({ ...prev, logoUrl: e.target.value }))}
                            className="flex-1"
                            data-testid="input-logo-url"
                          />
                          <Label htmlFor="logo-file-input" className="cursor-pointer">
                            <Button
                              type="button"
                              variant="outline"
                              disabled={isUploadingLogo}
                              asChild
                            >
                              <span>
                                {isUploadingLogo ? (
                                  <Loader2 className="w-4 h-4 animate-spin" />
                                ) : (
                                  <Upload className="w-4 h-4" />
                                )}
                              </span>
                            </Button>
                          </Label>
                          <input
                            id="logo-file-input"
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={async (e) => {
                              const file = e.target.files?.[0];
                              if (!file || !partnerId) return;
                              
                              setIsUploadingLogo(true);
                              const formData = new FormData();
                              formData.append("logo", file);
                              
                              try {
                                const res = await fetch(`/api/dashboard/${partnerId}/upload-logo`, {
                                  method: "POST",
                                  headers: { Authorization: `Bearer ${token}` },
                                  body: formData,
                                });
                                if (res.ok) {
                                  const data = await res.json();
                                  setBrandingForm(prev => ({ ...prev, logoUrl: data.logoUrl }));
                                  toast({ title: "Logo uploaded successfully" });
                                } else {
                                  toast({ title: "Failed to upload logo", variant: "destructive" });
                                }
                              } catch {
                                toast({ title: "Upload error", variant: "destructive" });
                              } finally {
                                setIsUploadingLogo(false);
                              }
                            }}
                            data-testid="input-logo-file"
                          />
                        </div>
                        {brandingForm.logoUrl && (
                          <div className="mt-2 p-2 border rounded-md bg-muted/50">
                            <img 
                              src={brandingForm.logoUrl} 
                              alt="Logo preview" 
                              className="h-12 object-contain"
                              onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }}
                            />
                          </div>
                        )}
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="hero-image-url">{t("partnerDashboard.heroImageUrl")}</Label>
                        <Input
                          id="hero-image-url"
                          type="url"
                          placeholder="https://example.com/hero.jpg"
                          value={brandingForm.heroImageUrl}
                          onChange={(e) => setBrandingForm(prev => ({ ...prev, heroImageUrl: e.target.value }))}
                          data-testid="input-hero-image-url"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Welcome Text */}
                  <div className="space-y-2">
                    <Label htmlFor="welcome-text">{t("partnerDashboard.welcomeText")}</Label>
                    <Textarea
                      id="welcome-text"
                      placeholder={t("partnerDashboard.welcomeTextPlaceholder")}
                      value={brandingForm.welcomeText}
                      onChange={(e) => setBrandingForm(prev => ({ ...prev, welcomeText: e.target.value }))}
                      rows={3}
                      data-testid="input-welcome-text"
                    />
                  </div>

                  <Button 
                    type="submit" 
                    className="w-full" 
                    disabled={updateBrandingMutation.isPending}
                    data-testid="button-save-branding"
                  >
                    {updateBrandingMutation.isPending ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        {t("partnerDashboard.saving")}
                      </>
                    ) : (
                      <>
                        <Save className="w-4 h-4 mr-2" />
                        {t("partnerDashboard.saveBranding")}
                      </>
                    )}
                  </Button>
                </form>
              </DialogContent>
            </Dialog>
          </div>
        </div>

        {/* Current Branding Preview */}
        <Card>
          <CardContent className="pt-6">
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              <div className="space-y-1">
                <p className="text-sm font-medium">{t("partnerDashboard.taglineEnglish")}</p>
                <p className="text-sm text-muted-foreground">
                  {partnerInfo?.partner?.branding?.tagline_en || partnerInfo?.partner?.branding?.tagline || t("partnerDashboard.notSet")}
                </p>
              </div>
              <div className="space-y-1">
                <p className="text-sm font-medium">{t("partnerDashboard.primaryColor")}</p>
                <div className="flex items-center gap-2">
                  <div 
                    className="w-6 h-6 rounded-md border"
                    style={{ backgroundColor: partnerInfo?.partner?.branding?.primaryColor ? `hsl(${partnerInfo.partner.branding.primaryColor})` : "hsl(var(--primary))" }}
                  />
                  <span className="text-sm text-muted-foreground">
                    {partnerInfo?.partner?.branding?.primaryColor || t("partnerDashboard.default")}
                  </span>
                </div>
              </div>
              <div className="space-y-1">
                <p className="text-sm font-medium">{t("partnerDashboard.accentColor")}</p>
                <div className="flex items-center gap-2">
                  <div 
                    className="w-6 h-6 rounded-md border"
                    style={{ backgroundColor: partnerInfo?.partner?.branding?.accentColor ? `hsl(${partnerInfo.partner.branding.accentColor})` : "hsl(var(--accent))" }}
                  />
                  <span className="text-sm text-muted-foreground">
                    {partnerInfo?.partner?.branding?.accentColor || t("partnerDashboard.default")}
                  </span>
                </div>
              </div>
              <div className="space-y-1">
                <p className="text-sm font-medium">{t("partnerDashboard.logoUrl")}</p>
                <p className="text-sm text-muted-foreground truncate">
                  {partnerInfo?.partner?.branding?.logoUrl || t("partnerDashboard.notSet")}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Billing & Subscription Section */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-xl font-semibold flex items-center gap-2">
              <CreditCard className="w-5 h-5" />
              Billing & Subscription
            </h2>
            <p className="text-sm text-muted-foreground">Manage your plan and payment settings</p>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          {/* Current Plan */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium flex items-center gap-2">
                <Crown className="w-4 h-4 text-yellow-500" />
                Current Plan
              </CardTitle>
            </CardHeader>
            <CardContent>
              {isLoadingSubscription ? (
                <Skeleton className="h-8 w-24" />
              ) : (
                <div className="space-y-2">
                  <p className="text-2xl font-bold capitalize">
                    {subscriptionData?.subscription?.planDetails?.name || subscriptionData?.subscription?.plan || "Starter"}
                  </p>
                  <Badge variant={subscriptionData?.subscription?.status === "active" ? "success" : subscriptionData?.subscription?.status === "trial" ? "default" : "secondary"}>
                    {subscriptionData?.subscription?.status === "trial" ? "Trial" : subscriptionData?.subscription?.status === "active" ? "Active" : "Inactive"}
                  </Badge>
                  {subscriptionData?.subscription?.status === "trial" && subscriptionData?.subscription?.daysRemaining !== null && (
                    <p className="text-xs text-muted-foreground">
                      {subscriptionData.subscription.daysRemaining} days remaining
                    </p>
                  )}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Usage */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">Usage</CardTitle>
            </CardHeader>
            <CardContent>
              {isLoadingSubscription ? (
                <div className="space-y-2">
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-full" />
                </div>
              ) : (
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">QR Codes</span>
                    <span>{subscriptionData?.subscription?.usage?.qrCodes || 0} / {subscriptionData?.subscription?.limits?.qrCodes || 5}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Categories</span>
                    <span>{subscriptionData?.subscription?.usage?.categories || 0} / {subscriptionData?.subscription?.limits?.categories || 3}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Team Members</span>
                    <span>{subscriptionData?.subscription?.usage?.teamMembers || 0} / {subscriptionData?.subscription?.limits?.teamMembers || 2}</span>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Upgrade */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium flex items-center gap-2">
                <ArrowUpCircle className="w-4 h-4 text-primary" />
                Upgrade Plan
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground mb-3">
                Get more QR codes, team members, and advanced analytics.
              </p>
              <Button 
                className="w-full" 
                data-testid="button-upgrade-plan"
                onClick={() => toast({ title: "Coming Soon", description: "Payment integration will be available soon." })}
              >
                <Crown className="w-4 h-4 mr-2" />
                View Plans
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Available Plans */}
        {plansData?.plans && plansData.plans.length > 0 && (
          <div className="grid gap-4 md:grid-cols-3">
            {plansData.plans.map((plan) => (
              <Card 
                key={plan.id} 
                className={subscriptionData?.subscription?.plan === plan.id ? "border-primary" : ""}
              >
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg">{plan.name}</CardTitle>
                    {subscriptionData?.subscription?.plan === plan.id && (
                      <Badge variant="default">Current</Badge>
                    )}
                  </div>
                  <CardDescription>
                    <span className="text-2xl font-bold">${plan.price}</span>
                    <span className="text-muted-foreground">/{plan.billingPeriod}</span>
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  <ul className="space-y-2 text-sm">
                    {plan.features?.slice(0, 4).map((feature, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <CheckCircle className="w-4 h-4 text-green-500 mt-0.5 flex-shrink-0" />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                  {subscriptionData?.subscription?.plan !== plan.id && (
                    <Button 
                      variant="outline" 
                      className="w-full"
                      onClick={() => toast({ title: "Coming Soon", description: "Payment integration will be available soon." })}
                      data-testid={`button-select-plan-${plan.id}`}
                    >
                      {plan.price > (subscriptionData?.subscription?.planDetails?.price || 0) ? "Upgrade" : "Select"}
                    </Button>
                  )}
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
          subdomain={partnerInfo?.partner?.subdomain}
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
