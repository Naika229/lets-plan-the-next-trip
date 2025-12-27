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
  brandId: string // Tenant isolation: region belongs to a brand
  name: string
  language: string
  timezone: string
  currency?: string
  complianceText?: string
}

export interface EnterpriseAdmin {
  id: string
  brandId: string // Tenant isolation: admin scoped to brand
  email: string
  roleId: string
}

// -----------------------------
// Partner User (for tenant-scoped authentication)
// -----------------------------
export interface PartnerUser {
  id: string
  partnerId: string // Tenant isolation: user belongs to partner
  email: string
  passwordHash: string
  displayName: string
  role: 'owner' | 'admin' | 'member' | 'viewer'
  createdAt: string
  lastLoginAt?: string
}



// ============================================================
//  BACKEND-READY RELATIONAL SQL SCHEMA (Postgres/MySQL/Supabase)
// ============================================================

// -----------------------------
// Core Tables
// -----------------------------
/*
partners (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  logo_light TEXT,
  logo_dark TEXT,
  primary_color TEXT,
  secondary_color TEXT,
  accent_color TEXT,
  default_language TEXT NOT NULL
);

groups (
  id TEXT PRIMARY KEY,
  partner_id TEXT NOT NULL REFERENCES partners(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT,
  image TEXT
);

experiences (
  id TEXT PRIMARY KEY,
  group_id TEXT NOT NULL REFERENCES groups(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT,
  image TEXT
);
*/

// -----------------------------
// Marketplace Tables (Future)
// -----------------------------
/*
vendors (
  id TEXT PRIMARY KEY,
  partner_id TEXT NOT NULL REFERENCES partners(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  logo TEXT,
  description TEXT,
  location TEXT
);

categories (
  id TEXT PRIMARY KEY,
  partner_id TEXT NOT NULL REFERENCES partners(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  icon TEXT,
  color TEXT
);

listings (
  id TEXT PRIMARY KEY,
  vendor_id TEXT NOT NULL REFERENCES vendors(id) ON DELETE CASCADE,
  category_id TEXT NOT NULL REFERENCES categories(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT,
  image TEXT,
  price NUMERIC,
  tags TEXT[],
  location TEXT,
  rating NUMERIC
);
*/

// -----------------------------
// Admin Tables (Future)
// -----------------------------
/*
admin_users (
  id TEXT PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  role_id TEXT NOT NULL REFERENCES roles(id),
  partner_id TEXT REFERENCES partners(id)
);

roles (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL
);

permissions (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT
);

role_permissions (
  role_id TEXT REFERENCES roles(id) ON DELETE CASCADE,
  permission_id TEXT REFERENCES permissions(id) ON DELETE CASCADE,
  PRIMARY KEY (role_id, permission_id)
);
*/

// -----------------------------
// Enterprise Tables (Future)
// -----------------------------
/*
brands (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  logo_light TEXT,
  logo_dark TEXT,
  theme JSONB,
  default_language TEXT
);

regions (
  id TEXT PRIMARY KEY,
  brand_id TEXT NOT NULL REFERENCES brands(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  language TEXT NOT NULL,
  timezone TEXT NOT NULL,
  currency TEXT,
  compliance_text TEXT
);

enterprise_admins (
  id TEXT PRIMARY KEY,
  brand_id TEXT NOT NULL REFERENCES brands(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  role_id TEXT NOT NULL REFERENCES roles(id),
  UNIQUE(brand_id, email) -- Tenant-scoped email uniqueness
);

-- Partner Users table for tenant-scoped authentication
partner_users (
  id TEXT PRIMARY KEY,
  partner_id TEXT NOT NULL REFERENCES partners(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  display_name TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('owner', 'admin', 'member', 'viewer')),
  created_at TIMESTAMP DEFAULT NOW(),
  last_login_at TIMESTAMP,
  UNIQUE(partner_id, email) -- Tenant-scoped email uniqueness
);
*/
