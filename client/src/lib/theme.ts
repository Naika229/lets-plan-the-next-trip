export interface ThemeColors {
  primary: string;
  primaryDark: string;
  secondary: string;
  accent: string;
  background: string;
  backgroundDark: string;
  surface: string;
  surfaceDark: string;
  textPrimary: string;
  textSecondary: string;
  border: string;
}

export interface ThemeTypography {
  fontFamily: string;
  fontSerif: string;
  h1: { size: string; weight: number };
  h2: { size: string; weight: number };
  h3: { size: string; weight: number };
  body: { size: string; weight: number };
  small: { size: string; weight: number };
}

export interface ThemeSpacing {
  xs: string;
  sm: string;
  md: string;
  lg: string;
  xl: string;
  xxl: string;
}

export interface ThemeRadius {
  sm: string;
  md: string;
  lg: string;
}

export interface ThemeShadows {
  sm: string;
  md: string;
  lg: string;
}

export interface Theme {
  name: string;
  colors: ThemeColors;
  typography: ThemeTypography;
  spacing: ThemeSpacing;
  radius: ThemeRadius;
  shadows: ThemeShadows;
  logo?: string;
}

export const baseTheme: Theme = {
  name: "default",
  colors: {
    primary: "#3B82F6",
    primaryDark: "#1E40AF",
    secondary: "#6366F1",
    accent: "#10B981",
    background: "#FFFFFF",
    backgroundDark: "#0F172A",
    surface: "#F8FAFC",
    surfaceDark: "#1E293B",
    textPrimary: "#0F172A",
    textSecondary: "#475569",
    border: "#E2E8F0",
  },
  typography: {
    fontFamily: "Inter, sans-serif",
    fontSerif: "Playfair Display, serif",
    h1: { size: "48px", weight: 700 },
    h2: { size: "36px", weight: 700 },
    h3: { size: "28px", weight: 600 },
    body: { size: "16px", weight: 400 },
    small: { size: "14px", weight: 400 },
  },
  spacing: {
    xs: "4px",
    sm: "8px",
    md: "16px",
    lg: "24px",
    xl: "32px",
    xxl: "48px",
  },
  radius: {
    sm: "4px",
    md: "8px",
    lg: "16px",
  },
  shadows: {
    sm: "0 1px 2px rgba(0,0,0,0.05)",
    md: "0 4px 6px rgba(0,0,0,0.1)",
    lg: "0 10px 15px rgba(0,0,0,0.15)",
  },
};

export type TenantId = "default" | "airports" | "hotels" | "events" | "schools" | "cities";

export const tenantThemes: Record<TenantId, Partial<Theme>> = {
  default: {},
  airports: {
    name: "airports",
    colors: {
      ...baseTheme.colors,
      primary: "#2563EB",
      primaryDark: "#1E40AF",
      accent: "#0EA5E9",
    },
    logo: "/logos/airport.svg",
  },
  hotels: {
    name: "hotels",
    colors: {
      ...baseTheme.colors,
      primary: "#D97706",
      primaryDark: "#B45309",
      accent: "#F59E0B",
    },
    logo: "/logos/hotel.svg",
  },
  events: {
    name: "events",
    colors: {
      ...baseTheme.colors,
      primary: "#7C3AED",
      primaryDark: "#5B21B6",
      accent: "#A855F7",
    },
    logo: "/logos/events.svg",
  },
  schools: {
    name: "schools",
    colors: {
      ...baseTheme.colors,
      primary: "#059669",
      primaryDark: "#047857",
      accent: "#10B981",
    },
    logo: "/logos/schools.svg",
  },
  cities: {
    name: "cities",
    colors: {
      ...baseTheme.colors,
      primary: "#059669",
      primaryDark: "#047857",
      accent: "#10B981",
    },
    logo: "/logos/city.svg",
  },
};

export function hexToHsl(hex: string): string {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  if (!result) return "0 0% 0%";

  let r = parseInt(result[1], 16) / 255;
  let g = parseInt(result[2], 16) / 255;
  let b = parseInt(result[3], 16) / 255;

  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r:
        h = ((g - b) / d + (g < b ? 6 : 0)) / 6;
        break;
      case g:
        h = ((b - r) / d + 2) / 6;
        break;
      case b:
        h = ((r - g) / d + 4) / 6;
        break;
    }
  }

  return `${Math.round(h * 360)} ${Math.round(s * 100)}% ${Math.round(l * 100)}%`;
}

export function hslToHex(hsl: string): string {
  // Parse HSL string like "217 91% 60%" or "217, 91%, 60%"
  const cleanHsl = hsl.replace(/,/g, ' ').replace(/%/g, '');
  const parts = cleanHsl.split(/\s+/).filter(p => p !== '');
  
  if (parts.length < 3) return "#3B82F6"; // Default blue
  
  let h = parseFloat(parts[0]) / 360;
  let s = parseFloat(parts[1]) / 100;
  let l = parseFloat(parts[2]) / 100;
  
  // Clamp values
  h = Math.max(0, Math.min(1, h));
  s = Math.max(0, Math.min(1, s));
  l = Math.max(0, Math.min(1, l));
  
  let r, g, b;
  
  if (s === 0) {
    r = g = b = l;
  } else {
    const hue2rgb = (p: number, q: number, t: number) => {
      if (t < 0) t += 1;
      if (t > 1) t -= 1;
      if (t < 1/6) return p + (q - p) * 6 * t;
      if (t < 1/2) return q;
      if (t < 2/3) return p + (q - p) * (2/3 - t) * 6;
      return p;
    };
    
    const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
    const p = 2 * l - q;
    r = hue2rgb(p, q, h + 1/3);
    g = hue2rgb(p, q, h);
    b = hue2rgb(p, q, h - 1/3);
  }
  
  const toHex = (x: number) => {
    const hex = Math.round(x * 255).toString(16);
    return hex.length === 1 ? '0' + hex : hex;
  };
  
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

export function getMergedTheme(tenantId: TenantId = "default"): Theme {
  const tenantOverrides = tenantThemes[tenantId] || {};
  return {
    ...baseTheme,
    ...tenantOverrides,
    colors: {
      ...baseTheme.colors,
      ...(tenantOverrides.colors || {}),
    },
    typography: {
      ...baseTheme.typography,
      ...(tenantOverrides.typography || {}),
    },
    spacing: {
      ...baseTheme.spacing,
      ...(tenantOverrides.spacing || {}),
    },
    radius: {
      ...baseTheme.radius,
      ...(tenantOverrides.radius || {}),
    },
    shadows: {
      ...baseTheme.shadows,
      ...(tenantOverrides.shadows || {}),
    },
  };
}

export function applyThemeToDocument(theme: Theme): void {
  const root = document.documentElement;
  
  const primaryHsl = hexToHsl(theme.colors.primary);
  const secondaryHsl = hexToHsl(theme.colors.secondary);
  const accentHsl = hexToHsl(theme.colors.accent);
  
  root.style.setProperty("--primary", primaryHsl);
  root.style.setProperty("--sidebar-primary", primaryHsl);
  root.style.setProperty("--ring", primaryHsl);
  root.style.setProperty("--chart-1", primaryHsl);
  
  root.style.setProperty("--secondary", secondaryHsl);
  root.style.setProperty("--chart-3", secondaryHsl);
  
  root.style.setProperty("--accent", accentHsl);
  root.style.setProperty("--chart-2", accentHsl);
  
  root.style.setProperty("--theme-primary", primaryHsl);
  root.style.setProperty("--theme-primary-dark", hexToHsl(theme.colors.primaryDark));
  root.style.setProperty("--theme-secondary", secondaryHsl);
  root.style.setProperty("--theme-accent", accentHsl);
  
  root.style.setProperty("--font-sans", theme.typography.fontFamily);
  root.style.setProperty("--font-serif", theme.typography.fontSerif);
  
  root.style.setProperty("--spacing-xs", theme.spacing.xs);
  root.style.setProperty("--spacing-sm", theme.spacing.sm);
  root.style.setProperty("--spacing-md", theme.spacing.md);
  root.style.setProperty("--spacing-lg", theme.spacing.lg);
  root.style.setProperty("--spacing-xl", theme.spacing.xl);
  root.style.setProperty("--spacing-xxl", theme.spacing.xxl);
  
  root.style.setProperty("--radius-sm", theme.radius.sm);
  root.style.setProperty("--radius-md", theme.radius.md);
  root.style.setProperty("--radius-lg", theme.radius.lg);
  
  root.style.setProperty("--shadow-sm", theme.shadows.sm);
  root.style.setProperty("--shadow-md", theme.shadows.md);
  root.style.setProperty("--shadow-lg", theme.shadows.lg);
}

export function detectTenantFromUrl(): TenantId {
  if (typeof window === "undefined") return "default";
  
  const hostname = window.location.hostname;
  const pathname = window.location.pathname;
  
  const tenantIds: TenantId[] = ["airports", "hotels", "events", "schools", "cities"];
  
  for (const tenant of tenantIds) {
    if (hostname.includes(tenant) || pathname.includes(`/${tenant}`)) {
      return tenant;
    }
  }
  
  return "default";
}
