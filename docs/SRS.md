# Software Requirements Specification (SRS)
## ParkHub — Parking Management System

**Team:** Eneo Tahiri, Euron Ndreaj, Joan Ziu, Omar Havari  
**Subject:** Web Programming (Programim Web) — se2026  
**Version:** 1.0

---

## 1. Introduction

### 1.1 Purpose
This document describes the functional and non-functional requirements for ParkHub, a browser-based parking lot management system.

### 1.2 Scope
ParkHub allows parking lot staff to monitor a 50-space lot in real time, create and manage reservations, accept payments, and interact with an AI-powered assistant. The system runs in a web browser and is backed by a PHP/MySQL server.

### 1.3 Definitions
| Term | Meaning |
|---|---|
| Space | A single physical parking slot in Lot A |
| Reservation | A booking that marks a space as reserved for a customer |
| Occupied | A space where a vehicle is currently present |
| Activity log | A timestamped record of entries, exits, and reservations |

---

## 2. Overall Description

### 2.1 Product Perspective
ParkHub is a standalone web application. It does not integrate with external parking hardware. Staff access it through any modern browser on a local or hosted server.

### 2.2 User Classes
- **Parking staff** — primary users; create reservations and monitor the lot
- **Admin** — manages the database and server configuration

### 2.3 Operating Environment
- Server: PHP 8.x, MySQL 8.x (tested on XAMPP)
- Client: Any modern browser (Chrome, Firefox, Edge)
- Network: Local network or internet-hosted server

### 2.4 Assumptions
- A MySQL database named `parking24` has been created using `setup.sql`
- `config.php` has been configured with valid credentials
- The server has internet access for PayPal and Claude API calls

---

## 3. Functional Requirements

### 3.1 Parking Grid (FR-01)
- The system shall display all 50 spaces in a visual grid
- Each space shall show its current status: **free** (green), **occupied** (red), **reserved** (yellow)
- The grid shall distinguish space types: Standard, Disabled (D), EV charging (E)
- The grid shall auto-refresh every 30 seconds
- Clicking a space shall show a detail popup with space info and a reservation shortcut

### 3.2 Statistics (FR-02)
- The system shall display a live count of Available, Occupied, Reserved, and Total spaces in the header

### 3.3 Reservations (FR-03)
- Staff shall be able to open a reservation modal via the "+ New Reservation" button or the space popup
- The modal shall allow selecting a free space, entering customer name and plate number, choosing duration (1 or 2 days), and selecting payment method
- The system shall validate all fields before submission (all required, end > start)
- On submission, the system shall insert a reservation record and update the space status
- If a space is already taken, the system shall return a 409 Conflict error

### 3.4 Activity Feed (FR-04)
- The system shall display the 6 most recent events (entry, exit, reserved) with space label, plate number, and relative timestamp

### 3.5 Payment (FR-05)
- The system shall support three payment methods: **Cash**, **PayPal**, and **Direct transfer**
- For PayPal, the system shall create a PayPal order and capture it upon user approval
- Reservation amount shall be calculated as €1.00 × duration in days

### 3.6 AI Chat Assistant (FR-06)
- The system shall provide a chat widget powered by the Claude Haiku API
- The assistant shall answer parking-related questions only (hours, rates, space types)
- The assistant shall have access to live parking stats (free/occupied/reserved counts)
- The system shall display a typing indicator while waiting for a response

---

## 4. Non-Functional Requirements

### 4.1 Performance
- The parking grid shall load within 2 seconds on a local network
- API responses shall return within 500 ms under normal load

### 4.2 Security
- Database credentials shall never be committed to version control (enforced via `.gitignore`)
- All user inputs shall be sanitised before database queries (`real_escape_string`)
- PayPal transactions shall be verified server-side before confirming a reservation

### 4.3 Usability
- The UI shall be responsive and usable on screens ≥ 768 px wide
- Space status shall be distinguishable by colour and label

### 4.4 Reliability
- If the database connection fails, the system shall return a JSON error with HTTP 500
- If the Claude API is unavailable, the chat shall display a user-friendly fallback message

---

## 5. External Interfaces

| Interface | Type | Purpose |
|---|---|---|
| MySQL (parking24) | Database | Stores spaces, reservations, and activity logs |
| PayPal REST API | REST/JSON | Creates and captures payment orders |
| Anthropic Claude API | REST/JSON | Powers the AI chat assistant |
