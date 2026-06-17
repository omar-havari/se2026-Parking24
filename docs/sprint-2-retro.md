# Sprint 2 Retrospective
## ParkHub — Parking Management System

**Sprint:** 2  
**Period:** Week 3–4

---

## What Went Well
- Clear separation between frontend (JS) and backend (PHP) made parallel work easier
- The shared `db.php` connection kept all API files consistent
- Client-side validation caught errors before hitting the server, improving the UX

## What Could Be Improved
- PayPal integration was underestimated and had to be deferred to Sprint 3
- Test cases were written after the fact rather than before (no TDD)
- The reservation modal needed several iterations to handle edge cases (already parked, PayPal flow)

## Action Items for Sprint 3
- [ ] Define acceptance criteria for PayPal and chatbot before starting
- [ ] Write test cases alongside the feature, not after
- [ ] Review all API responses for consistent error handling
