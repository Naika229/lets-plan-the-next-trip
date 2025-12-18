import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import { Icon } from "leaflet";
import "leaflet/dist/leaflet.css";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { MapPin, Palmtree, ExternalLink } from "lucide-react";
import { puertoRicoTowns } from "@/data/puertoRicoTowns";

const customIcon = new Icon({
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

const getRegionColor = (region: string) => {
  switch (region) {
    case "Metro": return "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200";
    case "North": return "bg-cyan-100 text-cyan-800 dark:bg-cyan-900 dark:text-cyan-200";
    case "South": return "bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200";
    case "East": return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200";
    case "West": return "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200";
    case "Islands": return "bg-teal-100 text-teal-800 dark:bg-teal-900 dark:text-teal-200";
    case "Central": case "Central Mountains": return "bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-200";
    default: return "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200";
  }
};

export function WorldAttractionsMap() {
  return (
    <Card className="overflow-hidden" data-testid="puerto-rico-attractions-map">
      <CardHeader className="pb-2">
        <CardTitle className="text-lg flex items-center gap-2">
          <Palmtree className="h-5 w-5 text-primary" />
          Explore All 78 Puerto Rico Municipalities
        </CardTitle>
        <p className="text-sm text-muted-foreground">
          Click any pin to discover attractions, beaches, and things to do
        </p>
      </CardHeader>
      <CardContent className="p-0">
        <div className="h-[450px] w-full">
          <MapContainer
            center={[18.22, -66.45]}
            zoom={9}
            scrollWheelZoom={true}
            className="h-full w-full"
            style={{ background: "hsl(var(--muted))" }}
          >
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            {puertoRicoTowns.map((town) => (
              <Marker
                key={town.name}
                position={town.coordinates}
                icon={customIcon}
              >
                <Popup>
                  <div className="min-w-[240px] p-1">
                    <div className="flex items-start gap-2 mb-2">
                      <MapPin className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                      <div>
                        <h3 className="font-semibold text-sm">{town.name}</h3>
                        <Badge variant="outline" className={`text-xs mt-1 ${getRegionColor(town.region)}`}>
                          {town.region}
                        </Badge>
                      </div>
                    </div>
                    <p className="text-xs text-foreground/80 mb-2">{town.description}</p>
                    
                    <div className="mb-2">
                      <p className="text-xs font-medium mb-1">Top Attractions:</p>
                      <ul className="text-xs text-muted-foreground space-y-0.5">
                        {town.attractions.slice(0, 3).map((attr, i) => (
                          <li key={i} className="flex items-center gap-1">
                            <span className="w-1 h-1 rounded-full bg-primary shrink-0" />
                            {attr.url ? (
                              <a 
                                href={attr.url} 
                                target="_blank" 
                                rel="noopener noreferrer"
                                className="hover:text-primary hover:underline"
                              >
                                {attr.name}
                              </a>
                            ) : (
                              attr.name
                            )}
                          </li>
                        ))}
                      </ul>
                    </div>

                    {town.website && (
                      <a 
                        href={town.website} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs text-primary hover:underline"
                      >
                        Visit Official Website <ExternalLink className="h-3 w-3" />
                      </a>
                    )}
                  </div>
                </Popup>
              </Marker>
            ))}
          </MapContainer>
        </div>
        <div className="p-4 border-t border-border">
          <p className="text-xs text-muted-foreground mb-3">Featured destinations:</p>
          <div className="flex flex-wrap gap-2">
            {puertoRicoTowns.slice(0, 8).map((town) => (
              <a 
                key={town.name}
                href={town.website}
                target="_blank"
                rel="noopener noreferrer"
              >
                <Badge variant="outline" className="text-xs hover-elevate cursor-pointer">
                  <MapPin className="mr-1 h-3 w-3" />
                  {town.name}
                </Badge>
              </a>
            ))}
            <Badge variant="secondary" className="text-xs">
              +{puertoRicoTowns.length - 8} more on map
            </Badge>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export { puertoRicoTowns };
