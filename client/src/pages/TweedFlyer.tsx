import { QRCodeSVG } from "qrcode.react";
import { Button } from "@/components/ui/button";
import { Printer } from "lucide-react";

export default function TweedFlyer() {
  const partnerUrl = "https://planthenexttrip.com/?partner=tweed";

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="min-h-screen bg-gray-100 print:bg-white">
      <div className="mx-auto max-w-4xl p-4 print:p-0">
        <div className="mb-4 flex gap-2 print:hidden">
          <Button onClick={handlePrint} data-testid="button-print-flyer">
            <Printer className="mr-2 h-4 w-4" />
            Print Flyer
          </Button>
          <Button variant="outline" asChild>
            <a href={partnerUrl} target="_blank" rel="noopener noreferrer" data-testid="link-preview-partner">
              Preview Partner Page
            </a>
          </Button>
        </div>

        <div 
          className="bg-white shadow-lg print:shadow-none"
          style={{ 
            width: "8.5in",
            height: "11in",
            padding: "0.4in",
            margin: "0 auto",
            overflow: "hidden",
          }}
        >
          <div className="flex h-full flex-col">
            {/* Header with Logo */}
            <header className="mb-4 flex items-center justify-between border-b-2 border-gray-200 pb-4">
              <div className="flex items-center gap-3">
                <img 
                  src="/logo.png" 
                  alt="Plan The Next Trip" 
                  className="h-16 w-16"
                />
                <div>
                  <p className="text-xl font-bold text-gray-800">Plan The Next Trip</p>
                  <p className="text-sm text-gray-500">planthenexttrip.com</p>
                </div>
              </div>
              <div className="text-right">
                <h1 
                  className="text-2xl font-bold tracking-wide"
                  style={{ color: "#1e3a5f" }}
                >
                  TWEED NEW HAVEN
                </h1>
                <p 
                  className="text-xl font-semibold"
                  style={{ color: "#1e3a5f" }}
                >
                  AIRPORT
                </p>
                <p className="text-sm text-gray-600">Licensed Partner</p>
              </div>
            </header>

            {/* Title */}
            <div className="mb-4 text-center">
              <h2 className="text-2xl font-bold text-gray-800">
                PUERTO RICO TRIP PLANNER
              </h2>
              <p className="text-lg text-gray-600">
                PLANIFICADOR DE VIAJE A PUERTO RICO
              </p>
            </div>

            {/* Two Column Content */}
            <div className="flex flex-1 gap-6">
              <div className="flex-1 space-y-3 border-r border-gray-200 pr-5">
                <h3 
                  className="text-lg font-bold"
                  style={{ color: "#c41e3a" }}
                >
                  Plan Your Trip. Your Way.
                </h3>
                <ul className="space-y-1.5 text-sm text-gray-700">
                  <li>Discover Puerto Rico destinations</li>
                  <li>Find local attractions and activities</li>
                  <li>Get weather forecasts</li>
                  <li>Create personalized itineraries</li>
                </ul>
                <div className="rounded-lg bg-blue-50 p-3">
                  <p className="font-bold text-blue-900">START HERE</p>
                  <p className="text-xs text-blue-800">Scan the QR code to open your interactive planner</p>
                </div>
              </div>

              <div className="flex-1 space-y-3 pl-2">
                <h3 
                  className="text-lg font-bold"
                  style={{ color: "#c41e3a" }}
                >
                  Planifica tu viaje. A tu manera.
                </h3>
                <ul className="space-y-1.5 text-sm text-gray-700">
                  <li>Descubre destinos en Puerto Rico</li>
                  <li>Encuentra atracciones y actividades locales</li>
                  <li>Obtén pronósticos del tiempo</li>
                  <li>Crea itinerarios personalizados</li>
                </ul>
                <div className="rounded-lg bg-red-50 p-3">
                  <p className="font-bold text-red-900">COMIENZA AQUÍ</p>
                  <p className="text-xs text-red-800">Escanea el código QR para abrir tu planificador</p>
                </div>
              </div>
            </div>

            {/* QR Code Section */}
            <div className="my-5 flex flex-col items-center">
              <div className="rounded-xl border-4 border-gray-800 bg-white p-4">
                <QRCodeSVG 
                  value={partnerUrl}
                  size={180}
                  level="H"
                  includeMargin={false}
                />
              </div>
              <p className="mt-2 text-sm font-medium text-gray-600">
                Scan with your phone camera
              </p>
            </div>

            {/* Footer */}
            <footer className="mt-auto space-y-2 border-t-2 border-gray-200 pt-4 text-center">
              <div className="flex items-center justify-center gap-2">
                <img 
                  src="/logo.png" 
                  alt="Plan The Next Trip" 
                  className="h-8 w-8"
                />
                <span className="text-lg font-semibold text-gray-800">
                  Plan The Next Trip
                </span>
              </div>
              <p className="text-base font-medium text-gray-800">
                This is our gift to you, completely <span className="font-bold text-green-600">FREE</span> | 
                Este es nuestro regalo, <span className="font-bold text-green-600">GRATIS</span>
              </p>
              <p className="text-sm text-gray-500">
                Simple. Fast. Mobile-friendly. | Powered by AI
              </p>
            </footer>
          </div>
        </div>
      </div>

      <style>{`
        @media print {
          @page {
            size: letter;
            margin: 0;
          }
          body {
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
        }
      `}</style>
    </div>
  );
}
