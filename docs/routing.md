# Routing Overview

This document explains the platform's routing system, with a focus on multi‑tenant patterns, group flows, experience flows, and future expansion.  
It is designed for buyers, engineers, and due‑diligence teams evaluating scalability and architectural discipline.

---

## Multi‑Tenant Routing

The platform uses a strict tenant‑aware routing structure.  
Every route begins with a partner identifier.

### Core Pattern
/:partnerId  
/:partnerId/groups/:groupId  
/:partnerId/groups/:groupId/experiences/:experienceId

### Principles
- No hard‑coded partner values  
- Every route is tenant‑scoped  
- Partners operate in isolated namespaces  
- Supports dashboards, onboarding, and marketplace flows  
- Easy to extend into enterprise and vertical‑specific modules  

---

## Group Routing

Groups are the core organizational unit.

### Group Routes
/:partnerId/groups  
/:partnerId/groups/:groupId  
/:partnerId/groups/:groupId/settings  
/:partnerId/groups/:groupId/members

### Behavior
- Groups belong to a partner  
- Each group has its own experiences  
- Permissions can be expanded in future enterprise tiers  

---

## Experience Routing

Experiences live inside groups.

### Experience Routes
/:partnerId/groups/:groupId/experiences  
/:partnerId/groups/:groupId/experiences/:experienceId  
/:partnerId/groups/:groupId/experiences/:experienceId/details  
/:partnerId/groups/:groupId/experiences/:experienceId/logistics

### Behavior
- Experiences inherit partner + group context  
- Routing is predictable and hierarchical  
- Supports future modules like payments, vendors, and itineraries  

---

## Localization Routing

Localization is handled at the component level, not the URL level.

### Principles
- No language codes in URLs  
- All text is translation‑key driven  
- Language switching is UI‑based  
- URLs remain clean and stable  

---

## Future Routing Extensions

The routing system is designed to support:

### Partner Dashboards
/:partnerId/dashboard  
/:partnerId/analytics  
/:partnerId/settings

### Marketplace (Future)
/marketplace  
/marketplace/:experienceId  
/marketplace/partners/:partnerId

### Enterprise Features
/:partnerId/admin  
/:partnerId/audit  
/:partnerId/permissions

---

## Summary

The routing system is:

- Tenant‑aware  
- Hierarchical  
- Predictable  
- Scalable  
- Ready for enterprise and marketplace expansion  

It provides a strong architectural foundation for long‑term growth and acquisition readiness.
