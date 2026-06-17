# User Manual
## ParkHub — Parking Management System

---

## Overview

ParkHub is a browser-based dashboard for managing Lot A (50 spaces). Staff use it to monitor space availability, create reservations, and answer customer questions via the AI assistant.

---

## 1. Dashboard Layout

When you open the app you see four areas:

| Area | Location | Purpose |
|---|---|---|
| **Header / Stats** | Top | Live counts of Available, Occupied, Reserved, and Total spaces |
| **Parking Grid** | Centre-left | Visual map of all 50 spaces |
| **Activity Feed** | Centre-right (top) | Last 6 events (entries, exits, reservations) |
| **Chat Assistant** | Centre-right (bottom) | AI-powered parking assistant |

---

## 2. Reading the Parking Grid

Each cell in the grid represents one physical space:

| Colour | Meaning |
|---|---|
| Green | Free — available to reserve or park |
| Red | Occupied — vehicle is currently parked |
| Yellow | Reserved — booked for a customer |

Special space labels:
- **D** — Disabled parking space (A-05, A-18, A-36)
- **E** — EV charging station (A-10, A-22, A-40, A-49)

The grid refreshes automatically every 30 seconds.

---

## 3. Viewing Space Details

Click any space cell to open the detail popup. It shows:
- Space label (e.g. A-12)
- Type (Standard / Disabled / EV)
- Current status
- A **Reserve this space** button (only shown for free spaces)

Click anywhere outside the popup to close it.

---

## 4. Creating a Reservation

### Option A — From the navbar
1. Click **+ New Reservation** in the top-right of the header

### Option B — From a space popup
1. Click a free (green) space
2. Click **Reserve this space** in the popup

### Filling in the form
| Field | Description |
|---|---|
| Space | Select a free space from the dropdown |
| Customer name | Full name of the customer |
| Plate number | Vehicle licence plate |
| Duration | 1 day (€1.00) or 2 days (€2.00) |
| Payment method | Cash, PayPal, or Direct transfer |
| Already parked? | Tick if the vehicle is already in the lot (sets status to Occupied) |

Click **Confirm Reservation** to submit.

### PayPal payment flow
1. Select **PayPal** as the payment method
2. Click **Confirm Reservation**
3. You will be redirected to PayPal to approve the payment
4. After approval, you return to ParkHub and the reservation is confirmed automatically

---

## 5. Activity Feed

The panel on the right shows the 6 most recent events:
- **Entry** — vehicle entered the lot
- **Exit** — vehicle left the lot
- **Reserved** — a reservation was created

Each event shows the space label, plate number (if available), and how long ago it happened.

---

## 6. Chat Assistant

The chat widget is powered by Claude AI. Use it to answer customer questions about:
- Current space availability ("How many spaces are free?")
- Parking rates ("How much does it cost?")
- Space types ("Is there EV charging?")
- Opening hours ("What time does the lot close?")

**To send a message:** type in the text box and press **Enter** or click the send button.

The assistant only answers parking-related questions. For anything else, please contact the parking office directly.

---

## 7. Pricing

| Duration | Price |
|---|---|
| 1 day | €1.00 |
| 2 days | €2.00 |

Lot hours: **6:00 AM – 11:00 PM**

---

## 8. Frequently Asked Questions

**Q: The grid hasn't updated — is it broken?**  
A: The grid auto-refreshes every 30 seconds. If it still looks wrong, press F5 to reload the page.

**Q: I submitted a reservation but the space is still green.**  
A: Wait for the auto-refresh or press F5. If the problem persists, check that `api/reserve.php` returned a success response.

**Q: The chat assistant says "Could not reach the AI service."**  
A: The server cannot reach the Anthropic API. Check the internet connection and the API key in `config.php`.
