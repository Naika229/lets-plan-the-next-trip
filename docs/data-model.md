# Data Model Overview

This document outlines the platform's core data model, entity relationships, and future extensions for marketplace, admin, and enterprise scalability.  
It is designed for buyers, engineers, and due‑diligence teams evaluating structure, clarity, and long‑term maintainability.

---

# Data Model Philosophy

The data model is built around five principles:

1. **Simplicity** — easy to understand, easy to extend  
2. **Hierarchy** — Partner → Group → Experience  
3. **Isolation** — each partner is a fully separate tenant  
4. **Extensibility** — marketplace, admin, and enterprise layers plug in cleanly  
5. **Predictability** — consistent naming, consistent structure  

This ensures long‑term scalability without rewrites.

---

# Core Entities

The platform currently includes three primary entities:

1. **Partner**  
2. **Group**  
3. **Experience**

Future marketplace and enterprise entities extend this model.

---

# Partner Entity

Partners are top‑level tenants.

## Fields
- `id`  
- `name`  
- `logoLight`  
- `logoDark`  
- `primaryColor`  
- `secondaryColor`  
- `accentColor`  
- `defaultLanguage`  
- `groups` (array of Group)  

## Relationships
- Partner → Groups (1 → many)  
- Partner → Experiences (indirect via Groups)  

---

# Group Entity

Groups organize experiences within a partner.

## Fields
- `id`  
- `name`  
- `description`  
- `image`  
- `experiences` (array of Experience)  

## Relationships
- Group → Experiences (1 → many)  
- Group → Partner (many → 1)  

---

# Experience Entity

Experiences are the core content unit.

## Fields
- `id`  
- `name`  
- `description`  
- `image`  
- `details` (optional)  
- `vendorId` (future marketplace)  
- `categoryId` (future marketplace)  
- `price` (future)  
- `location` (future)  

## Relationships
- Experience → Group (many → 1)  
- Experience → Partner (indirect)  
- Experience → Vendor (future)  
- Experience → Category (future)  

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

## Marketplace Extensions
Experiences gain:
- `vendorId`  
- `categoryId`  
- `price`  
- `tags`  
- `location`  

---

# Future Admin Entities

Admin features introduce:

## AdminUser
- `id`  
- `email`  
- `role`  
- `permissions`  
- `partnerId`  

## Role (RBAC)
- `id`  
- `name`  
- `permissions`  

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
- `complianceText`  

---

# Why This Data Model Works

The data model is:

- Predictable  
- Scalable  
- Multi‑tenant aware  
- Theme‑driven  
- Translation‑safe  
- Marketplace‑ready  
- Enterprise‑aligned  

Future layers plug in cleanly without altering the core hierarchy.

It ensures the platform can grow into a global, multi‑sided SaaS ecosystem.

---

# Summary

The data model provides:

- Clean Partner → Group → Experience hierarchy  
- Marketplace‑ready extensions  
- Admin and enterprise expansion paths  
- Backend‑ready structure  

It gives buyers confidence in long‑term scalability and architectural maturity.
