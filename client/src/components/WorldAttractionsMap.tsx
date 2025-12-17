import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import { Icon } from "leaflet";
import "leaflet/dist/leaflet.css";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { MapPin, Star, Globe } from "lucide-react";

const topAttractions = [
  {
    id: 1,
    name: "El Morro",
    location: "San Juan, Puerto Rico",
    coordinates: [18.4702, -66.1214] as [number, number],
    visitors: "1.2M/year",
    description: "16th-century Spanish fortress guarding San Juan Bay",
  },
  {
    id: 2,
    name: "Eiffel Tower",
    location: "Paris, France",
    coordinates: [48.8584, 2.2945] as [number, number],
    visitors: "7M/year",
    description: "Iconic iron lattice tower on the Champ de Mars",
  },
  {
    id: 3,
    name: "Colosseum",
    location: "Rome, Italy",
    coordinates: [41.8902, 12.4922] as [number, number],
    visitors: "7.6M/year",
    description: "Ancient Roman amphitheater and gladiatorial arena",
  },
  {
    id: 4,
    name: "Machu Picchu",
    location: "Cusco, Peru",
    coordinates: [-13.1631, -72.545] as [number, number],
    visitors: "1.5M/year",
    description: "15th-century Incan citadel in the Andes Mountains",
  },
  {
    id: 5,
    name: "Great Wall of China",
    location: "Beijing, China",
    coordinates: [40.4319, 116.5704] as [number, number],
    visitors: "10M/year",
    description: "Ancient fortification stretching 13,000+ miles",
  },
  {
    id: 6,
    name: "Taj Mahal",
    location: "Agra, India",
    coordinates: [27.1751, 78.0421] as [number, number],
    visitors: "8M/year",
    description: "Ivory-white marble mausoleum and UNESCO World Heritage Site",
  },
  {
    id: 7,
    name: "Grand Canyon",
    location: "Arizona, USA",
    coordinates: [36.0544, -112.1401] as [number, number],
    visitors: "6M/year",
    description: "Steep-sided canyon carved by the Colorado River",
  },
  {
    id: 8,
    name: "Christ the Redeemer",
    location: "Rio de Janeiro, Brazil",
    coordinates: [-22.9519, -43.2105] as [number, number],
    visitors: "2M/year",
    description: "Art Deco statue of Jesus Christ atop Corcovado mountain",
  },
  {
    id: 9,
    name: "Petra",
    location: "Ma'an, Jordan",
    coordinates: [30.3285, 35.4444] as [number, number],
    visitors: "1M/year",
    description: "Ancient city carved into rose-red cliffs",
  },
  {
    id: 10,
    name: "Sydney Opera House",
    location: "Sydney, Australia",
    coordinates: [-33.8568, 151.2153] as [number, number],
    visitors: "10.9M/year",
    description: "Iconic performing arts venue with distinctive sail design",
  },
];

const customIcon = new Icon({
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

export function WorldAttractionsMap() {
  return (
    <Card className="overflow-hidden" data-testid="world-attractions-map">
      <CardHeader className="pb-2">
        <CardTitle className="text-lg flex items-center gap-2">
          <Globe className="h-5 w-5 text-primary" />
          Top 10 Tourist Attractions in the World
        </CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        <div className="h-[400px] w-full">
          <MapContainer
            center={[20, 0]}
            zoom={2}
            scrollWheelZoom={true}
            className="h-full w-full"
            style={{ background: "hsl(var(--muted))" }}
          >
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            {topAttractions.map((attraction) => (
              <Marker
                key={attraction.id}
                position={attraction.coordinates}
                icon={customIcon}
              >
                <Popup>
                  <div className="min-w-[200px] p-1">
                    <div className="flex items-start gap-2 mb-2">
                      <MapPin className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                      <div>
                        <h3 className="font-semibold text-sm">{attraction.name}</h3>
                        <p className="text-xs text-muted-foreground">{attraction.location}</p>
                      </div>
                    </div>
                    <p className="text-xs text-foreground/80 mb-2">{attraction.description}</p>
                    <div className="flex items-center gap-1 text-xs">
                      <Star className="h-3 w-3 text-yellow-500" />
                      <span className="text-muted-foreground">{attraction.visitors} visitors</span>
                    </div>
                  </div>
                </Popup>
              </Marker>
            ))}
          </MapContainer>
        </div>
        <div className="p-4 border-t border-border">
          <div className="flex flex-wrap gap-2">
            {topAttractions.slice(0, 5).map((attraction) => (
              <Badge key={attraction.id} variant="outline" className="text-xs">
                <MapPin className="mr-1 h-3 w-3" />
                {attraction.name}
              </Badge>
            ))}
            <Badge variant="secondary" className="text-xs">
              +5 more
            </Badge>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
