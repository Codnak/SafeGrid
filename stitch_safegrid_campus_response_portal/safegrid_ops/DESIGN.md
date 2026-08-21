---
name: SafeGrid Ops
colors:
  surface: '#f3fcf0'
  surface-dim: '#D4DDD1'
  surface-bright: '#f3fcf0'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#EDF6EA'
  surface-container: '#E7F0E5'
  surface-container-high: '#E2EBDF'
  surface-container-highest: '#dce5d9'
  on-surface: '#161d16'
  on-surface-variant: '#5b403f'
  inverse-surface: '#2a322b'
  inverse-on-surface: '#eaf3e7'
  outline: '#8f6f6e'
  outline-variant: '#e4bebc'
  surface-tint: '#bb152c'
  primary: '#b7102a'
  on-primary: '#ffffff'
  primary-container: '#db313f'
  on-primary-container: '#fffbff'
  inverse-primary: '#ffb3b1'
  secondary: '#2b6485'
  on-secondary: '#ffffff'
  secondary-container: '#a3d8fe'
  on-secondary-container: '#255f80'
  tertiary: '#465d81'
  on-tertiary: '#ffffff'
  tertiary-container: '#5e759b'
  on-tertiary-container: '#fefcff'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#ffdad8'
  primary-fixed-dim: '#ffb3b1'
  on-primary-fixed: '#410007'
  on-primary-fixed-variant: '#92001c'
  secondary-fixed: '#c7e7ff'
  secondary-fixed-dim: '#98cdf2'
  on-secondary-fixed: '#001e2e'
  on-secondary-fixed-variant: '#054c6c'
  tertiary-fixed: '#d5e3ff'
  tertiary-fixed-dim: '#b0c8f1'
  on-tertiary-fixed: '#001c3b'
  on-tertiary-fixed-variant: '#30476a'
  background: '#f3fcf0'
  on-background: '#161d16'
  surface-variant: '#dce5d9'
  severity-critical: '#E63946'
  severity-high: '#F59E0B'
  severity-medium: '#FBBF24'
  severity-low: '#64748B'
typography:
  display-lg:
    fontFamily: Inter
    fontSize: 40px
    fontWeight: '700'
    lineHeight: 48px
    letterSpacing: -0.02em
  headline-lg:
    fontFamily: Inter
    fontSize: 32px
    fontWeight: '600'
    lineHeight: 40px
    letterSpacing: -0.01em
  headline-md:
    fontFamily: Inter
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 32px
  title-lg:
    fontFamily: Inter
    fontSize: 20px
    fontWeight: '600'
    lineHeight: 28px
  title-md:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '600'
    lineHeight: 24px
  body-lg:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
  body-md:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 20px
  body-sm:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: '400'
    lineHeight: 16px
  label-data:
    fontFamily: JetBrains Mono
    fontSize: 12px
    fontWeight: '600'
    lineHeight: 16px
    letterSpacing: 0.05em
  label-caps:
    fontFamily: Inter
    fontSize: 11px
    fontWeight: '700'
    lineHeight: 16px
    letterSpacing: 0.08em
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  unit: 4px
  pane-sidebar: 320px
  pane-utility: 64px
  gutter-md: 16px
  margin-desktop: 24px
  gap-compact: 8px
  gap-dense: 4px
---

## Brand & Style

The design system evolves the mobile-first emergency foundation into a high-density, desktop-first command center. The brand personality remains **authoritative and resilient**, but shifts its focus toward **comprehensive situational awareness**. It is designed for professional dispatchers and operations managers who must monitor vast amounts of data simultaneously.

The design style is **Corporate / Modern** with a heavy emphasis on **Information Density**. It utilizes a modular, split-pane architecture that balances a "God-view" map with detailed telemetry sidebars. The interface feels like a precision instrument—reliable, fast, and clinical—minimizing decorative elements in favor of high-visibility status indicators and clear data relationships.

## Colors

This color palette is optimized for high-density monitoring. The **Primary Red** is strictly reserved for "Critical" severity and active emergencies, ensuring immediate cognitive capture. **Secondary Blue** defines the operational framework—navigation, selection, and active workspace controls.

For the Ops Console, the surface tokens are refined to handle split-pane layouts:
- **Surface-container** is used for the primary sidebar backgrounds to distinguish them from the map or main content area.
- **Surface-dim** provides a subtle contrast for utility bars and footer statuses.
- **Severity Tokens** are mapped directly to map marker logic, ensuring a consistent semantic language across the entire platform. High and Medium severities use high-visibility ambers and yellows to contrast against the cool-toned surfaces.

## Typography

The typography system is tuned for the **Ops Console's** high-density requirements. **Inter** provides the structural clarity needed for rapid scanning of incident reports and personnel logs. 

- **Display & Headline** levels are used for major dashboard headers and active incident counts.
- **Body-md and Body-sm** are the workhorses of the console, used in data tables and property panels.
- **Label-data (JetBrains Mono)** is used for all technical outputs: GPS coordinates, device IDs, and timestamps.
- **Label-caps** is used for table headers and section dividers to provide a clear visual break between data clusters without requiring heavy lines.

## Layout & Spacing

The layout utilizes a **Fixed-Fluid Split-Pane** model. This is designed to maximize the workspace for a central GIS map or primary data visualization while keeping control panels accessible.

- **Primary Sidebar:** Fixed at 320px, docked to the left, containing the prioritized incident feed.
- **Utility Rail:** A slim 64px rail for global navigation (Alerts, Map, Logs, Settings).
- **Detail Pane:** A collapsible right-hand drawer for deep-dive information on a selected asset or incident.
- **Density:** Components use a 4px grid. In "Dense Mode" (e.g., data tables), vertical padding is reduced to 4px to maximize the number of visible rows without scrolling.

## Elevation & Depth

Visual hierarchy is conveyed through **Tonal Layering** and **Low-Contrast Outlines**.

1. **Floor (Level 0):** The base map or main background (Surface-neutral).
2. **Stationary Panes (Level 1):** Sidebars and utility rails use `surface-container` with a subtle 1px border (`outline-variant`) to define boundaries without heavy shadows.
3. **Interactive Cards (Level 2):** Incident cards within a feed use a white background and a very soft, ambient shadow (2px blur, 1px Y-offset) to appear "lifted" and interactive.
4. **Active Focus (Level 3):** Modals and critical alert overlays use a 12px blur shadow and a backdrop blur of 12px to fully isolate the dispatcher's attention.

## Shapes

The design system uses a **Rounded (Level 2)** language to maintain a modern, professional feel that isn't overly aggressive.

- **Standard UI (8px):** Buttons, input fields, and small container modules.
- **Large Containers (16px):** Floating map widgets and main dashboard cards.
- **Critical Elements:** Severity indicators and status chips use **Pill-shaped** corners to differentiate "Status" from "Action."
- **Data Rows:** Use 0px or 4px (sm) roundedness to maintain a tight, grid-aligned look in dense tables.

## Components

- **Incident Cards:** High-density cards with a 4px vertical "Severity Bar" on the leading edge (Red, Orange, Yellow, Gray). Titles use `title-md` and timestamps use `label-data`.
- **Severity Chips:** Small, pill-shaped badges with high-contrast text. They must match the designated severity colors exactly.
- **Split-Pane Dividers:** 1px borders (#D4DDD1) with a 6px "grab area" for resizing panes.
- **Primary Action Buttons:** Bold #E63946 for emergency actions. Use #2B6485 for standard administrative tasks like "Assign Officer" or "Resolve."
- **Data Tables:** Zebra-striped using `surface-container-low` for alternating rows. Headers use `label-caps` and are "sticky" to the top of the scroll container.
- **Status Indicators:** Pulsing dot indicators for "Live" data streams, using the secondary blue to indicate connection health.