import { useState } from "react";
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
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { 
  Sparkles, 
  Users, 
  Clock, 
  MapPin, 
  Plus, 
  RefreshCw,
  Check,
  Loader2,
  Accessibility,
  Heart,
  MessageSquare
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

interface PersonalizedStop extends Stop {
  order: number;
  estimatedArrival: string;
  personalizedNote?: string;
  personalizedNoteEs?: string;
  accessibilityInfo?: string;
  accessibilityInfoEs?: string;
}

interface RecommendedAddition {
  title: string;
  titleEs: string;
  location: string;
  description: string;
  descriptionEs: string;
  type: string;
  duration: string;
  reason: string;
  reasonEs: string;
  matchesPreferences: string[];
}

interface PersonalizationResult {
  personalizedStops: PersonalizedStop[];
  recommendedAdditions: RecommendedAddition[];
  estimatedDuration: string;
  notes: string;
  notesEs: string;
  groupSummary: string;
  groupSummaryEs: string;
}

type GroupType = "family" | "business" | "students" | "eventAttendees" | "tourists" | "custom";
type Preference = "food" | "culture" | "nature" | "adventure" | "relaxation" | "shopping" | "nightlife" | "family";
type AccessibilityNeed = "none" | "wheelchair" | "limitedMobility" | "visualImpairment" | "hearingImpairment";

interface PersonalizationEngineProps {
  stops: Stop[];
  onApplyPersonalization: (stops: PersonalizedStop[]) => void;
  onAddRecommendation?: (recommendation: RecommendedAddition) => void;
  tenantIndustry?: "airport" | "hotel" | "event" | "school" | "city";
}

export function PersonalizationEngine({
  stops,
  onApplyPersonalization,
  onAddRecommendation,
  tenantIndustry,
}: PersonalizationEngineProps) {
  const { t, language } = useLanguage();
  const { toast } = useToast();
  const [isOpen, setIsOpen] = useState(false);
  const [isConfiguring, setIsConfiguring] = useState(true);
  const [result, setResult] = useState<PersonalizationResult | null>(null);
  
  const [groupType, setGroupType] = useState<GroupType>("tourists");
  const [preferences, setPreferences] = useState<Preference[]>([]);
  const [timeAvailable, setTimeAvailable] = useState<string>("");
  const [accessibility, setAccessibility] = useState<AccessibilityNeed>("none");

  const personalizeMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("POST", "/api/ai/personalize", {
        stops,
        groupType,
        preferences,
        timeAvailable: timeAvailable || undefined,
        accessibility,
        tenantIndustry,
        language,
      });
      return response.json();
    },
    onSuccess: (data) => {
      setResult(data);
      setIsConfiguring(false);
    },
    onError: () => {
      toast({
        title: t("ai.personalize.error"),
        variant: "destructive",
      });
    },
  });

  const handleOpen = () => {
    setIsOpen(true);
    setIsConfiguring(true);
    setResult(null);
    setPreferences([]);
    setGroupType("tourists");
    setTimeAvailable("");
    setAccessibility("none");
  };

  const handlePersonalize = () => {
    personalizeMutation.mutate();
  };

  const handleRegenerate = () => {
    setIsConfiguring(true);
    setResult(null);
  };

  const handleApply = () => {
    if (!result) return;
    
    onApplyPersonalization(result.personalizedStops);
    toast({
      title: t("ai.personalize.success"),
    });
    setIsOpen(false);
  };

  const handleAddRecommendation = (recommendation: RecommendedAddition) => {
    if (onAddRecommendation) {
      onAddRecommendation(recommendation);
      toast({
        title: language === "es" ? recommendation.titleEs : recommendation.title,
        description: t("ai.personalize.success"),
      });
    }
  };

  const togglePreference = (pref: Preference) => {
    setPreferences(prev => 
      prev.includes(pref) 
        ? prev.filter(p => p !== pref)
        : [...prev, pref]
    );
  };

  const canPersonalize = stops.length >= 1 && preferences.length > 0;

  const getTypeColor = (type: string) => {
    const colors: Record<string, string> = {
      food: "bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200",
      culture: "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200",
      nature: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200",
      activity: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200",
      adventure: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200",
      sightseeing: "bg-cyan-100 text-cyan-800 dark:bg-cyan-900 dark:text-cyan-200",
      shopping: "bg-pink-100 text-pink-800 dark:bg-pink-900 dark:text-pink-200",
      relaxation: "bg-teal-100 text-teal-800 dark:bg-teal-900 dark:text-teal-200",
    };
    return colors[type] || "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200";
  };

  const preferenceOptions: { key: Preference; icon: string }[] = [
    { key: "food", icon: "food" },
    { key: "culture", icon: "culture" },
    { key: "nature", icon: "nature" },
    { key: "adventure", icon: "adventure" },
    { key: "relaxation", icon: "relaxation" },
    { key: "shopping", icon: "shopping" },
    { key: "nightlife", icon: "nightlife" },
    { key: "family", icon: "family" },
  ];

  return (
    <>
      <Button
        onClick={handleOpen}
        variant="outline"
        className="gap-2"
        data-testid="button-personalize"
      >
        <Users className="w-4 h-4" />
        {t("ai.personalize.title")}
      </Button>

      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2" data-testid="text-personalize-title">
              <Sparkles className="w-5 h-5 text-primary" />
              {t("ai.personalize.title")}
            </DialogTitle>
            <CardDescription data-testid="text-personalize-subtitle">
              {t("ai.personalize.subtitle")}
            </CardDescription>
          </DialogHeader>

          {personalizeMutation.isPending ? (
            <div className="flex flex-col items-center justify-center py-12 gap-4">
              <Loader2 className="w-8 h-8 animate-spin text-primary" />
              <p className="text-muted-foreground" data-testid="text-loading">{t("ai.personalize.loading")}</p>
            </div>
          ) : isConfiguring ? (
            <div className="space-y-6 py-4">
              <div className="space-y-3">
                <Label className="text-base font-medium">{t("ai.personalize.groupType")}</Label>
                <Select value={groupType} onValueChange={(v) => setGroupType(v as GroupType)}>
                  <SelectTrigger data-testid="select-group-type">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="family">{t("ai.personalize.groupTypes.family")}</SelectItem>
                    <SelectItem value="business">{t("ai.personalize.groupTypes.business")}</SelectItem>
                    <SelectItem value="students">{t("ai.personalize.groupTypes.students")}</SelectItem>
                    <SelectItem value="eventAttendees">{t("ai.personalize.groupTypes.eventAttendees")}</SelectItem>
                    <SelectItem value="tourists">{t("ai.personalize.groupTypes.tourists")}</SelectItem>
                    <SelectItem value="custom">{t("ai.personalize.groupTypes.custom")}</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-3">
                <Label className="text-base font-medium">{t("ai.personalize.preferences")}</Label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {preferenceOptions.map(({ key }) => (
                    <div
                      key={key}
                      className={`flex items-center gap-2 p-3 rounded-md border cursor-pointer transition-colors ${
                        preferences.includes(key)
                          ? "border-primary bg-primary/10"
                          : "border-border hover-elevate"
                      }`}
                      onClick={() => togglePreference(key)}
                      data-testid={`preference-${key}`}
                    >
                      <Checkbox
                        checked={preferences.includes(key)}
                        onCheckedChange={() => togglePreference(key)}
                      />
                      <span className="text-sm">
                        {t(`ai.personalize.preferenceOptions.${key}`)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-3">
                <Label className="text-base font-medium">{t("ai.personalize.timeAvailable")}</Label>
                <Select value={timeAvailable} onValueChange={setTimeAvailable}>
                  <SelectTrigger data-testid="select-time-available">
                    <SelectValue placeholder="Select time available" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="2-hours">2 hours</SelectItem>
                    <SelectItem value="half-day">Half day (4 hours)</SelectItem>
                    <SelectItem value="full-day">Full day (8 hours)</SelectItem>
                    <SelectItem value="weekend">Weekend (2 days)</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-3">
                <Label className="text-base font-medium flex items-center gap-2">
                  <Accessibility className="w-4 h-4" />
                  {t("ai.personalize.accessibility")}
                </Label>
                <Select value={accessibility} onValueChange={(v) => setAccessibility(v as AccessibilityNeed)}>
                  <SelectTrigger data-testid="select-accessibility">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">{t("ai.personalize.accessibilityOptions.none")}</SelectItem>
                    <SelectItem value="wheelchair">{t("ai.personalize.accessibilityOptions.wheelchair")}</SelectItem>
                    <SelectItem value="limitedMobility">{t("ai.personalize.accessibilityOptions.limitedMobility")}</SelectItem>
                    <SelectItem value="visualImpairment">{t("ai.personalize.accessibilityOptions.visualImpairment")}</SelectItem>
                    <SelectItem value="hearingImpairment">{t("ai.personalize.accessibilityOptions.hearingImpairment")}</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <DialogFooter>
                <Button
                  onClick={handlePersonalize}
                  disabled={!canPersonalize}
                  className="gap-2"
                  data-testid="button-run-personalize"
                >
                  <Sparkles className="w-4 h-4" />
                  {t("ai.personalize.run")}
                </Button>
              </DialogFooter>
            </div>
          ) : result ? (
            <Tabs defaultValue="comparison" className="w-full">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="comparison" data-testid="tab-comparison">
                  {t("ai.personalize.after")}
                </TabsTrigger>
                <TabsTrigger value="recommendations" data-testid="tab-recommendations">
                  {t("ai.personalize.recommendedAdditions")} ({result.recommendedAdditions.length})
                </TabsTrigger>
              </TabsList>

              <TabsContent value="comparison" className="mt-4">
                <Card className="mb-4 bg-primary/5 border-primary/20">
                  <CardContent className="p-4">
                    <div className="flex items-start gap-3">
                      <MessageSquare className="w-5 h-5 text-primary mt-0.5" />
                      <div>
                        <p className="font-medium text-sm">
                          {language === "es" ? result.groupSummaryEs : result.groupSummary}
                        </p>
                        <p className="text-sm text-muted-foreground mt-1">
                          {language === "es" ? result.notesEs : result.notes}
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <div className="grid grid-cols-2 gap-4">
                  <Card>
                    <CardHeader className="py-3">
                      <CardTitle className="text-sm flex items-center gap-2">
                        {t("ai.personalize.before")}
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <ScrollArea className="h-[280px]">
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
                          {t("ai.personalize.after")}
                        </span>
                        <Badge variant="outline" className="gap-1">
                          <Clock className="w-3 h-3" />
                          {result.estimatedDuration}
                        </Badge>
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <ScrollArea className="h-[280px]">
                        <div className="space-y-2">
                          {result.personalizedStops.map((stop, index) => (
                            <div
                              key={stop.id}
                              className="p-2 rounded-md bg-primary/5 border border-primary/20"
                              data-testid={`stop-after-${index}`}
                            >
                              <div className="flex items-start gap-2">
                                <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground text-xs font-medium">
                                  {stop.order}
                                </div>
                                <div className="flex-1 min-w-0">
                                  <div className="flex items-center gap-2 flex-wrap">
                                    <p className="font-medium text-sm truncate">{stop.title}</p>
                                    <span className="text-xs text-muted-foreground">{stop.estimatedArrival}</span>
                                  </div>
                                  <p className="text-xs text-muted-foreground truncate">{stop.location}</p>
                                  {(stop.personalizedNote || stop.personalizedNoteEs) && (
                                    <p className="text-xs text-primary mt-1 flex items-start gap-1">
                                      <Heart className="w-3 h-3 mt-0.5 shrink-0" />
                                      {language === "es" ? stop.personalizedNoteEs : stop.personalizedNote}
                                    </p>
                                  )}
                                  {accessibility !== "none" && (stop.accessibilityInfo || stop.accessibilityInfoEs) && (
                                    <p className="text-xs text-muted-foreground mt-1 flex items-start gap-1">
                                      <Accessibility className="w-3 h-3 mt-0.5 shrink-0" />
                                      {language === "es" ? stop.accessibilityInfoEs : stop.accessibilityInfo}
                                    </p>
                                  )}
                                </div>
                                <Badge variant="secondary" className={`text-xs shrink-0 ${getTypeColor(stop.type)}`}>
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

                <DialogFooter className="mt-4 gap-2">
                  <Button
                    variant="outline"
                    onClick={handleRegenerate}
                    className="gap-2"
                    data-testid="button-regenerate"
                  >
                    <RefreshCw className="w-4 h-4" />
                    {t("ai.personalize.regenerate")}
                  </Button>
                  <Button
                    onClick={handleApply}
                    className="gap-2"
                    data-testid="button-apply-personalization"
                  >
                    <Check className="w-4 h-4" />
                    {t("ai.personalize.accept")}
                  </Button>
                </DialogFooter>
              </TabsContent>

              <TabsContent value="recommendations" className="mt-4">
                <ScrollArea className="h-[380px]">
                  {result.recommendedAdditions.length === 0 ? (
                    <div className="text-center py-8 text-muted-foreground">
                      No recommendations available
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {result.recommendedAdditions.map((rec, index) => (
                        <Card key={index} data-testid={`recommendation-${index}`}>
                          <CardContent className="p-4">
                            <div className="flex items-start justify-between gap-4">
                              <div className="flex-1">
                                <div className="flex items-center gap-2 flex-wrap mb-1">
                                  <h4 className="font-medium">
                                    {language === "es" ? rec.titleEs : rec.title}
                                  </h4>
                                  <Badge variant="secondary" className={getTypeColor(rec.type)}>
                                    {rec.type}
                                  </Badge>
                                  <Badge variant="outline">
                                    <Clock className="w-3 h-3 mr-1" />
                                    {rec.duration}
                                  </Badge>
                                </div>
                                <p className="text-sm text-muted-foreground flex items-center gap-1 mb-2">
                                  <MapPin className="w-3 h-3" />
                                  {rec.location}
                                </p>
                                <p className="text-sm">
                                  {language === "es" ? rec.descriptionEs : rec.description}
                                </p>
                                <p className="text-xs text-primary mt-2">
                                  {language === "es" ? rec.reasonEs : rec.reason}
                                </p>
                                {rec.matchesPreferences && rec.matchesPreferences.length > 0 && (
                                  <div className="flex gap-1 mt-2 flex-wrap">
                                    {rec.matchesPreferences.map((pref) => (
                                      <Badge key={pref} variant="outline" className="text-xs">
                                        {t(`ai.personalize.preferenceOptions.${pref}`)}
                                      </Badge>
                                    ))}
                                  </div>
                                )}
                              </div>
                              {onAddRecommendation && (
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => handleAddRecommendation(rec)}
                                  className="gap-1 shrink-0"
                                  data-testid={`button-add-recommendation-${index}`}
                                >
                                  <Plus className="w-3 h-3" />
                                  {t("ai.personalize.addRecommendation")}
                                </Button>
                              )}
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  )}
                </ScrollArea>

                <DialogFooter className="mt-4 gap-2">
                  <Button
                    variant="outline"
                    onClick={handleRegenerate}
                    className="gap-2"
                    data-testid="button-regenerate-recs"
                  >
                    <RefreshCw className="w-4 h-4" />
                    {t("ai.personalize.regenerate")}
                  </Button>
                  <Button
                    onClick={handleApply}
                    className="gap-2"
                    data-testid="button-apply-personalization-recs"
                  >
                    <Check className="w-4 h-4" />
                    {t("ai.personalize.accept")}
                  </Button>
                </DialogFooter>
              </TabsContent>
            </Tabs>
          ) : null}
        </DialogContent>
      </Dialog>
    </>
  );
}
