import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import {
  type Theme as ThemeTokens,
  type TenantId,
  getMergedTheme,
  applyThemeToDocument,
  detectTenantFromUrl,
} from "@/lib/theme";

type ThemeMode = "light" | "dark" | "system" | "tenant";

interface ThemeContextType {
  theme: ThemeMode;
  resolvedTheme: "light" | "dark";
  themeTokens: ThemeTokens;
  tenantId: TenantId;
  hasTenant: boolean;
  setTheme: (theme: ThemeMode) => void;
  setTenantId: (id: TenantId) => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

interface ThemeProviderProps {
  children: ReactNode;
  defaultTenantId?: TenantId;
}

function getSystemTheme(): "light" | "dark" {
  if (typeof window === "undefined") return "light";
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

export function ThemeProvider({ children, defaultTenantId }: ThemeProviderProps) {
  const [theme, setThemeState] = useState<ThemeMode>(() => {
    if (typeof window !== "undefined") {
      const stored = localStorage.getItem("theme") as ThemeMode;
      if (stored && ["light", "dark", "system", "tenant"].includes(stored)) {
        return stored;
      }
    }
    return "system";
  });

  const [tenantId, setTenantId] = useState<TenantId>(
    defaultTenantId || detectTenantFromUrl()
  );

  const [themeTokens, setThemeTokens] = useState<ThemeTokens>(() =>
    getMergedTheme(tenantId)
  );

  const [resolvedTheme, setResolvedTheme] = useState<"light" | "dark">(() => {
    if (theme === "system") return getSystemTheme();
    if (theme === "tenant") return "light";
    return theme;
  });

  const hasTenant = tenantId !== "default";

  useEffect(() => {
    const newTheme = getMergedTheme(tenantId);
    setThemeTokens(newTheme);
    applyThemeToDocument(newTheme);
  }, [tenantId]);

  useEffect(() => {
    let resolved: "light" | "dark";
    
    if (theme === "system") {
      resolved = getSystemTheme();
    } else if (theme === "tenant") {
      resolved = "light";
    } else {
      resolved = theme;
    }
    
    setResolvedTheme(resolved);
    
    const root = document.documentElement;
    if (resolved === "dark") {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
    
    localStorage.setItem("theme", theme);
  }, [theme]);

  useEffect(() => {
    if (theme !== "system") return;
    
    const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
    const handleChange = (e: MediaQueryListEvent) => {
      setResolvedTheme(e.matches ? "dark" : "light");
      const root = document.documentElement;
      if (e.matches) {
        root.classList.add("dark");
      } else {
        root.classList.remove("dark");
      }
    };
    
    mediaQuery.addEventListener("change", handleChange);
    return () => mediaQuery.removeEventListener("change", handleChange);
  }, [theme]);

  const setTheme = (newTheme: ThemeMode) => {
    setThemeState(newTheme);
  };

  return (
    <ThemeContext.Provider
      value={{
        theme,
        resolvedTheme,
        themeTokens,
        tenantId,
        hasTenant,
        setTheme,
        setTenantId,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error("useTheme must be used within a ThemeProvider");
  }
  return context;
}
