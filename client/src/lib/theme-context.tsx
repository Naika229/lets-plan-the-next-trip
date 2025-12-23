import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import {
  type Theme as ThemeTokens,
  type TenantId,
  getMergedTheme,
  applyThemeToDocument,
  detectTenantFromUrl,
} from "@/lib/theme";

type ThemeMode = "light" | "dark";

interface ThemeContextType {
  theme: ThemeMode;
  themeTokens: ThemeTokens;
  tenantId: TenantId;
  toggleTheme: () => void;
  setTheme: (theme: ThemeMode) => void;
  setTenantId: (id: TenantId) => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

interface ThemeProviderProps {
  children: ReactNode;
  defaultTenantId?: TenantId;
}

export function ThemeProvider({ children, defaultTenantId }: ThemeProviderProps) {
  const [theme, setThemeState] = useState<ThemeMode>(() => {
    if (typeof window !== "undefined") {
      const stored = localStorage.getItem("theme") as ThemeMode;
      if (stored) return stored;
      return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
    }
    return "light";
  });

  const [tenantId, setTenantId] = useState<TenantId>(
    defaultTenantId || detectTenantFromUrl()
  );

  const [themeTokens, setThemeTokens] = useState<ThemeTokens>(() =>
    getMergedTheme(tenantId)
  );

  useEffect(() => {
    const newTheme = getMergedTheme(tenantId);
    setThemeTokens(newTheme);
    applyThemeToDocument(newTheme);
  }, [tenantId]);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === "dark") {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
    localStorage.setItem("theme", theme);
  }, [theme]);

  const toggleTheme = () => {
    setThemeState((prev) => (prev === "light" ? "dark" : "light"));
  };

  const setTheme = (newTheme: ThemeMode) => {
    setThemeState(newTheme);
  };

  return (
    <ThemeContext.Provider
      value={{
        theme,
        themeTokens,
        tenantId,
        toggleTheme,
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
