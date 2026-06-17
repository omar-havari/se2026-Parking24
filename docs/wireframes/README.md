# Wireframes

This folder contains UI wireframes and screenshots for ParkHub.

## Contents

Add design mockups or screenshots here. Accepted formats: `.png`, `.jpg`, `.pdf`, `.fig`, `.sketch`.

## Dashboard Layout (text wireframe)

```
┌─────────────────────────────────────────────────────────────────┐
│  ParkHub Logo          [Available: 48] [Occupied: 1] [Reserved: 1] │  ← Header / Stats
│                                        [+ New Reservation]        │
├──────────────────────────────────┬──────────────────────────────┤
│                                  │  Activity Feed               │
│   Parking Grid (50 spaces)       │  ─────────────────────────  │
│                                  │  • A-12 | Entry | plate | 2m │
│  [A-01][A-02][A-03]...[A-10]    │  • A-05 | Reserved | ...     │
│  [A-11][A-12]...[D][A-18]...    │  • ...                       │
│  ...                             │                              │
│  [E][A-22]...[A-30]             ├──────────────────────────────┤
│  ...                             │  Chat Assistant              │
│  [A-41]...[A-50]                │  ─────────────────────────  │
│                                  │  Bot: How can I help?        │
│                                  │  You: How many free?         │
│                                  │  Bot: 48 spaces are free.    │
│                                  │  [Type a message...]  [Send] │
└──────────────────────────────────┴──────────────────────────────┘
```

## Space Cell States

```
┌──────┐  ┌──────┐  ┌──────┐  ┌──────┐  ┌──────┐
│ A-01 │  │ A-02 │  │DA-05 │  │EA-10 │  │ A-12 │
│ Free │  │ Occ. │  │ Free │  │ Free │  │ Res. │
└──────┘  └──────┘  └──────┘  └──────┘  └──────┘
 green      red      green     green     yellow
```

## Reservation Modal

```
┌─────────────────────────────────┐
│  New Reservation            [X] │
│                                 │
│  Space:    [ A-03 ▼ ]          │
│  Name:     [________________]   │
│  Plate:    [________________]   │
│  Duration: ( ) 1 day  ( ) 2 days│
│  Payment:  [ Cash ▼ ]          │
│  □ Vehicle already parked       │
│                                 │
│  [Cancel]    [Confirm Reservation]│
└─────────────────────────────────┘
```
