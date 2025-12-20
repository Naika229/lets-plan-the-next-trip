import { QRCodeSVG } from "qrcode.react";
import { Button } from "@/components/ui/button";
import { Download, Printer } from "lucide-react";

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
            <header className="mb-8 text-center">
              <h1 
                className="text-4xl font-bold tracking-wide"
                style={{ color: "#0039A6" }}
              >
                OTERO VILLAGE
              </h1>
              <div className="mt-2 flex flex-col items-center gap-1">
                <span className="text-xl font-semibold text-gray-800">INTERACTIVE TRIP PLANNER</span>
                <span className="text-lg text-gray-600">PLANIFICADOR INTERACTIVO DE VIAJE</span>
              </div>
            </header>

            <div className="flex flex-1 gap-8">
              <div className="flex-1 space-y-4 border-r border-gray-200 pr-6">
                <h2 
                  className="text-2xl font-bold"
                  style={{ color: "#DC143C" }}
                >
                  Plan Your Stay. Your Way.
                </h2>
                <p className="text-base text-gray-700">
                  Create a personalized Puerto Rico itinerary in minutes.
                </p>
                <p className="text-base text-gray-700">
                  Explore suggested categories.
                </p>
                <p className="text-base text-gray-700">
                  Your trip plan is fully interactive for all types of travelers.
                </p>
                <div className="mt-6 rounded-lg bg-blue-50 p-4">
                  <p className="font-bold text-blue-900">START HERE</p>
                  <p className="text-sm text-blue-800">Scan to open the interactive planner.</p>
                </div>
              </div>

              <div className="flex-1 space-y-4 pl-2">
                <h2 
                  className="text-2xl font-bold"
                  style={{ color: "#DC143C" }}
                >
                  Planifica tu estadía. A tu manera.
                </h2>
                <p className="text-base text-gray-700">
                  Crea un itinerario personalizado para tu viaje a Puerto Rico en minutos.
                </p>
                <p className="text-base text-gray-700">
                  Explora categorías sugeridas.
                </p>
                <p className="text-base text-gray-700">
                  Tu planificador es interactivo para todo tipo de viajeros.
                </p>
                <div className="mt-6 rounded-lg bg-red-50 p-4">
                  <p className="font-bold text-red-900">COMIENZA AQUÍ</p>
                  <p className="text-sm text-red-800">Escanea para abrir tu planificador interactivo.</p>
                </div>
              </div>
            </div>

            <div className="my-8 flex justify-center">
              <div className="rounded-xl border-4 border-gray-800 bg-white p-4">
                <QRCodeSVG 
                  value={partnerUrl}
                  size={180}
                  level="H"
                  includeMargin={false}
                />
              </div>
            </div>

            <footer className="mt-auto space-y-2 border-t border-gray-200 pt-4 text-center">
              <p className="text-base font-medium text-gray-800">
                This is our gift to you, completely <span className="font-bold text-green-600">FREE</span>.
              </p>
              <p className="text-base font-medium text-gray-800">
                Este es nuestro regalo, <span className="font-bold text-green-600">GRATIS</span>
              </p>
              <p className="text-sm text-gray-600">
                Simple, fast, mobile-friendly.
              </p>
              <p className="mt-4 text-xs text-gray-500">
                Licensed to Otero Village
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
