# Data Model Overview

This document outlines the platform's data model philosophy, current entity structures, and future enhancements for marketplace, admin, and enterprise environments.  
It is designed for buyers, engineers, and due‑diligence teams evaluating data clarity, scalability, and long‑term architectural discipline.

---

# Data Model Philosophy

The data model is built around five principles:

1. **Hierarchy** — Partner → Group → Experience  
2. **Predictability** — consistent fields and naming  
3. **Extensibility** — marketplace, admin, and enterprise entities plug in cleanly  
4. **Safety** — no ambiguous or undefined fields  
5. **Multi‑Tenant Awareness** — strict partner isolation  

The data model is intentionally simple, scalable, and backend‑ready.

---

# Core Entities

The platform currently includes three core entities:

- **Partner**
- **Group**
- **Experience**

These form the foundation of the hierarchy.

---

# Partner Model

## Fields
- `id`
- `name`
- `logoLight`
- `logoDark`
- `primaryColor`
- `secondaryColor`
- `accentColor`
- `defaultLanguage`
- `groups`

## Notes
- Partners define branding  
- Partners define default language  
- Partners own groups  

---

# Group Model

## Fields
- `id`
- `partnerId`
- `name`
- `description`
- `image`
- `experiences`

## Notes
- Groups belong to partners  
- Groups contain experiences  
- Groups inherit partner theme and language  

---

# Experience Model

## Fields
- `id`
- `groupId`
- `partnerId`
- `name`
- `description`
- `image`

## Notes
- Experiences belong to groups  
- Experiences inherit partner + group context  
- Experiences are the leaf nodes of the hierarchy  

---

# Data Relationships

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

Relationships are strictly enforced by loaders and contexts.

---

# Marketplace Data Model (Future)

The marketplace introduces three new entities:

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

## Listing
- `id`
- `vendorId`
- `categoryId`
- `name`
- `description`
- `image`
- `price` (future)
- `tags`
- `location`

---

# Admin Data Model (Future)

Admin introduces governance entities:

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

---

# Enterprise Data Model (Future)

Enterprise introduces global‑scale entities:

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
- `currency` (future)
- `complianceText`

## EnterpriseAdmin
- `id`
- `email`
- `role`
- `permissions`

---

# Data Model Evolution Path

As backend APIs are introduced:

- Static JSON becomes API responses  
- IDs become UUIDs  
- Relationships become enforced by the backend  
- Pagination and filtering are added  
- Marketplace and admin models expand  
- Enterprise models support global deployments  

The current structure is already prepared for this evolution.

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

It ensures the platform can grow into a global SaaS ecosystem without structural rewrites.

---

# Summary

The data model provides:

- Clean partner/group/experience hierarchy  
- Marketplace, admin, and enterprise expansion paths  
- Backend‑ready structure  
- Long‑term scalability  

It gives buyers confidence in architectural clarity and future‑proofing.
