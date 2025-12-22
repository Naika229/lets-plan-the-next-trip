/**
 * Partner Onboarding Wizard
 * 
 * A step-by-step guided onboarding flow for new partners to:
 * 1. Upload their branding (logo, colors, tagline)
 * 2. Generate their first QR code
 * 3. Preview their partner page
 * 4. Complete setup and go live
 */

import { useState, useEffect } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { queryClient } from "@/lib/queryClient";
import {
  CheckCircle2,
  Circle,
  Palette,
  QrCode,
  Eye,
  Rocket,
  ArrowRight,
  ArrowLeft,
  Loader2,
  ExternalLink,
  Download,
  Sparkles,
} from "lucide-react";

interface OnboardingWizardProps {
  partnerId: string;
  token: string;
  partnerName: string;
  subdomain: string;
  onComplete: () => void;
}

interface OnboardingData {
  onboardingStatus: {
    qrPrinted: boolean;
    brandingUploaded: boolean;
    firstPlanCreated: boolean;
    welcomeEmailSent: boolean;
    setupCompleted: boolean;
  };
  branding: {
    primaryColor?: string;
    accentColor?: string;
    logoUrl?: string;
    heroImageUrl?: string;
    // Bilingual fields
    tagline_en?: string;
    tagline_es?: string;
    welcomeText_en?: string;
    welcomeText_es?: string;
    // Legacy (for backward compatibility)
    welcomeText?: string;
    tagline?: string;
  };
  subdomain: string;
  name: string;
  hasQrCodes: boolean;
  previewUrl: string;
  completionPercentage: number;
}

const STEPS = [
  { id: 1, title: "Branding", icon: Palette, description: "Customize your page" },
  { id: 2, title: "QR Code", icon: QrCode, description: "Create your first code" },
  { id: 3, title: "Preview", icon: Eye, description: "Review your page" },
  { id: 4, title: "Activate", icon: Rocket, description: "Go live!" },
];

export default function OnboardingWizard({ 
  partnerId, 
  token, 
  partnerName, 
  subdomain,
  onComplete 
}: OnboardingWizardProps) {
  const { toast } = useToast();
  const [currentStep, setCurrentStep] = useState(1);
  
  // Branding form state
  const [logoUrl, setLogoUrl] = useState("");
  const [primaryColor, setPrimaryColor] = useState("#3B82F6");
  const [accentColor, setAccentColor] = useState("#10B981");
  // Bilingual fields - English and Spanish
  const [taglineEn, setTaglineEn] = useState("");
  const [taglineEs, setTaglineEs] = useState("");
  const [welcomeTextEn, setWelcomeTextEn] = useState("");
  const [welcomeTextEs, setWelcomeTextEs] = useState("");
  // Language preview toggle
  const [previewLang, setPreviewLang] = useState<"en" | "es">("en");
  
  // QR form state
  const [qrLabel, setQrLabel] = useState("Front Desk Display");
  const [generatedQR, setGeneratedQR] = useState<{ imagePath: string; qrUrl: string } | null>(null);

  // Fetch onboarding status
  const { data: onboardingData, refetch: refetchOnboarding } = useQuery<OnboardingData>({
    queryKey: ["/api/dashboard", partnerId, "onboarding"],
    queryFn: async () => {
      const res = await fetch(`/api/dashboard/${partnerId}/onboarding`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error("Failed to fetch onboarding status");
      return res.json();
    },
  });

  // Initialize form with existing branding when data loads
  useEffect(() => {
    if (onboardingData?.branding) {
      const b = onboardingData.branding;
      if (b.logoUrl) setLogoUrl(b.logoUrl);
      // Load bilingual fields
      if (b.tagline_en) setTaglineEn(b.tagline_en);
      if (b.tagline_es) setTaglineEs(b.tagline_es);
      if (b.welcomeText_en) setWelcomeTextEn(b.welcomeText_en);
      if (b.welcomeText_es) setWelcomeTextEs(b.welcomeText_es);
      // Legacy fallback
      if (!b.tagline_en && b.tagline) setTaglineEn(b.tagline);
      if (!b.welcomeText_en && b.welcomeText) setWelcomeTextEn(b.welcomeText);
    }
    // Also check if they already have QR codes to skip to later step
    if (onboardingData?.hasQrCodes && currentStep === 2) {
      setCurrentStep(3);
    }
  }, [onboardingData]);

  // Save branding mutation
  const saveBrandingMutation = useMutation({
    mutationFn: async (data: { 
      logoUrl?: string; 
      primaryColor?: string; 
      accentColor?: string;
      tagline_en?: string;
      tagline_es?: string;
      welcomeText_en?: string;
      welcomeText_es?: string;
    }) => {
      const res = await fetch(`/api/dashboard/${partnerId}/branding`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Failed to save branding");
      return res.json();
    },
    onSuccess: () => {
      toast({ title: "Branding Saved", description: "Your brand settings have been updated" });
      refetchOnboarding();
      setCurrentStep(2);
    },
    onError: () => {
      toast({ title: "Error", description: "Could not save branding", variant: "destructive" });
    },
  });

  // Generate QR mutation
  const generateQRMutation = useMutation({
    mutationFn: async (data: { label: string; qrType: string }) => {
      const res = await fetch(`/api/dashboard/${partnerId}/generate-qr`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Failed to generate QR");
      return res.json();
    },
    onSuccess: (data) => {
      setGeneratedQR({ imagePath: data.imagePath, qrUrl: data.qrUrl });
      toast({ title: "QR Code Created", description: "Your first QR code is ready!" });
      refetchOnboarding();
      queryClient.invalidateQueries({ queryKey: ["/api/dashboard", partnerId, "qr-codes"] });
    },
    onError: () => {
      toast({ title: "Error", description: "Could not generate QR code", variant: "destructive" });
    },
  });

  // Mark setup complete mutation
  const completeSetupMutation = useMutation({
    mutationFn: async () => {
      const res = await fetch(`/api/dashboard/${partnerId}/onboarding/update`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ setupCompleted: true, firstPlanCreated: true }),
      });
      if (!res.ok) throw new Error("Failed to complete setup");
      return res.json();
    },
    onSuccess: () => {
      toast({ 
        title: "Setup Complete!", 
        description: "Your partner page is now live. Welcome aboard!" 
      });
      refetchOnboarding();
      onComplete();
    },
    onError: () => {
      toast({ title: "Error", description: "Could not complete setup", variant: "destructive" });
    },
  });

  const handleSaveBranding = () => {
    saveBrandingMutation.mutate({
      logoUrl: logoUrl || undefined,
      primaryColor: hexToHsl(primaryColor),
      accentColor: hexToHsl(accentColor),
      // Save bilingual fields
      tagline_en: taglineEn || undefined,
      tagline_es: taglineEs || undefined,
      welcomeText_en: welcomeTextEn || undefined,
      welcomeText_es: welcomeTextEs || undefined,
    });
  };

  const handleGenerateQR = () => {
    if (!qrLabel.trim()) {
      toast({ title: "Label Required", description: "Please enter a name for your QR code", variant: "destructive" });
      return;
    }
    generateQRMutation.mutate({ label: qrLabel, qrType: "general" });
  };

  const handleDownloadQR = () => {
    if (generatedQR?.imagePath) {
      const link = document.createElement("a");
      link.href = generatedQR.imagePath;
      link.download = `qr_${subdomain}_onboarding.png`;
      link.click();
    }
  };

  const handleCompleteSetup = () => {
    completeSetupMutation.mutate();
  };

  // Convert hex color to HSL format for CSS variables
  function hexToHsl(hex: string): string {
    const r = parseInt(hex.slice(1, 3), 16) / 255;
    const g = parseInt(hex.slice(3, 5), 16) / 255;
    const b = parseInt(hex.slice(5, 7), 16) / 255;
    
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    let h = 0;
    let s = 0;
    const l = (max + min) / 2;
    
    if (max !== min) {
      const d = max - min;
      s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
      switch (max) {
        case r: h = ((g - b) / d + (g < b ? 6 : 0)) / 6; break;
        case g: h = ((b - r) / d + 2) / 6; break;
        case b: h = ((r - g) / d + 4) / 6; break;
      }
    }
    
    return `${Math.round(h * 360)} ${Math.round(s * 100)}% ${Math.round(l * 100)}%`;
  }

  const completionPercentage = onboardingData?.completionPercentage || 0;
  const status = onboardingData?.onboardingStatus;

  return (
    <div className="max-w-3xl mx-auto">
      {/* Progress Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between gap-4 mb-2">
          <h2 className="text-2xl font-bold">Welcome, {partnerName}!</h2>
          <Badge variant="secondary">{completionPercentage}% Complete</Badge>
        </div>
        <p className="text-muted-foreground mb-4">
          Let&apos;s get your partner page set up in just a few minutes.
        </p>
        <Progress value={completionPercentage} className="h-2" />
      </div>

      {/* Step Indicators */}
      <div className="flex items-center justify-between mb-8">
        {STEPS.map((step, index) => {
          const Icon = step.icon;
          const isCompleted = currentStep > step.id;
          const isCurrent = currentStep === step.id;
          
          return (
            <div key={step.id} className="flex items-center">
              <div 
                className={`flex flex-col items-center ${isCurrent ? "" : "opacity-60"}`}
                data-testid={`step-${step.id}`}
              >
                <div className={`
                  w-10 h-10 rounded-full flex items-center justify-center mb-1
                  ${isCompleted ? "bg-primary text-primary-foreground" : 
                    isCurrent ? "bg-primary/10 text-primary border-2 border-primary" : 
                    "bg-muted text-muted-foreground"}
                `}>
                  {isCompleted ? <CheckCircle2 className="w-5 h-5" /> : <Icon className="w-5 h-5" />}
                </div>
                <span className="text-xs font-medium">{step.title}</span>
              </div>
              {index < STEPS.length - 1 && (
                <div className={`w-12 h-0.5 mx-2 ${isCompleted ? "bg-primary" : "bg-muted"}`} />
              )}
            </div>
          );
        })}
      </div>

      {/* Step Content */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            {currentStep === 1 && <><Palette className="w-5 h-5" /> Customize Your Branding</>}
            {currentStep === 2 && <><QrCode className="w-5 h-5" /> Create Your First QR Code</>}
            {currentStep === 3 && <><Eye className="w-5 h-5" /> Preview Your Partner Page</>}
            {currentStep === 4 && <><Rocket className="w-5 h-5" /> Activate Your Account</>}
          </CardTitle>
          <CardDescription>
            {currentStep === 1 && "Add your logo and brand colors to personalize your page"}
            {currentStep === 2 && "Generate a QR code to put on your marketing materials"}
            {currentStep === 3 && "See how your branded page looks to visitors"}
            {currentStep === 4 && "Complete setup and start tracking visitors"}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Step 1: Branding */}
          {currentStep === 1 && (
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="logo-url">Logo URL (optional)</Label>
                <Input
                  id="logo-url"
                  placeholder="https://yourdomain.com/logo.png"
                  value={logoUrl}
                  onChange={(e) => setLogoUrl(e.target.value)}
                  data-testid="input-logo-url"
                />
                <p className="text-xs text-muted-foreground">
                  Paste a direct link to your logo image (PNG or JPG recommended)
                </p>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="primary-color">Primary Color</Label>
                  <div className="flex gap-2">
                    <input
                      type="color"
                      id="primary-color"
                      value={primaryColor}
                      onChange={(e) => setPrimaryColor(e.target.value)}
                      className="w-12 h-9 rounded-md border cursor-pointer"
                      data-testid="input-primary-color"
                    />
                    <Input
                      value={primaryColor}
                      onChange={(e) => setPrimaryColor(e.target.value)}
                      className="font-mono"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="accent-color">Accent Color</Label>
                  <div className="flex gap-2">
                    <input
                      type="color"
                      id="accent-color"
                      value={accentColor}
                      onChange={(e) => setAccentColor(e.target.value)}
                      className="w-12 h-9 rounded-md border cursor-pointer"
                      data-testid="input-accent-color"
                    />
                    <Input
                      value={accentColor}
                      onChange={(e) => setAccentColor(e.target.value)}
                      className="font-mono"
                    />
                  </div>
                </div>
              </div>
              
              {/* Bilingual Content Section */}
              <div className="border rounded-lg p-4 space-y-4">
                <div className="flex items-center justify-between">
                  <h4 className="font-medium">Text Content (Bilingual)</h4>
                  <div className="flex items-center gap-1 p-1 rounded-md bg-muted">
                    <Button
                      size="sm"
                      variant={previewLang === "en" ? "default" : "ghost"}
                      onClick={() => setPreviewLang("en")}
                      className="h-7 px-3 text-xs"
                      type="button"
                      data-testid="button-lang-en"
                    >
                      EN
                    </Button>
                    <Button
                      size="sm"
                      variant={previewLang === "es" ? "default" : "ghost"}
                      onClick={() => setPreviewLang("es")}
                      className="h-7 px-3 text-xs"
                      type="button"
                      data-testid="button-lang-es"
                    >
                      ES
                    </Button>
                    {/* HOW TO ADD MORE LANGUAGES: Add buttons for FR, PT, etc. */}
                  </div>
                </div>
                
                {/* English Fields */}
                {previewLang === "en" && (
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="tagline-en">Tagline (English)</Label>
                      <Input
                        id="tagline-en"
                        placeholder="e.g., Your Gateway to Paradise"
                        value={taglineEn}
                        onChange={(e) => setTaglineEn(e.target.value)}
                        data-testid="input-tagline-en"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="welcome-text-en">Welcome Message (English)</Label>
                      <Textarea
                        id="welcome-text-en"
                        placeholder="Welcome to our partner portal! We're excited to help you plan your trip..."
                        value={welcomeTextEn}
                        onChange={(e) => setWelcomeTextEn(e.target.value)}
                        rows={3}
                        data-testid="input-welcome-text-en"
                      />
                    </div>
                  </div>
                )}
                
                {/* Spanish Fields */}
                {previewLang === "es" && (
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="tagline-es">Tagline (Espanol)</Label>
                      <Input
                        id="tagline-es"
                        placeholder="ej., Tu Puerta al Paraiso"
                        value={taglineEs}
                        onChange={(e) => setTaglineEs(e.target.value)}
                        data-testid="input-tagline-es"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="welcome-text-es">Welcome Message (Espanol)</Label>
                      <Textarea
                        id="welcome-text-es"
                        placeholder="Bienvenidos a nuestro portal de socios! Estamos emocionados de ayudarle a planificar su viaje..."
                        value={welcomeTextEs}
                        onChange={(e) => setWelcomeTextEs(e.target.value)}
                        rows={3}
                        data-testid="input-welcome-text-es"
                      />
                    </div>
                  </div>
                )}
                
                {/* HOW TO ADD MORE LANGUAGES:
                {previewLang === "fr" && (
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="tagline-fr">Tagline (Francais)</Label>
                      <Input id="tagline-fr" ... />
                    </div>
                  </div>
                )}
                */}
                
                <p className="text-xs text-muted-foreground">
                  Toggle between EN/ES to enter content in both languages
                </p>
              </div>

              <div className="flex justify-end gap-2 pt-4">
                <Button 
                  onClick={handleSaveBranding}
                  disabled={saveBrandingMutation.isPending}
                  data-testid="button-save-branding"
                >
                  {saveBrandingMutation.isPending ? (
                    <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Saving...</>
                  ) : (
                    <>Save & Continue <ArrowRight className="w-4 h-4 ml-2" /></>
                  )}
                </Button>
              </div>
            </div>
          )}

          {/* Step 2: QR Code */}
          {currentStep === 2 && (
            <div className="space-y-4">
              {!generatedQR && !onboardingData?.hasQrCodes ? (
                <>
                  <div className="bg-muted/50 rounded-lg p-4 space-y-3">
                    <h4 className="font-medium">Why QR Codes?</h4>
                    <ul className="text-sm text-muted-foreground space-y-1">
                      <li>Track exactly where your visitors come from</li>
                      <li>Put them on brochures, business cards, or displays</li>
                      <li>See real-time scan analytics in your dashboard</li>
                    </ul>
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="qr-label">QR Code Name</Label>
                    <Input
                      id="qr-label"
                      placeholder="e.g., Lobby Display, Brochure Insert"
                      value={qrLabel}
                      onChange={(e) => setQrLabel(e.target.value)}
                      data-testid="input-onboard-qr-label"
                    />
                    <p className="text-xs text-muted-foreground">
                      This helps you identify where this QR code is used
                    </p>
                  </div>

                  <div className="flex justify-between gap-2 pt-4">
                    <Button variant="ghost" onClick={() => setCurrentStep(1)}>
                      <ArrowLeft className="w-4 h-4 mr-2" /> Back
                    </Button>
                    <Button 
                      onClick={handleGenerateQR}
                      disabled={generateQRMutation.isPending}
                      data-testid="button-generate-first-qr"
                    >
                      {generateQRMutation.isPending ? (
                        <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Generating...</>
                      ) : (
                        <>Generate QR Code <QrCode className="w-4 h-4 ml-2" /></>
                      )}
                    </Button>
                  </div>
                </>
              ) : (
                <>
                  <div className="text-center space-y-4">
                    <div className="inline-flex items-center justify-center w-16 h-16 bg-primary/10 rounded-full">
                      <CheckCircle2 className="w-8 h-8 text-primary" />
                    </div>
                    <h4 className="text-lg font-medium">Your QR Code is Ready!</h4>
                    
                    {generatedQR?.imagePath && (
                      <div className="flex flex-col items-center gap-4">
                        <img 
                          src={generatedQR.imagePath} 
                          alt="Generated QR Code" 
                          className="w-48 h-48 rounded-lg border"
                          data-testid="img-generated-qr"
                        />
                        <Button variant="outline" onClick={handleDownloadQR} data-testid="button-download-onboard-qr">
                          <Download className="w-4 h-4 mr-2" /> Download PNG
                        </Button>
                      </div>
                    )}
                  </div>

                  <div className="flex justify-between gap-2 pt-4">
                    <Button variant="ghost" onClick={() => setCurrentStep(1)}>
                      <ArrowLeft className="w-4 h-4 mr-2" /> Back
                    </Button>
                    <Button onClick={() => setCurrentStep(3)} data-testid="button-continue-to-preview">
                      Continue to Preview <ArrowRight className="w-4 h-4 ml-2" />
                    </Button>
                  </div>
                </>
              )}
            </div>
          )}

          {/* Step 3: Preview */}
          {currentStep === 3 && (
            <div className="space-y-4">
              <div className="bg-muted/50 rounded-lg p-6 text-center space-y-4">
                <h4 className="font-medium">Your Partner Page</h4>
                <p className="text-sm text-muted-foreground">
                  This is how visitors will see your branded trip planning page:
                </p>
                
                <div className="bg-background rounded-lg border p-4">
                  <code className="text-sm">planthenexttrip.com/partner/{subdomain}</code>
                </div>
                
                <Button 
                  variant="outline"
                  onClick={() => window.open(`/partner/${subdomain}`, "_blank")}
                  data-testid="button-preview-page"
                >
                  <Eye className="w-4 h-4 mr-2" /> Open Preview <ExternalLink className="w-3 h-3 ml-2" />
                </Button>
              </div>

              <div className="space-y-2 text-sm">
                <h5 className="font-medium">What visitors will see:</h5>
                <ul className="text-muted-foreground space-y-1">
                  <li>Your custom branding and colors</li>
                  <li>Full trip planning functionality</li>
                  <li>All visits tracked in your analytics dashboard</li>
                </ul>
              </div>

              <div className="flex justify-between gap-2 pt-4">
                <Button variant="ghost" onClick={() => setCurrentStep(2)}>
                  <ArrowLeft className="w-4 h-4 mr-2" /> Back
                </Button>
                <Button onClick={() => setCurrentStep(4)} data-testid="button-continue-to-activate">
                  Continue <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </div>
            </div>
          )}

          {/* Step 4: Activate */}
          {currentStep === 4 && (
            <div className="space-y-6 text-center">
              <div className="inline-flex items-center justify-center w-20 h-20 bg-primary/10 rounded-full">
                <Sparkles className="w-10 h-10 text-primary" />
              </div>
              
              <div className="space-y-2">
                <h3 className="text-xl font-semibold">You're All Set!</h3>
                <p className="text-muted-foreground">
                  Your partner page is ready to go live. Click the button below to activate your account and start tracking visitors.
                </p>
              </div>

              <div className="bg-muted/50 rounded-lg p-4 text-left space-y-3">
                <h4 className="font-medium">What happens next:</h4>
                <ul className="text-sm text-muted-foreground space-y-2">
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
                    <span>Your partner page goes live immediately</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
                    <span>Start sharing your QR codes with guests</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
                    <span>Track all visits and scans in your dashboard</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
                    <span>Generate more QR codes anytime</span>
                  </li>
                </ul>
              </div>

              <div className="flex justify-between gap-2 pt-4">
                <Button variant="ghost" onClick={() => setCurrentStep(3)}>
                  <ArrowLeft className="w-4 h-4 mr-2" /> Back
                </Button>
                <Button 
                  size="lg"
                  onClick={handleCompleteSetup}
                  disabled={completeSetupMutation.isPending}
                  data-testid="button-activate-account"
                >
                  {completeSetupMutation.isPending ? (
                    <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Activating...</>
                  ) : (
                    <><Rocket className="w-4 h-4 mr-2" /> Activate My Account</>
                  )}
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
