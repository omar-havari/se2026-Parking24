# ParkHub — Parking Management System

| Element | Detail |
|---|---|
| **Project** | ParkHub — Parking Management System |
| **Repository** | se2026-Parking24 |
| **Stack** | HTML + CSS + JavaScript \| PHP \| MySQL |
| **Subject** | Web Programming (Programim Web) — se2026 |
| **Deployment** | XAMPP (local) |

| Member | Role | GitHub | Focus |
|---|---|---|---|
| Euron Ndreaj | Frontend Lead | [@euronndreaj-tech](https://github.com/euronndreaj-tech) | Frontend structure & styling |
| Eneo Tahiri | Integrations | [@Halo77798](https://github.com/Halo77798) | Backend integrations (PayPal + AI) |
| Joan Ziu | Backend Lead | [@JoanZiu](https://github.com/JoanZiu) | Database & core API |
| Omar Havari | Team Lead | [@omar-havari](https://github.com/omar-havari) | Frontend JS logic & DevOps |

---

## What the project does

ParkHub is a browser-based dashboard for managing a parking lot.
It shows a live 50-space grid, lets staff create reservations, and includes a simple AI chat assistant.

---

## File structure

```
/
├── index.html          Main page (all sections)
├── db.php              MySQL connection (shared by all API files)
│
├── css/
│   ├── variables.css   CSS custom properties (colors, fonts) + global reset
│   ├── layout.css      Navbar, stats strip, page container, responsive grid
│   ├── components.css  Cards, buttons, badges, forms, modal overlay
│   ├── parking.css     Parking grid cells, detail popup, activity feed
│   └── chat.css        Chat bubbles, avatars, typing indicator
│
├── js/
│   ├── parking.js      Fetches spaces, renders grid, loads activity feed
│   ├── reservation.js  Reservation modal (open, validate, submit)
│   └── chat.js         Chat widget (demo mode; ready for real backend)
│
└── api/
    ├── spaces.php      GET  — returns all spaces as JSON
    ├── reserve.php     POST — inserts reservation, updates space status
    └── activity.php    GET  — returns last 6 activity log entries as JSON
```

---

## Development stages

### Stage 1 — HTML Structure
**Files:** `index.html`

The first step was writing the full HTML skeleton without any styling or logic.
This defines every section the page needs:
- Navbar with logo and a "New Reservation" button
- Stats row (Available / Occupied / Reserved / Capacity)
- Parking grid section
- Activity feed panel
- Chat widget panel
- Space detail popup (hidden, positioned by JS)

---

### Stage 2 — Visual Design (CSS)
**Files:** `css/variables.css`, `css/layout.css`, `css/components.css`, `css/parking.css`, `css/chat.css`

CSS was split into five focused files:

| File | Responsibility |
|---|---|
| `variables.css` | All color tokens and the global box-sizing reset |
| `layout.css` | Navbar, stats strip, max-width container, two-column grid, media queries |
| `components.css` | Reusable pieces: cards, buttons, badges, form inputs, modal overlay |
| `parking.css` | Space cell states (free / occupied / reserved), detail popup, activity list |
| `chat.css` | Message bubbles, avatars, input row, typing indicator animation |

Keeping each file focused means changes to one area don't affect the others.

---

### Stage 3 — Parking Grid (JavaScript)
**Files:** `js/parking.js`, `api/spaces.php`

`api/spaces.php` queries the `spaces` table and returns a JSON array.

`js/parking.js` fetches that array on page load, loops through it, and:
- Creates one `<div class="space free|occupied|reserved">` per space
- Inserts an aisle label row after every 10 spaces
- Updates the four stat counters in the header
- Registers a click handler on each cell that shows the detail popup
- Auto-refreshes every 30 seconds

---

### Stage 4 — Reservations (JavaScript + PHP)
**Files:** `js/reservation.js`, `api/reserve.php`

When the user clicks **+ New Reservation** (or *Reserve this space* in the popup):

1. `openReservationModal()` fetches free spaces and renders a modal form with a dropdown, name/plate inputs, date-time pickers, and an "already parked" checkbox.
2. `submitReservation()` validates the inputs client-side (all fields required, end > start), then POSTs to `api/reserve.php`.
3. `api/reserve.php` re-checks that the space is still free, inserts a row into `reservations`, updates the space status to `reserved` or `occupied`, and logs the event in `activity_log`.
4. On success the modal closes and the grid refreshes.

---

### Stage 5 — Database & Backend (PHP + MySQL)
**Files:** `db.php`, all `api/*.php`

`db.php` opens one shared `mysqli` connection and sets the JSON response header.
Every API file includes it with `require '../db.php'`.

Database: **parking24** on MySQL

| Table | Purpose |
|---|---|
| `spaces` | One row per space — id, label, type, status |
| `reservations` | Booking records — space_id, customer_name, plate_number, reserved_from/until |
| `activity_log` | Event log — space_id, event_type (entry/exit/reserved), plate_number, timestamp |

All API responses are JSON. Errors return the appropriate HTTP status code (405, 404, 409).

---

### Stage 6 — Activity Feed & Chat (JavaScript)
**Files:** `js/parking.js` (activity section), `js/chat.js`

**Activity feed:** `loadActivity()` in `parking.js` calls `api/activity.php`, which JOINs `activity_log` with `spaces` to get the space label, and returns the 6 most recent events. The JS maps `event_type` to a dot color and label, and formats the timestamp as a relative time ("3 min ago").

**Chat widget:** `js/chat.js` provides the full UI (message list, typing indicator, Enter-key support). It currently runs in **demo mode** — cycling through preset replies. The commented-out `fetch('chatbot.php')` block shows how to wire it to a real backend when ready.

---

## Technologies used

HTML · CSS · JavaScript · PHP · MySQL · Fetch API (AJAX)
