# Software Design Document (SDD)
## ParkHub — Parking Management System

**Team:** Eneo Tahiri, Euron Ndreaj, Joan Ziu, Omar Havari  
**Subject:** Web Programming (Programim Web) — se2026  
**Version:** 1.0

---

## 1. Architecture Overview

ParkHub follows a classic **client-server** architecture:

```
Browser (HTML + CSS + JS)
        │  AJAX / Fetch API
        ▼
PHP API layer (api/*.php, chatbot.php)
        │  mysqli
        ▼
MySQL Database (parking24)
        │
External APIs: PayPal REST API, Anthropic Claude API
```

There is no framework or build step — the frontend is vanilla HTML/CSS/JS and the backend is plain PHP.

---

## 2. File Structure

```
/
├── index.html              Single-page dashboard
├── db.php                  Shared MySQL connection
├── chatbot.php             Claude API proxy
├── config.php              (gitignored) Real credentials
├── config.example.php      Credentials template
├── setup.sql               DB schema + seed data
│
├── css/
│   ├── variables.css       CSS custom properties, global reset
│   ├── layout.css          Navbar, stats, container, responsive grid
│   ├── components.css      Cards, buttons, badges, forms, modal
│   ├── parking.css         Space cells, popup, activity feed
│   └── chat.css            Chat bubbles, avatars, typing indicator
│
├── js/
│   ├── parking.js          Grid render, stats, activity feed, auto-refresh
│   ├── Reservation.js      Reservation modal (open, validate, submit)
│   └── chat.js             Chat widget UI + Claude API integration
│
└── api/
    ├── spaces.php          GET  — returns all spaces as JSON
    ├── reserve.php         POST — creates reservation, updates space status
    ├── activity.php        GET  — returns last 6 activity log entries
    ├── payment-info.php    GET  — returns payment configuration
    ├── paypal-create.php   POST — creates a PayPal order
    └── paypal-capture.php  POST — captures an approved PayPal order
```

---

## 3. Database Design

### 3.1 Entity-Relationship Summary
See `parkhub_erd.pdf` for the full ERD.

### 3.2 Tables

#### spaces
| Column | Type | Notes |
|---|---|---|
| id | INT PK AUTO_INCREMENT | |
| label | VARCHAR(10) | e.g. "A-01" |
| type | VARCHAR(20) | Standard, Disabled, EV |
| status | VARCHAR(20) | free, occupied, reserved |

#### reservations
| Column | Type | Notes |
|---|---|---|
| id | INT PK AUTO_INCREMENT | |
| space_id | INT FK → spaces.id | |
| customer_name | VARCHAR(100) | |
| plate_number | VARCHAR(20) | |
| reserved_from | DATETIME | |
| reserved_until | DATETIME | |
| duration_days | INT | 1 or 2 |
| payment_method | VARCHAR(20) | cash, paypal, direct |
| transaction_id | VARCHAR(100) | PayPal order ID (nullable) |
| amount | DECIMAL(5,2) | duration_days × 1.00 |
| created_at | DATETIME | DEFAULT CURRENT_TIMESTAMP |

#### activity_log
| Column | Type | Notes |
|---|---|---|
| id | INT PK AUTO_INCREMENT | |
| space_id | INT FK → spaces.id | |
| event_type | VARCHAR(20) | entry, exit, reserved |
| plate_number | VARCHAR(20) | nullable |
| note | VARCHAR(200) | nullable |
| created_at | DATETIME | DEFAULT CURRENT_TIMESTAMP |

---

## 4. API Endpoints

| Method | Endpoint | Description | Response |
|---|---|---|---|
| GET | `api/spaces.php` | All 50 spaces with status | `[{id, label, type, status}, ...]` |
| POST | `api/reserve.php` | Create reservation | `{success, status, amount}` |
| GET | `api/activity.php` | Last 6 activity events | `[{event_type, label, plate_number, created_at}, ...]` |
| GET | `api/payment-info.php` | PayPal config | `{paypal_me, ...}` |
| POST | `api/paypal-create.php` | Create PayPal order | `{id}` (PayPal order ID) |
| POST | `api/paypal-capture.php` | Capture PayPal order | `{success, transaction_id}` |
| POST | `chatbot.php` | Send message to Claude | `{reply}` |

### Error Responses
| HTTP Code | Meaning |
|---|---|
| 400 | Bad request (missing/invalid fields) |
| 404 | Space not found |
| 405 | Wrong HTTP method |
| 409 | Space no longer available |
| 500 | Database connection error |

---

## 5. Frontend Design

### 5.1 Parking Grid
- Rendered by `js/parking.js` using data from `api/spaces.php`
- One `<div class="space [status]">` per space
- Aisle label row inserted after every 10 spaces
- Click → detail popup with space info and reserve button
- Auto-refresh every 30 000 ms via `setInterval`

### 5.2 Reservation Modal
- Opened by `js/Reservation.js`
- Fetches free spaces to populate the dropdown
- Client-side validation before POST to `api/reserve.php`
- Supports PayPal flow: creates order → redirects to PayPal → captures on return

### 5.3 Chat Widget
- Rendered by `js/chat.js`
- POSTs user message to `chatbot.php`
- Displays typing indicator (animated dots) while waiting
- `chatbot.php` injects live stats into Claude's system prompt

---

## 6. Security Considerations

- `config.php` is gitignored — credentials never enter version control
- All POST inputs are sanitised with `mysqli::real_escape_string` before queries
- PayPal orders are captured server-side (not trust client-reported amounts)
- Claude API key is stored server-side only; never exposed to the browser
