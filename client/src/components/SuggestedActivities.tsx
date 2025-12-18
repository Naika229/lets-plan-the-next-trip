import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Mountain, 
  Camera, 
  Compass, 
  Utensils, 
  Building,
  Plus,
  ExternalLink,
  Check
} from "lucide-react";

interface Activity {
  name: string;
  description: string;
  type: "must-see" | "adventure" | "food" | "culture";
  difficulty?: "easy" | "moderate" | "challenging";
  url?: string;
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
      { name: "El Morro Fortress", description: "16th-century Spanish fortress with stunning ocean views", type: "must-see", url: "https://www.nps.gov/saju/learn/historyculture/el-morro.htm" },
      { name: "Old San Juan", description: "Colorful colonial streets with blue cobblestones", type: "must-see", url: "https://www.discoverpuertorico.com/region/old-san-juan" },
      { name: "La Fortaleza", description: "Oldest executive mansion in continuous use in the Americas", type: "must-see", url: "https://fortaleza.pr.gov/" },
      { name: "Condado Beach", description: "Popular beach with resorts and water sports", type: "must-see", url: "https://www.discoverpuertorico.com/profile/condado-beach" },
    ],
    adventures: [
      { name: "Bioluminescent Bay Kayaking", description: "Paddle through glowing waters at night", type: "adventure", difficulty: "easy", url: "https://www.discoverpuertorico.com/article/bioluminescent-bays-puerto-rico" },
      { name: "El Yunque Rainforest Hiking", description: "Explore the only tropical rainforest in the US", type: "adventure", difficulty: "moderate", url: "https://www.fs.usda.gov/elyunque" },
      { name: "Zipline at Toro Verde", description: "One of the longest ziplines in the world", type: "adventure", difficulty: "moderate", url: "https://toroverdepr.com/" },
      { name: "Snorkeling at Flamenco Beach", description: "Crystal-clear waters with vibrant marine life", type: "adventure", difficulty: "easy", url: "https://www.discoverpuertorico.com/profile/flamenco-beach" },
    ],
    foodExperiences: [
      { name: "Mofongo", description: "Mashed plantains with garlic and pork", type: "food", url: "https://www.discoverpuertorico.com/article/must-try-puerto-rican-dishes" },
      { name: "Lechon Asado", description: "Slow-roasted whole pig, a Puerto Rican specialty", type: "food", url: "https://www.discoverpuertorico.com/article/ruta-del-lechon" },
      { name: "Pina Colada at Barrachina", description: "Birthplace of the famous cocktail", type: "food", url: "https://barrachina.com/" },
      { name: "La Ruta del Lechon", description: "Mountain road famous for roadside pork restaurants", type: "food", url: "https://www.discoverpuertorico.com/article/ruta-del-lechon" },
    ],
    culturalSites: [
      { name: "Museo de las Americas", description: "Art and history of the Americas", type: "culture", url: "https://museodelasamericas.org/" },
      { name: "San Juan Cathedral", description: "Second oldest cathedral in the Americas", type: "culture", url: "https://www.catedralsanjuan.com/" },
      { name: "Bomba Dancing", description: "Traditional Afro-Puerto Rican music and dance", type: "culture", url: "https://www.discoverpuertorico.com/article/bomba-plena" },
      { name: "Casa Bacardi", description: "Tour the famous rum distillery", type: "culture", url: "https://www.casabacardi.com/" },
    ],
  },
  "Ponce": {
    mustSee: [
      { name: "Parque de Bombas", description: "Iconic red and black striped firehouse museum", type: "must-see", url: "https://www.discoverpuertorico.com/profile/parque-de-bombas" },
      { name: "Plaza Las Delicias", description: "Historic main plaza with fountain and cathedral", type: "must-see", url: "https://www.discoverpuertorico.com/profile/plaza-las-delicias" },
      { name: "Castillo Serralles", description: "Spanish Revival mansion with stunning views", type: "must-see", url: "https://castilloserralles.org/" },
      { name: "La Guancha Boardwalk", description: "Waterfront promenade with restaurants and views", type: "must-see", url: "https://www.discoverpuertorico.com/profile/la-guancha" },
    ],
    adventures: [
      { name: "Hacienda Buena Vista Tour", description: "Historic coffee plantation in the mountains", type: "adventure", difficulty: "easy", url: "https://www.paralanaturaleza.org/en/hacienda-buena-vista/" },
      { name: "Caja de Muertos Island", description: "Uninhabited island with pristine beaches", type: "adventure", difficulty: "moderate", url: "https://www.discoverpuertorico.com/profile/caja-de-muertos" },
      { name: "Rio Portugues Cave", description: "Underground river cave exploration", type: "adventure", difficulty: "moderate" },
      { name: "Snorkeling at La Parguera", description: "Explore coral reefs and bioluminescent bay", type: "adventure", difficulty: "easy", url: "https://www.discoverpuertorico.com/profile/phosphorescent-bay-la-parguera" },
    ],
    foodExperiences: [
      { name: "King's Cream Helados", description: "Famous local ice cream shop since 1964", type: "food", url: "https://www.kingscream.com/" },
      { name: "Ponce Traditional Market", description: "Fresh produce and local delicacies", type: "food" },
      { name: "Seafood at La Guancha", description: "Fresh catches at the waterfront", type: "food" },
      { name: "Dulce de Leche Cortada", description: "Traditional Ponce sweet treat", type: "food" },
    ],
    culturalSites: [
      { name: "Museo de Arte de Ponce", description: "World-class art museum with European masterpieces", type: "culture", url: "https://www.museoarteponce.org/" },
      { name: "Catedral de Nuestra Senora", description: "Historic cathedral on the main plaza", type: "culture" },
      { name: "Centro Ceremonial Indigena de Tibes", description: "Ancient Taino ceremonial grounds", type: "culture", url: "https://www.discoverpuertorico.com/profile/centro-ceremonial-indigena-de-tibes" },
      { name: "Teatro La Perla", description: "Historic 19th-century theater", type: "culture" },
    ],
  },
  "Rincon": {
    mustSee: [
      { name: "Domes Beach", description: "World-famous surfing beach with lighthouse", type: "must-see", url: "https://www.discoverpuertorico.com/profile/domes-beach" },
      { name: "Rincon Lighthouse", description: "Historic lighthouse with panoramic ocean views", type: "must-see" },
      { name: "Steps Beach", description: "Excellent snorkeling with sea turtles", type: "must-see", url: "https://www.discoverpuertorico.com/profile/steps-beach" },
      { name: "Sunset at El Faro Park", description: "Best sunset views in Puerto Rico", type: "must-see" },
    ],
    adventures: [
      { name: "Surfing Lessons", description: "Learn to surf on world-class waves", type: "adventure", difficulty: "moderate", url: "https://www.rinconsurfschool.com/" },
      { name: "Whale Watching", description: "See humpback whales from January to March", type: "adventure", difficulty: "easy" },
      { name: "Paddleboard at Sandy Beach", description: "Calm waters perfect for SUP", type: "adventure", difficulty: "easy" },
      { name: "Scuba Diving at Desecheo Island", description: "Pristine diving with diverse marine life", type: "adventure", difficulty: "moderate" },
    ],
    foodExperiences: [
      { name: "Fresh Seafood at The Pool Bar", description: "Beachfront dining with fresh catches", type: "food" },
      { name: "Breakfast at English Rose", description: "Popular brunch spot", type: "food" },
      { name: "Craft Beer at Rincon Beer Company", description: "Local microbrewery", type: "food", url: "https://rinconbeercompany.com/" },
      { name: "Sunset Dinner at Tamboo", description: "Beach bar with ocean views", type: "food" },
    ],
    culturalSites: [
      { name: "Punta Higuero Lighthouse", description: "Historic lighthouse dating to 1892", type: "culture" },
      { name: "Local Art Galleries", description: "Discover local artists and crafts", type: "culture" },
      { name: "Surf Culture Museum", description: "Learn about Rincon's surfing heritage", type: "culture" },
      { name: "Farmers Market", description: "Local produce and artisan goods", type: "culture" },
    ],
  },
  "Fajardo": {
    mustSee: [
      { name: "Las Cabezas de San Juan", description: "Nature reserve with lighthouse and ecosystems", type: "must-see", url: "https://www.paralanaturaleza.org/en/las-cabezas-de-san-juan/" },
      { name: "Seven Seas Beach", description: "Calm crescent-shaped beach perfect for families", type: "must-see", url: "https://www.discoverpuertorico.com/profile/seven-seas-beach" },
      { name: "Laguna Grande Bio Bay", description: "One of the brightest bioluminescent bays", type: "must-see", url: "https://www.discoverpuertorico.com/article/bioluminescent-bays-puerto-rico" },
      { name: "El Conquistador Resort Views", description: "Panoramic views of nearby islands", type: "must-see" },
    ],
    adventures: [
      { name: "Bio Bay Kayaking", description: "Paddle through glowing waters at night", type: "adventure", difficulty: "easy", url: "https://www.kayakingpuertorico.com/" },
      { name: "Culebra Day Trip", description: "Ferry to the island paradise", type: "adventure", difficulty: "easy", url: "https://www.discoverpuertorico.com/island/culebra" },
      { name: "Icacos Island Snorkeling", description: "Pristine uninhabited cay", type: "adventure", difficulty: "easy" },
      { name: "Jet Skiing in Marina", description: "Explore the coast on water", type: "adventure", difficulty: "easy" },
    ],
    foodExperiences: [
      { name: "Seafood at La Estacion", description: "Fresh local catches", type: "food" },
      { name: "Kiosks at Luquillo Beach", description: "Famous food stalls nearby", type: "food", url: "https://www.discoverpuertorico.com/profile/luquillo-kiosks" },
      { name: "Fresh Lobster", description: "Local fishermen's daily catch", type: "food" },
      { name: "Puerto Rican Breakfast", description: "Traditional morning fare", type: "food" },
    ],
    culturalSites: [
      { name: "Faro Las Cabezas de San Juan", description: "19th-century lighthouse", type: "culture", url: "https://www.paralanaturaleza.org/en/las-cabezas-de-san-juan/" },
      { name: "Plaza de Recreo", description: "Historic town square", type: "culture" },
      { name: "Local Fishing Villages", description: "Traditional coastal communities", type: "culture" },
      { name: "Marina Puerto del Rey", description: "Largest marina in the Caribbean", type: "culture" },
    ],
  },
  "Vieques": {
    mustSee: [
      { name: "Mosquito Bay", description: "Brightest bioluminescent bay in the world", type: "must-see", url: "https://www.discoverpuertorico.com/profile/bioluminescent-bay-vieques" },
      { name: "Sun Bay Beach", description: "Half-moon shaped public beach", type: "must-see", url: "https://www.discoverpuertorico.com/profile/sun-bay" },
      { name: "Black Sand Beach", description: "Unique volcanic black sand shoreline", type: "must-see" },
      { name: "Playa Caracas (Red Beach)", description: "Pristine beach in wildlife refuge", type: "must-see" },
    ],
    adventures: [
      { name: "Bio Bay Night Kayaking", description: "World's brightest bioluminescent waters", type: "adventure", difficulty: "easy", url: "https://www.discoverpuertorico.com/article/bioluminescent-bays-puerto-rico" },
      { name: "Snorkeling at Blue Beach", description: "Crystal clear waters and coral reefs", type: "adventure", difficulty: "easy" },
      { name: "Wild Horse Watching", description: "See free-roaming horses on the island", type: "adventure", difficulty: "easy" },
      { name: "Hiking in Wildlife Refuge", description: "Former naval base turned nature reserve", type: "adventure", difficulty: "moderate", url: "https://www.fws.gov/refuge/vieques" },
    ],
    foodExperiences: [
      { name: "Fresh Fish Tacos", description: "Local catch prepared island-style", type: "food" },
      { name: "El Quenepo Restaurant", description: "Fine dining with island flavors", type: "food" },
      { name: "Roadside Alcapurrias", description: "Traditional Puerto Rican fritters", type: "food" },
      { name: "Island BBQ", description: "Slow-cooked local specialties", type: "food" },
    ],
    culturalSites: [
      { name: "Fortin Conde de Mirasol", description: "Last Spanish fort built in the Americas", type: "culture" },
      { name: "Isabel Segunda Town", description: "Main town with local shops and eateries", type: "culture" },
      { name: "Esperanza Village", description: "Laid-back waterfront community", type: "culture" },
      { name: "Vieques Art & History Museum", description: "Learn about island heritage", type: "culture" },
    ],
  },
  "Culebra": {
    mustSee: [
      { name: "Flamenco Beach", description: "Consistently rated top beach in the world", type: "must-see", url: "https://www.discoverpuertorico.com/profile/flamenco-beach" },
      { name: "Culebrita Island", description: "Uninhabited island with pristine beaches", type: "must-see" },
      { name: "Tamarindo Beach", description: "Sea turtle nesting ground", type: "must-see" },
      { name: "Carlos Rosario Beach", description: "Best snorkeling on the island", type: "must-see" },
    ],
    adventures: [
      { name: "Snorkeling at Carlos Rosario", description: "Swim with sea turtles and tropical fish", type: "adventure", difficulty: "easy" },
      { name: "Kayak to Luis Pena Cay", description: "Paddle to marine reserve", type: "adventure", difficulty: "moderate" },
      { name: "Scuba Diving", description: "Explore coral reefs and shipwrecks", type: "adventure", difficulty: "moderate" },
      { name: "Boat Tour to Culebrita", description: "Visit lighthouse and tide pools", type: "adventure", difficulty: "easy" },
    ],
    foodExperiences: [
      { name: "Dinghy Dock Restaurant", description: "Waterfront dining with fresh seafood", type: "food" },
      { name: "Zaco's Tacos", description: "Famous fish tacos on the island", type: "food" },
      { name: "Fresh Coconut Water", description: "From local vendors on the beach", type: "food" },
      { name: "Mamacita's Restaurant", description: "Caribbean fusion cuisine", type: "food" },
    ],
    culturalSites: [
      { name: "Culebrita Lighthouse", description: "Historic lighthouse with panoramic views", type: "culture" },
      { name: "Dewey Town", description: "Small town center with local charm", type: "culture" },
      { name: "Tank on Flamenco Beach", description: "Graffiti-covered WWII tank", type: "culture" },
      { name: "Local Art Shops", description: "Island-made crafts and souvenirs", type: "culture" },
    ],
  },
  "Aguadilla": {
    mustSee: [
      { name: "Crash Boat Beach", description: "Famous beach with colorful boats and clear water", type: "must-see", url: "https://www.discoverpuertorico.com/profile/crash-boat-beach" },
      { name: "Punta Borinquen Lighthouse", description: "Historic lighthouse with golf course views", type: "must-see" },
      { name: "Survival Beach", description: "Secluded beach accessible by hiking", type: "must-see" },
      { name: "Las Ruinas Lighthouse", description: "Lighthouse ruins with sunset views", type: "must-see" },
    ],
    adventures: [
      { name: "Surfing at Gas Chambers", description: "Expert-level surf break", type: "adventure", difficulty: "challenging" },
      { name: "Cliff Jumping at Crash Boat", description: "Jump from the iconic pier", type: "adventure", difficulty: "moderate" },
      { name: "Snorkeling at Pena Blanca", description: "Calm waters with marine life", type: "adventure", difficulty: "easy" },
      { name: "Aquatica Waterpark", description: "Waterslides and family fun", type: "adventure", difficulty: "easy", url: "https://www.lascolonadillas.com/" },
    ],
    foodExperiences: [
      { name: "Fresh Fish at Crash Boat", description: "Beachside seafood vendors", type: "food" },
      { name: "Mofongo Relleno", description: "Stuffed plantain with various fillings", type: "food" },
      { name: "Local Bakeries", description: "Fresh bread and pastries", type: "food" },
      { name: "Sunset Dining", description: "Oceanfront restaurants with views", type: "food" },
    ],
    culturalSites: [
      { name: "Parque de Colon", description: "Main plaza with historic buildings", type: "culture" },
      { name: "Museo de Arte de Aguadilla", description: "Local art museum", type: "culture" },
      { name: "Old Ramey Air Force Base", description: "Historic military installations", type: "culture" },
      { name: "Plaza de Recreo", description: "Town center gathering place", type: "culture" },
    ],
  },
  "Cabo Rojo": {
    mustSee: [
      { name: "Los Morrillos Lighthouse", description: "Clifftop lighthouse with dramatic views", type: "must-see", url: "https://www.discoverpuertorico.com/profile/los-morrillos-lighthouse" },
      { name: "Playa Sucia", description: "Pristine beach below the lighthouse", type: "must-see", url: "https://www.discoverpuertorico.com/profile/playa-sucia" },
      { name: "Salt Flats", description: "Pink-hued salt harvesting pools", type: "must-see" },
      { name: "Boqueron Beach", description: "Popular family beach with calm waters", type: "must-see", url: "https://www.discoverpuertorico.com/profile/boqueron-beach" },
    ],
    adventures: [
      { name: "Hiking to Playa Sucia", description: "Scenic trail to hidden beach", type: "adventure", difficulty: "moderate" },
      { name: "Kayaking in Boqueron Bay", description: "Paddle through mangroves", type: "adventure", difficulty: "easy" },
      { name: "Birdwatching at Salt Flats", description: "See flamingos and shorebirds", type: "adventure", difficulty: "easy", url: "https://www.fws.gov/refuge/cabo-rojo" },
      { name: "Snorkeling at El Combate", description: "Explore nearshore reefs", type: "adventure", difficulty: "easy" },
    ],
    foodExperiences: [
      { name: "Oysters at Boqueron", description: "Fresh oysters from local vendors", type: "food" },
      { name: "Seafood Empanadas", description: "Traditional fried turnovers", type: "food" },
      { name: "Piraguas", description: "Puerto Rican shaved ice with fruit syrups", type: "food" },
      { name: "Sunset Dining at El Combate", description: "Beachfront restaurants", type: "food" },
    ],
    culturalSites: [
      { name: "Cabo Rojo Wildlife Refuge", description: "Protected coastal ecosystem", type: "culture", url: "https://www.fws.gov/refuge/cabo-rojo" },
      { name: "Boqueron Village", description: "Lively beachfront town", type: "culture" },
      { name: "Historic Salt Harvesting", description: "Traditional salt production methods", type: "culture" },
      { name: "Local Fishing Culture", description: "Traditional fishing community", type: "culture" },
    ],
  },
  "Mayaguez": {
    mustSee: [
      { name: "Plaza Colon", description: "Main square with Christopher Columbus statue", type: "must-see" },
      { name: "Tropical Agriculture Research Station", description: "Beautiful botanical gardens", type: "must-see", url: "https://www.discoverpuertorico.com/profile/usda-tropical-agriculture-research-station" },
      { name: "Mayaguez Zoo", description: "Second largest zoo in the Caribbean", type: "must-see", url: "https://parquesnacionalespr.com/parque-zoologico-de-puerto-rico/" },
      { name: "Yaguez Theater", description: "Historic Art Deco theater", type: "must-see" },
    ],
    adventures: [
      { name: "Surfing at Rincon (nearby)", description: "World-class surfing just north", type: "adventure", difficulty: "moderate" },
      { name: "Hiking at Maricao Forest", description: "Mountain trails with waterfalls", type: "adventure", difficulty: "moderate" },
      { name: "Mona Island Expedition", description: "Remote island adventure", type: "adventure", difficulty: "challenging" },
      { name: "Coffee Farm Tours", description: "Visit local coffee plantations", type: "adventure", difficulty: "easy" },
    ],
    foodExperiences: [
      { name: "Brazo Gitano at Franco", description: "Famous rolled sponge cake", type: "food" },
      { name: "University Area Restaurants", description: "Diverse dining near campus", type: "food" },
      { name: "Local Mofongo", description: "West coast style preparation", type: "food" },
      { name: "Mayaguez Coffee", description: "Locally grown and roasted", type: "food" },
    ],
    culturalSites: [
      { name: "University of Puerto Rico", description: "Historic campus architecture", type: "culture" },
      { name: "Nuestra Senora de la Candelaria", description: "Historic cathedral", type: "culture" },
      { name: "Post Office Building", description: "Beautiful historic architecture", type: "culture" },
      { name: "Local Art Scene", description: "Galleries and street art", type: "culture" },
    ],
  },
  "Arecibo": {
    mustSee: [
      { name: "Arecibo Lighthouse", description: "Historic lighthouse with park and museum", type: "must-see", url: "https://www.discoverpuertorico.com/profile/arecibo-lighthouse-historic-park" },
      { name: "Cueva Ventana", description: "Cave with window overlooking valley", type: "must-see", url: "https://www.discoverpuertorico.com/profile/cueva-ventana" },
      { name: "Arecibo Observatory Site", description: "Former largest radio telescope site", type: "must-see", url: "https://www.naic.edu/ao/visitor-center" },
      { name: "Camuy River Cave Park", description: "Third largest underground river cave", type: "must-see", url: "https://www.discoverpuertorico.com/profile/rio-camuy-cave-park" },
    ],
    adventures: [
      { name: "Hiking to Cueva Ventana", description: "Cave exploration with stunning views", type: "adventure", difficulty: "moderate", url: "https://www.discoverpuertorico.com/profile/cueva-ventana" },
      { name: "Rio Camuy Cave Tour", description: "Underground river cave system", type: "adventure", difficulty: "easy", url: "https://www.discoverpuertorico.com/profile/rio-camuy-cave-park" },
      { name: "Tanama River Adventure", description: "Rappelling and river swimming", type: "adventure", difficulty: "challenging" },
      { name: "Charco Hondo", description: "Natural swimming hole", type: "adventure", difficulty: "moderate" },
    ],
    foodExperiences: [
      { name: "Lechoneras", description: "Roadside roast pork restaurants", type: "food" },
      { name: "Plaza Seafood", description: "Fresh catches at the market", type: "food" },
      { name: "Local Bakeries", description: "Traditional Puerto Rican breads", type: "food" },
      { name: "Rum Distillery Visits", description: "Local rum tastings", type: "food" },
    ],
    culturalSites: [
      { name: "Arecibo Lighthouse Museum", description: "Maritime history and culture", type: "culture", url: "https://www.discoverpuertorico.com/profile/arecibo-lighthouse-historic-park" },
      { name: "Cathedral of Arecibo", description: "Historic Spanish colonial church", type: "culture" },
      { name: "Taino Indian Ceremonial Park", description: "Ancient indigenous sites", type: "culture" },
      { name: "Plaza Luis A. Ferre", description: "Main town square", type: "culture" },
    ],
  },
  "Paris": {
    mustSee: [
      { name: "Eiffel Tower", description: "Iconic iron lattice tower with panoramic views", type: "must-see", url: "https://www.toureiffel.paris/en" },
      { name: "Louvre Museum", description: "World's largest art museum, home to Mona Lisa", type: "must-see", url: "https://www.louvre.fr/en" },
      { name: "Notre-Dame Cathedral", description: "Medieval Gothic cathedral on Ile de la Cite", type: "must-see", url: "https://www.notredamedeparis.fr/en/" },
      { name: "Champs-Elysees", description: "Famous avenue for shopping and strolling", type: "must-see", url: "https://www.champselysees.paris/" },
    ],
    adventures: [
      { name: "Seine River Cruise", description: "See Paris landmarks from the water", type: "adventure", difficulty: "easy", url: "https://www.bateauxparisiens.com/en.html" },
      { name: "Catacombs of Paris", description: "Underground ossuaries with millions of remains", type: "adventure", difficulty: "easy", url: "https://www.catacombes.paris.fr/en" },
      { name: "Hot Air Balloon at Versailles", description: "Float above the palace gardens", type: "adventure", difficulty: "easy" },
      { name: "Bike Tour of Montmartre", description: "Cycle through artistic neighborhood", type: "adventure", difficulty: "moderate" },
    ],
    foodExperiences: [
      { name: "Croissants at a Local Bakery", description: "Fresh, buttery pastries for breakfast", type: "food" },
      { name: "French Onion Soup", description: "Classic soup with melted cheese", type: "food" },
      { name: "Escargot", description: "Snails in garlic butter sauce", type: "food" },
      { name: "Macarons at Laduree", description: "Iconic French confections", type: "food", url: "https://www.laduree.com/" },
    ],
    culturalSites: [
      { name: "Musee d'Orsay", description: "Impressionist masterpieces in a former train station", type: "culture", url: "https://www.musee-orsay.fr/en" },
      { name: "Montmartre & Sacre-Coeur", description: "Bohemian neighborhood with hilltop basilica", type: "culture", url: "https://www.sacre-coeur-montmartre.com/english/" },
      { name: "Opera Garnier", description: "Opulent 19th-century opera house", type: "culture", url: "https://www.operadeparis.fr/en" },
      { name: "Palace of Versailles", description: "Lavish royal residence with gardens", type: "culture", url: "https://en.chateauversailles.fr/" },
    ],
  },
  "Tokyo": {
    mustSee: [
      { name: "Shibuya Crossing", description: "World's busiest pedestrian intersection", type: "must-see", url: "https://www.gotokyo.org/en/spot/110/index.html" },
      { name: "Senso-ji Temple", description: "Tokyo's oldest and most famous temple", type: "must-see", url: "https://www.senso-ji.jp/english/" },
      { name: "Tokyo Tower", description: "Iconic red and white communications tower", type: "must-see", url: "https://www.tokyotower.co.jp/en/" },
      { name: "Meiji Shrine", description: "Tranquil Shinto shrine in a forested park", type: "must-see", url: "https://www.meijijingu.or.jp/en/" },
    ],
    adventures: [
      { name: "Mount Fuji Day Trip", description: "Visit Japan's iconic volcano", type: "adventure", difficulty: "moderate", url: "https://www.japan-guide.com/e/e2172.html" },
      { name: "TeamLab Borderless", description: "Immersive digital art museum", type: "adventure", difficulty: "easy", url: "https://www.teamlab.art/" },
      { name: "Robot Restaurant Show", description: "Bizarre and entertaining robot performance", type: "adventure", difficulty: "easy" },
      { name: "Tsukiji Fish Market Tour", description: "Early morning seafood market experience", type: "adventure", difficulty: "easy", url: "https://www.tsukiji.or.jp/english/" },
    ],
    foodExperiences: [
      { name: "Sushi at Tsukiji Outer Market", description: "Fresh sushi from expert chefs", type: "food", url: "https://www.tsukiji.or.jp/english/" },
      { name: "Ramen in a Local Shop", description: "Authentic Japanese noodle soup", type: "food" },
      { name: "Wagyu Beef Experience", description: "Premium Japanese beef", type: "food" },
      { name: "Izakaya Hopping", description: "Japanese pub crawl experience", type: "food" },
    ],
    culturalSites: [
      { name: "Akihabara Electric Town", description: "Anime, gaming, and electronics hub", type: "culture", url: "https://www.gotokyo.org/en/spot/28/index.html" },
      { name: "Harajuku Fashion District", description: "Youth fashion and street style", type: "culture", url: "https://www.gotokyo.org/en/spot/8/index.html" },
      { name: "Sumo Wrestling", description: "Watch a traditional sumo match", type: "culture", url: "https://www.sumo.or.jp/En/" },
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
  onAddActivity?: (activity: Activity) => void;
  addedActivities?: string[];
}

export function SuggestedActivities({ destination, onAddActivity, addedActivities = [] }: SuggestedActivitiesProps) {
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

  const isAdded = (activityName: string) => addedActivities.includes(activityName);

  const renderActivity = (activity: Activity, i: number, icon: JSX.Element, category: string) => (
    <div 
      key={i} 
      className="flex items-start gap-3 rounded-lg bg-muted/50 p-3 group" 
      data-testid={`activity-${category}-${i}`}
    >
      {icon}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          {activity.url ? (
            <a 
              href={activity.url} 
              target="_blank" 
              rel="noopener noreferrer"
              className="font-medium hover:text-primary hover:underline inline-flex items-center gap-1"
              data-testid={`link-activity-${category}-${i}`}
            >
              {activity.name}
              <ExternalLink className="h-3 w-3" />
            </a>
          ) : (
            <p className="font-medium">{activity.name}</p>
          )}
          {activity.difficulty && (
            <Badge variant="outline" className={getDifficultyColor(activity.difficulty)}>
              {activity.difficulty}
            </Badge>
          )}
        </div>
        <p className="text-sm text-muted-foreground">{activity.description}</p>
      </div>
      {onAddActivity && (
        <Button
          size="icon"
          variant={isAdded(activity.name) ? "secondary" : "ghost"}
          className="shrink-0"
          onClick={() => onAddActivity(activity)}
          disabled={isAdded(activity.name)}
          data-testid={`button-add-activity-${category}-${i}`}
        >
          {isAdded(activity.name) ? (
            <Check className="h-4 w-4 text-green-600" />
          ) : (
            <Plus className="h-4 w-4" />
          )}
        </Button>
      )}
    </div>
  );

  return (
    <Card data-testid="suggested-activities">
      <CardHeader className="pb-2">
        <CardTitle className="flex items-center gap-2 text-lg">
          <Compass className="h-5 w-5 text-primary" />
          Must-Try Activities & Experiences
        </CardTitle>
        {onAddActivity && (
          <p className="text-sm text-muted-foreground">Click + to add activities to your trip plan</p>
        )}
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
            {activities.mustSee.map((activity, i) => 
              renderActivity(activity, i, <Camera className="h-5 w-5 text-primary shrink-0 mt-0.5" />, "must-see")
            )}
          </TabsContent>

          <TabsContent value="adventure" className="mt-4 space-y-3">
            {activities.adventures.map((activity, i) => 
              renderActivity(activity, i, <Mountain className="h-5 w-5 text-primary shrink-0 mt-0.5" />, "adventure")
            )}
          </TabsContent>

          <TabsContent value="food" className="mt-4 space-y-3">
            {activities.foodExperiences.map((activity, i) => 
              renderActivity(activity, i, <Utensils className="h-5 w-5 text-primary shrink-0 mt-0.5" />, "food")
            )}
          </TabsContent>

          <TabsContent value="culture" className="mt-4 space-y-3">
            {activities.culturalSites.map((activity, i) => 
              renderActivity(activity, i, <Building className="h-5 w-5 text-primary shrink-0 mt-0.5" />, "culture")
            )}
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

export type { Activity };
