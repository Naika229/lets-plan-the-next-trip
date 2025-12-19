import { QRCodeSVG } from 'qrcode.react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Download } from 'lucide-react';

const partnerQRCodes = [
  {
    id: 'santaisabel',
    name: 'Municipio de Santa Isabel',
    url: 'https://santaisabel.planthenexttrip.com',
  },
  {
    id: 'oterovillage',
    name: 'Otero Village',
    url: 'https://oterovillage.planthenexttrip.com',
  },
  {
    id: 'atm',
    name: 'A Transparent Marriage',
    url: 'https://atm.planthenexttrip.com',
  },
];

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
  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-2">Licensed Partner QR Codes</h1>
      <p className="text-muted-foreground mb-8">Official licensed subdomain access codes for PlanTheNextTrip partners</p>
      
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {partnerQRCodes.map((partner) => (
          <Card key={partner.id}>
            <CardHeader>
              <CardTitle className="text-lg">{partner.name}</CardTitle>
              <p className="text-xs text-muted-foreground">Licensed Partner</p>
            </CardHeader>
            <CardContent className="flex flex-col items-center gap-4">
              <div className="bg-white p-4 rounded-md">
                <QRCodeSVG
                  id={`qr-${partner.id}`}
                  value={partner.url}
                  size={200}
                  level="H"
                  includeMargin={true}
                />
              </div>
              <p className="text-sm text-muted-foreground text-center break-all">
                {partner.url}
              </p>
              <Button
                onClick={() => downloadQR(partner.id, partner.name)}
                data-testid={`button-download-qr-${partner.id}`}
              >
                <Download className="w-4 h-4 mr-2" />
                Download PNG
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
