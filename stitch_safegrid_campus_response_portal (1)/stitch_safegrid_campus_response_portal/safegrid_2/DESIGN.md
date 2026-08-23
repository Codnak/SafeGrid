---
name: SafeGrid
colors:
  surface: '#f7fafc'
  surface-dim: '#d7dadc'
  surface-bright: '#f7fafc'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#f1f4f6'
  surface-container: '#ebeef0'
  surface-container-high: '#e5e9eb'
  surface-container-highest: '#e0e3e5'
  on-surface: '#181c1e'
  on-surface-variant: '#43474e'
  inverse-surface: '#2d3133'
  inverse-on-surface: '#eef1f3'
  outline: '#74777f'
  outline-variant: '#c4c6cf'
  surface-tint: '#455f88'
  primary: '#002045'
  on-primary: '#ffffff'
  primary-container: '#1a365d'
  on-primary-container: '#86a0cd'
  inverse-primary: '#adc7f7'
  secondary: '#5d5f5f'
  on-secondary: '#ffffff'
  secondary-container: '#dfe0e0'
  on-secondary-container: '#616363'
  tertiary: '#00242e'
  on-tertiary: '#ffffff'
  tertiary-container: '#003b4a'
  on-tertiary-container: '#3cabcd'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#d6e3ff'
  primary-fixed-dim: '#adc7f7'
  on-primary-fixed: '#001b3c'
  on-primary-fixed-variant: '#2d476f'
  secondary-fixed: '#e2e2e2'
  secondary-fixed-dim: '#c6c6c7'
  on-secondary-fixed: '#1a1c1c'
  on-secondary-fixed-variant: '#454747'
  tertiary-fixed: '#b7eaff'
  tertiary-fixed-dim: '#6cd3f7'
  on-tertiary-fixed: '#001f28'
  on-tertiary-fixed-variant: '#004e61'
  background: '#f7fafc'
  on-background: '#181c1e'
  surface-variant: '#e0e3e5'
typography:
  display:
    fontFamily: Inter
    fontSize: 48px
    fontWeight: '700'
    lineHeight: 56px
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
  headline-md:
    fontFamily: Inter
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 32px
  body-lg:
    fontFamily: Inter
    fontSize: 18px
    fontWeight: '400'
    lineHeight: 28px
  body-md:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
  body-sm:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 20px
  label-md:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '600'
    lineHeight: 16px
    letterSpacing: 0.01em
  label-sm:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: '600'
    lineHeight: 16px
    letterSpacing: 0.05em
rounded:
  sm: 0.125rem
  DEFAULT: 0.25rem
  md: 0.375rem
  lg: 0.5rem
  xl: 0.75rem
  full: 9999px
spacing:
  unit: 4px
  xs: 4px
  sm: 8px
  md: 16px
  lg: 24px
  xl: 40px
  gutter: 24px
  margin-mobile: 16px
  margin-desktop: 48px
---

## Brand & Style
The design system is engineered for high-stakes environments where clarity, speed of cognition, and professional trust are paramount. It adopts a **Minimalist Corporate** aesthetic, stripping away decorative elements to prioritize mission-critical data and rapid response actions.

The brand personality is authoritative yet calm. It avoids the chaotic "dashboard fatigue" common in legacy security software by utilizing expansive white space and a highly structured visual hierarchy. The emotional response is one of controlled urgency—providing the user with the confidence that the situation is manageable through a precise, reliable interface.

## Colors
This design system utilizes a high-contrast functional palette designed for immediate legibility under stress.

- **Primary (Deep Navy):** Used for navigation, headers, and primary structural elements to establish authority.
- **Accent (Vibrant Red):** Reserved exclusively for emergency alerts, active threats, and critical "stop" actions. It must never be used for decorative purposes.
- **Secondary (Clean White):** The primary workspace color, ensuring maximum contrast for text and data.
- **Surface (Soft Gray):** Used for subtle background layering and grouping of related information without creating visual noise.
- **Supporting (Teal/Blue):** Used for informational status updates, non-critical active states, and secondary call-to-actions.

## Typography
**Inter** is the sole typeface for this design system, chosen for its exceptional legibility in digital interfaces and tall x-height which aids readability at small sizes.

- **Headlines:** Use Bold or Semi-Bold weights with slight negative letter spacing to create a compact, "news-ticker" feel for urgent updates.
- **Body:** Use a standard 16px base for desktop. Increase line height to 1.5x (24px) to ensure instructional text is easy to parse during high-stress interactions.
- **Labels:** Use uppercase for small labels (e.g., status badges, timestamps) to distinguish them from actionable body text.

## Layout & Spacing
The layout relies on a **Fluid Grid** with generous, intentional whitespace to prevent cognitive overload. 

- **Desktop:** A 12-column grid with 24px gutters. Use wide 48px outer margins to "frame" the content, directing focus to the center of the screen.
- **Mobile:** A 4-column grid with 16px margins. Elements should stack vertically to maximize the tap target area for emergency triggers.
- **Rhythm:** Spacing follows a strict 4px baseline. Components should generally use `lg` (24px) padding to maintain an "airy" and professional feel, even when displaying dense technical data.

## Elevation & Depth
Depth is signaled through **Low-contrast outlines** and **Ambient shadows** rather than heavy gradients.

- **Base Level:** The background is `Surface (Soft Gray)`.
- **Raised Level:** Content containers and cards use `Secondary (White)` with a 1px border in a slightly darker gray than the surface (#E2E8F0).
- **Shadows:** Use a single, very soft ambient shadow (Blur: 12px, Y: 4px, Opacity: 5%, Color: Deep Navy) for active elements like modals or triggered alerts.
- **Interactive States:** On hover, elements should not lift (no shadow change), but rather shift border-color to the `Supporting (Teal)` or `Primary (Navy)` to maintain a "flat" professional profile.

## Shapes
The shape language is **Soft**, utilizing a consistent 0.25rem (4px) corner radius. This provides a modern touch without appearing overly "bubbly" or consumer-grade.

- **Standard Elements:** (Buttons, Inputs, Cards) use 4px radius.
- **Status Badges:** Use 2px radius for a sharper, more clinical appearance.
- **Selection Circles:** Radio buttons and specific status pips remain fully circular to contrast against the predominantly rectangular UI.

## Components
- **Buttons:** Primary buttons use `Deep Navy` with white text. Emergency "Broadcast" buttons use `Vibrant Red`. All buttons feature a 1px inset border to give them a subtle "pressed" appearance when clicked.
- **Input Fields:** Use 1px borders with a light gray stroke. On focus, the border transitions to `Teal` with a 2px outer glow (0% blur).
- **Cards:** White background, 1px border, no shadow unless the card is "Pinned" or "Urgent."
- **Status Chips:** Small, rectangular labels with `Soft` roundedness. Use background tints (10% opacity) of the status color with full-strength text (e.g., Red text on a faint Red background for "Active Alert").
- **Alert Banner:** Full-width component pinned to the top of the viewport. Uses `Vibrant Red` for critical emergencies or `Deep Navy` for standard campus-wide announcements.
- **Data Lists:** High-density rows with 1px bottom dividers. Alternate row backgrounds are not used; instead, use hover-state highlights to guide the eye.