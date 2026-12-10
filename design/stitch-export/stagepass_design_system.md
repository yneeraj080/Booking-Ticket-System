---
name: "StagePass Design System"
description: "Warm, tactile, and high-clarity event ticket booking design system built on off-white paper surfaces, crisp white cards, and indigo actions."
---

## Overview

StagePass is a modern, responsive event ticket booking web application designed to feel like a polished, trustworthy live-events marketplace rather than a generic template. The aesthetic pairs a warm off-white canvas with crisp white elevated cards, generous breathing room, and vibrant category-coded gradient accents that celebrate the energy of concerts, theatre, sports, comedy, conferences, and festivals.

The target audience spans everyday live-event attendees looking for effortless discovery and fast checkout, alongside event organizers managing inventory in the Admin dashboard. Every interface prioritizes scannability, WCAG AA contrast, clear focus rings, and unambiguous status feedback.

## Colors

The palette anchors on a warm off-white canvas (`#F7F6F2`) paired with pure white cards (`#FFFFFF`), near-black ink (`#1C1B1F`), and vibrant indigo (`#4F46E5`) for primary actions and links. Category accents are reserved strictly for the top gradient strip and category badge on each event card, while semantic green, amber, and red communicate booking and seat availability states.

```yaml
colors:
  primary: "#4F46E5"
  on-primary: "#FFFFFF"
  primary-hover: "#3323CC"
  primary-container: "#F2EFFF"
  on-primary-container: "#1D00A5"
  surface: "#FFFFFF"
  surface-background: "#F7F6F2"
  surface-container: "#F4EFF5"
  surface-container-high: "#E5E1E7"
  on-surface: "#1C1B1F"
  on-surface-muted: "#605D62"
  outline: "#C9C5CB"
  outline-variant: "#E5E1E7"
  success: "#15803D"
  on-success: "#FFFFFF"
  success-container: "#DCFCE7"
  on-success-container: "#003916"
  warning: "#B45309"
  on-warning: "#FFFFFF"
  warning-container: "#FEF3C7"
  on-warning-container: "#532200"
  error: "#DC2626"
  on-error: "#FFFFFF"
  error-container: "#FEE2E2"
  on-error-container: "#690005"
  cat-concert-from: "#EC4899"
  cat-concert-to: "#F97316"
  cat-concert-bg: "#FDF2F8"
  cat-concert-text: "#9D174D"
  cat-conference-from: "#2563EB"
  cat-conference-to: "#06B6D4"
  cat-conference-bg: "#EFF6FF"
  cat-conference-text: "#1E40AF"
  cat-sports-from: "#16A34A"
  cat-sports-to: "#84CC16"
  cat-sports-bg: "#F0FDF4"
  cat-sports-text: "#166534"
  cat-theatre-from: "#7C3AED"
  cat-theatre-to: "#A855F7"
  cat-theatre-bg: "#F5F3FF"
  cat-theatre-text: "#5B21B6"
  cat-comedy-from: "#EAB308"
  cat-comedy-to: "#F59E0B"
  cat-comedy-bg: "#FEFCE8"
  cat-comedy-text: "#854D0E"
  cat-festival-from: "#F97316"
  cat-festival-to: "#EF4444"
  cat-festival-bg: "#FFF7ED"
  cat-festival-text: "#9A3412"
  cat-other-from: "#64748B"
  cat-other-to: "#475569"
  cat-other-bg: "#F1F5F9"
  cat-other-text: "#334155"
```

## Typography

**Plus Jakarta Sans** drives all UI headings, navigation, body copy, and form controls with warm geometric clarity. **JetBrains Mono** is used exclusively for ticket prices in Indian Rupees (`₹`) and event codes (`ROCK-NIGHT`, `T20-FINAL`), ensuring tabular alignment in cards, modals, and data tables.

```yaml
typography:
  display-lg:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 40px
    fontWeight: 700
    lineHeight: 48px
    letterSpacing: -0.75px
  display-lg-mobile:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 28px
    fontWeight: 700
    lineHeight: 36px
    letterSpacing: -0.5px
  headline-lg:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 32px
    fontWeight: 700
    lineHeight: 40px
    letterSpacing: -0.5px
  headline-md:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 24px
    fontWeight: 700
    lineHeight: 32px
    letterSpacing: -0.25px
  title-lg:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 20px
    fontWeight: 600
    lineHeight: 28px
    letterSpacing: -0.15px
  title-md:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: 0px
  body-lg:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 24px
    letterSpacing: 0px
  body-md:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0px
  label-md:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 12px
    fontWeight: 600
    lineHeight: 16px
    letterSpacing: 0.2px
  label-sm:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 11px
    fontWeight: 600
    lineHeight: 16px
    letterSpacing: 0.4px
  mono-price-lg:
    fontFamily: "JetBrains Mono"
    fontSize: 20px
    fontWeight: 700
    lineHeight: 28px
    letterSpacing: -0.2px
  mono-price:
    fontFamily: "JetBrains Mono"
    fontSize: 15px
    fontWeight: 600
    lineHeight: 22px
    letterSpacing: 0px
  mono-code:
    fontFamily: "JetBrains Mono"
    fontSize: 12px
    fontWeight: 600
    lineHeight: 16px
    letterSpacing: 0.3px
```

## Layout & Spacing

Desktop screens use a centered max-width container (`1200px`) with `32px` horizontal padding and a sticky `64px` top navigation bar. Event grids render 3 columns on desktop (`24px` gap) and collapse cleanly to a single column on mobile (`375px` viewport, `16px` horizontal padding). Spacing follows an `8px` rhythm (`4px` micro-step for tight icon-label pairs).

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  section: 40px
  page-margin: 32px
```

## Elevation & Depth

Hierarchy relies on tonal contrast between the warm off-white page background (`#F7F6F2`) and crisp white cards (`#FFFFFF`), reinforced by soft ambient shadows (`0 2px 8px rgba(28, 27, 31, 0.04), 0 8px 24px rgba(28, 27, 31, 0.06)`) and subtle `1px` borders (`#E5E1E7`). Modals and dialogs sit above a dimmed backdrop (`rgba(28, 27, 31, 0.45)`) with a deeper floating shadow (`0 20px 48px rgba(28, 27, 31, 0.16)`). Interactive elements always display a visible `2px` indigo focus ring (`ring-2 ring-primary ring-offset-2`).

## Shapes

Cards, modals, and auth containers use generous `16px` rounded corners (`rounded-lg`) for a friendly, approachable feel. Form inputs and table wrappers use `12px` (`rounded-md`), buttons and icon controls use `8px` (`rounded`), and category/status/role badges use full pill radii (`rounded-full`).

```yaml
rounded:
  sm: 4px
  DEFAULT: 8px
  md: 12px
  lg: 16px
  xl: 24px
  full: 9999px
```

## Motion & Micro-interaction

Interactions are crisp and responsive. Hover states on cards, buttons, and table rows transition smoothly in `150ms` using color, opacity, and subtle `translateY(-2px)` lift on event cards. Modals, bottom sheets, and toasts enter with a `220ms` decelerating curve. All transitions respect `prefers-reduced-motion`.

```yaml
motion:
  state-change:
    duration: 150ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 220ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-exit:
    duration: 150ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
```

## Voice & Content Strategy

Copy is warm, concise, and action-oriented in sentence case ("Upcoming events", "Book tickets", "Cancel booking"). Prices always use the Indian Rupee symbol (`₹`) with Indian/standard comma grouping (`₹1,500`, `₹3,200`) in `JetBrains Mono`. Dates follow `Day, DD Mon, H:MM AM/PM` on event cards (`Sat, 14 Dec, 8:00 PM`) and `DD Mon YYYY` for booking timestamps (`Booked on 10 Dec 2026`). Error messages state what happened clearly and directly ("Invalid email or password", "Only 3 seats are available").

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Badge** → `@components/badge.html` — `badge-numeric`, `badge-dot`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Input Field** → `@components/input-field.html` — `input-field-text`, `input-field-icon`
- **Modal** → `@components/modal.html` — `modal-standard`, `modal-alert`, `modal-drawer`
- **Table** → `@components/table.html` — `table-standard`, `table-interactive`, `table-selectable`
