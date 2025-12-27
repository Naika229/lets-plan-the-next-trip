# Data Model Overview

This document outlines the platform's current data model, entity relationships, and future extensions for marketplace, admin, and enterprise scalability.  
It is designed for buyers, engineers, and due‑diligence teams evaluating structure, clarity, and long‑term maintainability.

---

# Data Model Philosophy

The data model is built around five principles:

1. **Hierarchy** — Partner → Group → Experience  
2. **Isolation** — each partner is a fully separate tenant  
3. **Extensibility** — marketplace, admin, and enterprise entities plug in cleanly  
4. **Predictability** — consistent naming and structure  
5. **Future‑Proofing** — backend‑ready, multi‑tenant‑ready, global‑ready  

The data model is treated as a core architectural asset.

---

# Current Entities

The platform currently includes three primary entities:

1. **Partner**  
2. **Group**  
3. **Experience**

These form the core hierarchy.

---

# Partner Entity

Partners represent organizations using the platform.

## Fields
- `id`  
- `name`  
- `logoLight`  
- `logoDark`  
- `primaryColor`  
- `secondaryColor`  
- `accentColor`  
- `defaultLanguage`  
- `groups` (array of group IDs)

## Responsibilities
- Defines branding  
- Defines language defaults  
- Owns groups  
- Owns experiences indirectly  

---

# Group Entity

Groups organize experiences within a partner.

## Fields
- `id`  
- `partnerId`  
- `name`  
- `description`  
- `image`  
- `experiences` (array of experience IDs)

## Responsibilities
- Organizes experiences  
- Provides metadata  
- Provides group‑level imagery  

---

# Experience Entity

Experiences represent activities, services, or listings.

## Fields
- `id`  
- `groupId`  
- `partnerId`  
- `name`  
- `description`  
- `image`  

## Responsibilities
- Provides experience details  
- Connects to group  
- Inherits partner branding  

---

# Entity Relationships

```
Partner
   │
   ├── Group
   │      │
   │      └── Experience
   │
   └── Group
          │
          └── Experience
```

This hierarchy ensures:

- Clean routing  
- Predictable data loading  
- Multi‑tenant isolation  

---

# Future Marketplace Entities

The marketplace layer introduces:

## Vendor
- `id`
- `name`
- `logo`
- `description`
- `categories`
- `location`

## Category
- `id`
- `name`
- `icon`
- `color`

## Marketplace‑Extended Experience (Listing)
- `vendorId`
- `categoryId`
- `price`
- `tags`
- `location`
- `rating` (future)

These plug into the existing structure without breaking it.

---

# Future Admin Entities

Admin tools introduce:

## AdminUser
- `id`
- `email`
- `role`
- `permissions`
- `partnerId` (optional)

## Role
- `id`
- `name`
- `permissions`

## Permission
- `id`
- `name`
- `description`

These enable governance and operational control.

---

# Future Enterprise Entities

Enterprise features introduce:

## Brand
- `id`
- `name`
- `logoLight`
- `logoDark`
- `theme`
- `defaultLanguage`

## Region
- `id`
- `name`
- `language`
- `timezone`
- `complianceText`

These support multi‑brand, multi‑region deployments.

---

# Data Model Evolution Path

The data model is designed to evolve without rewrites:

1. **Static JSON → API‑Driven Data**  
2. **Single‑Partner → Multi‑Partner**  
3. **Groups → Categories (parallel)**  
4. **Experiences → Listings**  
5. **Partner Branding → Brand/Region Layers**  
6. **Basic UI → Full Admin + Marketplace**  

This ensures long‑term scalability.

---

# Why This Data Model Works

The data model is:

- Predictable  
- Scalable  
- Multi‑tenant aware  
- Theme‑safe  
- Translation‑safe  
- Marketplace‑ready  
- Admin‑aligned  
- Enterprise‑compatible  

It ensures the platform can grow into a global, multi‑sided SaaS ecosystem.

---

# Summary

The data model provides:

- Clean Partner → Group → Experience hierarchy  
- Marketplace, admin, and enterprise expansion paths  
- Backend‑ready structure  
- Multi‑tenant clarity  

It gives buyers confidence in long‑term scalability and architectural maturity.
