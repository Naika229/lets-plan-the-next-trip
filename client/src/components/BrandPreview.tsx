import { useState, useEffect, useRef } from "react";
import { useLocation } from "wouter";
import { useLanguage } from "@/contexts/LanguageContext";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { H2, H3, Body, Small, Muted } from "@/components/ui/typography";
import { 
  TenantId, 
  baseTheme, 
  getMergedTheme, 
  hexToHsl 
} from "@/lib/theme";
import { 
  Palette, 
  Type, 
  Square, 
  Image as ImageIcon, 
  Sun, 
  Moon,
  ExternalLink,
  Sparkles,
  MapPin
} from "lucide-react";

type PreviewMode = "default" | "tenant" | "dark";

interface BrandPreviewProps {
  tenantId?: TenantId;
  subdomain?: string;
  onPublish?: () => void;
}

export default function BrandPreview({ tenantId = "default", subdomain, onPublish }: BrandPreviewProps) {
  const { t } = useLanguage();
  const [, navigate] = useLocation();
  const [previewMode, setPreviewMode] = useState<PreviewMode>("default");
  const [iframeLoading, setIframeLoading] = useState(true);
  const previewRef = useRef<HTMLDivElement>(null);
  
  const defaultTheme = baseTheme;
  const tenantTheme = getMergedTheme(tenantId);
  
  const activeTheme = previewMode === "tenant" ? tenantTheme : defaultTheme;
  const isDarkMode = previewMode === "dark";

  useEffect(() => {
    if (previewRef.current) {
      const container = previewRef.current;
      
      const primaryHsl = hexToHsl(activeTheme.colors.primary);
      const secondaryHsl = hexToHsl(activeTheme.colors.secondary);
      const accentHsl = hexToHsl(activeTheme.colors.accent);
      
      container.style.setProperty("--preview-primary", primaryHsl);
      container.style.setProperty("--preview-secondary", secondaryHsl);
      container.style.setProperty("--preview-accent", accentHsl);
      container.style.setProperty("--preview-primary-hex", activeTheme.colors.primary);
      container.style.setProperty("--preview-accent-hex", activeTheme.colors.accent);
      container.style.setProperty("--preview-secondary-hex", activeTheme.colors.secondary);
      
      if (isDarkMode) {
        container.classList.add("dark");
      } else {
        container.classList.remove("dark");
      }
    }
  }, [activeTheme, isDarkMode]);

  return (
    <div className="space-y-spacing-lg">
      <div className="flex flex-col gap-spacing-md sm:flex-row sm:items-center sm:justify-between">
        <div>
          <H2 data-testid="text-preview-title">{t("preview.title")}</H2>
          <Muted data-testid="text-preview-subtitle">{t("preview.subtitle")}</Muted>
        </div>
        
        <Tabs value={previewMode} onValueChange={(v) => setPreviewMode(v as PreviewMode)}>
          <TabsList>
            <TabsTrigger value="default" data-testid="button-preview-default">
              <Sun className="w-4 h-4 mr-2" />
              {t("preview.default")}
            </TabsTrigger>
            <TabsTrigger value="tenant" data-testid="button-preview-tenant">
              <Palette className="w-4 h-4 mr-2" />
              {t("preview.tenant")}
            </TabsTrigger>
            <TabsTrigger value="dark" data-testid="button-preview-dark">
              <Moon className="w-4 h-4 mr-2" />
              {t("preview.dark")}
            </TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      <div 
        ref={previewRef}
        className={`rounded-md border p-spacing-lg transition-colors bg-background text-foreground ${isDarkMode ? "dark" : ""}`}
      >
        <div className="grid gap-spacing-lg lg:grid-cols-2">
          <Card className="border">
            <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
              <div className="flex items-center gap-2">
                <ImageIcon className="w-5 h-5 text-muted-foreground" />
                <CardTitle className="text-lg">{t("preview.logo")}</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-center h-24 rounded-md bg-muted">
                {activeTheme.logo ? (
                  <img 
                    src={activeTheme.logo} 
                    alt="Logo" 
                    className="max-h-20 object-contain"
                    data-testid="img-preview-logo"
                  />
                ) : (
                  <Small className="text-muted-foreground" data-testid="text-no-logo">
                    {t("preview.noLogo")}
                  </Small>
                )}
              </div>
            </CardContent>
          </Card>

          <Card className="border">
            <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
              <div className="flex items-center gap-2">
                <Palette className="w-5 h-5 text-muted-foreground" />
                <CardTitle className="text-lg">{t("preview.colors")}</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-spacing-md">
                <div className="flex flex-col items-center gap-spacing-sm">
                  <div 
                    className="w-12 h-12 rounded-md shadow-sm"
                    style={{ backgroundColor: activeTheme.colors.primary }}
                    data-testid="color-preview-primary"
                  />
                  <Small>{t("preview.primary")}</Small>
                </div>
                <div className="flex flex-col items-center gap-spacing-sm">
                  <div 
                    className="w-12 h-12 rounded-md shadow-sm"
                    style={{ backgroundColor: activeTheme.colors.accent }}
                    data-testid="color-preview-accent"
                  />
                  <Small>{t("preview.accent")}</Small>
                </div>
                <div className="flex flex-col items-center gap-spacing-sm">
                  <div 
                    className="w-12 h-12 rounded-md shadow-sm"
                    style={{ backgroundColor: activeTheme.colors.secondary }}
                    data-testid="color-preview-secondary"
                  />
                  <Small>{t("preview.secondary")}</Small>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border">
            <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
              <div className="flex items-center gap-2">
                <Type className="w-5 h-5 text-muted-foreground" />
                <CardTitle className="text-lg">{t("preview.typography")}</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="space-y-spacing-sm">
              <H3 style={{ fontFamily: activeTheme.typography.fontSerif }}>
                {t("preview.heading")}
              </H3>
              <Body style={{ fontFamily: activeTheme.typography.fontFamily }}>
                {t("preview.bodyText")}
              </Body>
            </CardContent>
          </Card>

          <Card className="border">
            <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
              <div className="flex items-center gap-2">
                <Square className="w-5 h-5 text-muted-foreground" />
                <CardTitle className="text-lg">{t("preview.buttons")}</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-spacing-sm">
                <Button 
                  data-testid="button-preview-primary"
                  style={{ 
                    backgroundColor: activeTheme.colors.primary,
                    borderRadius: activeTheme.radius.md
                  }}
                >
                  {t("preview.primaryButton")}
                </Button>
                <Button 
                  variant="secondary"
                  data-testid="button-preview-secondary"
                  style={{ borderRadius: activeTheme.radius.md }}
                >
                  {t("preview.secondaryButton")}
                </Button>
                <Button 
                  variant="outline"
                  data-testid="button-preview-outline"
                  style={{ borderRadius: activeTheme.radius.md }}
                >
                  {t("preview.outlineButton")}
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="mt-spacing-lg">
          <Card className="border">
            <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
              <div className="flex items-center gap-2">
                <Square className="w-5 h-5 text-muted-foreground" />
                <CardTitle className="text-lg">{t("preview.cards")}</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <Card 
                className="border"
                style={{ 
                  borderRadius: activeTheme.radius.md,
                  boxShadow: activeTheme.shadows.md
                }}
              >
                <CardHeader className="pb-2">
                  <div className="flex items-center gap-2">
                    <MapPin className="w-5 h-5" style={{ color: activeTheme.colors.primary }} />
                    <CardTitle>{t("preview.cardTitle")}</CardTitle>
                  </div>
                  <CardDescription>{t("preview.cardDescription")}</CardDescription>
                </CardHeader>
                <CardContent>
                  <Body>{t("preview.cardContent")}</Body>
                  <div className="flex gap-spacing-sm mt-spacing-md">
                    <Badge variant="success">
                      {t("preview.featured")}
                    </Badge>
                    <Badge variant="outline">{t("preview.popular")}</Badge>
                  </div>
                </CardContent>
              </Card>
            </CardContent>
          </Card>
        </div>

        <div className="mt-spacing-lg">
          <Card className="border overflow-hidden">
            <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-muted-foreground" />
                <CardTitle className="text-lg">{t("preview.ctaBlock")}</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <div 
                className="p-spacing-xl text-center"
                style={{ 
                  background: `linear-gradient(135deg, ${activeTheme.colors.primary}20 0%, ${activeTheme.colors.accent}20 100%)`
                }}
              >
                <H3 className={isDarkMode ? "text-foreground" : ""} style={{ color: isDarkMode ? undefined : activeTheme.colors.primary }}>
                  {t("preview.ctaTitle")}
                </H3>
                <Body className="mt-spacing-sm max-w-md mx-auto">
                  {t("preview.ctaDescription")}
                </Body>
                <Button 
                  className="mt-spacing-md"
                  data-testid="button-preview-cta"
                  onClick={() => navigate("/plan")}
                  style={{ 
                    backgroundColor: activeTheme.colors.primary,
                    borderRadius: activeTheme.radius.md
                  }}
                >
                  <Sparkles className="w-4 h-4 mr-2" />
                  {t("preview.ctaButton")}
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="mt-spacing-lg">
          <Card className="border">
            <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
              <div className="flex items-center gap-2">
                <ExternalLink className="w-5 h-5 text-muted-foreground" />
                <CardTitle className="text-lg">{t("preview.routePreview")}</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              {subdomain ? (
                <div className="relative rounded-md overflow-hidden border bg-muted">
                  {iframeLoading && (
                    <div className="absolute inset-0 flex items-center justify-center bg-muted/80 z-10 pointer-events-none transition-opacity">
                      <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
                    </div>
                  )}
                  <iframe
                    src={`/partner/${subdomain}`}
                    className="w-full h-[400px] border-0"
                    title="Partner Landing Page Preview"
                    data-testid="iframe-partner-preview"
                    onLoad={() => setIframeLoading(false)}
                    sandbox="allow-scripts allow-same-origin"
                  />
                </div>
              ) : (
                <div 
                  className="h-40 rounded-md flex items-center justify-center border-2 border-dashed border-primary/40"
                >
                  <Muted data-testid="text-route-placeholder">
                    {t("preview.routePlaceholder")}
                  </Muted>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      <div className="flex justify-end gap-spacing-sm">
        <Button 
          variant="outline" 
          data-testid="button-view-live"
          onClick={() => {
            if (subdomain) {
              window.open(`/partner/${subdomain}`, "_blank");
            }
          }}
        >
          <ExternalLink className="w-4 h-4 mr-2" />
          {t("preview.viewLive")}
        </Button>
        {onPublish && (
          <Button onClick={onPublish} data-testid="button-publish-changes">
            {t("preview.publishChanges")}
          </Button>
        )}
      </div>
    </div>
  );
}
