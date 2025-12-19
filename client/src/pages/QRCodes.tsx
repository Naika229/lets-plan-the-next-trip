import { QRCodeSVG } from 'qrcode.react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Download, Globe, Mail } from 'lucide-react';
import { partners } from '@/lib/partners';

function downloadQR(id: string, name: string) {
  const svg = document.getElementById(`qr-${id}`);
  if (!svg) return;
  
  const svgData = new XMLSerializer().serializeToString(svg);
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  const img = new Image();
  
  img.onload = () => {
    canvas.width = 512;
    canvas.height = 512;
    if (ctx) {
      ctx.fillStyle = 'white';
      ctx.fillRect(0, 0, 512, 512);
      ctx.drawImage(img, 0, 0, 512, 512);
    }
    const pngUrl = canvas.toDataURL('image/png');
    const link = document.createElement('a');
    link.download = `${id}-qrcode.png`;
    link.href = pngUrl;
    link.click();
  };
  
  img.src = 'data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(svgData)));
}

export default function QRCodes() {
  // Use the current origin for QR codes (works in both dev and production)
  const baseUrl = typeof window !== 'undefined' 
    ? window.location.origin 
    : 'https://planthenexttrip.com';
  
  const mainSiteUrl = baseUrl;
  
  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-2">Licensed Partner QR Codes</h1>
      <p className="text-muted-foreground mb-8">Scan to access partner-branded trip planning</p>
      
      <Card className="mb-8">
        <CardHeader>
          <div className="flex items-center justify-between gap-2">
            <CardTitle className="text-lg">PlanTheNextTrip.com</CardTitle>
            <Badge>Main Site</Badge>
          </div>
          <p className="text-xs text-muted-foreground">Share this QR code to promote the main site</p>
        </CardHeader>
        <CardContent className="flex flex-col items-center gap-4">
          <div className="bg-white p-4 rounded-md">
            <QRCodeSVG
              id="qr-main"
              value={mainSiteUrl}
              size={200}
              level="H"
              includeMargin={true}
            />
          </div>
          <p className="text-sm text-muted-foreground text-center break-all">
            {mainSiteUrl}
          </p>
          <Button
            onClick={() => downloadQR('main', 'PlanTheNextTrip')}
            data-testid="button-download-qr-main"
          >
            <Download className="w-4 h-4 mr-2" />
            Download PNG
          </Button>
        </CardContent>
      </Card>

      <h2 className="text-xl font-semibold mb-4">Partner QR Codes</h2>
      
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {partners.map((partner) => {
          // Use query parameter for immediate access
          const url = `${baseUrl}?partner=${partner.subdomain}`;
          return (
            <Card key={partner.id}>
              <CardHeader>
                <div className="flex items-center justify-between gap-2">
                  <CardTitle className="text-lg">{partner.name}</CardTitle>
                  <Badge variant="secondary">Licensee</Badge>
                </div>
                <p className="text-xs text-muted-foreground">{partner.description}</p>
              </CardHeader>
              <CardContent className="flex flex-col items-center gap-4">
                <div className="bg-white p-4 rounded-md">
                  <QRCodeSVG
                    id={`qr-${partner.id}`}
                    value={url}
                    size={200}
                    level="H"
                    includeMargin={true}
                  />
                </div>
                <p className="text-sm text-muted-foreground text-center break-all">
                  {url}
                </p>
                <div className="flex flex-wrap gap-2 justify-center">
                  {partner.websiteUrl && (
                    <a 
                      href={partner.websiteUrl} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="text-xs text-primary flex items-center gap-1"
                    >
                      <Globe className="w-3 h-3" />
                      Website
                    </a>
                  )}
                  {partner.contactEmail && (
                    <a 
                      href={`mailto:${partner.contactEmail}`}
                      className="text-xs text-primary flex items-center gap-1"
                    >
                      <Mail className="w-3 h-3" />
                      Contact
                    </a>
                  )}
                </div>
                <Button
                  onClick={() => downloadQR(partner.id, partner.name)}
                  data-testid={`button-download-qr-${partner.id}`}
                >
                  <Download className="w-4 h-4 mr-2" />
                  Download PNG
                </Button>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
