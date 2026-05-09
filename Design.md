# Design System — Smart Money Assistant

> **"Clarity earns trust. Trust drives savings."**
> Every pixel in this system serves one goal: making Indian users feel confident, in control, and optimistic about their financial future.

---

## 1. Visual Theme & Atmosphere

Smart Money Assistant is a behavior-change product disguised as a finance app. The design philosophy rejects the cold, data-heavy aesthetic of traditional banking interfaces in favor of a system that feels warm, intelligent, and deeply personal — closer to a trusted financial advisor than a spreadsheet.

The **"Artha"** design system (Artha: Sanskrit for "wealth, meaning, and purpose") is built around three emotional pillars:

- **Clarity** — information is never overwhelming; every screen has a single primary action
- **Trust** — the visual language signals competence and honesty, not hype or pressure
- **Momentum** — micro-interactions and progressive disclosure make financial progress feel achievable

The surface strategy is three-tier: a **deep navy primary** anchors the brand with authority, **warm white cards** provide breathing room for financial data, and **soft green accent** celebrates savings wins without feeling gamified. Dark navy headers and bottom sheets create focus moments, while the primary canvas stays light and airy to maintain readability across India's diverse ambient lighting conditions (bright outdoor sunlight is a first-class use case).

Typography does the emotional heavy lifting. The **Plus Jakarta Sans** variable font is humanist enough to feel approachable yet structured enough to convey financial precision. Numbers always render in **tabular figures** — critical for aligning rupee amounts in transaction lists. Headlines run at medium weight; body copy at regular. Nothing heavier than bold is ever used in the UI (semibold is the ceiling).

The information hierarchy is intentionally shallow. Users who feel financially anxious should never encounter a screen that requires more than two decisions. Every dashboard card, insight card, and bottom sheet is designed to answer one question and present one action.

**Key Characteristics:**

- Mobile-first (Flutter), designed for 5–6.7" screens at 2x and 3x density
- Insight cards are the visual heroes — not charts, not numbers
- Warm navy + green accent creates a "growth" association without explicit finance clichés
- Tabular figures on all monetary values — non-negotiable
- 4dp base spacing grid with 8dp as the practical minimum unit
- Bottom-sheet patterns for all secondary flows; modals are avoided
- Skeleton loading states on every data-dependent screen
- One primary CTA per screen — always

---

## 2. Color Palette & Roles

### Primary Brand

| Name | Hex | Role |
|---|---|---|
| **Artha Navy** | `#0F2744` | Primary brand color, app bar background, nav bar active state |
| **Artha Navy Light** | `#1A3A62` | Hover / pressed state on navy surfaces, secondary headers |
| **Artha Navy Muted** | `#243F6B` | Subtle navy for dividers on dark surfaces, card borders on dark |
| **Navy Overlay** | `rgba(15, 39, 68, 0.85)` | Bottom sheet scrim, modal backdrop |
| **Navy Text** | `#0F2744` | Primary text on light surfaces — same as brand navy for unity |

### Accent & Action

| Name | Hex | Role |
|---|---|---|
| **Savings Green** | `#00A86B` | Primary CTA background, savings milestones, positive delta indicators |
| **Savings Green Dark** | `#00875A` | Hover/pressed state on green buttons |
| **Savings Green Light** | `#00C47D` | Lighter green for dark-surface CTAs, icon fills |
| **Savings Green Pale** | `#E6F9F2` | Success background tint, insight card "win" highlight |
| **Alert Amber** | `#F59E0B` | Warning insights, budget approaching limit, attention nudges |
| **Alert Amber Pale** | `#FEF3C7` | Warning background tint, soft amber card fill |
| **Danger Red** | `#EF4444` | Overspending alert, error states, destructive actions |
| **Danger Red Pale** | `#FEE2E2` | Error background tint, overspend card fill |
| **Insight Blue** | `#3B82F6` | Informational insight cards, trend data, neutral analytics |
| **Insight Blue Pale** | `#EFF6FF` | Informational background tint, neutral insight card fill |

### Surface & Background

| Name | Hex | Role |
|---|---|---|
| **Canvas White** | `#FFFFFF` | Primary app background, card surfaces, bottom sheets |
| **Surface Soft** | `#F8FAFC` | Secondary page background, list section separators |
| **Surface Mid** | `#F1F5F9` | Chip backgrounds, tag fills, skeleton shimmer base |
| **Surface Border** | `#E2E8F0` | Card borders, dividers, input borders at rest |
| **Surface Dark** | `#0F2744` | App bar, status bar area, primary navigation |
| **Card Elevated** | `#FFFFFF` | Elevated cards over Surface Soft — differentiated by shadow only |
| **Shimmer Base** | `#E2E8F0` | Skeleton loading base color |
| **Shimmer Highlight** | `#F8FAFC` | Skeleton loading shimmer pass |

### Text & Iconography

| Name | Hex | Role |
|---|---|---|
| **Text Primary** | `#0F172A` | Main body text, transaction names, headings on white |
| **Text Secondary** | `#475569` | Supporting labels, timestamps, category names |
| **Text Tertiary** | `#94A3B8` | Placeholder text, disabled labels, empty state copy |
| **Text Inverse** | `#FFFFFF` | All text on navy and dark surfaces |
| **Text Inverse Muted** | `rgba(255, 255, 255, 0.65)` | Secondary text on dark surfaces, subtitles in app bar |
| **Icon Primary** | `#0F172A` | Default icon fill on light surfaces |
| **Icon Secondary** | `#64748B` | Secondary/inactive icons, tab bar unselected |
| **Icon Inverse** | `#FFFFFF` | Icons on dark/navy surfaces |
| **Icon Green** | `#00A86B` | Positive action icons, savings indicators |
| **Icon Red** | `#EF4444` | Negative/expense icons, alert indicators |

### Category Colors (Transaction Classification)

Each spending category has a dedicated color for chip fills, icon backgrounds, and chart segments. All category colors use a paired system: a saturated icon fill and a pale background tint.

| Category | Icon Fill | Background Tint |
|---|---|---|
| **Food & Dining** | `#F97316` | `#FFF7ED` |
| **Transport** | `#8B5CF6` | `#F5F3FF` |
| **Shopping** | `#EC4899` | `#FDF2F8` |
| **Bills & Utilities** | `#06B6D4` | `#ECFEFF` |
| **Entertainment** | `#F59E0B` | `#FFFBEB` |
| **Health** | `#10B981` | `#ECFDF5` |
| **Groceries** | `#84CC16` | `#F7FEE7` |
| **Transfers** | `#64748B` | `#F8FAFC` |
| **Education** | `#3B82F6` | `#EFF6FF` |
| **Investments** | `#00A86B` | `#E6F9F2` |
| **Cash** | `#78716C` | `#FAFAF9` |
| **Others** | `#94A3B8` | `#F8FAFC` |

### Semantic Colors

| Name | Hex | Role |
|---|---|---|
| **Success** | `#16A34A` | Success toast, confirmation states |
| **Success BG** | `rgba(22, 163, 74, 0.10)` | Success inline background |
| **Warning** | `#D97706` | Warning toast, budget alerts |
| **Warning BG** | `rgba(217, 119, 6, 0.10)` | Warning inline background |
| **Error** | `#DC2626` | Error toast, field-level errors |
| **Error BG** | `rgba(220, 38, 38, 0.10)` | Error inline background |
| **Info** | `#2563EB` | Informational toast, tips |
| **Info BG** | `rgba(37, 99, 235, 0.10)` | Info inline background |

### Gradient System

| Name | Value | Use |
|---|---|---|
| **Navy Hero** | `linear-gradient(180deg, #0F2744 0%, #1A3A62 100%)` | App bar extended hero areas, spending summary header |
| **Green Shimmer** | `linear-gradient(135deg, #00A86B 0%, #00C47D 100%)` | Savings milestone cards, goal completion banners |
| **Card Scrim** | `linear-gradient(0deg, rgba(15,39,68,0.75) 0%, rgba(15,39,68,0) 60%)` | Bottom text overlay on photo-background cards |
| **Surface Fade** | `linear-gradient(180deg, #F8FAFC 0%, #FFFFFF 100%)` | Fade-out list truncation, "see more" fade effect |
| **Shimmer Sweep** | `linear-gradient(90deg, #E2E8F0 25%, #F8FAFC 50%, #E2E8F0 75%)` | Skeleton loading animation sweep |

---

## 3. Typography Rules

### Font Family

**Primary:** Plus Jakarta Sans (variable font — Google Fonts)

- Weights available: 200 (ExtraLight), 300 (Light), 400 (Regular), 500 (Medium), 600 (SemiBold), 700 (Bold), 800 (ExtraBold)
- Used at weights 400, 500, 600 throughout the UI (700 only for emphasis numbers)
- Fallbacks: `'Nunito Sans', 'DM Sans', 'Inter', sans-serif`
- Flutter font package: `google_fonts: ^6.x` or bundled asset for offline reliability

**Numeric / Monospace:** JetBrains Mono (tabular figures)

- Used exclusively for: rupee amounts in transaction lists, account balances, percentage values in charts
- Weight: 400 (Regular), 500 (Medium)
- Fallback: `'Roboto Mono', 'Courier New', monospace`
- This is non-negotiable — variable-width digits in amount columns cause alignment chaos

**System Fallback (Toast / System UI):** `-apple-system, 'Roboto', sans-serif`

- Used for system-generated text layers and OS-native components only

### Type Scale

| Role | Size | Weight | Line Height | Letter Spacing | Font | Notes |
|---|---|---|---|---|---|---|
| Display | 32sp | 600 (SemiBold) | 1.20 | -0.5px | Plus Jakarta Sans | Monthly summary hero numbers |
| Heading 1 | 24sp | 600 (SemiBold) | 1.28 | -0.3px | Plus Jakarta Sans | Screen titles, section heroes |
| Heading 2 | 20sp | 600 (SemiBold) | 1.30 | -0.2px | Plus Jakarta Sans | Card headlines, insight titles |
| Heading 3 | 17sp | 600 (SemiBold) | 1.35 | 0px | Plus Jakarta Sans | Category headers, sub-section titles |
| Body Large | 16sp | 400 (Regular) | 1.50 | 0px | Plus Jakarta Sans | Primary body text, transaction names |
| Body Medium | 14sp | 400 (Regular) | 1.50 | 0px | Plus Jakarta Sans | Secondary body, descriptions |
| Body Small | 13sp | 400 (Regular) | 1.46 | 0px | Plus Jakarta Sans | Tertiary copy, help text |
| Label Large | 14sp | 500 (Medium) | 1.43 | 0.1px | Plus Jakarta Sans | Button labels, tab labels, chips |
| Label Medium | 12sp | 500 (Medium) | 1.33 | 0.5px | Plus Jakarta Sans | Category tags, small badges |
| Label Small | 11sp | 500 (Medium) | 1.27 | 0.5px | Plus Jakarta Sans | Timestamps, metadata, footnotes |
| Amount Large | 28sp | 500 (Medium) | 1.20 | -0.3px | JetBrains Mono | Dashboard balance, total spend |
| Amount Medium | 18sp | 500 (Medium) | 1.30 | -0.2px | JetBrains Mono | Transaction amounts in lists |
| Amount Small | 14sp | 400 (Regular) | 1.43 | 0px | JetBrains Mono | Secondary amounts, subtotals |
| Amount Micro | 12sp | 400 (Regular) | 1.33 | 0px | JetBrains Mono | Trend deltas, small percentage values |

### Number Formatting Rules

These are product requirements, not style preferences:

- All INR amounts: `₹ X,XX,XXX` — Indian comma convention (not Western), always with `₹` prefix, single space between symbol and number
- Negative amounts (expenses): render in **Text Primary** — red is reserved for alerts only; do not make every debit red
- Positive amounts (credits/income): render in **Savings Green** — ₹ credits should feel celebratory
- Percentages: always `+X.X%` or `-X.X%` with explicit sign, never bare percentage
- Large amounts: abbreviate at 1L+ → `₹1.2L`, at 1Cr+ → `₹1.5Cr` — Indian convention, not `$1.2M`

### Principles

Plus Jakarta Sans was chosen for its geometric structure (helps users trust numerical data) tempered by humanist stroke endings (prevents the UI feeling like a bank statement). The weight ceiling of 600 (SemiBold) means even the most prominent headlines feel earned rather than shouted — consistent with the trust-first brand positioning.

Never set amounts in Plus Jakarta Sans. The moment a rupee value appears, it switches to JetBrains Mono. This single rule prevents the most common fintech readability failure: transaction lists where "₹1,000" and "₹10,000" look identical at a glance because proportional digits misalign.

---

## 4. Component Styling

### Buttons

**Primary (Rounded Rectangle)**

- Background: Savings Green (`#00A86B`)
- Text: White (`#FFFFFF`), Label Large (14sp/500)
- Border: none
- Border radius: 12dp
- Height: 52dp
- Horizontal padding: 24dp
- Pressed state: `#00875A`, elevation 0 (flatten on press)
- Disabled: background `#E2E8F0`, text `#94A3B8`, cursor not-allowed
- Loading: show 20dp circular spinner in white, label hidden
- Transition: background 150ms ease, elevation 100ms ease

**Secondary (Outlined)**

- Background: transparent
- Text: Savings Green (`#00A86B`), Label Large (14sp/500)
- Border: 1.5dp solid `#00A86B`
- Border radius: 12dp
- Height: 52dp
- Pressed: background `#E6F9F2`, border `#00875A`
- Disabled: border `#E2E8F0`, text `#94A3B8`

**Destructive**

- Background: Danger Red (`#EF4444`)
- Text: White, Label Large
- Border radius: 12dp
- Height: 52dp
- Pressed: `#DC2626`
- Only used for: data deletion, account removal, SMS permission revocation

**Ghost / Text Button**

- Background: transparent
- Text: Artha Navy (`#0F2744`) or Savings Green, Label Large
- No border
- Minimum touch target: 44x44dp
- Used for: skip, cancel, secondary navigation

**FAB (Floating Action Button) — Cash Add**

- Background: Savings Green (`#00A86B`)
- Icon: white `+` or wallet icon, 24dp
- Size: 56dp x 56dp
- Border radius: 16dp (squircle, not circle — more modern feel)
- Shadow: Level 3 (see Depth section)
- Position: bottom-right, 16dp from edge, 8dp above bottom nav bar
- Label: optional "Add Cash" extended FAB variant for empty states

**Chip / Filter Button**

- Background resting: Surface Mid (`#F1F5F9`)
- Background selected: Savings Green Pale (`#E6F9F2`)
- Text resting: Text Secondary (`#475569`), Label Medium
- Text selected: Savings Green (`#00A86B`), Label Medium (600 weight)
- Border resting: none
- Border selected: 1dp solid `#00A86B`
- Border radius: 100dp (pill)
- Height: 36dp
- Horizontal padding: 16dp
- Used for: category filters, date range selectors, insight type filters

### Cards

**Transaction Card**

- Background: Canvas White (`#FFFFFF`)
- Border radius: 0dp (list items are flush — no rounded corners in lists)
- Divider: 1dp `#E2E8F0` inset 72dp from left (aligned after icon column)
- Category icon: 44x44dp container, 20dp icon, category background tint fill, 12dp radius
- Transaction name: Body Large (16sp/400), Text Primary, max 1 line, ellipsis
- Merchant sub-label: Body Small (13sp/400), Text Secondary
- Amount: Amount Medium (18sp/500), JetBrains Mono, right-aligned
  - Debits: Text Primary (`#0F172A`)
  - Credits: Savings Green (`#00A86B`) with `+` prefix
- Timestamp: Label Small (11sp/500), Text Tertiary, right-aligned below amount
- Swipe-left action: Recategorize (Insight Blue background, white icon)
- Swipe-right action: Add note (Amber background, white icon)
- Height: 72dp fixed (enables virtual list rendering without jank)

**Insight Card**

- Background: determined by insight type (see below)
- Border radius: 16dp
- Padding: 16dp all sides
- Illustration area: 72x72dp, right-aligned, custom per insight type
- Title: Heading 2 (20sp/600), Text Primary (or inverse on dark cards)
- Body: Body Medium (14sp/400), Text Secondary (or inverse muted on dark cards)
- Savings callout: Amount Medium in Savings Green, inside a Savings Green Pale pill badge
- CTA: Ghost button or outlined mini button below body, left-aligned
- Dismiss: 24dp `×` icon, top-right, Text Tertiary
- Card variants by insight type:
  - **Overspend Alert**: Danger Red Pale (`#FEE2E2`) background, red left border 3dp
  - **Savings Opportunity**: Savings Green Pale (`#E6F9F2`) background, green left border 3dp
  - **Trend Info**: Insight Blue Pale (`#EFF6FF`) background, blue left border 3dp
  - **Warning Nudge**: Alert Amber Pale (`#FEF3C7`) background, amber left border 3dp
  - **Milestone Win**: Savings Green gradient background, white inverse text — celebratory

**Summary Card (Dashboard Hero)**

- Background: Navy Hero gradient (`#0F2744 → #1A3A62`)
- Border radius: 0dp top (extends to status bar), 24dp bottom
- Padding: 24dp horizontal, 20dp vertical, plus system status bar height
- Month label: Label Large (14sp/500), Text Inverse Muted
- Total spend amount: Amount Large (28sp/500), JetBrains Mono, white
- vs. last month delta: Amount Micro (12sp/400), `+X.X%` — green if lower, red if higher
- Category breakdown: 4-item horizontal scroll of chip badges
- Budget progress bar: 6dp height, `#FFFFFF` track at 20% opacity, Savings Green fill

**Category Breakdown Card**

- Background: Canvas White
- Border radius: 16dp
- Shadow: Level 1
- Padding: 16dp
- Category icon: 40x40dp, category tint background, 10dp radius
- Category name: Body Large (16sp/400), Text Primary
- Spend amount: Amount Small (14sp/500), JetBrains Mono, right-aligned
- % of total: Label Medium (12sp/500), Text Tertiary, below amount
- Progress bar: 4dp, category fill color, Surface Mid track, full width below row
- Tap action: navigates to category drill-down screen

### Inputs & Forms

- Background: Canvas White (`#FFFFFF`)
- Border: 1.5dp solid Surface Border (`#E2E8F0`) at rest
- Border radius: 12dp
- Height: 56dp
- Label: Label Medium (12sp/500), Text Secondary, above input, 4dp gap
- Input text: Body Large (16sp/400), Text Primary
- Placeholder: Body Large (16sp/400), Text Tertiary
- Focus: border 1.5dp Savings Green (`#00A86B`), label color shifts to Savings Green
- Error: border 1.5dp Danger Red (`#EF4444`), error message Body Small (13sp) below in Danger Red
- Disabled: background Surface Soft, border Surface Border, text Text Tertiary
- Amount input: uses JetBrains Mono font, `₹` prefix rendered as leading text in input
- Transitions: border-color 200ms ease, label color 200ms ease

**Search Bar**

- Background: Surface Mid (`#F1F5F9`)
- Border: none (uses background differentiation)
- Border radius: 12dp
- Leading icon: Search icon 20dp, Icon Secondary
- Clear icon: `×` 18dp, appears on text entry, Icon Secondary
- Height: 48dp
- Font: Body Large, Text Primary

### Navigation

**Bottom Navigation Bar**

- Background: Canvas White (`#FFFFFF`)
- Top border: 1dp `#E2E8F0`
- Height: 64dp + system navigation inset
- Items: 4 tabs — Home, Transactions, Insights, Settings
- Icon size: 24dp
- Label: Label Small (11sp/500)
- Active state: icon Savings Green (`#00A86B`), label Savings Green, icon has 40x40dp Savings Green Pale background pill
- Inactive state: icon Icon Secondary (`#64748B`), label Text Tertiary
- Transition: color + background 200ms ease
- Badge: 8dp red dot (no number) for unread insights on Insights tab

**App Bar**

- Background: Artha Navy (`#0F2744`) — extends behind status bar
- Title: Heading 2 (20sp/600), Text Inverse, center-aligned for detail screens, left-aligned for home
- Leading icon: back arrow or hamburger, Icon Inverse, 48x48dp touch target
- Trailing icons: max 2 icons, Icon Inverse, 48x48dp each
- Elevation: 0 (flat — separation comes from color difference, not shadow)
- Status bar: light icons on dark background

### Bottom Sheets

Bottom sheets are the primary pattern for secondary flows. Modal dialogs are avoided entirely.

**Standard Bottom Sheet**

- Background: Canvas White
- Handle: 32x4dp pill, Surface Mid, 8dp from top, centered
- Top corners: 24dp radius
- Bottom corners: 0dp (flush with screen edge)
- Backdrop: `rgba(15, 39, 68, 0.50)`
- Minimum height: 40% screen height
- Maximum height: 90% screen height (never full screen — always show backdrop)
- Drag-to-dismiss: enabled with spring animation
- Sheet title: Heading 2 (20sp/600), Text Primary, 20dp from handle

**Category Picker Sheet**

- Grid layout: 4 columns, 80dp item cells
- Item: 44x44dp icon container (category tint), 11sp label below
- Selected: green border ring 2dp, icon darkens
- Search bar at top for category search

**Quick Add Cash Sheet**

- Amount input: prominent, 32sp JetBrains Mono, centered
- Category selector: horizontal scroll of chips
- Note field: optional, collapses by default
- Submit button: full-width Primary button, 52dp height

### Insight Cards — Notification Style

When insights appear as notification-style banners (not full cards):

- Background: matches insight type tint
- Border-left: 4dp solid, insight type accent color
- Border radius: 12dp
- Padding: 12dp 16dp
- Leading icon: 20dp, insight type accent color
- Text: Body Medium (14sp/400), max 2 lines
- Savings badge: Amount Micro, JetBrains Mono, in colored pill — appears inline

### Empty States

- Illustration: 160x160dp centered SVG (not a generic sad-face; use contextual illustration)
- Heading: Heading 2 (20sp/600), Text Primary, center-aligned
- Body: Body Medium (14sp/400), Text Secondary, center-aligned, max 3 lines
- CTA: Primary button, centered, min-width 200dp
- Background: Canvas White — empty states never use Surface Soft (creates a dead-gray feeling)

### Skeleton Loading States

- Use on: Dashboard hero, transaction list, insight cards, category breakdown
- Animation: shimmer sweep — `Shimmer Base → Shimmer Highlight → Shimmer Base`, 1200ms loop
- Border radius: matches the real component's radius exactly
- Duration before showing skeleton: 0ms — show immediately, never show a blank white screen
- Transition to real content: cross-fade 200ms ease

---

## 5. Layout Principles

### Spacing System

Base unit: 4dp

| Token | Value | Use |
|---|---|---|
| `space-0` | 0dp | Reset |
| `space-1` | 4dp | Icon-to-label gap, tight internal padding |
| `space-2` | 8dp | Chip internal padding, badge padding |
| `space-3` | 12dp | Compact card padding, list item vertical padding |
| `space-4` | 16dp | Standard card padding, section horizontal margin |
| `space-5` | 20dp | Card section spacing, input vertical rhythm |
| `space-6` | 24dp | Screen horizontal padding (standard), large card padding |
| `space-7` | 32dp | Section spacing, large vertical gaps |
| `space-8` | 40dp | Hero section content padding |
| `space-9` | 48dp | Large section separator, bottom sheet content top padding |
| `space-10` | 64dp | Major section breaks, screen-level top padding on scroll |

### Grid & Container

- Screen horizontal padding: 16dp (compact), 24dp (standard — preferred)
- Card grid: single column for all primary content — fintech data is too dense for 2-column cards
- Horizontal scrolls: category chips, insight card previews, date selectors only
- Content max-width: 428dp (content looks bizarre wider than iPhone Pro Max on tablet)
- List items: 72dp fixed height (transactions), 88dp (insight notification bars), variable (full insight cards)

### Whitespace Philosophy

In a product where users are confronting their spending, whitespace is not a luxury — it is anxiety management. Dense layouts create panic; breathing room creates control. Every screen should have at minimum one visible section of Surface Soft or Canvas White with no content in it. The eye needs rest between financial data points.

Cards are never stacked flush against each other. Minimum 12dp gap between sibling cards. Section headers have 24dp above and 12dp below. The bottom of every scrollable screen has 32dp of empty space above the bottom navigation — content that disappears behind the nav bar feels inaccessible and creates anxiety.

### Border Radius Scale

| Value | Context |
|---|---|
| 4dp | Micro chips, tags, progress bar ends |
| 8dp | Toast notifications, tooltip backgrounds |
| 12dp | Buttons, inputs, form fields, category tag chips |
| 16dp | Standard cards — insight cards, category breakdown, feature cards |
| 24dp | Bottom sheet top corners, app bar extended hero bottom |
| 100dp | Filter pills, avatar frames, badge backgrounds (full pill) |

### Touch Target Rules

- Minimum: 44x44dp for all tappable elements (WCAG AA compliant, Android HIG)
- Transaction list items: full row width × 72dp — entire row is tappable
- Chip elements: minimum 36dp height, padding to 44dp touch area
- Icon buttons in app bar: 48x48dp touch target (icon is 24dp, padded)
- FAB: 56x56dp visible, no additional touch padding needed

---

## 6. Depth & Elevation

Smart Money Assistant uses a restrained shadow system. Financial data screens are not places for visual drama — shadows are functional, not decorative.

| Level | Shadow | Use |
|---|---|---|
| **Flat** | none | List items, inline content, divider-separated rows |
| **Level 1** | `0 1px 3px rgba(15,39,68,0.08), 0 1px 2px rgba(15,39,68,0.04)` | Standard cards over Surface Soft background |
| **Level 2** | `0 4px 6px rgba(15,39,68,0.07), 0 2px 4px rgba(15,39,68,0.06)` | Hover state on tappable cards, date picker popups |
| **Level 3** | `0 10px 15px rgba(15,39,68,0.10), 0 4px 6px rgba(15,39,68,0.05)` | FAB, primary floating action elements |
| **Level 4** | `0 20px 25px rgba(15,39,68,0.15), 0 10px 10px rgba(15,39,68,0.04)` | Bottom sheets, modals, dropdown menus |
| **Backdrop** | `rgba(15, 39, 68, 0.50)` | Bottom sheet and modal scrim over screen content |

Shadow tints use Artha Navy (`#0F2744`) as the base color for all shadows — this creates a more cohesive visual than generic black shadows and ties elevations to the brand palette.

### Surface Separation Strategy

The primary differentiation tool is **color**, not shadow:

1. Screen background: Surface Soft (`#F8FAFC`)
2. Cards: Canvas White (`#FFFFFF`) + Level 1 shadow
3. App bar / Nav: Artha Navy (`#0F2744`) — color separation, zero shadow
4. Bottom sheets: Canvas White + Level 4 shadow + Backdrop
5. Insight card tints: semantic pale colors — no shadow needed, color does the separation

### Motion & Animation

- **Standard transition**: 200ms ease-in-out (color changes, opacity)
- **Enter transition**: 250ms ease-out (cards sliding in, bottom sheets opening)
- **Exit transition**: 200ms ease-in (content leaving, bottom sheets closing)
- **Skeleton shimmer**: 1200ms linear infinite (slow enough to be calming, not anxious)
- **Amount counter**: when dashboard balance updates, animate from old to new value over 400ms ease-out (feels premium; makes savings feel real)
- **Insight card dismiss**: 250ms slide-left + fade-out
- **Progress bar fill**: 600ms ease-out on screen enter — satisfaction of watching a bar fill
- **No bounce animations on financial data** — spring physics feel playful; fintech must feel precise

---

## 7. Do's and Don'ts

### Do

- Use JetBrains Mono for every rupee amount, every percentage, every numeric value
- Format all amounts in Indian convention: ₹X,XX,XXX (not ₹X,XXX,XXX)
- Show skeleton loading states immediately — never show blank white screens
- Give every insight card a clear "dismiss" affordance — users must feel in control
- Use green for credits and positive deltas — reinforce the savings mindset consistently
- Keep every screen to one primary CTA — financial users are already making decisions; don't add more
- Use bottom sheets for all secondary flows — keep the primary screen context visible
- Test every screen in bright sunlight conditions (high ambient light is a real Indian use case)
- Show the ₹ symbol before the amount, with a single space: `₹ 1,234` not `₹1234` or `₹1,234`
- Use Surface Soft (`#F8FAFC`) as the screen background so white cards lift off the page
- Apply category colors consistently — users learn to recognize their spending by color pattern
- Provide haptic feedback on: transaction confirmation, insight dismissal, goal milestone, cash add success

### Don't

- Don't make every debit red — red is for alerts, not normal transactions
- Don't use more than 2 typefaces on any screen (Plus Jakarta Sans + JetBrains Mono — that's it)
- Don't put financial data in 2-column card grids — amounts need horizontal space to be readable
- Don't use circular FABs — the squircle (16dp radius) looks more modern and intentional
- Don't show more than 3 insight cards on the dashboard without a "see all" collapse — insight overload is worse than no insights
- Don't animate loading spinners on amounts that load in under 300ms — the flash of spinner is more jarring than the wait
- Don't use gray text (`#94A3B8`) for any interactive element — it signals disabled, not subtle
- Don't use drop shadows on elements inside dark/navy sections — shadows are invisible on dark backgrounds; use border and color separation instead
- Don't abbreviate merchant names that users won't recognize — "SWGY*INDIA" is worse than "Unknown"
- Don't use alert-red for promotional or monetization elements — red must mean "attention needed," not "buy this"
- Don't stack more than 4 levels of hierarchy on a single screen
- Don't use Lorem Ipsum in design reviews — always use real Indian merchant names, real rupee amounts, real insight copy

---

## 8. Responsive Behavior

### Target Devices & Breakpoints

Smart Money Assistant is a mobile app targeting Android first. All layouts are designed for vertical orientation. Landscape mode is explicitly unsupported in v1 (financial data in landscape creates dangerous layouts).

| Profile | Screen Width | Density | Key Adjustments |
|---|---|---|---|
| **Small Android** | 360dp | 2x (xhdpi) | 16dp horizontal padding, reduce card internal padding to 14dp, Label Small at 10sp |
| **Standard Android** | 390–412dp | 2.625x (xxhdpi) | 24dp horizontal padding — reference device |
| **Large Android** | 430–480dp | 3x (xxxhdpi) | 24dp horizontal padding, increase Amount Large to 32sp |
| **iOS (reference)** | 390–430pt | 3x | Same as Standard/Large Android |
| **Tablet (future)** | 600dp+ | varies | Not supported in v1 — bottom sheet becomes side sheet, single column widens to 560dp max |

### Screen-Specific Responsive Rules

**Dashboard (Home)**

- Summary Card: full bleed top (no horizontal margin), 24dp horizontal content padding inside
- Insight cards: `390dp` reference → 16dp horizontal margin from screen edge
- Category chips: horizontal scroll — always single row, no wrapping
- Minimum 3 visible insight cards before "View All" appears

**Transaction List**

- Fixed 72dp row height across all device sizes — critical for virtual list performance
- Amount column: right-aligned, fixed 120dp width minimum
- Merchant name: flex-fills remaining width, single line, ellipsis
- On 360dp devices: reduce amount column to 100dp, reduce category icon to 36dp container

**Insight Detail Screen**

- Full-screen with NavBar — not a bottom sheet (insight detail deserves full attention)
- Chart area: 240dp fixed height on all devices
- Savings opportunity CTA: always full-width, sticks to bottom above nav bar

### Density Adaptation

On 2x (xhdpi) devices — the budget Android segment that represents a large portion of Indian users:

- Reduce all shadows by 30% opacity (dense screens make shadows look heavier)
- Icon sizes remain 24dp (never reduce below this — illegible at 20dp on older screens)
- Font sizes do not reduce — legibility is non-negotiable

### Safe Area Handling

- Status bar: always nav-bar colored (Artha Navy `#0F2744`) — use `SystemUiOverlayStyle.light`
- Bottom system navigation: add bottom padding equal to `MediaQuery.of(context).padding.bottom`
- Bottom Nav Bar: positioned above system navigation — content never goes behind system nav buttons
- App bar: extends into status bar area — use `SafeArea` with `top: false` inside `Scaffold` to allow this

---

## 9. Iconography

### Icon Set

**Primary:** Material Symbols Outlined (Google) — variable font icon set

- Why Outlined (not Filled): outlined icons feel lighter and less visually aggressive — appropriate for financial data contexts where filled icons would feel heavy
- Weight: 300 for secondary icons, 400 for primary/active icons
- Grade: 0 (default)
- Optical size: 24dp (standard), 20dp (dense/secondary)

**Category Icons:** Custom icon set — consistent with Material Symbols style but product-specific

- Each category has a unique, unambiguous icon — no category should share visual similarity with another
- All category icons are 20dp on 44x44dp containers
- Icons are filled (not outlined) only within category containers — the colored background provides enough context

### Icon Usage Rules

- Navigation icons: 24dp, Material Symbols Outlined
- Action icons (FAB, CTA icons): 24dp, filled variant when inside colored button
- List leading icons: 24dp inside 44dp container
- Micro icons (inline in text, inside chips): 16dp
- Never use custom SVG icons in app bar — Material Symbols only (consistency is trust)
- Icon color always uses semantic tokens, never raw hex values in code

---

## 10. Data Visualization

### Philosophy

Charts in Smart Money Assistant are supporting evidence for insights, not the primary UI. A user should understand their financial situation from the insight card text alone — the chart confirms and contextualizes, not leads.

### Chart System

**Spending Breakdown Donut Chart**

- Library: `fl_chart` (Flutter)
- Segment colors: category color system (see Section 2)
- Stroke width: 20dp
- Center: total spend in Amount Large, "Total" label in Label Medium below
- Legend: below chart, 2-column grid, category chip + amount
- Animation: segments draw in clockwise over 600ms ease-out on screen enter
- Empty state: single gray segment, "No transactions" center label

**Monthly Trend Line Chart**

- Type: smooth line (bezier curves — not jagged step lines)
- Line color: Savings Green (`#00A86B`) for spend, Insight Blue (`#3B82F6`) for income
- Line weight: 2dp
- Data point dots: 6dp on hover/tap, hidden at rest
- Y-axis: abbreviated (₹10K not ₹10,000), Text Tertiary, Label Small
- X-axis: month abbreviations (Jan, Feb…), Text Tertiary, Label Small
- Grid lines: horizontal only, 1dp, Surface Border (`#E2E8F0`)
- Background: Canvas White — no gray background behind charts
- Touch interaction: tap anywhere on line shows a tooltip card: date + amount in JetBrains Mono

**Category Bar Chart (Comparison)**

- Horizontal bars only — vertical bars require rotation on mobile and truncate labels
- Bar height: 20dp
- Bar radius: 4dp (pill ends)
- Bar color: category color
- Track color: Surface Mid (`#F1F5F9`)
- Label: category name (left, Body Medium), amount (right, Amount Small JetBrains Mono)

### Chart Accessibility

- All charts have a "Table view" toggle — renders data as a simple list for screen readers
- No chart conveys information by color alone — all use labels, values, or patterns as secondary encoding
- Touch targets on interactive chart elements: minimum 44x44dp

---

## 11. Accessibility

### Color Contrast Ratios

All text color combinations meet WCAG AA minimum (4.5:1 for body text, 3:1 for large text):

| Foreground | Background | Ratio | Pass |
|---|---|---|---|
| Text Primary `#0F172A` | Canvas White `#FFFFFF` | 19.1:1 | ✅ AAA |
| Text Secondary `#475569` | Canvas White `#FFFFFF` | 6.0:1 | ✅ AA |
| Text Tertiary `#94A3B8` | Canvas White `#FFFFFF` | 2.9:1 | ⚠️ Large text only |
| Text Inverse `#FFFFFF` | Artha Navy `#0F2744` | 16.3:1 | ✅ AAA |
| Text Inverse Muted `rgba(255,255,255,0.65)` | Artha Navy `#0F2744` | 7.2:1 | ✅ AA |
| White | Savings Green `#00A86B` | 4.6:1 | ✅ AA |
| Text Primary `#0F172A` | Surface Soft `#F8FAFC` | 17.2:1 | ✅ AAA |

**Note:** Text Tertiary fails AA for body text. It is used exclusively for: timestamps (Label Small, 11sp — decorative), placeholders (never conveys essential information), and metadata that is always supplemented by primary text.

### Inclusive Design Rules

- All monetary amounts are announced by screen readers with full Indian formatting: "Rupees 1 lakh 23 thousand 456" (not character-by-character)
- All insight cards have semantic heading roles so screen reader users can navigate directly
- Category icons have descriptive content descriptions — not "icon" but "Food and Dining category"
- Swipe-to-categorize has button alternatives (tap → bottom sheet) for motor accessibility
- Dynamic text sizing: all sp values scale with system font size settings up to 130% — layout must not break at 130%
- Focus indicators: all interactive elements show a 2dp Savings Green focus ring when using keyboard/switch access

---

## 12. Agent Prompt Guide

### Quick Token Reference

```
Primary brand:     Artha Navy    #0F2744
Primary CTA:       Savings Green #00A86B
Canvas:            White         #FFFFFF
Surface:           Soft Gray     #F8FAFC
Card border:       Slate         #E2E8F0
Primary text:      Near Black    #0F172A
Secondary text:    Slate         #475569
Tertiary text:     Light Slate   #94A3B8
Inverse text:      White         #FFFFFF
Amounts font:      JetBrains Mono, tabular figures
Headlines font:    Plus Jakarta Sans, weight 600
Body font:         Plus Jakarta Sans, weight 400
Border radius:     12dp (inputs/buttons), 16dp (cards), 24dp (sheets)
Screen padding:    24dp horizontal
Base unit:         4dp grid
```

### Example Component Prompts for AI IDEs

**Dashboard Summary Card:**
> "Create a full-bleed header card with a `linear-gradient(180deg, #0F2744 0%, #1A3A62 100%)` background, 24dp horizontal padding, white 'October 2025' label at 14sp/500 Plus Jakarta Sans, a large white balance '₹ 24,350' at 28sp/500 JetBrains Mono with tabular figures, a green '+2.3% vs last month' delta badge in Savings Green `#00A86B`, and a horizontal row of 4 category spend chips below."

**Transaction List Item:**
> "Build a 72dp fixed-height list row with a 44x44dp category icon container (Food & Dining: `#FFF7ED` background, `#F97316` icon, 12dp radius), transaction name 'Swiggy Order' in 16sp/400 Plus Jakarta Sans `#0F172A`, merchant sub-label 'Food & Dining' in 13sp `#475569`, amount '₹ 349' right-aligned in 18sp/500 JetBrains Mono `#0F172A`, timestamp '2:34 PM' in 11sp `#94A3B8` below amount, and a 1dp `#E2E8F0` divider inset 72dp from left."

**Insight Card — Savings Opportunity:**
> "Design a card with `#E6F9F2` (Savings Green Pale) background, 16dp border radius, 16dp padding, a 3dp solid `#00A86B` left border, Heading 2 '₹ 1,500 savings opportunity' in 20sp/600 Plus Jakarta Sans `#0F172A`, Body Medium 'You ordered food 18 times this month — 6 more than last month. Cutting 4 orders saves ₹1,500.' in 14sp `#475569`, a green pill badge '₹ 1,500/month' with `#E6F9F2` background and `#00A86B` text, and a dismiss `×` icon top-right in `#94A3B8`."

**Primary Button:**
> "Create a button with `#00A86B` (Savings Green) background, white 'Add Cash' label in 14sp/500 Plus Jakarta Sans, 12dp border radius, 52dp height, full width, with pressed state darkening to `#00875A` and a 150ms ease transition."

**Empty State — No Transactions:**
> "Design an empty state screen with white Canvas background, a centered 160x160dp custom illustration, 'No transactions yet' heading in 20sp/600 Plus Jakarta Sans `#0F172A`, 'Your expenses from SMS will appear here automatically' body in 14sp `#475569` centered max 2 lines, and a full-width primary button 'Add Cash Expense' below."

**Bottom Sheet — Category Picker:**
> "Build a bottom sheet with white background, 24dp top corner radius, a 32x4dp `#E2E8F0` handle centered 8dp from top, 'Choose Category' heading in 20sp/600, a 4-column icon grid below with 80dp cells — each cell has a 44x44dp colored icon container (12dp radius, category tint background), category icon in category fill color, and 11sp label below. Selected state: 2dp green border ring around container."

### Design Review Checklist

Before any screen ships, verify:

- [ ] All rupee amounts use JetBrains Mono with tabular figures
- [ ] Indian comma formatting: ₹X,XX,XXX (not ₹X,XXX,XXX)
- [ ] Every screen has exactly one primary green CTA
- [ ] No empty white screens — skeleton states on all async data
- [ ] Screen tested at 360dp (smallest target device)
- [ ] Screen tested with 130% font scale (accessibility)
- [ ] No red used for normal debit transactions
- [ ] Every insight card has a visible dismiss affordance
- [ ] Touch targets ≥ 44x44dp on all interactive elements
- [ ] Bottom navigation safe area padding applied
- [ ] Dark surface sections use color separation, not shadows

---

*Smart Money Assistant Design System — Artha v1.0*
*"Design for the person who checks their balance with one eye closed."*