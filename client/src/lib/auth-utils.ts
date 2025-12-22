/**
 * Authentication Utilities
 * 
 * Provides functions for managing partner authentication with JWT tokens.
 */

const TOKEN_KEY = "partner_token";
const PARTNER_KEY = "partner_data";

export interface PartnerData {
  id: string;
  name: string;
  email: string;
  subdomain: string;
  role: "owner" | "editor" | "viewer";
  branding?: Record<string, unknown>;
  onboardingStatus?: Record<string, unknown>;
}

export function isUnauthorizedError(error: Error): boolean {
  return /^401: .*Unauthorized/.test(error.message);
}

/**
 * Store authentication token and partner data in localStorage
 */
export function storeAuth(token: string, partner: PartnerData): void {
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(PARTNER_KEY, JSON.stringify(partner));
}

/**
 * Get the stored authentication token
 */
export function getToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

/**
 * Get the stored partner data
 */
export function getPartnerData(): PartnerData | null {
  const data = localStorage.getItem(PARTNER_KEY);
  if (!data) return null;
  try {
    return JSON.parse(data) as PartnerData;
  } catch {
    return null;
  }
}

/**
 * Clear stored authentication data (logout)
 */
export function clearAuth(): void {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(PARTNER_KEY);
}

/**
 * Check if user is authenticated
 */
export function isAuthenticated(): boolean {
  const token = getToken();
  return !!token;
}

/**
 * Create Authorization header with Bearer token
 */
export function getAuthHeader(): Record<string, string> {
  const token = getToken();
  if (!token) return {};
  return { Authorization: `Bearer ${token}` };
}

/**
 * Redirect to partner login page
 */
export function redirectToPartnerLogin(toast?: (options: { title: string; description: string; variant: string }) => void): void {
  if (toast) {
    toast({
      title: "Session Expired",
      description: "Please log in again to continue.",
      variant: "destructive",
    });
  }
  clearAuth();
  setTimeout(() => {
    window.location.href = "/partner-login";
  }, 500);
}

// Legacy function for backward compatibility
export function redirectToLogin(toast?: (options: { title: string; description: string; variant: string }) => void): void {
  if (toast) {
    toast({
      title: "Unauthorized",
      description: "You are logged out. Logging in again...",
      variant: "destructive",
    });
  }
  setTimeout(() => {
    window.location.href = "/api/login";
  }, 500);
}
