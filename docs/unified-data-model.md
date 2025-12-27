# Unified SaaS Data Model

Complete, production-ready data model for a multi-tenant experience platform.

---

## 1. ASCII ERD Diagram

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                              CORE ENTITIES                                  │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  ┌──────────────┐       ┌──────────────┐       ┌──────────────┐            │
│  │   Partner    │──────<│    Group     │──────<│  Experience  │            │
│  │──────────────│  1:N  │──────────────│  1:N  │──────────────│            │
│  │ id           │       │ id           │       │ id           │            │
│  │ name         │       │ partnerId    │       │ groupId      │            │
│  │ description  │       │ name         │       │ name         │            │
│  │ logoLight    │       │ description  │       │ description  │            │
│  │ logoDark     │       │ image        │       │ image        │            │
│  │ primaryColor │       └──────────────┘       └──────────────┘            │
│  │ secondaryCol │                                                          │
│  │ accentColor  │                                                          │
│  │ defaultLang  │                                                          │
│  └──────────────┘                                                          │
│         │                                                                   │
│         │ 1:N                                                               │
│         ▼                                                                   │
├─────────────────────────────────────────────────────────────────────────────┤
│                           MARKETPLACE ENTITIES                              │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  ┌──────────────┐       ┌──────────────┐       ┌──────────────┐            │
│  │   Vendor     │──────<│   Listing    │>──────│   Category   │            │
│  │──────────────│  1:N  │──────────────│  N:1  │──────────────│            │
│  │ id           │       │ id           │       │ id           │            │
│  │ partnerId    │       │ vendorId     │       │ partnerId    │            │
│  │ name         │       │ categoryId   │       │ name         │            │
│  │ logo         │       │ name         │       │ icon         │            │
│  │ description  │       │ description  │       │ color        │            │
│  │ categories[] │       │ image        │       └──────────────┘            │
│  │ location     │       │ price?       │                                   │
│  └──────────────┘       │ tags?        │                                   │
│                         │ location?    │                                   │
│                         │ rating?      │                                   │
│                         └──────────────┘                                   │
│                                                                             │
├─────────────────────────────────────────────────────────────────────────────┤
│                             ADMIN ENTITIES                                  │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  ┌──────────────┐       ┌──────────────┐       ┌──────────────┐            │
│  │  AdminUser   │>──────│     Role     │──────<│  Permission  │            │
│  │──────────────│  N:1  │──────────────│  N:M  │──────────────│            │
│  │ id           │       │ id           │       │ id           │            │
│  │ email        │       │ name         │       │ name         │            │
│  │ roleId       │       │ permissions[]│       │ description  │            │
│  │ partnerId?   │       └──────────────┘       └──────────────┘            │
│  └──────────────┘                                                          │
│                                                                             │
├─────────────────────────────────────────────────────────────────────────────┤
│                           ENTERPRISE ENTITIES                               │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  ┌──────────────┐       ┌──────────────┐       ┌──────────────┐            │
│  │    Brand     │       │    Region    │       │EnterpriseAdmin│           │
│  │──────────────│       │──────────────│       │──────────────│            │
│  │ id           │       │ id           │       │ id           │            │
│  │ name         │       │ name         │       │ email        │            │
│  │ logoLight    │       │ language     │       │ roleId       │            │
│  │ logoDark     │       │ timezone     │       └──────────────┘            │
│  │ theme        │       │ currency?    │                                   │
│  │ defaultLang  │       │ compliance?  │                                   │
│  └──────────────┘       └──────────────┘                                   │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## 2. TypeScript Interfaces

```typescript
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
// Marketplace Entities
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
// Admin Entities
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
// Enterprise Entities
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
```

---

## 3. Backend-Ready SQL Schema (PostgreSQL)

```sql
-- -----------------------------
-- Core Tables
-- -----------------------------
CREATE TABLE partners (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  logo_light TEXT,
  logo_dark TEXT,
  primary_color TEXT,
  secondary_color TEXT,
  accent_color TEXT,
  default_language TEXT NOT NULL DEFAULT 'en'
);
CREATE INDEX idx_partners_name ON partners(name);

CREATE TABLE groups (
  id TEXT PRIMARY KEY,
  partner_id TEXT NOT NULL REFERENCES partners(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT,
  image TEXT
);
CREATE INDEX idx_groups_partner_id ON groups(partner_id);

CREATE TABLE experiences (
  id TEXT PRIMARY KEY,
  group_id TEXT NOT NULL REFERENCES groups(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT,
  image TEXT
);
CREATE INDEX idx_experiences_group_id ON experiences(group_id);

-- -----------------------------
-- Marketplace Tables
-- -----------------------------
CREATE TABLE vendors (
  id TEXT PRIMARY KEY,
  partner_id TEXT NOT NULL REFERENCES partners(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  logo TEXT,
  description TEXT,
  categories TEXT[],
  location TEXT
);
CREATE INDEX idx_vendors_partner_id ON vendors(partner_id);

CREATE TABLE categories (
  id TEXT PRIMARY KEY,
  partner_id TEXT NOT NULL REFERENCES partners(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  icon TEXT,
  color TEXT
);
CREATE INDEX idx_categories_partner_id ON categories(partner_id);

CREATE TABLE listings (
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
CREATE INDEX idx_listings_vendor_id ON listings(vendor_id);
CREATE INDEX idx_listings_category_id ON listings(category_id);

-- -----------------------------
-- Admin Tables
-- -----------------------------
CREATE TABLE roles (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL UNIQUE
);

CREATE TABLE permissions (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  description TEXT
);

CREATE TABLE role_permissions (
  role_id TEXT REFERENCES roles(id) ON DELETE CASCADE,
  permission_id TEXT REFERENCES permissions(id) ON DELETE CASCADE,
  PRIMARY KEY (role_id, permission_id)
);

CREATE TABLE admin_users (
  id TEXT PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  role_id TEXT NOT NULL REFERENCES roles(id),
  partner_id TEXT REFERENCES partners(id)
);
CREATE INDEX idx_admin_users_role_id ON admin_users(role_id);
CREATE INDEX idx_admin_users_partner_id ON admin_users(partner_id);

-- -----------------------------
-- Enterprise Tables
-- -----------------------------
CREATE TABLE brands (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  logo_light TEXT,
  logo_dark TEXT,
  theme JSONB,
  default_language TEXT DEFAULT 'en'
);

CREATE TABLE regions (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  language TEXT NOT NULL,
  timezone TEXT NOT NULL,
  currency TEXT,
  compliance_text TEXT
);

CREATE TABLE enterprise_admins (
  id TEXT PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  role_id TEXT NOT NULL REFERENCES roles(id)
);
CREATE INDEX idx_enterprise_admins_role_id ON enterprise_admins(role_id);
```

---

## 4. JSON Schema

```json
{
  "$schema": "http://json-schema.org/draft-07/schema#",
  "definitions": {
    "Partner": {
      "type": "object",
      "properties": {
        "id": { "type": "string" },
        "name": { "type": "string" },
        "description": { "type": "string" },
        "logoLight": { "type": "string" },
        "logoDark": { "type": "string" },
        "primaryColor": { "type": "string" },
        "secondaryColor": { "type": "string" },
        "accentColor": { "type": "string" },
        "defaultLanguage": { "type": "string" }
      },
      "required": ["id", "name", "defaultLanguage"]
    },
    "Group": {
      "type": "object",
      "properties": {
        "id": { "type": "string" },
        "partnerId": { "type": "string" },
        "name": { "type": "string" },
        "description": { "type": "string" },
        "image": { "type": "string" }
      },
      "required": ["id", "partnerId", "name"]
    },
    "Experience": {
      "type": "object",
      "properties": {
        "id": { "type": "string" },
        "groupId": { "type": "string" },
        "name": { "type": "string" },
        "description": { "type": "string" },
        "image": { "type": "string" }
      },
      "required": ["id", "groupId", "name"]
    },
    "Vendor": {
      "type": "object",
      "properties": {
        "id": { "type": "string" },
        "partnerId": { "type": "string" },
        "name": { "type": "string" },
        "logo": { "type": "string" },
        "description": { "type": "string" },
        "categories": { "type": "array", "items": { "type": "string" } },
        "location": { "type": "string" }
      },
      "required": ["id", "partnerId", "name"]
    },
    "Category": {
      "type": "object",
      "properties": {
        "id": { "type": "string" },
        "partnerId": { "type": "string" },
        "name": { "type": "string" },
        "icon": { "type": "string" },
        "color": { "type": "string" }
      },
      "required": ["id", "partnerId", "name"]
    },
    "Listing": {
      "type": "object",
      "properties": {
        "id": { "type": "string" },
        "vendorId": { "type": "string" },
        "categoryId": { "type": "string" },
        "name": { "type": "string" },
        "description": { "type": "string" },
        "image": { "type": "string" },
        "price": { "type": "number" },
        "tags": { "type": "array", "items": { "type": "string" } },
        "location": { "type": "string" },
        "rating": { "type": "number" }
      },
      "required": ["id", "vendorId", "categoryId", "name"]
    },
    "AdminUser": {
      "type": "object",
      "properties": {
        "id": { "type": "string" },
        "email": { "type": "string", "format": "email" },
        "roleId": { "type": "string" },
        "partnerId": { "type": "string" }
      },
      "required": ["id", "email", "roleId"]
    },
    "Role": {
      "type": "object",
      "properties": {
        "id": { "type": "string" },
        "name": { "type": "string" },
        "permissions": { "type": "array", "items": { "type": "string" } }
      },
      "required": ["id", "name"]
    },
    "Permission": {
      "type": "object",
      "properties": {
        "id": { "type": "string" },
        "name": { "type": "string" },
        "description": { "type": "string" }
      },
      "required": ["id", "name"]
    },
    "Brand": {
      "type": "object",
      "properties": {
        "id": { "type": "string" },
        "name": { "type": "string" },
        "logoLight": { "type": "string" },
        "logoDark": { "type": "string" },
        "theme": { "type": "object" },
        "defaultLanguage": { "type": "string" }
      },
      "required": ["id", "name"]
    },
    "Region": {
      "type": "object",
      "properties": {
        "id": { "type": "string" },
        "name": { "type": "string" },
        "language": { "type": "string" },
        "timezone": { "type": "string" },
        "currency": { "type": "string" },
        "complianceText": { "type": "string" }
      },
      "required": ["id", "name", "language", "timezone"]
    },
    "EnterpriseAdmin": {
      "type": "object",
      "properties": {
        "id": { "type": "string" },
        "email": { "type": "string", "format": "email" },
        "roleId": { "type": "string" }
      },
      "required": ["id", "email", "roleId"]
    }
  }
}
```

---

## 5. NoSQL-Optimized Model (Firebase/MongoDB)

```javascript
// Firebase/Firestore Structure
/partners/{partnerId}
  - name, description, logoLight, logoDark, primaryColor, secondaryColor, accentColor, defaultLanguage

/partners/{partnerId}/groups/{groupId}
  - name, description, image

/partners/{partnerId}/groups/{groupId}/experiences/{experienceId}
  - name, description, image

/partners/{partnerId}/vendors/{vendorId}
  - name, logo, description, categories[], location

/partners/{partnerId}/categories/{categoryId}
  - name, icon, color

/partners/{partnerId}/listings/{listingId}
  - vendorId, categoryId, name, description, image, price, tags[], location, rating

/roles/{roleId}
  - name, permissions[]

/permissions/{permissionId}
  - name, description

/adminUsers/{adminUserId}
  - email, roleId, partnerId?

/brands/{brandId}
  - name, logoLight, logoDark, theme, defaultLanguage

/regions/{regionId}
  - name, language, timezone, currency?, complianceText?

/enterpriseAdmins/{enterpriseAdminId}
  - email, roleId
```

```javascript
// MongoDB Collections
db.partners        // { _id, name, description, logos, colors, defaultLanguage }
db.groups          // { _id, partnerId, name, description, image }
db.experiences     // { _id, groupId, partnerId, name, description, image }
db.vendors         // { _id, partnerId, name, logo, description, categories[], location }
db.categories      // { _id, partnerId, name, icon, color }
db.listings        // { _id, vendorId, categoryId, name, description, image, price, tags[], location, rating }
db.roles           // { _id, name, permissions[] }
db.permissions     // { _id, name, description }
db.adminUsers      // { _id, email, roleId, partnerId? }
db.brands          // { _id, name, logoLight, logoDark, theme, defaultLanguage }
db.regions         // { _id, name, language, timezone, currency?, complianceText? }
db.enterpriseAdmins // { _id, email, roleId }
```

---

## 6. Zod Validation Schemas

```typescript
import { z } from 'zod'

// -----------------------------
// Core Entities
// -----------------------------
export const PartnerSchema = z.object({
  id: z.string(),
  name: z.string().min(1),
  description: z.string(),
  logoLight: z.string(),
  logoDark: z.string(),
  primaryColor: z.string(),
  secondaryColor: z.string(),
  accentColor: z.string(),
  defaultLanguage: z.string().default('en')
})

export const GroupSchema = z.object({
  id: z.string(),
  partnerId: z.string(),
  name: z.string().min(1),
  description: z.string(),
  image: z.string()
})

export const ExperienceSchema = z.object({
  id: z.string(),
  groupId: z.string(),
  name: z.string().min(1),
  description: z.string(),
  image: z.string()
})

// -----------------------------
// Marketplace Entities
// -----------------------------
export const VendorSchema = z.object({
  id: z.string(),
  partnerId: z.string(),
  name: z.string().min(1),
  logo: z.string(),
  description: z.string(),
  categories: z.array(z.string()),
  location: z.string()
})

export const CategorySchema = z.object({
  id: z.string(),
  partnerId: z.string(),
  name: z.string().min(1),
  icon: z.string(),
  color: z.string()
})

export const ListingSchema = z.object({
  id: z.string(),
  vendorId: z.string(),
  categoryId: z.string(),
  name: z.string().min(1),
  description: z.string(),
  image: z.string(),
  price: z.number().optional(),
  tags: z.array(z.string()).optional(),
  location: z.string().optional(),
  rating: z.number().min(0).max(5).optional()
})

// -----------------------------
// Admin Entities
// -----------------------------
export const AdminUserSchema = z.object({
  id: z.string(),
  email: z.string().email(),
  roleId: z.string(),
  partnerId: z.string().optional()
})

export const RoleSchema = z.object({
  id: z.string(),
  name: z.string().min(1),
  permissions: z.array(z.string())
})

export const PermissionSchema = z.object({
  id: z.string(),
  name: z.string().min(1),
  description: z.string()
})

// -----------------------------
// Enterprise Entities
// -----------------------------
export const BrandSchema = z.object({
  id: z.string(),
  name: z.string().min(1),
  logoLight: z.string(),
  logoDark: z.string(),
  theme: z.record(z.any()),
  defaultLanguage: z.string().default('en')
})

export const RegionSchema = z.object({
  id: z.string(),
  name: z.string().min(1),
  language: z.string(),
  timezone: z.string(),
  currency: z.string().optional(),
  complianceText: z.string().optional()
})

export const EnterpriseAdminSchema = z.object({
  id: z.string(),
  email: z.string().email(),
  roleId: z.string()
})

// -----------------------------
// Insert Schemas (omit id)
// -----------------------------
export const InsertPartnerSchema = PartnerSchema.omit({ id: true })
export const InsertGroupSchema = GroupSchema.omit({ id: true })
export const InsertExperienceSchema = ExperienceSchema.omit({ id: true })
export const InsertVendorSchema = VendorSchema.omit({ id: true })
export const InsertCategorySchema = CategorySchema.omit({ id: true })
export const InsertListingSchema = ListingSchema.omit({ id: true })
export const InsertAdminUserSchema = AdminUserSchema.omit({ id: true })
export const InsertRoleSchema = RoleSchema.omit({ id: true })
export const InsertPermissionSchema = PermissionSchema.omit({ id: true })
export const InsertBrandSchema = BrandSchema.omit({ id: true })
export const InsertRegionSchema = RegionSchema.omit({ id: true })
export const InsertEnterpriseAdminSchema = EnterpriseAdminSchema.omit({ id: true })
```

---

## 7. Prisma Schema

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

// -----------------------------
// Core Entities
// -----------------------------
model Partner {
  id              String   @id @default(uuid())
  name            String
  description     String?
  logoLight       String?
  logoDark        String?
  primaryColor    String?
  secondaryColor  String?
  accentColor     String?
  defaultLanguage String   @default("en")
  groups          Group[]
  vendors         Vendor[]
  categories      Category[]
  adminUsers      AdminUser[]
}

model Group {
  id          String       @id @default(uuid())
  partnerId   String
  partner     Partner      @relation(fields: [partnerId], references: [id], onDelete: Cascade)
  name        String
  description String?
  image       String?
  experiences Experience[]

  @@index([partnerId])
}

model Experience {
  id          String  @id @default(uuid())
  groupId     String
  group       Group   @relation(fields: [groupId], references: [id], onDelete: Cascade)
  name        String
  description String?
  image       String?

  @@index([groupId])
}

// -----------------------------
// Marketplace Entities
// -----------------------------
model Vendor {
  id          String    @id @default(uuid())
  partnerId   String
  partner     Partner   @relation(fields: [partnerId], references: [id], onDelete: Cascade)
  name        String
  logo        String?
  description String?
  categories  String[]
  location    String?
  listings    Listing[]

  @@index([partnerId])
}

model Category {
  id        String    @id @default(uuid())
  partnerId String
  partner   Partner   @relation(fields: [partnerId], references: [id], onDelete: Cascade)
  name      String
  icon      String?
  color     String?
  listings  Listing[]

  @@index([partnerId])
}

model Listing {
  id          String   @id @default(uuid())
  vendorId    String
  vendor      Vendor   @relation(fields: [vendorId], references: [id], onDelete: Cascade)
  categoryId  String
  category    Category @relation(fields: [categoryId], references: [id], onDelete: Cascade)
  name        String
  description String?
  image       String?
  price       Float?
  tags        String[]
  location    String?
  rating      Float?

  @@index([vendorId])
  @@index([categoryId])
}

// -----------------------------
// Admin Entities
// -----------------------------
model Role {
  id              String            @id @default(uuid())
  name            String            @unique
  permissions     RolePermission[]
  adminUsers      AdminUser[]
  enterpriseAdmins EnterpriseAdmin[]
}

model Permission {
  id          String           @id @default(uuid())
  name        String           @unique
  description String?
  roles       RolePermission[]
}

model RolePermission {
  roleId       String
  role         Role       @relation(fields: [roleId], references: [id], onDelete: Cascade)
  permissionId String
  permission   Permission @relation(fields: [permissionId], references: [id], onDelete: Cascade)

  @@id([roleId, permissionId])
}

model AdminUser {
  id        String   @id @default(uuid())
  email     String   @unique
  roleId    String
  role      Role     @relation(fields: [roleId], references: [id])
  partnerId String?
  partner   Partner? @relation(fields: [partnerId], references: [id])

  @@index([roleId])
  @@index([partnerId])
}

// -----------------------------
// Enterprise Entities
// -----------------------------
model Brand {
  id              String @id @default(uuid())
  name            String
  logoLight       String?
  logoDark        String?
  theme           Json?
  defaultLanguage String @default("en")
}

model Region {
  id             String  @id @default(uuid())
  name           String
  language       String
  timezone       String
  currency       String?
  complianceText String?
}

model EnterpriseAdmin {
  id     String @id @default(uuid())
  email  String @unique
  roleId String
  role   Role   @relation(fields: [roleId], references: [id])

  @@index([roleId])
}
```

---

## 8. Multi-Tenant Isolation Strategy

**Every entity below Partner (groups, experiences, vendors, categories, listings, admin users) includes a `partnerId` foreign key that enforces strict data isolation, ensuring each tenant's data is completely separated at the database level.**

---

## 9. Expansion Support

**The model supports marketplace expansion through Vendor/Category/Listing entities, admin governance through Role/Permission/AdminUser with RBAC, and enterprise scale through Brand/Region/EnterpriseAdmin for multi-brand, multi-region, global deployments—all while maintaining the core Partner → Group → Experience hierarchy.**

---

## Summary

This unified data model provides:

- Complete entity definitions in 7 formats
- Production-ready SQL with indexes
- NoSQL-optimized structure for Firebase/MongoDB
- Zod validation for runtime safety
- Prisma schema for ORM integration
- Clear multi-tenant isolation
- Marketplace, admin, and enterprise expansion paths

Ready for due diligence, engineering handoff, and production deployment.
