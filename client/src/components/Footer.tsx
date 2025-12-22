import { useState } from "react";
import { Link } from "wouter";
import { X, ExternalLink } from "lucide-react";
import { PuertoRicoFlag } from "./PuertoRicoFlag";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";
import { usePartner } from "@/contexts/PartnerContext";
import { useLanguage } from "@/contexts/LanguageContext";

export function Footer() {
  const [showTerms, setShowTerms] = useState(false);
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

  return (
    <footer className="mt-10 border-t border-border" role="contentinfo">
      <div className="bg-gradient-to-r from-[hsl(355,92%,49%)] via-white to-[hsl(220,100%,47%)] h-1" />
      <div className="bg-muted/50 py-8">
        <div className="mx-auto max-w-4xl px-6">
          <div className="flex items-center justify-center gap-3 mb-4">
            <PuertoRicoFlag size="md" className="rounded shadow-sm" />
            <div className="flex items-center gap-2">
              <img 
                src="/logo.png" 
                alt="Plan The Next Trip" 
                className="h-8 w-8"
              />
              <span className="font-serif text-lg font-semibold">Plan The Next Trip</span>
            </div>
          </div>
          
          <div className="flex flex-wrap justify-center gap-4 mb-4 text-sm">
            <Link 
              href={getPartnerPath("/destinations")} 
              className="text-muted-foreground hover:text-foreground transition-colors"
              data-testid="footer-link-destinations"
            >
              {t.nav.destinations}
            </Link>
            <Link 
              href={getPartnerPath("/inspiration")} 
              className="text-muted-foreground hover:text-foreground transition-colors"
              data-testid="footer-link-inspiration"
            >
              {t.nav.inspiration}
            </Link>
            <Link 
              href={getPartnerPath("/contact")} 
              className="text-muted-foreground hover:text-foreground transition-colors"
              data-testid="footer-link-advertise"
            >
              {t.footer.partner}
            </Link>
            <button 
              onClick={() => setShowTerms(true)}
              className="text-muted-foreground hover:text-foreground transition-colors underline"
              data-testid="footer-link-terms"
            >
              {t.footer.terms}
            </button>
            <a 
              href="/sitemap.xml" 
              target="_blank"
              rel="noopener noreferrer"
              className="text-muted-foreground hover:text-foreground transition-colors"
              data-testid="footer-link-sitemap"
            >
              Sitemap
            </a>
          </div>
          
          {isPartnerSite && partner ? (
            <div className="text-center space-y-2">
              <p className="text-xs text-muted-foreground">
                {t.footer.licensedTo}{" "}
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
              <p className="text-xs text-muted-foreground">
                {t.footer.poweredBy} Amo Properties LLC - {t.footer.licensedUse}
              </p>
            </div>
          ) : (
            <p className="text-xs text-muted-foreground leading-relaxed text-center max-w-2xl mx-auto">
              2025 Amo Properties LLC - {t.footer.allRights}
            </p>
          )}
        </div>
      </div>

      {/* Terms of Use Modal */}
      <Dialog open={showTerms} onOpenChange={setShowTerms}>
        <DialogContent className="max-w-2xl max-h-[80vh]">
          <DialogHeader>
            <DialogTitle className="text-xl font-serif">Terms of Use of www.Planthenexttrip.com</DialogTitle>
          </DialogHeader>
          <ScrollArea className="max-h-[60vh] pr-4">
            <div className="space-y-4 text-sm">
              <section>
                <h3 className="font-semibold text-base mb-2">Ownership & Intellectual Property</h3>
                <p className="text-muted-foreground">
                  All content, tools, itineraries, and resources on this travel planner website www.planthenexttrip.com are the exclusive property of Amo Properties LLC. This includes destination guides, planning features, branding, and any digital products. Unauthorized reproduction, distribution, or commercial use is strictly prohibited.
                </p>
              </section>

              <section>
                <h3 className="font-semibold text-base mb-2">Permitted Use</h3>
                <p className="text-muted-foreground">
                  Visitors may access and use this Site for personal trip planning and informational purposes only. Any use of the Site or its content for business, client services, or commercial gain requires prior written consent from Amo Properties LLC.
                </p>
              </section>

              <section>
                <h3 className="font-semibold text-base mb-2">Prohibited Use</h3>
                <ul className="list-disc list-inside text-muted-foreground space-y-1">
                  <li>Copy, license, resell, or otherwise exploit this Site or its content for commercial purposes.</li>
                  <li>Integrate this Site into your own business offerings, client services, or platforms without express written authorization from Amo Properties LLC.</li>
                  <li>Use this Site to provide services to clients or customers without a licensing agreement.</li>
                </ul>
              </section>

              <section>
                <h3 className="font-semibold text-base mb-2">Consent Requirement</h3>
                <p className="text-muted-foreground">
                  No individual, business, or organization may use this Site or its content in connection with services offered to clients, customers, or the public without a signed licensing agreement or written consent from Amo Properties LLC.
                </p>
              </section>

              <section>
                <h3 className="font-semibold text-base mb-2">Enforcement & Remedies</h3>
                <p className="text-muted-foreground">
                  Unauthorized use of this Site or its content constitutes infringement of intellectual property rights. Amo Properties LLC reserves the right to pursue all available legal remedies, including injunctive relief, damages, and attorney's fees, against violators.
                </p>
              </section>

              <section>
                <h3 className="font-semibold text-base mb-2">Governing Law</h3>
                <p className="text-muted-foreground">
                  These Terms shall be governed by and construed in accordance with the laws of the Commonwealth of Puerto Rico and/or the United States, without regard to conflict of law principles.
                </p>
              </section>
            </div>
          </ScrollArea>
          <div className="flex justify-end pt-4">
            <Button onClick={() => setShowTerms(false)} data-testid="button-close-terms">
              Close
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </footer>
  );
}
