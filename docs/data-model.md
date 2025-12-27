# Data Model Overview

This document outlines the platform's current frontend data model and its future backend‑aligned evolution.  
It is designed for buyers, engineers, and due‑diligence teams evaluating structure, scalability, and long‑term maintainability.

---

# Data Model Philosophy

The platform uses a clean, hierarchical data model:

- Partner → Group → Experience  
- Predictable relationships  
- No duplication  
- Derived values where possible  
- Multi‑tenant isolation  
- Backend‑ready structure  

The model is intentionally simple, scalable, and extensible.

---

# Core Entities

The platform currently supports three primary entities:

1. **Partner**  
2. **Group**  
3. **Experience**

Each entity is isolated, theme‑aware, and translation‑safe.

---

## Partner

Represents a tenant in the system.

### Fields
- `id`  
- `name`  
- `primaryColor`  
- `secondaryColor`  
- `accentColor`  
- `logoLight`  
- `logoDark`  
- `defaultLanguage`  

### Responsibilities
- Defines branding  
- Defines language defaults  
- Owns groups  
- Provides theme context  

---

## Group

Represents a collection of experiences within a partner.

### Fields
- `id`  
- `partnerId`  
- `name`  
- `description` (optional)  
- `image` (optional)  

### Responsibilities
- Organizes experiences  
- Inherits partner theme  
- Inherits partner language  

---

## Experience

Represents an activity, event, or offering.

### Fields
- `id`  
- `groupId`  
- `partnerId`  
- `name`  
- `description`  
- `image`  
- `category` (future)  
- `vendorId` (marketplace future)  

### Responsibilities
- Displays experience details  
- Inherits group + partner context  
- Supports future marketplace expansion  

---

# Relationships

### Partner → Group
- One partner can have many groups  
- Groups inherit partner theme and language  

### Group → Experience
- One group can have many experiences  
- Experiences inherit group metadata  

### Partner → Experience
- Indirect relationship  
- Enables partner‑level filtering  

---

# Derived Data

The platform uses derived values to avoid duplication:

- Theme variants  
- Language strings  
- Filtered lists  
- Category labels (future)  
- Vendor labels (future)  

Derived data improves maintainability and reduces bugs.

---

# Future Data Model Enhancements

## Marketplace Entities

### Vendor
- `id`  
- `name`  
- `logo`  
- `description`  
- `categories`  

### Category
- `id`  
- `name`  
- `icon`  

### Marketplace Experience Extensions
- `vendorId`  
- `categoryId`  
- `price` (optional)  
- `location` (optional)  

---

## Enterprise Entities

### Brand
- `id`  
- `partnerId`  
- `name`  
- `theme`  
- `region`  

### Role
- `id`  
- `name`  
- `permissions`  

### User (Backend Future)
- `id`  
- `email`  
- `roleId`  
- `partnerId`  

---

## Admin Entities

### Partner Settings
- Theme  
- Languages  
- Marketplace access  

### Group Settings
- Visibility  
- Metadata  

### Experience Settings
- Moderation  
- Vendor linking  

---

# Why This Data Model Works

The data model is:

- Predictable  
- Scalable  
- Multi‑tenant aware  
- Theme‑driven  
- Translation‑safe  
- Backend‑ready  
- Marketplace‑aligned  
- Enterprise‑compatible  

It ensures the platform can grow without structural rewrites.

---

# Summary

The data model provides:

- Clean partner → group → experience hierarchy  
- Predictable relationships  
- Derived values for clarity  
- Marketplace and enterprise expansion paths  
- Backend‑ready structure  

It gives buyers confidence in long‑term scalability and technical maturity.
