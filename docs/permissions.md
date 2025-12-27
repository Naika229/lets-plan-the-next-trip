# Permissions Overview

This document outlines the platform's permission model, including current behavior and future enterprise‑grade expansion.  
It is designed for buyers, engineers, and due‑diligence teams evaluating security, scalability, and organizational readiness.

---

## Purpose of the Permission System

The permission model is designed to support:

- Multi‑tenant isolation  
- Group‑level access control  
- Experience‑level visibility  
- Future enterprise roles  
- Admin and partner‑level management  

The system is intentionally simple today, with a clear path to full RBAC (Role‑Based Access Control).

---

## Current Permission Behavior

### Key Principles
- Partners operate in isolated namespaces  
- Groups belong to a partner  
- Experiences belong to a group  
- No cross‑tenant access  
- No cross‑group access  

### Current Access Model
- All authenticated users within a partner share the same access level  
- Permissions are enforced through routing and context  
- No user‑specific roles yet (planned for enterprise phase)  

---

## Future Permission Model (RBAC)

The architecture is designed to support a full RBAC system.

### Planned Roles
- **Partner Admin**  
  Full control over partner settings, groups, and users  

- **Group Manager**  
  Can create and manage groups and experiences  

- **Experience Leader**  
  Can manage a specific experience  

- **Member**  
  Read‑only access to assigned groups or experiences  

- **Viewer**  
  Limited visibility for external collaborators  

---

## Enterprise Permission Features (Future)

The platform supports expansion into enterprise‑grade security.

### Planned Modules
- Role‑based permissions  
- Fine‑grained access control  
- Audit logs  
- SCIM user provisioning  
- SSO (SAML, OAuth)  
- Admin dashboards  
- Partner‑level user management  

These features align with enterprise buyer expectations.

---

## Permission Enforcement

### Current Enforcement
- Tenant context  
- Group context  
- Experience context  
- Routing isolation  

### Future Enforcement
- Middleware‑based permission checks  
- API‑level role validation  
- Webhook‑level access control  
- Admin‑level override capabilities  

---

## Use Cases

### Travel
- Trip leaders vs. participants  
- Vendor access  
- Logistics coordinators  

### Education
- Program admins  
- Teachers  
- Students  
- Guardians  

### Corporate
- Team managers  
- Event coordinators  
- Finance approvers  

### Community
- Organizers  
- Volunteers  
- Members  

---

## Summary

The permission system is:

- Tenant‑aware  
- Secure  
- Scalable  
- Ready for RBAC  
- Enterprise‑friendly  
- Designed for multi‑industry use  

It provides a strong foundation for buyers evaluating long‑term security and organizational readiness.
