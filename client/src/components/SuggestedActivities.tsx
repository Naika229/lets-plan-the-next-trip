import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Mountain, 
  Camera, 
  Compass, 
  Utensils, 
  ShoppingBag,
  Waves,
  TreePine,
  Building,
  Music,
  Heart
} from "lucide-react";

interface Activity {
  name: string;
  description: string;
  type: "must-see" | "adventure" | "food" | "culture";
  difficulty?: "easy" | "moderate" | "challenging";
}

interface DestinationActivities {
  mustSee: Activity[];
  adventures: Activity[];
  foodExperiences: Activity[];
  culturalSites: Activity[];
}

const destinationActivities: Record<string, DestinationActivities> = {
  "San Juan": {
    mustSee: [
      { name: "El Morro Fortress", description: "16th-century Spanish fortress with stunning ocean views", type: "must-see" },
      { name: "Old San Juan", description: "Colorful colonial streets with blue cobblestones", type: "must-see" },
      { name: "La Fortaleza", description: "Oldest executive mansion in continuous use in the Americas", type: "must-see" },
      { name: "Condado Beach", description: "Popular beach with resorts and water sports", type: "must-see" },
    ],
    adventures: [
      { name: "Bioluminescent Bay Kayaking", description: "Paddle through glowing waters at night", type: "adventure", difficulty: "easy" },
      { name: "El Yunque Rainforest Hiking", description: "Explore the only tropical rainforest in the US", type: "adventure", difficulty: "moderate" },
      { name: "Zipline at Toro Verde", description: "One of the longest ziplines in the world", type: "adventure", difficulty: "moderate" },
      { name: "Snorkeling at Flamenco Beach", description: "Crystal-clear waters with vibrant marine life", type: "adventure", difficulty: "easy" },
    ],
    foodExperiences: [
      { name: "Mofongo", description: "Mashed plantains with garlic and pork", type: "food" },
      { name: "Lechon Asado", description: "Slow-roasted whole pig, a Puerto Rican specialty", type: "food" },
      { name: "Piña Colada at Barrachina", description: "Birthplace of the famous cocktail", type: "food" },
      { name: "La Ruta del Lechon", description: "Mountain road famous for roadside pork restaurants", type: "food" },
    ],
    culturalSites: [
      { name: "Museo de las Americas", description: "Art and history of the Americas", type: "culture" },
      { name: "San Juan Cathedral", description: "Second oldest cathedral in the Americas", type: "culture" },
      { name: "Bomba Dancing", description: "Traditional Afro-Puerto Rican music and dance", type: "culture" },
      { name: "Casa Bacardi", description: "Tour the famous rum distillery", type: "culture" },
    ],
  },
  "Paris": {
    mustSee: [
      { name: "Eiffel Tower", description: "Iconic iron lattice tower with panoramic views", type: "must-see" },
      { name: "Louvre Museum", description: "World's largest art museum, home to Mona Lisa", type: "must-see" },
      { name: "Notre-Dame Cathedral", description: "Medieval Gothic cathedral on Ile de la Cite", type: "must-see" },
      { name: "Champs-Elysees", description: "Famous avenue for shopping and strolling", type: "must-see" },
    ],
    adventures: [
      { name: "Seine River Cruise", description: "See Paris landmarks from the water", type: "adventure", difficulty: "easy" },
      { name: "Catacombs of Paris", description: "Underground ossuaries with millions of remains", type: "adventure", difficulty: "easy" },
      { name: "Hot Air Balloon at Versailles", description: "Float above the palace gardens", type: "adventure", difficulty: "easy" },
      { name: "Bike Tour of Montmartre", description: "Cycle through artistic neighborhood", type: "adventure", difficulty: "moderate" },
    ],
    foodExperiences: [
      { name: "Croissants at a Local Bakery", description: "Fresh, buttery pastries for breakfast", type: "food" },
      { name: "French Onion Soup", description: "Classic soup with melted cheese", type: "food" },
      { name: "Escargot", description: "Snails in garlic butter sauce", type: "food" },
      { name: "Macarons at Laduree", description: "Iconic French confections", type: "food" },
    ],
    culturalSites: [
      { name: "Musee d'Orsay", description: "Impressionist masterpieces in a former train station", type: "culture" },
      { name: "Montmartre & Sacre-Coeur", description: "Bohemian neighborhood with hilltop basilica", type: "culture" },
      { name: "Opera Garnier", description: "Opulent 19th-century opera house", type: "culture" },
      { name: "Palace of Versailles", description: "Lavish royal residence with gardens", type: "culture" },
    ],
  },
  "Tokyo": {
    mustSee: [
      { name: "Shibuya Crossing", description: "World's busiest pedestrian intersection", type: "must-see" },
      { name: "Senso-ji Temple", description: "Tokyo's oldest and most famous temple", type: "must-see" },
      { name: "Tokyo Tower", description: "Iconic red and white communications tower", type: "must-see" },
      { name: "Meiji Shrine", description: "Tranquil Shinto shrine in a forested park", type: "must-see" },
    ],
    adventures: [
      { name: "Mount Fuji Day Trip", description: "Visit Japan's iconic volcano", type: "adventure", difficulty: "moderate" },
      { name: "TeamLab Borderless", description: "Immersive digital art museum", type: "adventure", difficulty: "easy" },
      { name: "Robot Restaurant Show", description: "Bizarre and entertaining robot performance", type: "adventure", difficulty: "easy" },
      { name: "Tsukiji Fish Market Tour", description: "Early morning seafood market experience", type: "adventure", difficulty: "easy" },
    ],
    foodExperiences: [
      { name: "Sushi at Tsukiji Outer Market", description: "Fresh sushi from expert chefs", type: "food" },
      { name: "Ramen in a Local Shop", description: "Authentic Japanese noodle soup", type: "food" },
      { name: "Wagyu Beef Experience", description: "Premium Japanese beef", type: "food" },
      { name: "Izakaya Hopping", description: "Japanese pub crawl experience", type: "food" },
    ],
    culturalSites: [
      { name: "Akihabara Electric Town", description: "Anime, gaming, and electronics hub", type: "culture" },
      { name: "Harajuku Fashion District", description: "Youth fashion and street style", type: "culture" },
      { name: "Sumo Wrestling", description: "Watch a traditional sumo match", type: "culture" },
      { name: "Tea Ceremony Experience", description: "Traditional Japanese tea ritual", type: "culture" },
    ],
  },
};

const defaultActivities: DestinationActivities = {
  mustSee: [
    { name: "Historic City Center", description: "Explore the main historical district", type: "must-see" },
    { name: "Local Landmark", description: "Visit the most iconic site in the area", type: "must-see" },
    { name: "Scenic Viewpoint", description: "Find the best panoramic views", type: "must-see" },
    { name: "Main Square", description: "The heart of local culture and gatherings", type: "must-see" },
  ],
  adventures: [
    { name: "Nature Hiking", description: "Explore nearby trails and natural areas", type: "adventure", difficulty: "moderate" },
    { name: "Water Activities", description: "Try local water sports or boat tours", type: "adventure", difficulty: "easy" },
    { name: "Guided Tours", description: "Join a walking or bike tour", type: "adventure", difficulty: "easy" },
    { name: "Local Excursion", description: "Day trip to nearby attractions", type: "adventure", difficulty: "moderate" },
  ],
  foodExperiences: [
    { name: "Local Cuisine Tasting", description: "Sample traditional regional dishes", type: "food" },
    { name: "Street Food Tour", description: "Discover authentic street vendors", type: "food" },
    { name: "Fine Dining", description: "Experience upscale local restaurants", type: "food" },
    { name: "Food Market Visit", description: "Explore local markets and vendors", type: "food" },
  ],
  culturalSites: [
    { name: "Local Museum", description: "Learn about regional history and art", type: "culture" },
    { name: "Religious Sites", description: "Visit temples, churches, or mosques", type: "culture" },
    { name: "Traditional Performance", description: "Watch local music or dance", type: "culture" },
    { name: "Artisan Workshops", description: "See traditional crafts being made", type: "culture" },
  ],
};

interface SuggestedActivitiesProps {
  destination: string;
}

export function SuggestedActivities({ destination }: SuggestedActivitiesProps) {
  const cityName = destination.split(",")[0].trim();
  const activities = destinationActivities[cityName] || defaultActivities;

  const getDifficultyColor = (difficulty?: string) => {
    switch (difficulty) {
      case "easy": return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200";
      case "moderate": return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200";
      case "challenging": return "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200";
      default: return "";
    }
  };

  return (
    <Card data-testid="suggested-activities">
      <CardHeader className="pb-2">
        <CardTitle className="flex items-center gap-2 text-lg">
          <Compass className="h-5 w-5 text-primary" />
          Must-Try Activities & Experiences
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="must-see" className="w-full">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="must-see" className="text-xs sm:text-sm" data-testid="tab-must-see">
              <Camera className="h-4 w-4 mr-1 hidden sm:inline" />
              Must-See
            </TabsTrigger>
            <TabsTrigger value="adventure" className="text-xs sm:text-sm" data-testid="tab-adventure">
              <Mountain className="h-4 w-4 mr-1 hidden sm:inline" />
              Adventure
            </TabsTrigger>
            <TabsTrigger value="food" className="text-xs sm:text-sm" data-testid="tab-food">
              <Utensils className="h-4 w-4 mr-1 hidden sm:inline" />
              Food
            </TabsTrigger>
            <TabsTrigger value="culture" className="text-xs sm:text-sm" data-testid="tab-culture">
              <Building className="h-4 w-4 mr-1 hidden sm:inline" />
              Culture
            </TabsTrigger>
          </TabsList>

          <TabsContent value="must-see" className="mt-4 space-y-3">
            {activities.mustSee.map((activity, i) => (
              <div key={i} className="flex items-start gap-3 rounded-lg bg-muted/50 p-3" data-testid={`activity-must-see-${i}`}>
                <Camera className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                <div>
                  <p className="font-medium">{activity.name}</p>
                  <p className="text-sm text-muted-foreground">{activity.description}</p>
                </div>
              </div>
            ))}
          </TabsContent>

          <TabsContent value="adventure" className="mt-4 space-y-3">
            {activities.adventures.map((activity, i) => (
              <div key={i} className="flex items-start gap-3 rounded-lg bg-muted/50 p-3" data-testid={`activity-adventure-${i}`}>
                <Mountain className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                <div className="flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="font-medium">{activity.name}</p>
                    {activity.difficulty && (
                      <Badge variant="outline" className={getDifficultyColor(activity.difficulty)}>
                        {activity.difficulty}
                      </Badge>
                    )}
                  </div>
                  <p className="text-sm text-muted-foreground">{activity.description}</p>
                </div>
              </div>
            ))}
          </TabsContent>

          <TabsContent value="food" className="mt-4 space-y-3">
            {activities.foodExperiences.map((activity, i) => (
              <div key={i} className="flex items-start gap-3 rounded-lg bg-muted/50 p-3" data-testid={`activity-food-${i}`}>
                <Utensils className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                <div>
                  <p className="font-medium">{activity.name}</p>
                  <p className="text-sm text-muted-foreground">{activity.description}</p>
                </div>
              </div>
            ))}
          </TabsContent>

          <TabsContent value="culture" className="mt-4 space-y-3">
            {activities.culturalSites.map((activity, i) => (
              <div key={i} className="flex items-start gap-3 rounded-lg bg-muted/50 p-3" data-testid={`activity-culture-${i}`}>
                <Building className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                <div>
                  <p className="font-medium">{activity.name}</p>
                  <p className="text-sm text-muted-foreground">{activity.description}</p>
                </div>
              </div>
            ))}
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}

export function SuggestedActivitiesSkeleton() {
  return (
    <Card>
      <CardHeader className="pb-2">
        <div className="h-6 w-48 animate-pulse rounded bg-muted" />
      </CardHeader>
      <CardContent>
        <div className="h-10 w-full animate-pulse rounded bg-muted mb-4" />
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="flex items-start gap-3 rounded-lg bg-muted/50 p-3">
              <div className="h-5 w-5 animate-pulse rounded bg-muted" />
              <div className="flex-1 space-y-2">
                <div className="h-4 w-32 animate-pulse rounded bg-muted" />
                <div className="h-3 w-full animate-pulse rounded bg-muted" />
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
