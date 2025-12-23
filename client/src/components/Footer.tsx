import { Link } from "wouter";
import { usePartner } from "@/contexts/PartnerContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { ExternalLink } from "lucide-react";

export function Footer() {
  const { partner, isPartnerSite } = usePartner();
  const { t } = useLanguage();

  const getPartnerPath = (path: string) => {
    const pathname = window.location.pathname;
    const partnerMatch = pathname.match(/^\/partner\/([^\/]+)/);
    if (partnerMatch) {
      const partnerSlug = partnerMatch[1];
      return path === "/" ? `/partner/${partnerSlug}` : `/partner/${partnerSlug}${path}`;
    }
    if (isPartnerSite && partner) {
      return path === "/" ? `/?partner=${partner.subdomain}` : `${path}?partner=${partner.subdomain}`;
    }
    return path;
  };

  const platformLinks = [
    { label: t("footer.platform"), href: "/platform" },
    { label: t("footer.solutions"), href: "/solutions" },
    { label: t("footer.partners"), href: "/partners" },
    { label: t("footer.pricing"), href: "/pricing" },
    { label: t("footer.demo"), href: "/demo" },
    { label: t("footer.example"), href: "/example-experience" },
  ];

  const solutionsLinks = [
    { label: t("footer.sol.airports"), href: "/solutions/airports" },
    { label: t("footer.sol.hotels"), href: "/solutions/hotels" },
    { label: t("footer.sol.events"), href: "/solutions/events" },
    { label: t("footer.sol.schools"), href: "/solutions/schools" },
    { label: t("footer.sol.cities"), href: "/solutions/cities" },
  ];

  const resourcesLinks = [
    { label: t("footer.resources.trial"), href: "/start-trial" },
    { label: t("footer.resources.docs"), href: "/docs" },
    { label: t("footer.resources.sales"), href: "/contact" },
  ];

  const legalLinks = [
    { label: t("footer.privacy"), href: "/privacy" },
    { label: t("footer.terms"), href: "/terms" },
  ];

  return (
    <footer className="mt-10 border-t border-border pb-20 sm:pb-0" role="contentinfo">
      <div className="bg-gradient-to-r from-[hsl(355,92%,49%)] via-white to-[hsl(220,100%,47%)] h-1" />
      <div className="bg-muted/50 py-12">
        <div className="mx-auto max-w-6xl px-6">
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-5">
            <div className="lg:col-span-1">
              <div className="flex items-center gap-2 mb-4">
                <img 
                  src="/logo.png" 
                  alt={t("brand.name")} 
                  className="h-8 w-8"
                />
                <span className="font-serif text-lg font-semibold">{t("brand.name")}</span>
              </div>
              
              {isPartnerSite && partner && (
                <div className="space-y-2">
                  <p className="text-xs text-muted-foreground">
                    {t("footer.licensedTo")}{" "}
                    {partner.websiteUrl ? (
                      <a 
                        href={partner.websiteUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-medium hover:text-foreground transition-colors inline-flex items-center gap-1"
                        data-testid="footer-partner-link"
                      >
                        {partner.name}
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    ) : (
                      <span className="font-medium" data-testid="footer-partner-name">{partner.name}</span>
                    )}
                  </p>
                </div>
              )}
            </div>

            <div>
              <h3 className="font-semibold text-sm mb-4">{t("footer.platform")}</h3>
              <ul className="space-y-2">
                {platformLinks.map((link, index) => (
                  <li key={index}>
                    <Link 
                      href={getPartnerPath(link.href)}
                      className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                      data-testid={`footer-link-platform-${index}`}
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="font-semibold text-sm mb-4">{t("footer.solutions")}</h3>
              <ul className="space-y-2">
                {solutionsLinks.map((link, index) => (
                  <li key={index}>
                    <Link 
                      href={getPartnerPath(link.href)}
                      className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                      data-testid={`footer-link-solutions-${index}`}
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="font-semibold text-sm mb-4">{t("footer.resources.title")}</h3>
              <ul className="space-y-2">
                {resourcesLinks.map((link, index) => (
                  <li key={index}>
                    <Link 
                      href={getPartnerPath(link.href)}
                      className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                      data-testid={`footer-link-resources-${index}`}
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="font-semibold text-sm mb-4">{t("footer.legal")}</h3>
              <ul className="space-y-2">
                {legalLinks.map((link, index) => (
                  <li key={index}>
                    <Link 
                      href={getPartnerPath(link.href)}
                      className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                      data-testid={`footer-link-legal-${index}`}
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="mt-12 pt-8 border-t border-border">
            <p className="text-xs text-muted-foreground text-center">
              {t("footer.copyright")}
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
