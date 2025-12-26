import { useState, useMemo } from "react";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useLanguage } from "@/contexts/LanguageContext";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Sparkles, 
  Route, 
  Clock, 
  MapPin, 
  ArrowRight, 
  Plus, 
  RefreshCw,
  Check,
  Loader2,
  ArrowDown
} from "lucide-react";

interface Stop {
  id: string;
  title: string;
  location: string;
  description?: string;
  duration: string;
  type: string;
  time?: string;
}

interface OptimizedStop extends Stop {
  order: number;
  estimatedArrival: string;
  travelTimeFromPrevious?: string;
}

interface SuggestedStop {
  title: string;
  titleEs: string;
  location: string;
  description: string;
  descriptionEs: string;
  type: string;
  duration: string;
  reason: string;
  reasonEs: string;
}

interface AlternativeRoute {
  name: string;
  nameEs: string;
  description: string;
  descriptionEs: string;
  stops: OptimizedStop[];
  estimatedDuration: string;
  theme: string;
}

interface OptimizationResult {
  optimizedStops: OptimizedStop[];
  estimatedDuration: string;
  suggestedAdditions: SuggestedStop[];
  alternativeRoutes: AlternativeRoute[];
}

interface RouteOptimizerProps {
  stops: Stop[];
  onApplyOptimization: (stops: OptimizedStop[]) => void;
  onAddSuggestion?: (suggestion: SuggestedStop) => void;
  tenantIndustry?: "airport" | "hotel" | "event" | "school" | "city";
  intent?: string;
}

export function RouteOptimizer({
  stops,
  onApplyOptimization,
  onAddSuggestion,
  tenantIndustry,
  intent,
}: RouteOptimizerProps) {
  const { t, language } = useLanguage();
  const { toast } = useToast();
  const [isOpen, setIsOpen] = useState(false);
  const [result, setResult] = useState<OptimizationResult | null>(null);
  const [selectedAlternative, setSelectedAlternative] = useState<number | null>(null);

  const optimizeMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("POST", "/api/ai/optimize-route", {
        stops,
        constraints: {
          startTime: "09:00",
        },
        tenantIndustry,
        intent,
        language,
      });
      return response.json();
    },
    onSuccess: (data) => {
      setResult(data);
    },
    onError: () => {
      toast({
        title: t("ai.optimize.error"),
        variant: "destructive",
      });
    },
  });

  const handleOptimize = () => {
    setIsOpen(true);
    setResult(null);
    setSelectedAlternative(null);
    optimizeMutation.mutate();
  };

  const handleRegenerate = () => {
    setResult(null);
    setSelectedAlternative(null);
    optimizeMutation.mutate();
  };

  const handleApply = () => {
    if (!result) return;
    
    const stopsToApply = selectedAlternative !== null 
      ? result.alternativeRoutes[selectedAlternative]?.stops 
      : result.optimizedStops;
    
    if (stopsToApply) {
      onApplyOptimization(stopsToApply);
      toast({
        title: t("ai.optimize.success"),
      });
      setIsOpen(false);
    }
  };

  const handleAddSuggestion = (suggestion: SuggestedStop) => {
    if (onAddSuggestion) {
      onAddSuggestion(suggestion);
      toast({
        title: language === "es" ? suggestion.titleEs : suggestion.title,
        description: t("ai.optimize.success"),
      });
    }
  };

  const currentStops = useMemo(() => {
    if (selectedAlternative !== null && result?.alternativeRoutes[selectedAlternative]) {
      return result.alternativeRoutes[selectedAlternative].stops;
    }
    return result?.optimizedStops || [];
  }, [result, selectedAlternative]);

  const currentDuration = useMemo(() => {
    if (selectedAlternative !== null && result?.alternativeRoutes[selectedAlternative]) {
      return result.alternativeRoutes[selectedAlternative].estimatedDuration;
    }
    return result?.estimatedDuration || "";
  }, [result, selectedAlternative]);

  const canOptimize = stops.length >= 2;

  const getTypeColor = (type: string) => {
    const colors: Record<string, string> = {
      food: "bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200",
      culture: "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200",
      nature: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200",
      activity: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200",
      sightseeing: "bg-cyan-100 text-cyan-800 dark:bg-cyan-900 dark:text-cyan-200",
      shopping: "bg-pink-100 text-pink-800 dark:bg-pink-900 dark:text-pink-200",
    };
    return colors[type] || "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200";
  };

  return (
    <>
      <Button
        onClick={handleOptimize}
        disabled={!canOptimize}
        variant="outline"
        className="gap-2"
        data-testid="button-optimize-route"
      >
        <Sparkles className="w-4 h-4" />
        {t("ai.optimize.title")}
      </Button>

      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2" data-testid="text-optimize-title">
              <Route className="w-5 h-5 text-primary" />
              {t("ai.optimize.title")}
            </DialogTitle>
            <CardDescription data-testid="text-optimize-subtitle">
              {t("ai.optimize.subtitle")}
            </CardDescription>
          </DialogHeader>

          {optimizeMutation.isPending ? (
            <div className="flex flex-col items-center justify-center py-12 gap-4">
              <Loader2 className="w-8 h-8 animate-spin text-primary" />
              <p className="text-muted-foreground" data-testid="text-loading">{t("ai.optimize.loading")}</p>
            </div>
          ) : result ? (
            <Tabs defaultValue="comparison" className="w-full">
              <TabsList className="w-full flex overflow-x-auto">
                <TabsTrigger value="comparison" className="flex-1 text-xs sm:text-sm whitespace-nowrap" data-testid="tab-comparison">
                  {t("ai.optimize.after")}
                </TabsTrigger>
                <TabsTrigger value="suggestions" className="flex-1 text-xs sm:text-sm whitespace-nowrap" data-testid="tab-suggestions">
                  {t("ai.optimize.suggestions")} ({result.suggestedAdditions.length})
                </TabsTrigger>
                <TabsTrigger value="alternatives" className="flex-1 text-xs sm:text-sm whitespace-nowrap" data-testid="tab-alternatives">
                  {t("ai.optimize.alternatives")} ({result.alternativeRoutes.length})
                </TabsTrigger>
              </TabsList>

              <TabsContent value="comparison" className="mt-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Card>
                    <CardHeader className="py-3">
                      <CardTitle className="text-sm flex items-center gap-2">
                        {t("ai.optimize.before")}
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <ScrollArea className="h-[300px]">
                        <div className="space-y-2">
                          {stops.map((stop, index) => (
                            <div
                              key={stop.id}
                              className="flex items-start gap-2 p-2 rounded-md bg-muted/50"
                              data-testid={`stop-before-${index}`}
                            >
                              <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-muted text-xs font-medium">
                                {index + 1}
                              </div>
                              <div className="flex-1 min-w-0">
                                <p className="font-medium text-sm truncate">{stop.title}</p>
                                <p className="text-xs text-muted-foreground truncate">{stop.location}</p>
                              </div>
                              <Badge variant="secondary" className={`text-xs ${getTypeColor(stop.type)}`}>
                                {stop.type}
                              </Badge>
                            </div>
                          ))}
                        </div>
                      </ScrollArea>
                    </CardContent>
                  </Card>

                  <Card className="border-primary">
                    <CardHeader className="py-3">
                      <CardTitle className="text-sm flex items-center justify-between gap-2">
                        <span className="flex items-center gap-2">
                          <Sparkles className="w-4 h-4 text-primary" />
                          {selectedAlternative !== null 
                            ? (language === "es" 
                                ? result.alternativeRoutes[selectedAlternative]?.nameEs 
                                : result.alternativeRoutes[selectedAlternative]?.name)
                            : t("ai.optimize.after")}
                        </span>
                        <Badge variant="outline" className="gap-1">
                          <Clock className="w-3 h-3" />
                          {currentDuration}
                        </Badge>
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <ScrollArea className="h-[300px]">
                        <div className="space-y-2">
                          {currentStops.map((stop, index) => (
                            <div key={stop.id}>
                              {index > 0 && stop.travelTimeFromPrevious && (
                                <div className="flex items-center justify-center py-1 text-xs text-muted-foreground">
                                  <ArrowDown className="w-3 h-3 mr-1" />
                                  {stop.travelTimeFromPrevious}
                                </div>
                              )}
                              <div
                                className="flex items-start gap-2 p-2 rounded-md bg-primary/5 border border-primary/20"
                                data-testid={`stop-after-${index}`}
                              >
                                <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground text-xs font-medium">
                                  {stop.order}
                                </div>
                                <div className="flex-1 min-w-0">
                                  <div className="flex items-center gap-2">
                                    <p className="font-medium text-sm truncate">{stop.title}</p>
                                    <span className="text-xs text-muted-foreground">{stop.estimatedArrival}</span>
                                  </div>
                                  <p className="text-xs text-muted-foreground truncate">{stop.location}</p>
                                </div>
                                <Badge variant="secondary" className={`text-xs ${getTypeColor(stop.type)}`}>
                                  {stop.type}
                                </Badge>
                              </div>
                            </div>
                          ))}
                        </div>
                      </ScrollArea>
                    </CardContent>
                  </Card>
                </div>
              </TabsContent>

              <TabsContent value="suggestions" className="mt-4">
                <ScrollArea className="h-[350px]">
                  {result.suggestedAdditions.length === 0 ? (
                    <div className="text-center py-8 text-muted-foreground">
                      {t("ai.optimize.noStops")}
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {result.suggestedAdditions.map((suggestion, index) => (
                        <Card key={index} data-testid={`suggestion-${index}`}>
                          <CardContent className="p-4">
                            <div className="flex items-start justify-between gap-4">
                              <div className="flex-1">
                                <div className="flex items-center gap-2 mb-1">
                                  <h4 className="font-medium">
                                    {language === "es" ? suggestion.titleEs : suggestion.title}
                                  </h4>
                                  <Badge variant="secondary" className={getTypeColor(suggestion.type)}>
                                    {suggestion.type}
                                  </Badge>
                                  <Badge variant="outline">
                                    <Clock className="w-3 h-3 mr-1" />
                                    {suggestion.duration}
                                  </Badge>
                                </div>
                                <p className="text-sm text-muted-foreground flex items-center gap-1 mb-2">
                                  <MapPin className="w-3 h-3" />
                                  {suggestion.location}
                                </p>
                                <p className="text-sm">
                                  {language === "es" ? suggestion.descriptionEs : suggestion.description}
                                </p>
                                <p className="text-xs text-primary mt-2">
                                  {language === "es" ? suggestion.reasonEs : suggestion.reason}
                                </p>
                              </div>
                              {onAddSuggestion && (
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => handleAddSuggestion(suggestion)}
                                  data-testid={`button-add-suggestion-${index}`}
                                >
                                  <Plus className="w-4 h-4 mr-1" />
                                  {t("ai.optimize.addSuggestion")}
                                </Button>
                              )}
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  )}
                </ScrollArea>
              </TabsContent>

              <TabsContent value="alternatives" className="mt-4">
                <ScrollArea className="h-[350px]">
                  {result.alternativeRoutes.length === 0 ? (
                    <div className="text-center py-8 text-muted-foreground">
                      {t("ai.optimize.noStops")}
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {result.alternativeRoutes.map((route, index) => (
                        <Card 
                          key={index} 
                          className={`cursor-pointer transition-colors ${selectedAlternative === index ? "border-primary bg-primary/5" : "hover-elevate"}`}
                          onClick={() => setSelectedAlternative(selectedAlternative === index ? null : index)}
                          data-testid={`alternative-${index}`}
                        >
                          <CardContent className="p-4">
                            <div className="flex items-start justify-between gap-4">
                              <div className="flex-1">
                                <div className="flex items-center gap-2 mb-1">
                                  <h4 className="font-medium">
                                    {language === "es" ? route.nameEs : route.name}
                                  </h4>
                                  <Badge variant="outline">{route.theme}</Badge>
                                  <Badge variant="secondary">
                                    <Clock className="w-3 h-3 mr-1" />
                                    {route.estimatedDuration}
                                  </Badge>
                                </div>
                                <p className="text-sm text-muted-foreground">
                                  {language === "es" ? route.descriptionEs : route.description}
                                </p>
                                <p className="text-xs text-muted-foreground mt-2">
                                  {route.stops.length} {t("ai.optimize.stopNumber")}s
                                </p>
                              </div>
                              <Button
                                size="sm"
                                variant={selectedAlternative === index ? "default" : "outline"}
                                data-testid={`button-select-alternative-${index}`}
                              >
                                {selectedAlternative === index ? (
                                  <>
                                    <Check className="w-4 h-4 mr-1" />
                                    {t("ai.optimize.selectAlternative")}
                                  </>
                                ) : (
                                  t("ai.optimize.selectAlternative")
                                )}
                              </Button>
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  )}
                </ScrollArea>
              </TabsContent>
            </Tabs>
          ) : null}

          <DialogFooter className="gap-2">
            {result && (
              <>
                <Button
                  variant="outline"
                  onClick={handleRegenerate}
                  disabled={optimizeMutation.isPending}
                  data-testid="button-regenerate"
                >
                  <RefreshCw className="w-4 h-4 mr-2" />
                  {t("ai.optimize.regenerate")}
                </Button>
                <Button
                  onClick={handleApply}
                  disabled={optimizeMutation.isPending}
                  data-testid="button-apply-optimization"
                >
                  <Check className="w-4 h-4 mr-2" />
                  {t("ai.optimize.accept")}
                </Button>
              </>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
