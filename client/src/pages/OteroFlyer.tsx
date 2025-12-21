import { QRCodeSVG } from "qrcode.react";
import { Button } from "@/components/ui/button";
import { Printer } from "lucide-react";

export default function OteroFlyer() {
  const partnerUrl = "https://planthenexttrip.com/?partner=oterovillage";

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
            minHeight: "11in",
            padding: "0.5in",
            margin: "0 auto",
          }}
        >
          <div className="flex h-full flex-col">
            {/* Header with Logo */}
            <header className="mb-8 flex items-center justify-between border-b-2 border-gray-200 pb-6">
              <div className="flex items-center gap-4">
                <img 
                  src="/logo.png" 
                  alt="Plan The Next Trip" 
                  className="h-20 w-20"
                />
                <div>
                  <p className="text-2xl font-bold text-gray-800">Plan The Next Trip</p>
                  <p className="text-base text-gray-500">planthenexttrip.com</p>
                </div>
              </div>
              <div className="text-right">
                <h1 
                  className="text-4xl font-bold tracking-wide"
                  style={{ color: "#0039A6" }}
                >
                  OTERO VILLAGE
                </h1>
                <p className="text-base text-gray-600">Licensed Partner</p>
              </div>
            </header>

            {/* Title */}
            <div className="mb-8 text-center">
              <h2 className="text-3xl font-bold text-gray-800">
                INTERACTIVE TRIP PLANNER
              </h2>
              <p className="text-xl text-gray-600">
                PLANIFICADOR INTERACTIVO DE VIAJE
              </p>
            </div>

            {/* Two Column Content */}
            <div className="flex flex-1 gap-8">
              <div className="flex-1 space-y-4 border-r border-gray-200 pr-6">
                <h3 
                  className="text-xl font-bold"
                  style={{ color: "#DC143C" }}
                >
                  Plan Your Stay. Your Way.
                </h3>
                <ul className="space-y-2 text-base text-gray-700">
                  <li>Create a personalized Puerto Rico itinerary in minutes</li>
                  <li>Explore beaches, attractions, food & adventures</li>
                  <li>AI-powered suggestions for all traveler types</li>
                  <li>Save and share your trip with friends & family</li>
                </ul>
                <div className="mt-4 rounded-lg bg-blue-50 p-4">
                  <p className="font-bold text-blue-900">START HERE</p>
                  <p className="text-sm text-blue-800">Scan the QR code to open your interactive planner</p>
                </div>
              </div>

              <div className="flex-1 space-y-4 pl-2">
                <h3 
                  className="text-xl font-bold"
                  style={{ color: "#DC143C" }}
                >
                  Planifica tu estadía. A tu manera.
                </h3>
                <ul className="space-y-2 text-base text-gray-700">
                  <li>Crea un itinerario personalizado en minutos</li>
                  <li>Explora playas, atracciones, comida y aventuras</li>
                  <li>Sugerencias con inteligencia artificial</li>
                  <li>Guarda y comparte tu viaje con amigos y familia</li>
                </ul>
                <div className="mt-4 rounded-lg bg-red-50 p-4">
                  <p className="font-bold text-red-900">COMIENZA AQUÍ</p>
                  <p className="text-sm text-red-800">Escanea el código QR para abrir tu planificador</p>
                </div>
              </div>
            </div>

            {/* QR Code Section */}
            <div className="my-8 flex flex-col items-center">
              <div className="rounded-xl border-4 border-gray-800 bg-white p-5">
                <QRCodeSVG 
                  value={partnerUrl}
                  size={200}
                  level="H"
                  includeMargin={false}
                />
              </div>
              <p className="mt-3 text-base font-medium text-gray-600">
                Scan with your phone camera
              </p>
            </div>

            {/* Footer */}
            <footer className="mt-auto space-y-3 border-t-2 border-gray-200 pt-6 text-center">
              <div className="flex items-center justify-center gap-3">
                <img 
                  src="/logo.png" 
                  alt="Plan The Next Trip" 
                  className="h-10 w-10"
                />
                <span className="text-xl font-semibold text-gray-800">
                  Plan The Next Trip
                </span>
              </div>
              <p className="text-lg font-medium text-gray-800">
                This is our gift to you, completely <span className="font-bold text-green-600">FREE</span> | 
                Este es nuestro regalo, <span className="font-bold text-green-600">GRATIS</span>
              </p>
              <p className="text-base text-gray-500">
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
