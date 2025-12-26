import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";
import { Sun, Cloud, CloudRain, CloudSnow, CloudLightning, Wind, Droplets, Thermometer, ExternalLink } from "lucide-react";
import { type WeatherDay } from "@shared/schema";
import { cn } from "@/lib/utils";
import { useLanguage } from "@/contexts/LanguageContext";

type TempUnit = "F" | "C";

const toFahrenheit = (celsius: number) => Math.round((celsius * 9/5) + 32);
const toCelsius = (fahrenheit: number) => Math.round((fahrenheit - 32) * 5/9);

interface WeatherWidgetProps {
  weather: WeatherDay[];
  destination: string;
  coordinates?: { lat: number; lon: number } | null;
}

const weatherIcons: Record<string, typeof Sun> = {
  "clear": Sun,
  "sunny": Sun,
  "clouds": Cloud,
  "cloudy": Cloud,
  "partly cloudy": Cloud,
  "rain": CloudRain,
  "drizzle": CloudRain,
  "thunderstorm": CloudLightning,
  "snow": CloudSnow,
};

const getWeatherIcon = (condition: string) => {
  const lowerCondition = condition.toLowerCase();
  for (const [key, Icon] of Object.entries(weatherIcons)) {
    if (lowerCondition.includes(key)) {
      return Icon;
    }
  }
  return Sun;
};

const getWeatherColor = (condition: string) => {
  const lowerCondition = condition.toLowerCase();
  if (lowerCondition.includes("sun") || lowerCondition.includes("clear")) {
    return "text-yellow-500";
  }
  if (lowerCondition.includes("rain") || lowerCondition.includes("drizzle")) {
    return "text-blue-500";
  }
  if (lowerCondition.includes("snow")) {
    return "text-sky-300";
  }
  if (lowerCondition.includes("thunder")) {
    return "text-purple-500";
  }
  return "text-gray-500";
};

export function WeatherWidget({ weather, destination, coordinates }: WeatherWidgetProps) {
  const [tempUnit, setTempUnit] = useState<TempUnit>("F");
  const { t } = useLanguage();

  if (!weather || weather.length === 0) {
    return null;
  }

  const today = weather[0];
  const Icon = getWeatherIcon(today.condition);

  const formatTemp = (tempF: number) => {
    if (tempUnit === "C") {
      return `${toCelsius(tempF)}°C`;
    }
    return `${tempF}°F`;
  };

  return (
    <Card data-testid="weather-widget">
      <CardHeader className="pb-2">
        <CardTitle className="flex items-center justify-between gap-2 text-lg">
          <span>{t("plan.weatherIn")} {destination}</span>
          <div className="flex items-center gap-2">
            <div className="flex rounded-md border border-border overflow-hidden">
              <button
                onClick={() => setTempUnit("F")}
                className={cn(
                  "px-2 py-1 text-xs font-medium transition-colors",
                  tempUnit === "F" 
                    ? "bg-primary text-primary-foreground" 
                    : "bg-background hover:bg-muted"
                )}
                data-testid="button-temp-fahrenheit"
              >
                °F
              </button>
              <button
                onClick={() => setTempUnit("C")}
                className={cn(
                  "px-2 py-1 text-xs font-medium transition-colors",
                  tempUnit === "C" 
                    ? "bg-primary text-primary-foreground" 
                    : "bg-background hover:bg-muted"
                )}
                data-testid="button-temp-celsius"
              >
                °C
              </button>
            </div>
          </div>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center justify-between gap-4 rounded-lg bg-muted p-4">
          <div className="flex items-center gap-4">
            <Icon className={cn("h-16 w-16", getWeatherColor(today.condition))} />
            <div>
              <p className="text-4xl font-bold">{formatTemp(today.tempHigh)}</p>
              <p className="text-sm text-muted-foreground capitalize">{today.condition}</p>
            </div>
          </div>
          <div className="space-y-2 text-sm">
            <div className="flex items-center gap-2 text-muted-foreground">
              <Droplets className="h-4 w-4 text-blue-500" />
              <span>{today.humidity}% {t("plan.humidity")}</span>
            </div>
            <div className="flex items-center gap-2 text-muted-foreground">
              <Wind className="h-4 w-4" />
              <span>{today.windSpeed} km/h {t("plan.wind")}</span>
            </div>
            <div className="flex items-center gap-2 text-muted-foreground">
              <CloudRain className="h-4 w-4 text-blue-400" />
              <span>{today.precipitation}% {t("plan.rain")}</span>
            </div>
          </div>
        </div>

        <ScrollArea className="w-full">
          <div className="flex gap-2 pb-2">
            {weather.map((day, index) => {
              const DayIcon = getWeatherIcon(day.condition);
              return (
                <div
                  key={day.date}
                  className={cn(
                    "flex min-w-[80px] flex-col items-center gap-1 rounded-lg p-3 text-center",
                    index === 0 ? "bg-primary/10" : "bg-muted/50"
                  )}
                  data-testid={`weather-day-${index}`}
                >
                  <p className="text-xs font-medium">
                    {index === 0 ? t("plan.today") : day.dayName}
                  </p>
                  <DayIcon className={cn("h-6 w-6", getWeatherColor(day.condition))} />
                  <div className="flex items-center gap-1 text-sm">
                    <span className="font-semibold">{formatTemp(day.tempHigh)}</span>
                    <span className="text-muted-foreground">{formatTemp(day.tempLow)}</span>
                  </div>
                  <p className="text-xs text-muted-foreground">{day.precipitation}%</p>
                </div>
              );
            })}
          </div>
          <ScrollBar orientation="horizontal" />
        </ScrollArea>

        <div className="pt-2 border-t border-border">
          <a
            href={coordinates 
              ? `https://weather.com/weather/tenday/l/${coordinates.lat},${coordinates.lon}`
              : `https://weather.com/weather/tenday/l/${encodeURIComponent(destination)}`
            }
            target="_blank"
            rel="noopener noreferrer"
            data-testid="link-weather-com"
          >
            <Button variant="outline" size="sm" className="w-full gap-1">
              <ExternalLink className="h-3 w-3" />
              {t("plan.viewFullForecast")}
            </Button>
          </a>
        </div>
      </CardContent>
    </Card>
  );
}

export function WeatherWidgetSkeleton() {
  return (
    <Card>
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <div className="h-6 w-40 animate-pulse rounded bg-muted" />
          <div className="h-4 w-24 animate-pulse rounded bg-muted" />
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center justify-between gap-4 rounded-lg bg-muted p-4">
          <div className="flex items-center gap-4">
            <div className="h-16 w-16 animate-pulse rounded-full bg-muted-foreground/20" />
            <div className="space-y-2">
              <div className="h-10 w-20 animate-pulse rounded bg-muted-foreground/20" />
              <div className="h-4 w-16 animate-pulse rounded bg-muted-foreground/20" />
            </div>
          </div>
          <div className="space-y-2">
            <div className="h-4 w-24 animate-pulse rounded bg-muted-foreground/20" />
            <div className="h-4 w-24 animate-pulse rounded bg-muted-foreground/20" />
            <div className="h-4 w-24 animate-pulse rounded bg-muted-foreground/20" />
          </div>
        </div>
        <div className="flex gap-2">
          {Array.from({ length: 7 }).map((_, i) => (
            <div key={i} className="min-w-[80px] space-y-2 rounded-lg bg-muted/50 p-3">
              <div className="mx-auto h-3 w-10 animate-pulse rounded bg-muted" />
              <div className="mx-auto h-6 w-6 animate-pulse rounded-full bg-muted" />
              <div className="mx-auto h-4 w-12 animate-pulse rounded bg-muted" />
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
