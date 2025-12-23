import { useState, useEffect } from "react";
import { useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { useLanguage } from "@/contexts/LanguageContext";
import {
  Building2,
  Palette,
  Sparkles,
  Settings,
  CheckCircle2,
  Circle,
  ArrowRight,
  ArrowLeft,
  Loader2,
  Upload,
  Globe,
  Users,
  MapPin,
  Plane,
  Hotel,
  Calendar,
  GraduationCap,
  Building,
  Check,
  Pencil,
} from "lucide-react";

const STORAGE_KEY = "tenant-onboarding-wizard";

interface WizardData {
  step1: {
    orgName: string;
    industry: string;
    contactEmail: string;
  };
  step2: {
    logoUrl: string;
    primaryColor: string;
    accentColor: string;
  };
  step3: {
    experienceName: string;
    experienceDescription: string;
    defaultLanguage: "en" | "es";
    importSamples: boolean;
  };
  step4: {
    subdomain: string;
    customDomain: string;
    roleAccess: boolean;
    multiLocation: boolean;
  };
  currentStep: number;
}

const defaultData: WizardData = {
  step1: { orgName: "", industry: "", contactEmail: "" },
  step2: { logoUrl: "", primaryColor: "#3B82F6", accentColor: "#10B981" },
  step3: { experienceName: "", experienceDescription: "", defaultLanguage: "en", importSamples: false },
  step4: { subdomain: "", customDomain: "", roleAccess: true, multiLocation: false },
  currentStep: 1,
};

interface TenantOnboardingWizardProps {
  onComplete?: (data: WizardData) => void;
  partnerId?: string;
  token?: string;
}

const STEPS = [
  { id: 1, icon: Building2, key: "step1" },
  { id: 2, icon: Palette, key: "step2" },
  { id: 3, icon: Sparkles, key: "step3" },
  { id: 4, icon: Settings, key: "step4" },
  { id: 5, icon: CheckCircle2, key: "step5" },
];

const INDUSTRY_ICONS: Record<string, typeof Plane> = {
  airport: Plane,
  hotel: Hotel,
  event: Calendar,
  school: GraduationCap,
  city: Building,
};

export default function TenantOnboardingWizard({ 
  onComplete, 
  partnerId, 
  token 
}: TenantOnboardingWizardProps) {
  const { t } = useLanguage();
  const { toast } = useToast();
  const [data, setData] = useState<WizardData>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return JSON.parse(saved);
    } catch {}
    return defaultData;
  });

  const currentStep = data.currentStep;

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  }, [data]);

  const updateStep1 = (field: keyof WizardData["step1"], value: string) => {
    setData(prev => ({ ...prev, step1: { ...prev.step1, [field]: value } }));
  };

  const updateStep2 = (field: keyof WizardData["step2"], value: string) => {
    setData(prev => ({ ...prev, step2: { ...prev.step2, [field]: value } }));
  };

  const updateStep3 = (field: keyof WizardData["step3"], value: string | boolean) => {
    setData(prev => ({ ...prev, step3: { ...prev.step3, [field]: value } }));
  };

  const updateStep4 = (field: keyof WizardData["step4"], value: string | boolean) => {
    setData(prev => ({ ...prev, step4: { ...prev.step4, [field]: value } }));
  };

  const goToStep = (step: number) => {
    setData(prev => ({ ...prev, currentStep: step }));
  };

  const nextStep = () => {
    if (currentStep < 5) {
      setData(prev => ({ ...prev, currentStep: prev.currentStep + 1 }));
    }
  };

  const prevStep = () => {
    if (currentStep > 1) {
      setData(prev => ({ ...prev, currentStep: prev.currentStep - 1 }));
    }
  };

  const publishMutation = useMutation({
    mutationFn: async () => {
      if (partnerId && token) {
        const res = await fetch(`/api/dashboard/${partnerId}/tenant-setup`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(data),
        });
        if (!res.ok) throw new Error("Failed to publish tenant");
        return res.json();
      }
      await new Promise(r => setTimeout(r, 1500));
      return { success: true };
    },
    onSuccess: () => {
      toast({ 
        title: t("wizard.step5.published"), 
        description: t("wizard.step5.publishedDesc") 
      });
      localStorage.removeItem(STORAGE_KEY);
      onComplete?.(data);
    },
    onError: () => {
      toast({ 
        title: t("wizard.errors.title"), 
        description: t("wizard.errors.publishFailed"), 
        variant: "destructive" 
      });
    },
  });

  const saveProgress = () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    toast({ title: t("wizard.progressSaved") });
  };

  const validateStep = (step: number): boolean => {
    switch (step) {
      case 1:
        return Boolean(data.step1.orgName && data.step1.industry && data.step1.contactEmail);
      case 2:
        return Boolean(data.step2.primaryColor && data.step2.accentColor);
      case 3:
        return Boolean(data.step3.experienceName);
      case 4:
        return Boolean(data.step4.subdomain);
      default:
        return true;
    }
  };

  const progress = (currentStep / 5) * 100;

  const renderStepIndicator = () => (
    <div className="flex items-center justify-center gap-2 mb-8">
      {STEPS.map((step, index) => {
        const Icon = step.icon;
        const isCompleted = currentStep > step.id;
        const isCurrent = currentStep === step.id;
        
        return (
          <div key={step.id} className="flex items-center">
            <button
              onClick={() => isCompleted && goToStep(step.id)}
              className={`flex items-center justify-center w-10 h-10 rounded-full border-2 transition-colors ${
                isCompleted 
                  ? "bg-primary border-primary text-primary-foreground cursor-pointer" 
                  : isCurrent 
                    ? "border-primary text-primary" 
                    : "border-muted-foreground/30 text-muted-foreground"
              }`}
              disabled={!isCompleted}
              data-testid={`wizard-step-indicator-${step.id}`}
            >
              {isCompleted ? <Check className="w-5 h-5" /> : <Icon className="w-5 h-5" />}
            </button>
            {index < STEPS.length - 1 && (
              <div className={`w-8 h-0.5 mx-1 ${currentStep > step.id ? "bg-primary" : "bg-muted-foreground/30"}`} />
            )}
          </div>
        );
      })}
    </div>
  );

  const renderStep1 = () => (
    <div className="space-y-6">
      <div className="space-y-2">
        <Label htmlFor="orgName">{t("wizard.step1.orgName")}</Label>
        <Input
          id="orgName"
          value={data.step1.orgName}
          onChange={(e) => updateStep1("orgName", e.target.value)}
          placeholder={t("wizard.step1.orgNamePlaceholder")}
          data-testid="input-org-name"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="industry">{t("wizard.step1.industry")}</Label>
        <Select value={data.step1.industry} onValueChange={(v) => updateStep1("industry", v)}>
          <SelectTrigger data-testid="select-industry">
            <SelectValue placeholder={t("wizard.step1.industryPlaceholder")} />
          </SelectTrigger>
          <SelectContent>
            {["airport", "hotel", "event", "school", "city"].map((ind) => {
              const Icon = INDUSTRY_ICONS[ind];
              return (
                <SelectItem key={ind} value={ind} data-testid={`option-industry-${ind}`}>
                  <div className="flex items-center gap-2">
                    <Icon className="w-4 h-4" />
                    {t(`wizard.step1.industries.${ind}`)}
                  </div>
                </SelectItem>
              );
            })}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label htmlFor="contactEmail">{t("wizard.step1.contactEmail")}</Label>
        <Input
          id="contactEmail"
          type="email"
          value={data.step1.contactEmail}
          onChange={(e) => updateStep1("contactEmail", e.target.value)}
          placeholder={t("wizard.step1.contactEmailPlaceholder")}
          data-testid="input-contact-email"
        />
      </div>
    </div>
  );

  const renderStep2 = () => (
    <div className="space-y-6">
      <div className="space-y-2">
        <Label>{t("wizard.step2.uploadLogo")}</Label>
        <div 
          className="border-2 border-dashed rounded-md p-8 text-center hover-elevate cursor-pointer"
          data-testid="dropzone-logo"
        >
          <Upload className="w-10 h-10 mx-auto text-muted-foreground mb-2" />
          <p className="text-sm text-muted-foreground">{t("wizard.step2.dragDrop")}</p>
          <p className="text-xs text-muted-foreground mt-1">{t("wizard.step2.supportedFormats")}</p>
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="logoUrl">{t("wizard.step2.logoUrl")}</Label>
        <Input
          id="logoUrl"
          value={data.step2.logoUrl}
          onChange={(e) => updateStep2("logoUrl", e.target.value)}
          placeholder={t("wizard.step2.logoUrlPlaceholder")}
          data-testid="input-logo-url"
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="primaryColor">{t("wizard.step2.primaryColor")}</Label>
          <div className="flex gap-2">
            <Input
              id="primaryColor"
              type="color"
              value={data.step2.primaryColor}
              onChange={(e) => updateStep2("primaryColor", e.target.value)}
              className="w-12 h-10 p-1 cursor-pointer"
              data-testid="input-primary-color"
            />
            <Input
              value={data.step2.primaryColor}
              onChange={(e) => updateStep2("primaryColor", e.target.value)}
              className="flex-1"
              data-testid="input-primary-color-hex"
            />
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="accentColor">{t("wizard.step2.accentColor")}</Label>
          <div className="flex gap-2">
            <Input
              id="accentColor"
              type="color"
              value={data.step2.accentColor}
              onChange={(e) => updateStep2("accentColor", e.target.value)}
              className="w-12 h-10 p-1 cursor-pointer"
              data-testid="input-accent-color"
            />
            <Input
              value={data.step2.accentColor}
              onChange={(e) => updateStep2("accentColor", e.target.value)}
              className="flex-1"
              data-testid="input-accent-color-hex"
            />
          </div>
        </div>
      </div>

      <Card className="mt-4">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm">{t("wizard.step2.previewTheme")}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-4">
            {data.step2.logoUrl && (
              <img src={data.step2.logoUrl} alt="Logo" className="w-12 h-12 object-contain rounded" data-testid="img-preview-logo" />
            )}
            <div className="flex gap-2">
              <div 
                className="w-8 h-8 rounded-full border" 
                style={{ backgroundColor: data.step2.primaryColor }}
                title={t("wizard.step2.primary")}
                data-testid="swatch-primary-color"
              />
              <div 
                className="w-8 h-8 rounded-full border" 
                style={{ backgroundColor: data.step2.accentColor }}
                title={t("wizard.step2.accent")}
                data-testid="swatch-accent-color"
              />
            </div>
            <Button size="sm" style={{ backgroundColor: data.step2.primaryColor }} data-testid="button-theme-preview">
              {t("preview.primaryButton")}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );

  const renderStep3 = () => (
    <div className="space-y-6">
      <div className="space-y-2">
        <Label htmlFor="experienceName">{t("wizard.step3.experienceName")}</Label>
        <Input
          id="experienceName"
          value={data.step3.experienceName}
          onChange={(e) => updateStep3("experienceName", e.target.value)}
          placeholder={t("wizard.step3.experienceNamePlaceholder")}
          data-testid="input-experience-name"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="experienceDescription">{t("wizard.step3.experienceDescription")}</Label>
        <Textarea
          id="experienceDescription"
          value={data.step3.experienceDescription}
          onChange={(e) => updateStep3("experienceDescription", e.target.value)}
          placeholder={t("wizard.step3.experienceDescPlaceholder")}
          rows={3}
          data-testid="input-experience-description"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="defaultLanguage">{t("wizard.step3.defaultLanguage")}</Label>
        <Select 
          value={data.step3.defaultLanguage} 
          onValueChange={(v: "en" | "es") => updateStep3("defaultLanguage", v)}
        >
          <SelectTrigger data-testid="select-language">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="en" data-testid="option-language-en">
              <div className="flex items-center gap-2">
                <Globe className="w-4 h-4" />
                {t("wizard.step3.languages.en")}
              </div>
            </SelectItem>
            <SelectItem value="es" data-testid="option-language-es">
              <div className="flex items-center gap-2">
                <Globe className="w-4 h-4" />
                {t("wizard.step3.languages.es")}
              </div>
            </SelectItem>
          </SelectContent>
        </Select>
      </div>

      <Card className="hover-elevate">
        <CardContent className="flex items-center justify-between py-4">
          <div className="flex items-center gap-3">
            <Sparkles className="w-5 h-5 text-primary" />
            <div>
              <p className="font-medium">{t("wizard.step3.importSamples")}</p>
              <p className="text-sm text-muted-foreground">{t("wizard.step3.importSamplesDesc")}</p>
            </div>
          </div>
          <Switch
            checked={data.step3.importSamples}
            onCheckedChange={(v) => updateStep3("importSamples", v)}
            data-testid="switch-import-samples"
          />
        </CardContent>
      </Card>
    </div>
  );

  const renderStep4 = () => (
    <div className="space-y-6">
      <div className="space-y-2">
        <Label htmlFor="subdomain">{t("wizard.step4.subdomain")}</Label>
        <div className="flex items-center gap-0">
          <Input
            id="subdomain"
            value={data.step4.subdomain}
            onChange={(e) => updateStep4("subdomain", e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ""))}
            placeholder={t("wizard.step4.subdomainPlaceholder")}
            className="rounded-r-none"
            data-testid="input-subdomain"
          />
          <div className="h-10 px-3 flex items-center bg-muted border border-l-0 rounded-r-md text-sm text-muted-foreground">
            {t("wizard.step4.subdomainSuffix")}
          </div>
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="customDomain">{t("wizard.step4.customDomain")}</Label>
        <Input
          id="customDomain"
          value={data.step4.customDomain}
          onChange={(e) => updateStep4("customDomain", e.target.value)}
          placeholder={t("wizard.step4.customDomainPlaceholder")}
          data-testid="input-custom-domain"
        />
      </div>

      <Card className="hover-elevate">
        <CardContent className="flex items-center justify-between py-4">
          <div className="flex items-center gap-3">
            <Users className="w-5 h-5 text-primary" />
            <div>
              <p className="font-medium">{t("wizard.step4.roleAccess")}</p>
              <p className="text-sm text-muted-foreground">{t("wizard.step4.roleAccessDesc")}</p>
            </div>
          </div>
          <Switch
            checked={data.step4.roleAccess}
            onCheckedChange={(v) => updateStep4("roleAccess", v)}
            data-testid="switch-role-access"
          />
        </CardContent>
      </Card>

      <Card className="hover-elevate">
        <CardContent className="flex items-center justify-between py-4">
          <div className="flex items-center gap-3">
            <MapPin className="w-5 h-5 text-primary" />
            <div>
              <p className="font-medium">{t("wizard.step4.multiLocation")}</p>
              <p className="text-sm text-muted-foreground">{t("wizard.step4.multiLocationDesc")}</p>
            </div>
          </div>
          <Switch
            checked={data.step4.multiLocation}
            onCheckedChange={(v) => updateStep4("multiLocation", v)}
            data-testid="switch-multi-location"
          />
        </CardContent>
      </Card>
    </div>
  );

  const renderStep5 = () => {
    const IndustryIcon = INDUSTRY_ICONS[data.step1.industry] || Building2;
    
    return (
      <div className="space-y-6">
        <h3 className="text-lg font-semibold">{t("wizard.step5.reviewTitle")}</h3>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
            <CardTitle className="text-base flex items-center gap-2">
              <Building2 className="w-4 h-4" />
              {t("wizard.step5.organization")}
            </CardTitle>
            <Button size="sm" variant="ghost" onClick={() => goToStep(1)} data-testid="button-edit-step1">
              <Pencil className="w-4 h-4 mr-1" />
              {t("wizard.step5.edit")}
            </Button>
          </CardHeader>
          <CardContent className="space-y-1">
            <p data-testid="text-review-org-name"><strong>{data.step1.orgName}</strong></p>
            <div className="flex items-center gap-2 text-sm text-muted-foreground" data-testid="text-review-industry">
              <IndustryIcon className="w-4 h-4" />
              {t(`wizard.step1.industries.${data.step1.industry}`)}
            </div>
            <p className="text-sm text-muted-foreground" data-testid="text-review-email">{data.step1.contactEmail}</p>
          </CardContent>
        </Card>

        <Card data-testid="card-review-branding">
          <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
            <CardTitle className="text-base flex items-center gap-2">
              <Palette className="w-4 h-4" />
              {t("wizard.step5.branding")}
            </CardTitle>
            <Button size="sm" variant="ghost" onClick={() => goToStep(2)} data-testid="button-edit-step2">
              <Pencil className="w-4 h-4 mr-1" />
              {t("wizard.step5.edit")}
            </Button>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-4">
              {data.step2.logoUrl && (
                <img src={data.step2.logoUrl} alt="Logo" className="w-10 h-10 object-contain rounded" data-testid="img-review-logo" />
              )}
              <div className="flex gap-2">
                <div className="w-6 h-6 rounded-full border" style={{ backgroundColor: data.step2.primaryColor }} data-testid="swatch-review-primary" />
                <div className="w-6 h-6 rounded-full border" style={{ backgroundColor: data.step2.accentColor }} data-testid="swatch-review-accent" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card data-testid="card-review-experience">
          <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
            <CardTitle className="text-base flex items-center gap-2">
              <Sparkles className="w-4 h-4" />
              {t("wizard.step5.experience")}
            </CardTitle>
            <Button size="sm" variant="ghost" onClick={() => goToStep(3)} data-testid="button-edit-step3">
              <Pencil className="w-4 h-4 mr-1" />
              {t("wizard.step5.edit")}
            </Button>
          </CardHeader>
          <CardContent className="space-y-1">
            <p data-testid="text-review-experience-name"><strong>{data.step3.experienceName}</strong></p>
            <p className="text-sm text-muted-foreground" data-testid="text-review-experience-desc">{data.step3.experienceDescription}</p>
            <div className="flex items-center gap-2 text-sm" data-testid="text-review-language">
              <Globe className="w-4 h-4" />
              {t(`wizard.step3.languages.${data.step3.defaultLanguage}`)}
              {data.step3.importSamples && <Badge variant="secondary" data-testid="badge-import-samples">{t("wizard.step3.importSamples")}</Badge>}
            </div>
          </CardContent>
        </Card>

        <Card data-testid="card-review-config">
          <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
            <CardTitle className="text-base flex items-center gap-2">
              <Settings className="w-4 h-4" />
              {t("wizard.step5.configuration")}
            </CardTitle>
            <Button size="sm" variant="ghost" onClick={() => goToStep(4)} data-testid="button-edit-step4">
              <Pencil className="w-4 h-4 mr-1" />
              {t("wizard.step5.edit")}
            </Button>
          </CardHeader>
          <CardContent className="space-y-1">
            <p data-testid="text-review-subdomain"><strong>{data.step4.subdomain}{t("wizard.step4.subdomainSuffix")}</strong></p>
            {data.step4.customDomain && (
              <p className="text-sm text-muted-foreground" data-testid="text-review-custom-domain">{data.step4.customDomain}</p>
            )}
            <div className="flex gap-2 mt-2">
              {data.step4.roleAccess && <Badge variant="outline" data-testid="badge-role-access">{t("wizard.step4.roleAccess")}</Badge>}
              {data.step4.multiLocation && <Badge variant="outline" data-testid="badge-multi-location">{t("wizard.step4.multiLocation")}</Badge>}
            </div>
          </CardContent>
        </Card>

        <Card className="border-primary bg-primary/5">
          <CardContent className="py-4">
            <div className="flex items-center gap-3">
              <CheckCircle2 className="w-6 h-6 text-primary" />
              <div>
                <p className="font-semibold">{t("wizard.step5.readyToPublish")}</p>
                <p className="text-sm text-muted-foreground">{t("wizard.step5.publishDesc")}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  };

  const renderCurrentStep = () => {
    switch (currentStep) {
      case 1: return renderStep1();
      case 2: return renderStep2();
      case 3: return renderStep3();
      case 4: return renderStep4();
      case 5: return renderStep5();
      default: return null;
    }
  };

  const stepTitle = t(`wizard.step${currentStep}.title`);
  const stepDescription = t(`wizard.step${currentStep}.description`);

  return (
    <div className="max-w-2xl mx-auto">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-serif font-bold mb-2" data-testid="text-wizard-title">
          {t("wizard.title")}
        </h1>
        <p className="text-muted-foreground" data-testid="text-wizard-subtitle">
          {t("wizard.subtitle")}
        </p>
      </div>

      <Progress value={progress} className="mb-6" />
      
      {renderStepIndicator()}

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between gap-2">
            <div>
              <CardTitle data-testid="text-step-title">{stepTitle}</CardTitle>
              <CardDescription>{stepDescription}</CardDescription>
            </div>
            <Badge variant="outline">
              {t("wizard.progress").replace("{current}", String(currentStep)).replace("{total}", "5")}
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          {renderCurrentStep()}
        </CardContent>
      </Card>

      <div className="flex items-center justify-between mt-6 gap-4">
        <div className="flex gap-2">
          {currentStep > 1 && (
            <Button variant="outline" onClick={prevStep} data-testid="button-back">
              <ArrowLeft className="w-4 h-4 mr-2" />
              {t("wizard.back")}
            </Button>
          )}
          <Button variant="ghost" onClick={saveProgress} data-testid="button-save-progress">
            {t("wizard.saveProgress")}
          </Button>
        </div>

        {currentStep < 5 ? (
          <Button 
            onClick={nextStep} 
            disabled={!validateStep(currentStep)}
            data-testid="button-next"
          >
            {t("wizard.next")}
            <ArrowRight className="w-4 h-4 ml-2" />
          </Button>
        ) : (
          <Button 
            onClick={() => publishMutation.mutate()}
            disabled={publishMutation.isPending}
            data-testid="button-publish"
          >
            {publishMutation.isPending ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                {t("wizard.step5.publishing")}
              </>
            ) : (
              <>
                <CheckCircle2 className="w-4 h-4 mr-2" />
                {t("wizard.finish")}
              </>
            )}
          </Button>
        )}
      </div>
    </div>
  );
}
