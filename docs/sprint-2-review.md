# Sprint 2 Review
## ParkHub — Parking Management System

**Sprint:** 2  
**Period:** Week 3–4  
**Goal:** Implement the parking grid, reservations, and activity feed with full backend support

---

## Completed Work

| Task | Type | Who |
|---|---|---|
| Build api/spaces.php — returns all spaces as JSON | Feature | Omar Havari |
| Build parking.js — renders grid, stats, auto-refresh | Feature | Eneo Tahiri |
| Implement space detail popup on cell click | Feature | Eneo Tahiri |
| Build reservation modal (open, populate free spaces) | Feature | Euron Ndreaj |
| Build api/reserve.php — insert reservation, update space status | Feature | Euron Ndreaj |
| Client-side form validation in Reservation.js | Feature | Euron Ndreaj |
| Build api/activity.php — last 6 events with JOIN | Feature | Joan Ziu |
| Implement activity feed in parking.js (relative timestamps) | Feature | Joan Ziu |
| Manual testing of reservation flow end-to-end | Test | Team |

---

## Demo Notes
- Full reservation flow working: select space → fill form → submit → grid updates
- Activity feed shows events with relative timestamps ("3 min ago")
- 409 Conflict error correctly returned when space is already taken
- Grid auto-refreshes every 30 seconds

---

## What Was Not Completed
- PayPal payment integration (moved to Sprint 3)

---

## Metrics
| Metric | Value |
|---|---|
| Planned items | 9 |
| Completed items | 9 |
| Velocity | 9 |
