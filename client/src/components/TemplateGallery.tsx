import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Map, Clock, ArrowRight, Users } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { usePartner } from "@/contexts/PartnerContext";

interface TripTemplate {
  id: string;
  partnerId: string;
  title: string;
  description: string | null;
  duration: number;
  coverImage: string | null;
  category: string;
  tags: string[];
  isPublished: boolean;
  viewCount: number;
  useCount: number;
}

interface TemplateGalleryProps {
  partnerId: string;
}

export function TemplateGallery({ partnerId }: TemplateGalleryProps) {
  const { t } = useLanguage();
  const { getPartnerLink } = usePartner();

  const { data: templates, isLoading } = useQuery<TripTemplate[]>({
    queryKey: ["/api/partner-templates/partner", partnerId, "published"],
    queryFn: async () => {
      const res = await fetch(`/api/partner-templates/partner/${partnerId}?published=true`);
      if (!res.ok) throw new Error("Failed to fetch templates");
      return res.json();
    },
    enabled: !!partnerId,
  });

  if (isLoading) {
    return (
      <section className="py-16 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="text-center mb-10">
            <Skeleton className="h-8 w-64 mx-auto mb-2" />
            <Skeleton className="h-4 w-96 mx-auto" />
          </div>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-64" />
            ))}
          </div>
        </div>
      </section>
    );
  }

  if (!templates || templates.length === 0) {
    return null;
  }

  const getCategoryLabel = (category: string) => {
    const labels: Record<string, string> = {
      general: t("partnerDashboard.categoryGeneral"),
      adventure: t("partnerDashboard.categoryAdventure"),
      relaxation: t("partnerDashboard.categoryRelaxation"),
      cultural: t("partnerDashboard.categoryCultural"),
      family: t("partnerDashboard.categoryFamily"),
      romantic: t("partnerDashboard.categoryRomantic"),
    };
    return labels[category] || category;
  };

  return (
    <section className="py-16 bg-muted/30" data-testid="section-template-gallery">
      <div className="container mx-auto px-4">
        <div className="text-center mb-10">
          <h2 className="text-3xl font-bold mb-2">{t("templateGallery.title")}</h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            {t("templateGallery.subtitle")}
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {templates.map((template) => (
            <Card 
              key={template.id} 
              className="overflow-hidden hover-elevate"
              data-testid={`card-gallery-template-${template.id}`}
            >
              {template.coverImage ? (
                <div 
                  className="h-40 bg-cover bg-center"
                  style={{ backgroundImage: `url(${template.coverImage})` }}
                />
              ) : (
                <div className="h-40 bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center">
                  <Map className="w-12 h-12 text-primary/40" />
                </div>
              )}
              <CardHeader className="pb-2">
                <div className="flex items-start justify-between gap-2">
                  <CardTitle className="text-lg">{template.title}</CardTitle>
                  <Badge variant="outline" className="text-xs shrink-0">
                    {getCategoryLabel(template.category)}
                  </Badge>
                </div>
                {template.description && (
                  <p className="text-sm text-muted-foreground line-clamp-2 mt-1">
                    {template.description}
                  </p>
                )}
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between text-sm text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <Clock className="w-4 h-4" />
                    {template.duration} {template.duration === 1 ? t("partnerDashboard.day") : t("partnerDashboard.days")}
                  </span>
                  <span className="flex items-center gap-1">
                    <Users className="w-4 h-4" />
                    {template.useCount} {t("templateGallery.travelers")}
                  </span>
                </div>
                
                <Link href={getPartnerLink(`/plan?template=${template.id}`)}>
                  <Button className="w-full" data-testid={`button-use-template-${template.id}`}>
                    {t("templateGallery.useTemplate")}
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                </Link>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="text-center mt-8">
          <Link href={getPartnerLink("/plan")}>
            <Button variant="outline" size="lg" data-testid="button-create-own">
              {t("templateGallery.createOwn")}
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </Link>
        </div>
      </div>
    </section>
  );
}
