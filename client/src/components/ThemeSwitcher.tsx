import { Sun, Moon, Monitor, Palette, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useTheme } from "@/lib/theme-context";
import { useLanguage } from "@/contexts/LanguageContext";
import { cn } from "@/lib/utils";

type ThemeOption = "light" | "dark" | "system" | "tenant";

interface ThemeSwitcherProps {
  variant?: "icon" | "full";
  size?: "sm" | "default" | "lg" | "icon";
  className?: string;
}

export function ThemeSwitcher({ variant = "icon", size = "icon", className }: ThemeSwitcherProps) {
  const { theme, resolvedTheme, hasTenant, setTheme } = useTheme();
  const { t } = useLanguage();

  const themeOptions: { value: ThemeOption; label: string; icon: typeof Sun }[] = [
    { value: "light", label: t("theme.light"), icon: Sun },
    { value: "dark", label: t("theme.dark"), icon: Moon },
    { value: "system", label: t("theme.system"), icon: Monitor },
  ];

  if (hasTenant) {
    themeOptions.push({ value: "tenant", label: t("theme.tenant"), icon: Palette });
  }

  const currentIcon = resolvedTheme === "dark" ? Moon : Sun;
  const CurrentIcon = currentIcon;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size={size}
          className={cn("focus-visible:ring-2 focus-visible:ring-ring", className)}
          aria-label={t("theme.switchTheme")}
          data-testid="button-theme-switcher"
        >
          <CurrentIcon className="h-5 w-5" aria-hidden="true" />
          {variant === "full" && (
            <span className="ml-2">{t("theme.appearance")}</span>
          )}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-[160px]">
        {themeOptions.map((option) => {
          const Icon = option.icon;
          const isActive = theme === option.value;
          
          return (
            <DropdownMenuItem
              key={option.value}
              onClick={() => setTheme(option.value)}
              className={cn(
                "flex items-center justify-between gap-2 cursor-pointer",
                isActive && "bg-accent"
              )}
              data-testid={`button-theme-${option.value}`}
              aria-current={isActive ? "true" : undefined}
            >
              <div className="flex items-center gap-2">
                <Icon className="h-4 w-4" aria-hidden="true" />
                <span>{option.label}</span>
              </div>
              {isActive && (
                <Check className="h-4 w-4 text-primary" aria-hidden="true" />
              )}
            </DropdownMenuItem>
          );
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export function ThemeSwitcherMobile({ className }: { className?: string }) {
  const { theme, hasTenant, setTheme } = useTheme();
  const { t } = useLanguage();

  const themeOptions: { value: ThemeOption; label: string; icon: typeof Sun }[] = [
    { value: "light", label: t("theme.light"), icon: Sun },
    { value: "dark", label: t("theme.dark"), icon: Moon },
    { value: "system", label: t("theme.system"), icon: Monitor },
  ];

  if (hasTenant) {
    themeOptions.push({ value: "tenant", label: t("theme.tenant"), icon: Palette });
  }

  return (
    <div className={cn("flex flex-col gap-1", className)}>
      <p className="text-sm font-medium text-muted-foreground mb-1">
        {t("theme.appearance")}
      </p>
      <div className="flex flex-wrap gap-2">
        {themeOptions.map((option) => {
          const Icon = option.icon;
          const isActive = theme === option.value;
          
          return (
            <Button
              key={option.value}
              variant={isActive ? "default" : "outline"}
              size="sm"
              onClick={() => setTheme(option.value)}
              className="flex items-center gap-1.5"
              data-testid={`mobile-theme-${option.value}`}
              aria-pressed={isActive}
            >
              <Icon className="h-4 w-4" aria-hidden="true" />
              <span className="text-xs">{option.label}</span>
            </Button>
          );
        })}
      </div>
    </div>
  );
}
