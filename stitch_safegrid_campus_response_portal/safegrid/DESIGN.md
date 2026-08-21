---
name: SafeGrid
colors:
  surface: '#f3fcf0'
  surface-dim: '#d4ddd1'
  surface-bright: '#f3fcf0'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#edf6ea'
  surface-container: '#e7f0e5'
  surface-container-high: '#e2ebdf'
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
  tertiary-container: '#5f759b'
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
  on-secondary-fixed-variant: '#064c6b'
  tertiary-fixed: '#d5e3ff'
  tertiary-fixed-dim: '#b0c7f1'
  on-tertiary-fixed: '#001b3c'
  on-tertiary-fixed-variant: '#30476a'
  background: '#f3fcf0'
  on-background: '#161d16'
  surface-variant: '#dce5d9'
typography:
  headline-xl:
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
  headline-lg-mobile:
    fontFamily: Inter
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 32px
  title-md:
    fontFamily: Inter
    fontSize: 18px
    fontWeight: '600'
    lineHeight: 24px
  body-lg:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
  body-sm:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 20px
  label-caps:
    fontFamily: JetBrains Mono
    fontSize: 12px
    fontWeight: '600'
    lineHeight: 16px
    letterSpacing: 0.05em
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  unit: 4px
  gutter: 16px
  margin-mobile: 16px
  margin-desktop: 32px
  container-max: 1440px
---

## Brand & Style
The design system is engineered for high-stakes environments where clarity and reliability are paramount. The brand personality is **authoritative yet approachable**, evoking a sense of calm under pressure. The target audience includes campus security personnel, university administrators, and students who require immediate, unambiguous information during emergencies.

The design style is **Modern / Functional**, utilizing a modular architecture. It leans on a high-density, card-based layout to organize complex data streams (e.g., live maps, alert logs, and personnel status) without overwhelming the user. Subtle depth and crisp boundaries ensure that critical information is prioritized through clear visual hierarchy and structural precision.

## Colors
This design system uses a high-contrast palette to distinguish between action and information. 

- **Primary (Emergency Red):** Reserved strictly for active alerts, SOS buttons, and critical status indicators. Use sparingly to maintain its psychological impact.
- **Secondary (Reliable Blue):** Used for primary navigation, secondary actions, and administrative interfaces. It provides a grounding, professional counterpoint to the red.
- **Tertiary (Deep Navy):** Utilized for high-contrast text and sidebar backgrounds to ensure readability.
- **Background (Subtle Grey-White):** A soft, cool-toned off-white (#F1FAEE) reduces eye strain during long monitoring shifts while providing a clean canvas for colorful status indicators.

## Typography
The typography system prioritizes legibility and speed of scanning. **Inter** is the primary typeface, chosen for its neutral, systematic appearance and excellent performance at small sizes. 

For technical data—such as timestamps, coordinates, or device IDs—**JetBrains Mono** is introduced to provide a distinct visual "texture" that identifies raw data points at a glance. Headline styles use tighter letter-spacing to appear more urgent and assertive.

## Layout & Spacing
The layout follows a **Fluid Grid** model with a 12-column structure for desktop and a 4-column structure for mobile. A strict 4px base-unit ensures consistent alignment across all modular components.

- **Desktop:** Sidebars are fixed-width (280px) while the main content area remains fluid to accommodate wide data tables and maps. 
- **Mobile:** Margins are reduced to 16px to maximize the "content-to-bezel" ratio, ensuring that large, tappable buttons remain accessible for emergency scenarios.
- **Modular Cards:** Use a standard 16px or 24px internal padding (the "Safe Margin") to prevent information crowding.

## Elevation & Depth
The design system communicates hierarchy through **Tonal Layers** supplemented by light, ambient shadows. 

1. **Base Layer:** The off-white background (#F1FAEE) acts as the canvas.
2. **Card Layer:** White (#FFFFFF) surfaces with a 1px border (#E1E8ED) and a 4px blur, 2px Y-offset shadow at 5% opacity. This makes the "modules" appear physically separate from the background.
3. **Overlay Layer:** Modals and critical alerts use a heavier shadow (12px blur, 10% opacity) and a backdrop blur (8px) to isolate the user's focus during high-pressure events.

## Shapes
A **Rounded (Level 2)** shape language is applied to humanize the interface while maintaining its architectural feel. 
- Standard UI elements (Inputs, Buttons) use **0.5rem (8px)**.
- Containment elements (Cards, Modals) use **1rem (16px)**.
- Badges and status indicators use **Pill-shaped** corners to differentiate them from functional controls.

## Components

- **Emergency Action Button:** Large, high-contrast red (#E63946) with white text. In an active alert state, these should feature a subtle "pulse" animation to draw the eye.
- **Modular Cards:** Every dashboard element sits within a white card. Headers within cards should use the `label-caps` typography style for secondary data categories.
- **Status Chips:** Small, pill-shaped indicators. "Online" is Green, "Active Alert" is Red, and "Maintenance" is Orange.
- **Input Fields:** Use a subtle grey stroke that thickens and changes to Reliable Blue (#457B9D) on focus. Labels must remain visible above the field at all times (no disappearing placeholders).
- **Incident List:** Rows with a high touch-target height (min 56px). Each row should include a color-coded vertical "stress bar" on the left edge to indicate priority level at a glance.
- **Map Controls:** Floating, white circular buttons with subtle shadows, housing clean icons.