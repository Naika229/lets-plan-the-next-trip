# QA Checklist

## Overview

This document provides a comprehensive test plan for the TripPlanner platform. Use this checklist before each release to ensure quality.

---

## 1. Authentication & Authorization

### Admin Login
- [ ] Admin can login with valid credentials
- [ ] Invalid credentials show error message
- [ ] Rate limiting triggers after 5 failed attempts
- [ ] JWT token is stored in localStorage
- [ ] Token refresh works before expiration
- [ ] Logout clears all stored data

### Partner Login
- [ ] Partner can login from dashboard
- [ ] Session persists across page refreshes
- [ ] Partner cannot access other partner's data
- [ ] Token expiration redirects to login

### Access Control
- [ ] Admin routes require admin role
- [ ] Partner routes require partner role
- [ ] Public routes are accessible without auth
- [ ] Cross-tenant access is blocked

---

## 2. Partner Dashboard

### Branding
- [ ] Logo upload works (JPEG, PNG, SVG)
- [ ] File size limits are enforced
- [ ] Color picker updates preview
- [ ] Welcome text saves correctly
- [ ] Spanish text saves correctly
- [ ] Branding appears on public page

### QR Codes
- [ ] Create QR code with label
- [ ] QR code image generates correctly
- [ ] Download QR code works
- [ ] Delete QR code removes from list
- [ ] Scan tracking increments count
- [ ] Scan metadata is recorded

### Analytics
- [ ] Dashboard shows correct metrics
- [ ] Date range filter works
- [ ] Charts render correctly
- [ ] Export to CSV works
- [ ] Real-time updates (if applicable)

### Team Management
- [ ] Invite team member sends email
- [ ] Team member can accept invite
- [ ] Role permissions are enforced
- [ ] Remove team member works
- [ ] Owner cannot be removed

---

## 3. Public Pages

### Landing Page
- [ ] Partner branding displays correctly
- [ ] Welcome text shows in correct language
- [ ] Navigation works
- [ ] Mobile responsive
- [ ] Dark mode toggle works

### Trip Planning
- [ ] Form submission works
- [ ] AI itinerary generates
- [ ] Weather widget loads
- [ ] Currency converter works
- [ ] Video grid displays

### SEO
- [ ] Meta tags are correct
- [ ] Open Graph tags work
- [ ] Sitemap is valid XML
- [ ] Robots.txt is correct
- [ ] Structured data is valid

---

## 4. Billing & Subscriptions

### Plans
- [ ] Plan list displays correctly
- [ ] Plan comparison shows features
- [ ] Pricing is accurate

### Checkout
- [ ] Stripe checkout opens
- [ ] Payment completes successfully
- [ ] Webhook updates subscription
- [ ] Confirmation email sends

### Subscription Management
- [ ] Upgrade plan works
- [ ] Downgrade plan works
- [ ] Cancel subscription works
- [ ] Trial status shows correctly
- [ ] Usage limits are enforced

---

## 5. Marketplace

### Browsing
- [ ] Item list loads
- [ ] Category filter works
- [ ] Search works
- [ ] Item details page loads
- [ ] Preview shows correctly

### Installation
- [ ] Install free item works
- [ ] Install paid item opens checkout
- [ ] Uninstall works
- [ ] Installation status shows

---

## 6. Admin Panel

### Metrics
- [ ] Global metrics load
- [ ] Revenue metrics display
- [ ] Trial metrics accurate
- [ ] Funnel data shows

### Partner Management
- [ ] Partner list loads
- [ ] Search/filter works
- [ ] Partner details modal works
- [ ] Status updates work

### System Health
- [ ] Uptime shows correctly
- [ ] Memory usage accurate
- [ ] Service status indicators work
- [ ] Scaling metrics display

---

## 7. API & Security

### Input Validation
- [ ] XSS payloads are sanitized
- [ ] SQL injection is prevented
- [ ] File upload validates MIME type
- [ ] File size limits enforced
- [ ] Path traversal blocked

### Rate Limiting
- [ ] Global rate limit works
- [ ] API rate limit works
- [ ] Auth rate limit works
- [ ] Rate limit headers present
- [ ] 429 response when exceeded

### CORS
- [ ] Allowed origins work
- [ ] Blocked origins are rejected
- [ ] Credentials handled correctly

### Error Handling
- [ ] 400 for validation errors
- [ ] 401 for auth required
- [ ] 403 for forbidden
- [ ] 404 for not found
- [ ] 500 for server errors
- [ ] Error format is consistent

---

## 8. Performance

### Load Times
- [ ] Homepage loads < 3s
- [ ] Dashboard loads < 2s
- [ ] API responses < 500ms

### Caching
- [ ] Static assets cached
- [ ] API responses cached (when applicable)
- [ ] Cache invalidation works

### Mobile
- [ ] Touch interactions work
- [ ] Responsive layouts correct
- [ ] No horizontal scrolling
- [ ] Forms are usable

---

## 9. Internationalization

### Language Support
- [ ] English content displays
- [ ] Spanish content displays
- [ ] Language toggle works
- [ ] URLs reflect language
- [ ] Meta tags update for language

---

## 10. Collaborative Features

### Real-time Collaboration
- [ ] WebSocket connects
- [ ] Join trip works
- [ ] Create item syncs
- [ ] Update item syncs
- [ ] Delete item syncs
- [ ] Reorder syncs
- [ ] Disconnection handles gracefully

### Invite System
- [ ] Generate invite link works
- [ ] Invite link is unique
- [ ] Invite expires correctly
- [ ] Role assignment works

---

## 11. Demo Mode

### Toggle
- [ ] Demo mode activates
- [ ] Demo data displays
- [ ] Real data is hidden
- [ ] Demo mode deactivates

### Demo Data
- [ ] Demo partners display
- [ ] Demo analytics generate
- [ ] Demo marketplace items show
- [ ] Demo billing data shows

---

## 12. Launch Mode

### Configuration
- [ ] LAUNCH_MODE=true enables production mode
- [ ] Caching is enabled
- [ ] Rate limiting is enforced
- [ ] Debug logs are disabled
- [ ] Beta features are hidden

---

## 13. Error Scenarios

### Network Errors
- [ ] Offline handling works
- [ ] Retry logic functions
- [ ] Error messages display

### Invalid Data
- [ ] Form validation works
- [ ] API rejects bad data
- [ ] User gets feedback

### Edge Cases
- [ ] Empty states display
- [ ] Pagination works
- [ ] Long text truncates
- [ ] Special characters handled

---

## Pre-Release Checklist

- [ ] All tests pass
- [ ] No console errors
- [ ] Security scan clean
- [ ] Performance acceptable
- [ ] Documentation updated
- [ ] Environment variables set
- [ ] Database migrations run
- [ ] Backup created
- [ ] Rollback plan ready

---

## Sign-off

| Role | Name | Date | Signature |
|------|------|------|-----------|
| Developer | | | |
| QA | | | |
| Product | | | |
