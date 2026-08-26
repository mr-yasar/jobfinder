# Dashboard Design Patterns — Complete Implementation Guide

> Research from Linear, Stripe, Notion, Vercel, and 60+ SaaS products (2025-2026)

---

## 1. Dashboard Layout Patterns

### Information Hierarchy (F-Pattern)

The most effective dashboards follow an **F-shaped reading pattern** with progressive disclosure:

```
┌─────────────────────────────────────────────────────┐
│  SIDEBAR (240px)  │  HEADER (sticky, 64px)         │
│  ───────────────  │  ─────────────────────────────  │
│  • Logo           │  Search │ Notifications │ Avatar │
│  • Nav links      │─────────────────────────────────│
│  • Sections       │                                  │
│  • User profile   │  ┌──────┐ ┌──────┐ ┌──────┐    │
│                   │  │KPI 1 │ │KPI 2 │ │KPI 3 │    │
│                   │  │ 48K  │ │ 2.8K │ │ 3.2% │    │
│                   │  │+12.5%│ │ +8.3%│ │ -0.5%│    │
│                   │  └──────┘ └──────┘ └──────┘    │
│                   │                                  │
│                   │  ┌──────────────────────────┐   │
│                   │  │   PRIMARY CHART           │   │
│                   │  │   (Trend over time)       │   │
│                   │  └──────────────────────────┘   │
│                   │                                  │
│                   │  ┌──────────┐ ┌──────────┐     │
│                   │  │ Table    │ │ Activity │     │
│                   │  │ / List   │ │ Feed     │     │
│                   │  └──────────┘ └──────────┘     │
└─────────────────────────────────────────────────────┘
```

### Key Principles
- **Above the fold**: 3-6 KPI metric tiles across the top
- **One primary chart** underneath — not five
- **Alerts/actions list** below the chart
- **Detailed data** (tables, lists) at the bottom
- **5-9 core elements max** — the best dashboards don't show everything at once

---

## 2. Card Design

### Spacing & Dimensions

```css
/* Card System */
.card {
  background: #ffffff;
  border-radius: 12px;
  padding: 24px;
  border: 1px solid #e5e5e6;           /* Stripe pattern */
  box-shadow: 0 1px 3px rgba(0,0,0,0.04);
  transition: box-shadow 0.2s ease, transform 0.2s ease;
}

.card:hover {
  box-shadow: 0 4px 12px rgba(0,0,0,0.08);
  transform: translateY(-2px);
}
```

### Design Tokens (from Linear/Stripe/Notion)

| Token | Value | Use |
|-------|-------|-----|
| Card padding | `24px` | Inner content spacing |
| Card gap (grid) | `16px-24px` | Between adjacent cards |
| Border radius (card) | `12px` | Container corners |
| Border radius (button) | `6px` | Interactive elements |
| Border radius (input) | `4px` | Form fields |
| Border radius (pill) | `9999px` | Badges, avatars |
| Border width | `1px` | All card/divider borders |
| Shadow (rest) | `rgba(0,0,0,0.04) 0 1px 3px` | Subtle lift |
| Shadow (hover) | `rgba(0,0,0,0.08) 0 4px 12px` | Interactive feedback |

### Border Radius Scale

| Size | Value | Use |
|------|-------|-----|
| sm | `4px` | Inputs, small elements |
| md | `6px` | Buttons, interactive controls |
| lg | `12px` | Cards, containers, modals |
| xl | `16px` | Large content containers (Stripe) |
| full | `9999px` | Pills, avatars, badges |

---

## 3. Stat Cards / KPI Cards

### Layout Pattern

```
┌─────────────────────────┐
│  Label (13px, muted)    │
│                         │
│  48,320                 │  ← 32px, font-weight: 600
│                         │
│  ▲ +12.5%  vs last mo. │  ← 13px, green/red indicator
│  ───────────────────    │
│  ░░░░░░░░░░░░░░░░░░░░░  │  ← Sparkline (40px height)
└─────────────────────────┘
```

### CSS Implementation

```css
.stat-card {
  padding: 20px 24px;
  border-radius: 12px;
  background: #ffffff;
  border: 1px solid #e5e5e6;
  min-width: 200px;
}

.stat-card__label {
  font-size: 13px;
  font-weight: 400;
  color: #615d59;           /* Notion muted text */
  letter-spacing: -0.01em;
  margin-bottom: 8px;
}

.stat-card__value {
  font-size: 32px;
  font-weight: 600;
  color: #000000;
  line-height: 1.2;
  letter-spacing: -0.02em;
  margin-bottom: 8px;
  font-variant-numeric: tabular-nums;
}

.stat-card__change {
  font-size: 13px;
  font-weight: 500;
  display: inline-flex;
  align-items: center;
  gap: 4px;
}

.stat-card__change--positive { color: #16a34a; }
.stat-card__change--negative { color: #ef4444; }

.stat-card__sparkline {
  height: 40px;
  margin-top: 16px;
  opacity: 0.6;
}
```

### Real Examples

- **Stripe**: Opens with total volume + net revenue chart. No sidebar clutter, no competing widgets.
- **Linear**: Dense stat cards, 36px rows, keyboard-first navigation.
- **Vercel**: Deployment summaries up top, logs one click deep.

---

## 4. Data Visualization

### Chart Selection Guide

| Question Answered | Chart Type | When to Use |
|-------------------|------------|-------------|
| What's the headline number? | **KPI Card** | Instant comprehension |
| How do values compare? | **Bar Chart** | Categories, side-by-side |
| What's the trend over time? | **Line Chart** | Time series, trends |
| What's the correlation? | **Scatter Plot** | Distribution analysis |
| What's the part of whole? | **Donut Chart** | ≤ 4 segments only |
| Individual records? | **Table** | Lookups, sorting |
| Mini trend in context? | **Sparkline** | Inline in stat cards |

### Anti-Patterns (Don't Do This)
- Pie charts with > 4 segments
- 3D chart effects
- Dual-axis charts (misleading)
- Decorative visualizations that fill space

### Sparkline Implementation

```css
.sparkline {
  width: 100%;
  height: 40px;
}
.sparkline path {
  fill: none;
  stroke: #5e6ad2;           /* Linear primary */
  stroke-width: 1.5;
}
.sparkline .area {
  fill: url(#sparkline-gradient);
  opacity: 0.15;
}
```

### Color Palette for Charts

```css
:root {
  --chart-primary: #5e6ad2;     /* Linear indigo */
  --chart-secondary: #8b5cf6;   /* Purple accent */
  --chart-positive: #16a34a;    /* Green */
  --chart-negative: #ef4444;    /* Red */
  --chart-neutral: #6b7280;     /* Gray */
  --chart-surface: #f3f4f6;     /* Background bar */
}
```

---

## 5. Empty States

### Pattern 1: "Show What's Coming" (Best for First Use)

```
┌─────────────────────────────────────────┐
│                                         │
│         ┌───────────────────┐           │
│         │   [Illustration]  │           │
│         │   of populated    │           │
│         │   dashboard       │           │
│         └───────────────────┘           │
│                                         │
│     "Your dashboard will show           │
│      your job applications,             │
│      interview stats, and               │
│      career progress."                  │
│                                         │
│     ┌─────────────────────┐             │
│     │  Add Your First Job  │  ← Primary CTA
│     └─────────────────────┘             │
│                                         │
│     [Learn more]  ← Secondary link      │
└─────────────────────────────────────────┘
```

### Pattern 2: "No Results" (Search/Filter)

```
┌─────────────────────────────────────────┐
│                                         │
│     🔍 (magnifying glass icon)          │
│                                         │
│     No applications found               │
│     for "remote designer"               │
│                                         │
│     Try adjusting your filters          │
│     or search terms                     │
│                                         │
│     [Clear Filters]                     │
└─────────────────────────────────────────┘
```

### Empty State CSS

```css
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 64px 32px;
  text-align: center;
  min-height: 400px;
}

.empty-state__icon {
  width: 120px;
  height: 120px;
  margin-bottom: 24px;
  opacity: 0.8;
}

.empty-state__title {
  font-size: 20px;
  font-weight: 500;
  color: #000000;
  margin-bottom: 8px;
}

.empty-state__description {
  font-size: 16px;
  color: #615d59;
  max-width: 400px;
  line-height: 1.5;
  margin-bottom: 24px;
}

.empty-state__cta {
  padding: 10px 20px;
  background: #097fe8;         /* Notion blue */
  color: #ffffff;
  border-radius: 4px;
  font-size: 16px;
  font-weight: 500;
  border: none;
  cursor: pointer;
}

.empty-state__secondary {
  margin-top: 12px;
  color: #0075de;
  font-size: 14px;
  text-decoration: none;
}
```

### Three Categories of Empty States
1. **Informational** — explains why the screen is empty
2. **Action-oriented** — guides toward the next step
3. **Celebratory** — marks completion (e.g., "All done!")

---

## 6. Progress Indicators

### Linear Progress Bar

```css
.progress-bar {
  width: 100%;
  height: 8px;
  background: #f3f4f6;
  border-radius: 9999px;
  overflow: hidden;
}

.progress-bar__fill {
  height: 100%;
  background: linear-gradient(90deg, #5e6ad2, #8b5cf6);
  border-radius: 9999px;
  transition: width 0.6s cubic-bezier(0.4, 0, 0.2, 1);
}
```

### Circular Progress Ring (SVG)

```html
<svg width="120" height="120" viewBox="0 0 120 120">
  <circle cx="60" cy="60" r="52" fill="none" 
          stroke="#f3f4f6" stroke-width="8"/>
  <circle cx="60" cy="60" r="52" fill="none" 
          stroke="#5e6ad2" stroke-width="8"
          stroke-linecap="round"
          stroke-dasharray="326.7"
          stroke-dashoffset="65.3"
          transform="rotate(-90 60 60)"
          style="transition: stroke-dashoffset 0.8s ease"/>
  <text x="60" y="60" text-anchor="middle" dy="0.35em"
        font-size="24" font-weight="600" fill="#000000">
    80%
  </text>
</svg>
```

### Stepper / Wizard

```
  ┌─────┐         ┌─────┐         ┌─────┐
  │  1  │─────────│  2  │─────────│  3  │
  │ ✓   │─────────│ ●   │─────────│ ○   │
  └─────┘  line   └─────┘  line   └─────┘
  Done        Active          Pending
```

```css
.stepper {
  display: flex;
  align-items: center;
  gap: 0;
}

.stepper__step {
  display: flex;
  align-items: center;
  gap: 8px;
}

.stepper__circle {
  width: 32px;
  height: 32px;
  border-radius: 9999px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 14px;
  font-weight: 500;
  transition: all 0.2s ease;
}

.stepper__circle--completed {
  background: #16a34a;
  color: #ffffff;
}

.stepper__circle--active {
  background: #5e6ad2;
  color: #ffffff;
}

.stepper__circle--pending {
  background: #f3f4f6;
  color: #6b7280;
  border: 2px solid #e5e7eb;
}

.stepper__connector {
  width: 48px;
  height: 2px;
  margin: 0 8px;
}

.stepper__connector--completed { background: #16a34a; }
.stepper__connector--pending { background: #e5e7eb; }
```

---

## 7. Navigation Patterns

### Sidebar Navigation (Best for 5+ sections)

```
┌────────────────┐
│  [Logo]        │  ← 240px wide, collapsible
│                │
│  ● Dashboard   │  ← Active state
│  ○ Applications│
│  ○ Analytics   │
│  ○ Settings    │
│                │
│  ────────────  │
│                │
│  ○ Help        │
│  [User Avatar] │  ← Bottom pinned
│  John Doe      │
└────────────────┘
```

### CSS

```css
.sidebar {
  width: 240px;
  min-height: 100vh;
  background: #ffffff;
  border-right: 1px solid #e5e5e6;
  padding: 16px 12px;
  display: flex;
  flex-direction: column;
  position: fixed;
  top: 0;
  left: 0;
  z-index: 100;
}

.sidebar__nav {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.sidebar__link {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 8px 12px;
  border-radius: 6px;
  font-size: 14px;
  font-weight: 400;
  color: #615d59;
  text-decoration: none;
  transition: all 0.15s ease;
}

.sidebar__link:hover {
  background: #f6f5f4;
  color: #000000;
}

.sidebar__link--active {
  background: #f0efed;
  color: #000000;
  font-weight: 500;
}

.sidebar__link svg {
  width: 18px;
  height: 18px;
  opacity: 0.7;
}

.sidebar__link--active svg {
  opacity: 1;
}
```

### Collapsed Sidebar (240px → 64px)

```css
.sidebar--collapsed {
  width: 64px;
}

.sidebar--collapsed .sidebar__label,
.sidebar--collapsed .sidebar__section-title {
  display: none;
}

.sidebar--collapsed .sidebar__link {
  justify-content: center;
  padding: 10px;
}
```

### Top Navigation (Stripe Pattern)

```css
.header {
  position: sticky;
  top: 0;
  height: 64px;
  background: rgba(255,255,255,0.8);
  backdrop-filter: blur(12px);
  border-bottom: 1px solid #e5e5e6;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 32px;
  z-index: 50;
}
```

---

## 8. Typography Hierarchy

### Font Scale (Best Practice Combined)

| Role | Size | Weight | Line Height | Letter Spacing | Use |
|------|------|--------|-------------|----------------|-----|
| Display | 48-64px | 590-600 | 1.1 | -0.02em | Hero headlines |
| H1 | 32-40px | 500-600 | 1.2 | -0.02em | Page titles |
| H2 | 24px | 500-510 | 1.3 | -0.015em | Section titles |
| H3 | 20px | 500-510 | 1.4 | -0.01em | Card titles |
| Body | 16px | 400 | 1.5 | -0.011em | Paragraphs |
| Small | 14px | 400 | 1.5 | normal | Labels, metadata |
| Caption | 12-13px | 400 | 1.5 | normal | Helper text |

### Recommended Font Stack

```css
/* Option A: Inter (Linear, most SaaS) */
font-family: 'Inter', -apple-system, BlinkMacSystemFont, 
             'Segoe UI', Roboto, sans-serif;

/* Option B: System (Notion-style) */
font-family: -apple-system, BlinkMacSystemFont, 
             'Segoe UI', 'Roboto', 'Helvetica Neue', sans-serif;

/* Option C: Geist (Vercel) */
font-family: 'Geist', -apple-system, BlinkMacSystemFont, 
             'Segoe UI', sans-serif;
```

### Key Principles
- **Negative letter-spacing** on headings (-0.01em to -0.02em) for tighter feel
- **Tabular nums** (`font-variant-numeric: tabular-nums`) for numbers in stat cards
- **Two weights max**: 400 for body, 500-600 for headings
- **Line height 1.5** for body, **1.1-1.2** for display headings

---

## 9. Whitespace & Spacing

### Spacing Scale (4px Base)

All modern SaaS products use a **4px-based spacing scale**:

| Token | Value | Use |
|-------|-------|-----|
| space-1 | `4px` | Icon-to-text gaps, fine alignment |
| space-2 | `8px` | Inner padding, small gaps |
| space-3 | `12px` | Button padding, input padding |
| space-4 | `16px` | Standard gaps between elements |
| space-5 | `20px` | Card padding (alternative) |
| space-6 | `24px` | Card padding, section inner padding |
| space-8 | `32px` | Gaps between major sections/cards |
| space-10 | `40px` | Vertical rhythm between content |
| space-12 | `48px` | Large section spacing |
| space-16 | `64px` | Major page sections |

### Whitespace Rules

```
Section → Section:     48-64px vertical
Card → Card:           16-24px gap
Card internal padding: 24px
Text → Text:           8px (label to value)
Group → Group:         32px minimum
```

### "Double It" Rule
> "Take the spacing that feels like enough, then double it. That's probably where it should have been from the start." — Stripe/Linear design principle

---

## 10. Mobile Dashboard

### Responsive Breakpoints

| Name | Width | Layout Changes |
|------|-------|----------------|
| Mobile | `< 640px` | Single column, hamburger nav |
| Tablet | `641-768px` | 2-column grid, collapsed sidebar |
| Laptop | `769-1024px` | Full sidebar, 2-3 columns |
| Desktop | `1025-1280px` | Full layout, 3-4 columns |
| Large | `> 1280px` | Max width 1440px, centered |

### Mobile Layout

```
┌─────────────────────┐
│ [≡]   Dashboard  🔔 │  ← Header with hamburger
│─────────────────────│
│                     │
│ ┌─────────────────┐ │
│ │  KPI 1          │ │
│ │  48,320         │ │  ← Cards stack vertically
│ │  +12.5%         │ │
│ └─────────────────┘ │
│ ┌─────────────────┐ │
│ │  KPI 2          │ │
│ │  2,847          │ │
│ └─────────────────┘ │
│ ┌─────────────────┐ │
│ │  Chart          │ │
│ │  (full width)   │ │
│ └─────────────────┘ │
│                     │
│─────────────────────│
│ 🏠  📊  ➕  👤  ⚙️ │  ← Bottom nav (5 items max)
└─────────────────────┘
```

### Mobile Navigation CSS

```css
/* Bottom Navigation Bar */
.mobile-nav {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  height: 64px;
  background: #ffffff;
  border-top: 1px solid #e5e5e6;
  display: flex;
  align-items: center;
  justify-content: space-around;
  padding: 0 8px;
  z-index: 100;
  /* Safe area for iPhone notch */
  padding-bottom: env(safe-area-inset-bottom);
}

.mobile-nav__item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  padding: 8px 12px;
  border-radius: 8px;
  text-decoration: none;
  color: #6b7280;
  font-size: 11px;
  min-width: 48px;
  transition: color 0.15s ease;
}

.mobile-nav__item--active {
  color: #5e6ad2;
}

.mobile-nav__item svg {
  width: 24px;
  height: 24px;
}

/* Hide sidebar on mobile */
@media (max-width: 768px) {
  .sidebar { display: none; }
  .main-content { margin-left: 0; padding-bottom: 80px; }
  .stat-cards { grid-template-columns: 1fr; }
}
```

### Touch Targets
- **Minimum**: 44x44px (iOS) / 48x48px (Android)
- **Spacing between targets**: 8px minimum
- **No hover effects** — mobile has no hover state

---

## Complete Design System Tokens (CSS Custom Properties)

```css
:root {
  /* === COLORS === */
  --color-bg: #ffffff;
  --color-surface: #f6f5f4;
  --color-surface-elevated: #ffffff;
  --color-border: #e5e5e6;
  --color-border-subtle: #f0efed;

  --color-text-primary: #000000;
  --color-text-secondary: #615d59;
  --color-text-muted: #a39e98;
  --color-text-inverse: #ffffff;

  --color-primary: #5e6ad2;       /* Linear */
  --color-primary-hover: #6366f1;
  --color-success: #16a34a;
  --color-error: #ef4444;
  --color-warning: #f59e0b;

  /* === SPACING (4px scale) === */
  --space-1: 4px;
  --space-2: 8px;
  --space-3: 12px;
  --space-4: 16px;
  --space-5: 20px;
  --space-6: 24px;
  --space-8: 32px;
  --space-10: 40px;
  --space-12: 48px;
  --space-16: 64px;

  /* === TYPOGRAPHY === */
  --font-sans: 'Inter', -apple-system, BlinkMacSystemFont, 
               'Segoe UI', Roboto, sans-serif;
  --font-mono: 'JetBrains Mono', 'SF Mono', Consolas, monospace;

  --text-display: 600 48px/1.1 var(--font-sans);
  --text-h1: 600 32px/1.2 var(--font-sans);
  --text-h2: 500 24px/1.3 var(--font-sans);
  --text-h3: 500 20px/1.4 var(--font-sans);
  --text-body: 400 16px/1.5 var(--font-sans);
  --text-small: 400 14px/1.5 var(--font-sans);
  --text-caption: 400 13px/1.5 var(--font-sans);

  /* === BORDERS === */
  --radius-sm: 4px;
  --radius-md: 6px;
  --radius-lg: 12px;
  --radius-xl: 16px;
  --radius-full: 9999px;

  /* === SHADOWS === */
  --shadow-sm: 0 1px 2px rgba(0, 0, 0, 0.04);
  --shadow-md: 0 4px 12px rgba(0, 0, 0, 0.08);
  --shadow-lg: 0 8px 24px rgba(0, 0, 0, 0.12);
  --shadow-focus: 0 0 0 3px rgba(94, 106, 210, 0.3);

  /* === TRANSITIONS === */
  --transition-fast: 0.1s ease;
  --transition-normal: 0.2s ease;
  --transition-slow: 0.3s ease;

  /* === LAYOUT === */
  --sidebar-width: 240px;
  --sidebar-collapsed-width: 64px;
  --header-height: 64px;
  --content-max-width: 1200px;
  --card-padding: 24px;
}
```

---

## Dark Mode Variant

```css
[data-theme="dark"] {
  --color-bg: #0f1011;
  --color-surface: #08090a;
  --color-surface-elevated: #1a1d21;
  --color-border: #2a2e33;
  --color-border-subtle: #24282c;

  --color-text-primary: #f7f8f8;
  --color-text-secondary: #d0d6e0;
  --color-text-muted: #8a8f98;
  --color-text-inverse: #0f1011;

  --color-primary: #818cf8;
  --color-primary-hover: #6366f1;
}
```

---

## Quick Reference: What Makes Great Dashboards Work

1. **Show what changed** — anomaly alerts, trend indicators
2. **One number first** — the most important metric, prominently
3. **Progressive disclosure** — summary → detail, on demand
4. **Skeleton loading** — not spinners, content-shaped placeholders
5. **4px spacing scale** — never deviate
6. **Monochrome + one accent** — one color does all the work
7. **High contrast** — black on white, sharp and clear
8. **Generous whitespace** — double what you think you need
9. **3-6 KPIs max** — above the fold, nothing competing
10. **Bottom nav on mobile** — 5 items max, thumb-reachable
