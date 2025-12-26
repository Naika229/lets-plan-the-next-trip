# Routing Overview

This document outlines the platform's routing structure, including partner‑level, group‑level, and experience‑level routes.  
All routes follow a clean, predictable, multi‑tenant pattern.

---

## Routing Principles

- All routes must be **tenant‑aware**  
- No hard‑coded partner values  
- All user‑facing text must use translation keys  
- Routes should remain clean, predictable, and scalable  
- URL structure should reflect the hierarchy of the platform  

---

## Core Route Structure

The platform uses a nested, multi‑tenant routing pattern:

```
/partner/:partnerId
/partner/:partnerId/groups
/partner/:partnerId/groups/:groupId
/partner/:partnerId/groups/:groupId/experiences
/partner/:partnerId/groups/:groupId/experiences/:experienceId
```

---

## Route Levels

### Partner Level
- `/partner/:partnerId` — Partner landing page  
- `/partner/:partnerId/dashboard` — Partner dashboard  
- `/partner/:partnerId/settings` — Partner settings  

### Group Level
- `/partner/:partnerId/groups` — List of groups  
- `/partner/:partnerId/groups/:groupId` — Group detail page  

### Experience Level
- `/partner/:partnerId/groups/:groupId/experiences` — List of experiences  
- `/partner/:partnerId/groups/:groupId/experiences/:experienceId` — Experience detail page  

---

## Public Routes

- `/` — Home page  
- `/explore` — Public exploration page  
- `/login` — Authentication  
- `/signup` — Registration  

---

## Admin Routes

- `/admin` — Admin dashboard  
- `/admin/partners` — Partner management  
- `/admin/analytics` — Platform analytics  

---

## API Routes

- `/api/partners/:partnerId` — Partner data  
- `/api/groups/:groupId` — Group data  
- `/api/experiences/:experienceId` — Experience data  

See `integrations.md` for full API documentation.

---

## Locale Handling

Locale is determined by:

- User preference  
- Partner settings  
- Browser defaults  

Locale is **not** included in the URL.  
All text is handled through translation keys.

---

## Authentication (Preview)

```
/login
/logout
/signup
/forgot-password
```

These will integrate with partner‑level SSO in future releases.

---

## Error Routes

Standard error boundaries:

```
/404 — Not found
/500 — Server error
/403 — Forbidden
```

---

## Summary

The routing system is:

- Clean  
- Predictable  
- Multi‑tenant  
- Scalable  
- Translation‑ready  

It supports current features and future expansion into dashboards, marketplaces, and enterprise integrations.  
