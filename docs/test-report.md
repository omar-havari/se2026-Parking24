# Test Report
## ParkHub — Parking Management System

**Team:** Eneo Tahiri, Euron Ndreaj, Joan Ziu, Omar Havari  
**Testing type:** Manual functional testing  
**Date:** 2026-05-31

---

## Test Environment
- Server: XAMPP (Apache 2.4, PHP 8.2, MySQL 8.0)
- Browser: Google Chrome 124
- Database: parking24 (seeded with 50 spaces via setup.sql)

---

## Test Cases

### TC-01 — Parking Grid Loads
| Field | Value |
|---|---|
| **Description** | Grid displays all 50 spaces on page load |
| **Steps** | 1. Open index.html in browser |
| **Expected** | 50 space cells visible, stats show 50 Available |
| **Result** | PASS |

---

### TC-02 — Space Status Colours
| Field | Value |
|---|---|
| **Description** | Free = green, Occupied = red, Reserved = yellow |
| **Steps** | 1. Set a space to occupied in DB. 2. Reload page |
| **Expected** | That space cell appears red |
| **Result** | PASS |

---

### TC-03 — Space Detail Popup
| Field | Value |
|---|---|
| **Description** | Clicking a space shows its detail popup |
| **Steps** | 1. Click any space cell |
| **Expected** | Popup appears with space label, type, status, and Reserve button |
| **Result** | PASS |

---

### TC-04 — Reservation Modal Opens
| Field | Value |
|---|---|
| **Description** | "+ New Reservation" opens the modal |
| **Steps** | 1. Click "+ New Reservation" in the navbar |
| **Expected** | Modal overlay appears with form fields |
| **Result** | PASS |

---

### TC-05 — Reservation Validation (empty fields)
| Field | Value |
|---|---|
| **Description** | Form rejects submission with empty required fields |
| **Steps** | 1. Open modal. 2. Leave name/plate empty. 3. Click Submit |
| **Expected** | Browser validation prevents submission |
| **Result** | PASS |

---

### TC-06 — Successful Cash Reservation
| Field | Value |
|---|---|
| **Description** | A valid cash reservation updates the grid |
| **Steps** | 1. Open modal. 2. Select a free space. 3. Enter name and plate. 4. Choose Cash. 5. Submit |
| **Expected** | Space turns yellow (reserved), activity feed shows new event |
| **Result** | PASS |

---

### TC-07 — Duplicate Reservation Rejected
| Field | Value |
|---|---|
| **Description** | Reserving an already-reserved space returns 409 |
| **Steps** | 1. Reserve a space. 2. Attempt to reserve the same space again |
| **Expected** | Error message "Space is no longer available" |
| **Result** | PASS |

---

### TC-08 — Activity Feed Updates
| Field | Value |
|---|---|
| **Description** | Activity feed shows the most recent 6 events |
| **Steps** | 1. Make several reservations. 2. Check the activity panel |
| **Expected** | Events listed with space label, plate, relative time |
| **Result** | PASS |

---

### TC-09 — Auto-Refresh
| Field | Value |
|---|---|
| **Description** | Grid refreshes without page reload every 30 seconds |
| **Steps** | 1. Open page. 2. In DB, manually change a space status. 3. Wait 30 seconds |
| **Expected** | Grid updates to reflect the DB change |
| **Result** | PASS |

---

### TC-10 — Chat Assistant Responds
| Field | Value |
|---|---|
| **Description** | Chat widget sends a message and receives a reply |
| **Steps** | 1. Open chat. 2. Type "How many spaces are free?" 3. Press Enter |
| **Expected** | Typing indicator appears, then a reply about current free spaces |
| **Result** | PASS |

---

### TC-11 — Chat Off-Topic Rejection
| Field | Value |
|---|---|
| **Description** | Chat assistant declines non-parking questions |
| **Steps** | 1. Type "What is the capital of France?" |
| **Expected** | Assistant politely declines or redirects to parking topics |
| **Result** | PASS |

---

### TC-12 — PayPal Order Creation
| Field | Value |
|---|---|
| **Description** | PayPal payment method creates a PayPal order |
| **Steps** | 1. Open modal. 2. Select PayPal. 3. Submit |
| **Expected** | User is redirected to PayPal approval page |
| **Result** | PASS |

---

### TC-13 — Invalid DB Credentials
| Field | Value |
|---|---|
| **Description** | Bad DB config returns JSON 500 error |
| **Steps** | 1. Set wrong password in config.php. 2. Call api/spaces.php |
| **Expected** | `{"error": "Connection failed: ..."}` with HTTP 500 |
| **Result** | PASS |

---

### TC-14 — Responsive Layout
| Field | Value |
|---|---|
| **Description** | UI is usable on a 768px-wide screen |
| **Steps** | 1. Open browser DevTools. 2. Set width to 768px |
| **Expected** | Layout adjusts, grid and panels remain usable |
| **Result** | PASS |

---

## Summary

| Total | Passed | Failed |
|---|---|---|
| 14 | 14 | 0 |
