// ============================================================
//  TYPECRIPT INTERFACES (Frontend + API Contract)
// ============================================================

// -----------------------------
// Core Entities
// -----------------------------
export interface Partner {
  id: string
  name: string
  description: string
  logoLight: string
  logoDark: string
  primaryColor: string
  secondaryColor: string
  accentColor: string
  defaultLanguage: string
}

export interface Group {
  id: string
  partnerId: string
  name: string
  description: string
  image: string
}

export interface Experience {
  id: string
  groupId: string
  name: string
  description: string
  image: string
}

// -----------------------------
// Marketplace Entities (Future)
// -----------------------------
export interface Vendor {
  id: string
  partnerId: string
  name: string
  logo: string
  description: string
  categories: string[]
  location: string
}

export interface Category {
  id: string
  partnerId: string
  name: string
  icon: string
  color: string
}

export interface Listing {
  id: string
  vendorId: string
  categoryId: string
  name: string
  description: string
  image: string
  price?: number
  tags?: string[]
  location?: string
  rating?: number
}

// -----------------------------
// Admin Entities (Future)
// -----------------------------
export interface AdminUser {
  id: string
  email: string
  roleId: string
  partnerId?: string
}

export interface Role {
  id: string
  name: string
  permissions: string[]
}

export interface Permission {
  id: string
  name: string
  description: string
}

// -----------------------------
// Enterprise Entities (Future)
// -----------------------------
export interface Brand {
  id: string
  name: string
  logoLight: string
  logoDark: string
  theme: Record<string, any>
  defaultLanguage: string
}

export interface Region {
  id: string
  name: string
  language: string
  timezone: string
  currency?: string
  complianceText?: string
}

export interface EnterpriseAdmin {
  id: string
  email: string
  roleId: string
}
