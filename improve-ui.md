# Landing page UI/UX analysis and full app redesign

**Session ID:** ses_1dd554a8dffeGbkavyACUBs9tx
**Created:** 5/13/2026, 11:47:53 PM
**Updated:** 5/13/2026, 11:55:00 PM

---

## User

I need you to spawn @explore subagents and analyze my @frontend/ landing page at localhost:3000 in detail.
I'm very concerned about the UI/UX and frontend design. I need to change it across the entire web app.

use applicable /skills to help yourself.

---

## Assistant (Plan · Kimi K2.6 · 12.5s)

_Thinking:_

The user wants me to analyze their frontend landing page at localhost:3000 in detail and help improve UI/UX across the entire web app. They explicitly asked me to spawn @explore subagents.

Since this is plan mode (read-only), I should:
1. Use explore subagents to analyze the codebase thoroughly
2. Also try to fetch the localhost:3000 page if possible
3. Use relevant skills (frontend-design, web-design-guidelines, ui-ux-pro-max)

Let me create a comprehensive plan:
1. Explore the frontend structure and landing page
2. Fetch the localhost:3000 page
3. Analyze current UI/UX patterns
4. Present a plan

I'll spawn multiple explore subagents in parallel to cover different aspects.

**Tool: todowrite**

**Input:**
```json
{
  "todos": [
    {
      "content": "Explore frontend codebase structure and landing page",
      "status": "in_progress",
      "priority": "high"
    },
    {
      "content": "Fetch and analyze localhost:3000 landing page",
      "status": "pending",
      "priority": "high"
    },
    {
      "content": "Review existing UI components and design patterns",
      "status": "pending",
      "priority": "high"
    },
    {
      "content": "Analyze current theme, colors, typography",
      "status": "pending",
      "priority": "high"
    },
    {
      "content": "Compile findings and present improvement plan",
      "status": "pending",
      "priority": "high"
    }
  ]
}
```

**Output:**
```
[
  {
    "content": "Explore frontend codebase structure and landing page",
    "status": "in_progress",
    "priority": "high"
  },
  {
    "content": "Fetch and analyze localhost:3000 landing page",
    "status": "pending",
    "priority": "high"
  },
  {
    "content": "Review existing UI components and design patterns",
    "status": "pending",
    "priority": "high"
  },
  {
    "content": "Analyze current theme, colors, typography",
    "status": "pending",
    "priority": "high"
  },
  {
    "content": "Compile findings and present improvement plan",
    "status": "pending",
    "priority": "high"
  }
]
```

---

## Assistant (Plan · Kimi K2.6 · 7.5s)

_Thinking:_

The user wants me to spawn @explore subagents to analyze the frontend landing page and UI/UX. Since I'm in plan mode (read-only), I should:

1. Spawn multiple explore subagents in parallel to analyze different aspects of the frontend
2. Try to fetch the localhost:3000 page
3. Use applicable skills

Let me spawn several explore subagents:
- One to explore the app/ directory structure and landing page code
- One to explore components/ and lib/ for UI patterns
- One to explore public/ assets
- And I'll try to fetch localhost:3000

Let me also load relevant skills like frontend-design, ui-ux-pro-max, web-design-guidelines to help with analysis.

Actually, I should spawn the subagents first, then load skills while they run, or do them in parallel.

Let me create focused prompts for each subagent.

**Tool: skill**

**Input:**
```json
{
  "name": "frontend-design"
}
```

**Output:**
```
<skill_content name="frontend-design">
# Skill: frontend-design

This skill guides creation of distinctive, production-grade frontend interfaces that avoid generic "AI slop" aesthetics. Implement real working code with exceptional attention to aesthetic details and creative choices.

The user provides frontend requirements: a component, page, application, or interface to build. They may include context about the purpose, audience, or technical constraints.

## Design Thinking

Before coding, understand the context and commit to a BOLD aesthetic direction:
- **Purpose**: What problem does this interface solve? Who uses it?
- **Tone**: Pick an extreme: brutally minimal, maximalist chaos, retro-futuristic, organic/natural, luxury/refined, playful/toy-like, editorial/magazine, brutalist/raw, art deco/geometric, soft/pastel, industrial/utilitarian, etc. There are so many flavors to choose from. Use these for inspiration but design one that is true to the aesthetic direction.
- **Constraints**: Technical requirements (framework, performance, accessibility).
- **Differentiation**: What makes this UNFORGETTABLE? What's the one thing someone will remember?

**CRITICAL**: Choose a clear conceptual direction and execute it with precision. Bold maximalism and refined minimalism both work - the key is intentionality, not intensity.

Then implement working code (HTML/CSS/JS, React, Vue, etc.) that is:
- Production-grade and functional
- Visually striking and memorable
- Cohesive with a clear aesthetic point-of-view
- Meticulously refined in every detail

## Frontend Aesthetics Guidelines

Focus on:
- **Typography**: Choose fonts that are beautiful, unique, and interesting. Avoid generic fonts like Arial and Inter; opt instead for distinctive choices that elevate the frontend's aesthetics; unexpected, characterful font choices. Pair a distinctive display font with a refined body font.
- **Color & Theme**: Commit to a cohesive aesthetic. Use CSS variables for consistency. Dominant colors with sharp accents outperform timid, evenly-distributed palettes.
- **Motion**: Use animations for effects and micro-interactions. Prioritize CSS-only solutions for HTML. Use Motion library for React when available. Focus on high-impact moments: one well-orchestrated page load with staggered reveals (animation-delay) creates more delight than scattered micro-interactions. Use scroll-triggering and hover states that surprise.
- **Spatial Composition**: Unexpected layouts. Asymmetry. Overlap. Diagonal flow. Grid-breaking elements. Generous negative space OR controlled density.
- **Backgrounds & Visual Details**: Create atmosphere and depth rather than defaulting to solid colors. Add contextual effects and textures that match the overall aesthetic. Apply creative forms like gradient meshes, noise textures, geometric patterns, layered transparencies, dramatic shadows, decorative borders, custom cursors, and grain overlays.

NEVER use generic AI-generated aesthetics like overused font families (Inter, Roboto, Arial, system fonts), cliched color schemes (particularly purple gradients on white backgrounds), predictable layouts and component patterns, and cookie-cutter design that lacks context-specific character.

Interpret creatively and make unexpected choices that feel genuinely designed for the context. No design should be the same. Vary between light and dark themes, different fonts, different aesthetics. NEVER converge on common choices (Space Grotesk, for example) across generations.

**IMPORTANT**: Match implementation complexity to the aesthetic vision. Maximalist designs need elaborate code with extensive animations and effects. Minimalist or refined designs need restraint, precision, and careful attention to spacing, typography, and subtle details. Elegance comes from executing the vision well.

Remember: Claude is capable of extraordinary creative work. Don't hold back, show what can truly be created when thinking outside the box and committing fully to a distinctive vision.

Base directory for this skill: file:///home/hasan/.agents/skills/frontend-design
Relative paths in this skill (e.g., scripts/, reference/) are relative to this base directory.
Note: file list is sampled.

<skill_files>
<file>/home/hasan/.agents/skills/frontend-design/LICENSE.txt</file>
</skill_files>
</skill_content>
```

**Tool: skill**

**Input:**
```json
{
  "name": "ui-ux-pro-max"
}
```

**Output:**
```
<skill_content name="ui-ux-pro-max">
# Skill: ui-ux-pro-max

# UI/UX Pro Max - Design Intelligence

Comprehensive design guide for web and mobile applications. Contains 50+ styles, 161 color palettes, 57 font pairings, 161 product types with reasoning rules, 99 UX guidelines, and 25 chart types across 10 technology stacks. Searchable database with priority-based recommendations.

## When to Apply

This Skill should be used when the task involves **UI structure, visual design decisions, interaction patterns, or user experience quality control**.

### Must Use

This Skill must be invoked in the following situations:

- Designing new pages (Landing Page, Dashboard, Admin, SaaS, Mobile App)
- Creating or refactoring UI components (buttons, modals, forms, tables, charts, etc.)
- Choosing color schemes, typography systems, spacing standards, or layout systems
- Reviewing UI code for user experience, accessibility, or visual consistency
- Implementing navigation structures, animations, or responsive behavior
- Making product-level design decisions (style, information hierarchy, brand expression)
- Improving perceived quality, clarity, or usability of interfaces

### Recommended

This Skill is recommended in the following situations:

- UI looks "not professional enough" but the reason is unclear
- Receiving feedback on usability or experience
- Pre-launch UI quality optimization
- Aligning cross-platform design (Web / iOS / Android)
- Building design systems or reusable component libraries

### Skip

This Skill is not needed in the following situations:

- Pure backend logic development
- Only involving API or database design
- Performance optimization unrelated to the interface
- Infrastructure or DevOps work
- Non-visual scripts or automation tasks

**Decision criteria**: If the task will change how a feature **looks, feels, moves, or is interacted with**, this Skill should be used.

## Rule Categories by Priority

*For human/AI reference: follow priority 1→10 to decide which rule category to focus on first; use `--domain <Domain>` to query details when needed. Scripts do not read this table.*

| Priority | Category | Impact | Domain | Key Checks (Must Have) | Anti-Patterns (Avoid) |
|----------|----------|--------|--------|------------------------|------------------------|
| 1 | Accessibility | CRITICAL | `ux` | Contrast 4.5:1, Alt text, Keyboard nav, Aria-labels | Removing focus rings, Icon-only buttons without labels |
| 2 | Touch & Interaction | CRITICAL | `ux` | Min size 44×44px, 8px+ spacing, Loading feedback | Reliance on hover only, Instant state changes (0ms) |
| 3 | Performance | HIGH | `ux` | WebP/AVIF, Lazy loading, Reserve space (CLS &lt; 0.1) | Layout thrashing, Cumulative Layout Shift |
| 4 | Style Selection | HIGH | `style`, `product` | Match product type, Consistency, SVG icons (no emoji) | Mixing flat & skeuomorphic randomly, Emoji as icons |
| 5 | Layout & Responsive | HIGH | `ux` | Mobile-first breakpoints, Viewport meta, No horizontal scroll | Horizontal scroll, Fixed px container widths, Disable zoom |
| 6 | Typography & Color | MEDIUM | `typography`, `color` | Base 16px, Line-height 1.5, Semantic color tokens | Text &lt; 12px body, Gray-on-gray, Raw hex in components |
| 7 | Animation | MEDIUM | `ux` | Duration 150–300ms, Motion conveys meaning, Spatial continuity | Decorative-only animation, Animating width/height, No reduced-motion |
| 8 | Forms & Feedback | MEDIUM | `ux` | Visible labels, Error near field, Helper text, Progressive disclosure | Placeholder-only label, Errors only at top, Overwhelm upfront |
| 9 | Navigation Patterns | HIGH | `ux` | Predictable back, Bottom nav ≤5, Deep linking | Overloaded nav, Broken back behavior, No deep links |
| 10 | Charts & Data | LOW | `chart` | Legends, Tooltips, Accessible colors | Relying on color alone to convey meaning |

## Quick Reference

### 1. Accessibility (CRITICAL)

- `color-contrast` - Minimum 4.5:1 ratio for normal text (large text 3:1); Material Design
- `focus-states` - Visible focus rings on interactive elements (2–4px; Apple HIG, MD)
- `alt-text` - Descriptive alt text for meaningful images
- `aria-labels` - aria-label for icon-only buttons; accessibilityLabel in native (Apple HIG)
- `keyboard-nav` - Tab order matches visual order; full keyboard support (Apple HIG)
- `form-labels` - Use label with for attribute
- `skip-links` - Skip to main content for keyboard users
- `heading-hierarchy` - Sequential h1→h6, no level skip
- `color-not-only` - Don't convey info by color alone (add icon/text)
- `dynamic-type` - Support system text scaling; avoid truncation as text grows (Apple Dynamic Type, MD)
- `reduced-motion` - Respect prefers-reduced-motion; reduce/disable animations when requested (Apple Reduced Motion API, MD)
- `voiceover-sr` - Meaningful accessibilityLabel/accessibilityHint; logical reading order for VoiceOver/screen readers (Apple HIG, MD)
- `escape-routes` - Provide cancel/back in modals and multi-step flows (Apple HIG)
- `keyboard-shortcuts` - Preserve system and a11y shortcuts; offer keyboard alternatives for drag-and-drop (Apple HIG)

### 2. Touch & Interaction (CRITICAL)

- `touch-target-size` - Min 44×44pt (Apple) / 48×48dp (Material); extend hit area beyond visual bounds if needed
- `touch-spacing` - Minimum 8px/8dp gap between touch targets (Apple HIG, MD)
- `hover-vs-tap` - Use click/tap for primary interactions; don't rely on hover alone
- `loading-buttons` - Disable button during async operations; show spinner or progress
- `error-feedback` - Clear error messages near problem
- `cursor-pointer` - Add cursor-pointer to clickable elements (Web)
- `gesture-conflicts` - Avoid horizontal swipe on main content; prefer vertical scroll
- `tap-delay` - Use touch-action: manipulation to reduce 300ms delay (Web)
- `standard-gestures` - Use platform standard gestures consistently; don't redefine (e.g. swipe-back, pinch-zoom) (Apple HIG)
- `system-gestures` - Don't block system gestures (Control Center, back swipe, etc.) (Apple HIG)
- `press-feedback` - Visual feedback on press (ripple/highlight; MD state layers)
- `haptic-feedback` - Use haptic for confirmations and important actions; avoid overuse (Apple HIG)
- `gesture-alternative` - Don't rely on gesture-only interactions; always provide visible controls for critical actions
- `safe-area-awareness` - Keep primary touch targets away from notch, Dynamic Island, gesture bar and screen edges
- `no-precision-required` - Avoid requiring pixel-perfect taps on small icons or thin edges
- `swipe-clarity` - Swipe actions must show clear affordance or hint (chevron, label, tutorial)
- `drag-threshold` - Use a movement threshold before starting drag to avoid accidental drags

### 3. Performance (HIGH)

- `image-optimization` - Use WebP/AVIF, responsive images (srcset/sizes), lazy load non-critical assets
- `image-dimension` - Declare width/height or use aspect-ratio to prevent layout shift (Core Web Vitals: CLS)
- `font-loading` - Use font-display: swap/optional to avoid invisible text (FOIT); reserve space to reduce layout shift (MD)
- `font-preload` - Preload only critical fonts; avoid overusing preload on every variant
- `critical-css` - Prioritize above-the-fold CSS (inline critical CSS or early-loaded stylesheet)
- `lazy-loading` - Lazy load non-hero components via dynamic import / route-level splitting
- `bundle-splitting` - Split code by route/feature (React Suspense / Next.js dynamic) to reduce initial load and TTI
- `third-party-scripts` - Load third-party scripts async/defer; audit and remove unnecessary ones (MD)
- `reduce-reflows` - Avoid frequent layout reads/writes; batch DOM reads then writes
- `content-jumping` - Reserve space for async content to avoid layout jumps (Core Web Vitals: CLS)
- `lazy-load-below-fold` - Use loading="lazy" for below-the-fold images and heavy media
- `virtualize-lists` - Virtualize lists with 50+ items to improve memory efficiency and scroll performance
- `main-thread-budget` - Keep per-frame work under ~16ms for 60fps; move heavy tasks off main thread (HIG, MD)
- `progressive-loading` - Use skeleton screens / shimmer instead of long blocking spinners for >1s operations (Apple HIG)
- `input-latency` - Keep input latency under ~100ms for taps/scrolls (Material responsiveness standard)
- `tap-feedback-speed` - Provide visual feedback within 100ms of tap (Apple HIG)
- `debounce-throttle` - Use debounce/throttle for high-frequency events (scroll, resize, input)
- `offline-support` - Provide offline state messaging and basic fallback (PWA / mobile)
- `network-fallback` - Offer degraded modes for slow networks (lower-res images, fewer animations)

### 4. Style Selection (HIGH)

- `style-match` - Match style to product type (use `--design-system` for recommendations)
- `consistency` - Use same style across all pages
- `no-emoji-icons` - Use SVG icons (Heroicons, Lucide), not emojis
- `color-palette-from-product` - Choose palette from product/industry (search `--domain color`)
- `effects-match-style` - Shadows, blur, radius aligned with chosen style (glass / flat / clay etc.)
- `platform-adaptive` - Respect platform idioms (iOS HIG vs Material): navigation, controls, typography, motion
- `state-clarity` - Make hover/pressed/disabled states visually distinct while staying on-style (Material state layers)
- `elevation-consistent` - Use a consistent elevation/shadow scale for cards, sheets, modals; avoid random shadow values
- `dark-mode-pairing` - Design light/dark variants together to keep brand, contrast, and style consistent
- `icon-style-consistent` - Use one icon set/visual language (stroke width, corner radius) across the product
- `system-controls` - Prefer native/system controls over fully custom ones; only customize when branding requires it (Apple HIG)
- `blur-purpose` - Use blur to indicate background dismissal (modals, sheets), not as decoration (Apple HIG)
- `primary-action` - Each screen should have only one primary CTA; secondary actions visually subordinate (Apple HIG)

### 5. Layout & Responsive (HIGH)

- `viewport-meta` - width=device-width initial-scale=1 (never disable zoom)
- `mobile-first` - Design mobile-first, then scale up to tablet and desktop
- `breakpoint-consistency` - Use systematic breakpoints (e.g. 375 / 768 / 1024 / 1440)
- `readable-font-size` - Minimum 16px body text on mobile (avoids iOS auto-zoom)
- `line-length-control` - Mobile 35–60 chars per line; desktop 60–75 chars
- `horizontal-scroll` - No horizontal scroll on mobile; ensure content fits viewport width
- `spacing-scale` - Use 4pt/8dp incremental spacing system (Material Design)
- `touch-density` - Keep component spacing comfortable for touch: not cramped, not causing mis-taps
- `container-width` - Consistent max-width on desktop (max-w-6xl / 7xl)
- `z-index-management` - Define layered z-index scale (e.g. 0 / 10 / 20 / 40 / 100 / 1000)
- `fixed-element-offset` - Fixed navbar/bottom bar must reserve safe padding for underlying content
- `scroll-behavior` - Avoid nested scroll regions that interfere with the main scroll experience
- `viewport-units` - Prefer min-h-dvh over 100vh on mobile
- `orientation-support` - Keep layout readable and operable in landscape mode
- `content-priority` - Show core content first on mobile; fold or hide secondary content
- `visual-hierarchy` - Establish hierarchy via size, spacing, contrast — not color alone

### 6. Typography & Color (MEDIUM)

- `line-height` - Use 1.5-1.75 for body text
- `line-length` - Limit to 65-75 characters per line
- `font-pairing` - Match heading/body font personalities
- `font-scale` - Consistent type scale (e.g. 12 14 16 18 24 32)
- `contrast-readability` - Darker text on light backgrounds (e.g. slate-900 on white)
- `text-styles-system` - Use platform type system: iOS 11 Dynamic Type styles / Material 5 type roles (display, headline, title, body, label) (HIG, MD)
- `weight-hierarchy` - Use font-weight to reinforce hierarchy: Bold headings (600–700), Regular body (400), Medium labels (500) (MD)
- `color-semantic` - Define semantic color tokens (primary, secondary, error, surface, on-surface) not raw hex in components (Material color system)
- `color-dark-mode` - Dark mode uses desaturated / lighter tonal variants, not inverted colors; test contrast separately (HIG, MD)
- `color-accessible-pairs` - Foreground/background pairs must meet 4.5:1 (AA) or 7:1 (AAA); use tools to verify (WCAG, MD)
- `color-not-decorative-only` - Functional color (error red, success green) must include icon/text; avoid color-only meaning (HIG, MD)
- `truncation-strategy` - Prefer wrapping over truncation; when truncating use ellipsis and provide full text via tooltip/expand (Apple HIG)
- `letter-spacing` - Respect default letter-spacing per platform; avoid tight tracking on body text (HIG, MD)
- `number-tabular` - Use tabular/monospaced figures for data columns, prices, and timers to prevent layout shift
- `whitespace-balance` - Use whitespace intentionally to group related items and separate sections; avoid visual clutter (Apple HIG)

### 7. Animation (MEDIUM)

- `duration-timing` - Use 150–300ms for micro-interactions; complex transitions ≤400ms; avoid >500ms (MD)
- `transform-performance` - Use transform/opacity only; avoid animating width/height/top/left
- `loading-states` - Show skeleton or progress indicator when loading exceeds 300ms
- `excessive-motion` - Animate 1-2 key elements per view max
- `easing` - Use ease-out for entering, ease-in for exiting; avoid linear for UI transitions
- `motion-meaning` - Every animation must express a cause-effect relationship, not just be decorative (Apple HIG)
- `state-transition` - State changes (hover / active / expanded / collapsed / modal) should animate smoothly, not snap
- `continuity` - Page/screen transitions should maintain spatial continuity (shared element, directional slide) (Apple HIG)
- `parallax-subtle` - Use parallax sparingly; must respect reduced-motion and not cause disorientation (Apple HIG)
- `spring-physics` - Prefer spring/physics-based curves over linear or cubic-bezier for natural feel (Apple HIG fluid animations)
- `exit-faster-than-enter` - Exit animations shorter than enter (~60–70% of enter duration) to feel responsive (MD motion)
- `stagger-sequence` - Stagger list/grid item entrance by 30–50ms per item; avoid all-at-once or too-slow reveals (MD)
- `shared-element-transition` - Use shared element / hero transitions for visual continuity between screens (MD, HIG)
- `interruptible` - Animations must be interruptible; user tap/gesture cancels in-progress animation immediately (Apple HIG)
- `no-blocking-animation` - Never block user input during an animation; UI must stay interactive (Apple HIG)
- `fade-crossfade` - Use crossfade for content replacement within the same container (MD)
- `scale-feedback` - Subtle scale (0.95–1.05) on press for tappable cards/buttons; restore on release (HIG, MD)
- `gesture-feedback` - Drag, swipe, and pinch must provide real-time visual response tracking the finger (MD Motion)
- `hierarchy-motion` - Use translate/scale direction to express hierarchy: enter from below = deeper, exit upward = back (MD)
- `motion-consistency` - Unify duration/easing tokens globally; all animations share the same rhythm and feel
- `opacity-threshold` - Fading elements should not linger below opacity 0.2; either fade fully or remain visible
- `modal-motion` - Modals/sheets should animate from their trigger source (scale+fade or slide-in) for spatial context (HIG, MD)
- `navigation-direction` - Forward navigation animates left/up; backward animates right/down — keep direction logically consistent (HIG)
- `layout-shift-avoid` - Animations must not cause layout reflow or CLS; use transform for position changes

### 8. Forms & Feedback (MEDIUM)

- `input-labels` - Visible label per input (not placeholder-only)
- `error-placement` - Show error below the related field
- `submit-feedback` - Loading then success/error state on submit
- `required-indicators` - Mark required fields (e.g. asterisk)
- `empty-states` - Helpful message and action when no content
- `toast-dismiss` - Auto-dismiss toasts in 3-5s
- `confirmation-dialogs` - Confirm before destructive actions
- `input-helper-text` - Provide persistent helper text below complex inputs, not just placeholder (Material Design)
- `disabled-states` - Disabled elements use reduced opacity (0.38–0.5) + cursor change + semantic attribute (MD)
- `progressive-disclosure` - Reveal complex options progressively; don't overwhelm users upfront (Apple HIG)
- `inline-validation` - Validate on blur (not keystroke); show error only after user finishes input (MD)
- `input-type-keyboard` - Use semantic input types (email, tel, number) to trigger the correct mobile keyboard (HIG, MD)
- `password-toggle` - Provide show/hide toggle for password fields (MD)
- `autofill-support` - Use autocomplete / textContentType attributes so the system can autofill (HIG, MD)
- `undo-support` - Allow undo for destructive or bulk actions (e.g. "Undo delete" toast) (Apple HIG)
- `success-feedback` - Confirm completed actions with brief visual feedback (checkmark, toast, color flash) (MD)
- `error-recovery` - Error messages must include a clear recovery path (retry, edit, help link) (HIG, MD)
- `multi-step-progress` - Multi-step flows show step indicator or progress bar; allow back navigation (MD)
- `form-autosave` - Long forms should auto-save drafts to prevent data loss on accidental dismissal (Apple HIG)
- `sheet-dismiss-confirm` - Confirm before dismissing a sheet/modal with unsaved changes (Apple HIG)
- `error-clarity` - Error messages must state cause + how to fix (not just "Invalid input") (HIG, MD)
- `field-grouping` - Group related fields logically (fieldset/legend or visual grouping) (MD)
- `read-only-distinction` - Read-only state should be visually and semantically different from disabled (MD)
- `focus-management` - After submit error, auto-focus the first invalid field (WCAG, MD)
- `error-summary` - For multiple errors, show summary at top with anchor links to each field (WCAG)
- `touch-friendly-input` - Mobile input height ≥44px to meet touch target requirements (Apple HIG)
- `destructive-emphasis` - Destructive actions use semantic danger color (red) and are visually separated from primary actions (HIG, MD)
- `toast-accessibility` - Toasts must not steal focus; use aria-live="polite" for screen reader announcement (WCAG)
- `aria-live-errors` - Form errors use aria-live region or role="alert" to notify screen readers (WCAG)
- `contrast-feedback` - Error and success state colors must meet 4.5:1 contrast ratio (WCAG, MD)
- `timeout-feedback` - Request timeout must show clear feedback with retry option (MD)

### 9. Navigation Patterns (HIGH)

- `bottom-nav-limit` - Bottom navigation max 5 items; use labels with icons (Material Design)
- `drawer-usage` - Use drawer/sidebar for secondary navigation, not primary actions (Material Design)
- `back-behavior` - Back navigation must be predictable and consistent; preserve scroll/state (Apple HIG, MD)
- `deep-linking` - All key screens must be reachable via deep link / URL for sharing and notifications (Apple HIG, MD)
- `tab-bar-ios` - iOS: use bottom Tab Bar for top-level navigation (Apple HIG)
- `top-app-bar-android` - Android: use Top App Bar with navigation icon for primary structure (Material Design)
- `nav-label-icon` - Navigation items must have both icon and text label; icon-only nav harms discoverability (MD)
- `nav-state-active` - Current location must be visually highlighted (color, weight, indicator) in navigation (HIG, MD)
- `nav-hierarchy` - Primary nav (tabs/bottom bar) vs secondary nav (drawer/settings) must be clearly separated (MD)
- `modal-escape` - Modals and sheets must offer a clear close/dismiss affordance; swipe-down to dismiss on mobile (Apple HIG)
- `search-accessible` - Search must be easily reachable (top bar or tab); provide recent/suggested queries (MD)
- `breadcrumb-web` - Web: use breadcrumbs for 3+ level deep hierarchies to aid orientation (MD)
- `state-preservation` - Navigating back must restore previous scroll position, filter state, and input (HIG, MD)
- `gesture-nav-support` - Support system gesture navigation (iOS swipe-back, Android predictive back) without conflict (HIG, MD)
- `tab-badge` - Use badges on nav items sparingly to indicate unread/pending; clear after user visits (HIG, MD)
- `overflow-menu` - When actions exceed available space, use overflow/more menu instead of cramming (MD)
- `bottom-nav-top-level` - Bottom nav is for top-level screens only; never nest sub-navigation inside it (MD)
- `adaptive-navigation` - Large screens (≥1024px) prefer sidebar; small screens use bottom/top nav (Material Adaptive)
- `back-stack-integrity` - Never silently reset the navigation stack or unexpectedly jump to home (HIG, MD)
- `navigation-consistency` - Navigation placement must stay the same across all pages; don't change by page type
- `avoid-mixed-patterns` - Don't mix Tab + Sidebar + Bottom Nav at the same hierarchy level
- `modal-vs-navigation` - Modals must not be used for primary navigation flows; they break the user's path (HIG)
- `focus-on-route-change` - After page transition, move focus to main content region for screen reader users (WCAG)
- `persistent-nav` - Core navigation must remain reachable from deep pages; don't hide it entirely in sub-flows (HIG, MD)
- `destructive-nav-separation` - Dangerous actions (delete account, logout) must be visually and spatially separated from normal nav items (HIG, MD)
- `empty-nav-state` - When a nav destination is unavailable, explain why instead of silently hiding it (MD)

### 10. Charts & Data (LOW)

- `chart-type` - Match chart type to data type (trend → line, comparison → bar, proportion → pie/donut)
- `color-guidance` - Use accessible color palettes; avoid red/green only pairs for colorblind users (WCAG, MD)
- `data-table` - Provide table alternative for accessibility; charts alone are not screen-reader friendly (WCAG)
- `pattern-texture` - Supplement color with patterns, textures, or shapes so data is distinguishable without color (WCAG, MD)
- `legend-visible` - Always show legend; position near the chart, not detached below a scroll fold (MD)
- `tooltip-on-interact` - Provide tooltips/data labels on hover (Web) or tap (mobile) showing exact values (HIG, MD)
- `axis-labels` - Label axes with units and readable scale; avoid truncated or rotated labels on mobile
- `responsive-chart` - Charts must reflow or simplify on small screens (e.g. horizontal bar instead of vertical, fewer ticks)
- `empty-data-state` - Show meaningful empty state when no data exists ("No data yet" + guidance), not a blank chart (MD)
- `loading-chart` - Use skeleton or shimmer placeholder while chart data loads; don't show an empty axis frame
- `animation-optional` - Chart entrance animations must respect prefers-reduced-motion; data should be readable immediately (HIG)
- `large-dataset` - For 1000+ data points, aggregate or sample; provide drill-down for detail instead of rendering all (MD)
- `number-formatting` - Use locale-aware formatting for numbers, dates, currencies on axes and labels (HIG, MD)
- `touch-target-chart` - Interactive chart elements (points, segments) must have ≥44pt tap area or expand on touch (Apple HIG)
- `no-pie-overuse` - Avoid pie/donut for >5 categories; switch to bar chart for clarity
- `contrast-data` - Data lines/bars vs background ≥3:1; data text labels ≥4.5:1 (WCAG)
- `legend-interactive` - Legends should be clickable to toggle series visibility (MD)
- `direct-labeling` - For small datasets, label values directly on the chart to reduce eye travel
- `tooltip-keyboard` - Tooltip content must be keyboard-reachable and not rely on hover alone (WCAG)
- `sortable-table` - Data tables must support sorting with aria-sort indicating current sort state (WCAG)
- `axis-readability` - Axis ticks must not be cramped; maintain readable spacing, auto-skip on small screens
- `data-density` - Limit information density per chart to avoid cognitive overload; split into multiple charts if needed
- `trend-emphasis` - Emphasize data trends over decoration; avoid heavy gradients/shadows that obscure the data
- `gridline-subtle` - Grid lines should be low-contrast (e.g. gray-200) so they don't compete with data
- `focusable-elements` - Interactive chart elements (points, bars, slices) must be keyboard-navigable (WCAG)
- `screen-reader-summary` - Provide a text summary or aria-label describing the chart's key insight for screen readers (WCAG)
- `error-state-chart` - Data load failure must show error message with retry action, not a broken/empty chart
- `export-option` - For data-heavy products, offer CSV/image export of chart data
- `drill-down-consistency` - Drill-down interactions must maintain a clear back-path and hierarchy breadcrumb
- `time-scale-clarity` - Time series charts must clearly label time granularity (day/week/month) and allow switching

## How to Use

Search specific domains using the CLI tool below.

---

## Prerequisites

Check if Python is installed:

```bash
python3 --version || python --version
```

If Python is not installed, install it based on user's OS:

**macOS:**
```bash
brew install python3
```

**Ubuntu/Debian:**
```bash
sudo apt update && sudo apt install python3
```

**Windows:**
```powershell
winget install Python.Python.3.12
```

---

## How to Use This Skill

Use this skill when the user requests any of the following:

| Scenario | Trigger Examples | Start From |
|----------|-----------------|------------|
| **New project / page** | "Build a landing page", "Build a dashboard" | Step 1 → Step 2 (design system) |
| **New component** | "Create a pricing card", "Add a modal" | Step 3 (domain search: style, ux) |
| **Choose style / color / font** | "What style fits a fintech app?", "Recommend a color palette" | Step 2 (design system) |
| **Review existing UI** | "Review this page for UX issues", "Check accessibility" | Quick Reference checklist above |
| **Fix a UI bug** | "Button hover is broken", "Layout shifts on load" | Quick Reference → relevant section |
| **Improve / optimize** | "Make this faster", "Improve mobile experience" | Step 3 (domain search: ux, react) |
| **Implement dark mode** | "Add dark mode support" | Step 3 (domain: style "dark mode") |
| **Add charts / data viz** | "Add an analytics dashboard chart" | Step 3 (domain: chart) |
| **Stack best practices** | "React performance tips"、"SwiftUI navigation" | Step 4 (stack search) |

Follow this workflow:

### Step 1: Analyze User Requirements

Extract key information from user request:
- **Product type**: Entertainment (social, video, music, gaming), Tool (scanner, editor, converter), Productivity (task manager, notes, calendar), or hybrid
- **Target audience**: C-end consumer users; consider age group, usage context (commute, leisure, work)
- **Style keywords**: playful, vibrant, minimal, dark mode, content-first, immersive, etc.
- **Stack**: React Native (this project's only tech stack)

### Step 2: Generate Design System (REQUIRED)

**Always start with `--design-system`** to get comprehensive recommendations with reasoning:

```bash
python3 skills/ui-ux-pro-max/scripts/search.py "<product_type> <industry> <keywords>" --design-system [-p "Project Name"]
```

This command:
1. Searches domains in parallel (product, style, color, landing, typography)
2. Applies reasoning rules from `ui-reasoning.csv` to select best matches
3. Returns complete design system: pattern, style, colors, typography, effects
4. Includes anti-patterns to avoid

**Example:**
```bash
python3 skills/ui-ux-pro-max/scripts/search.py "beauty spa wellness service" --design-system -p "Serenity Spa"
```

### Step 2b: Persist Design System (Master + Overrides Pattern)

To save the design system for **hierarchical retrieval across sessions**, add `--persist`:

```bash
python3 skills/ui-ux-pro-max/scripts/search.py "<query>" --design-system --persist -p "Project Name"
```

This creates:
- `design-system/MASTER.md` — Global Source of Truth with all design rules
- `design-system/pages/` — Folder for page-specific overrides

**With page-specific override:**
```bash
python3 skills/ui-ux-pro-max/scripts/search.py "<query>" --design-system --persist -p "Project Name" --page "dashboard"
```

This also creates:
- `design-system/pages/dashboard.md` — Page-specific deviations from Master

**How hierarchical retrieval works:**
1. When building a specific page (e.g., "Checkout"), first check `design-system/pages/checkout.md`
2. If the page file exists, its rules **override** the Master file
3. If not, use `design-system/MASTER.md` exclusively

**Context-aware retrieval prompt:**
```
I am building the [Page Name] page. Please read design-system/MASTER.md.
Also check if design-system/pages/[page-name].md exists.
If the page file exists, prioritize its rules.
If not, use the Master rules exclusively.
Now, generate the code...
```

### Step 3: Supplement with Detailed Searches (as needed)

After getting the design system, use domain searches to get additional details:

```bash
python3 skills/ui-ux-pro-max/scripts/search.py "<keyword>" --domain <domain> [-n <max_results>]
```

**When to use detailed searches:**

| Need | Domain | Example |
|------|--------|---------|
| Product type patterns | `product` | `--domain product "entertainment social"` |
| More style options | `style` | `--domain style "glassmorphism dark"` |
| Color palettes | `color` | `--domain color "entertainment vibrant"` |
| Font pairings | `typography` | `--domain typography "playful modern"` |
| Chart recommendations | `chart` | `--domain chart "real-time dashboard"` |
| UX best practices | `ux` | `--domain ux "animation accessibility"` |
| Alternative fonts | `typography` | `--domain typography "elegant luxury"` |
| Individual Google Fonts | `google-fonts` | `--domain google-fonts "sans serif popular variable"` |
| Landing structure | `landing` | `--domain landing "hero social-proof"` |
| React Native perf | `react` | `--domain react "rerender memo list"` |
| App interface a11y | `web` | `--domain web "accessibilityLabel touch safe-areas"` |
| AI prompt / CSS keywords | `prompt` | `--domain prompt "minimalism"` |

### Step 4: Stack Guidelines (React Native)

Get React Native implementation-specific best practices:

```bash
python3 skills/ui-ux-pro-max/scripts/search.py "<keyword>" --stack react-native
```

---

## Search Reference

### Available Domains

| Domain | Use For | Example Keywords |
|--------|---------|------------------|
| `product` | Product type recommendations | SaaS, e-commerce, portfolio, healthcare, beauty, service |
| `style` | UI styles, colors, effects | glassmorphism, minimalism, dark mode, brutalism |
| `typography` | Font pairings, Google Fonts | elegant, playful, professional, modern |
| `color` | Color palettes by product type | saas, ecommerce, healthcare, beauty, fintech, service |
| `landing` | Page structure, CTA strategies | hero, hero-centric, testimonial, pricing, social-proof |
| `chart` | Chart types, library recommendations | trend, comparison, timeline, funnel, pie |
| `ux` | Best practices, anti-patterns | animation, accessibility, z-index, loading |
| `google-fonts` | Individual Google Fonts lookup | sans serif, monospace, japanese, variable font, popular |
| `react` | React/Next.js performance | waterfall, bundle, suspense, memo, rerender, cache |
| `web` | App interface guidelines (iOS/Android/React Native) | accessibilityLabel, touch targets, safe areas, Dynamic Type |
| `prompt` | AI prompts, CSS keywords | (style name) |

### Available Stacks

| Stack | Focus |
|-------|-------|
| `react-native` | Components, Navigation, Lists |

---

## Example Workflow

**User request:** "Make an AI search homepage."

### Step 1: Analyze Requirements
- Product type: Tool (AI search engine)
- Target audience: C-end users looking for fast, intelligent search
- Style keywords: modern, minimal, content-first, dark mode
- Stack: React Native

### Step 2: Generate Design System (REQUIRED)

```bash
python3 skills/ui-ux-pro-max/scripts/search.py "AI search tool modern minimal" --design-system -p "AI Search"
```

**Output:** Complete design system with pattern, style, colors, typography, effects, and anti-patterns.

### Step 3: Supplement with Detailed Searches (as needed)

```bash
# Get style options for a modern tool product
python3 skills/ui-ux-pro-max/scripts/search.py "minimalism dark mode" --domain style

# Get UX best practices for search interaction and loading
python3 skills/ui-ux-pro-max/scripts/search.py "search loading animation" --domain ux
```

### Step 4: Stack Guidelines

```bash
python3 skills/ui-ux-pro-max/scripts/search.py "list performance navigation" --stack react-native
```

**Then:** Synthesize design system + detailed searches and implement the design.

---

## Output Formats

The `--design-system` flag supports two output formats:

```bash
# ASCII box (default) - best for terminal display
python3 skills/ui-ux-pro-max/scripts/search.py "fintech crypto" --design-system

# Markdown - best for documentation
python3 skills/ui-ux-pro-max/scripts/search.py "fintech crypto" --design-system -f markdown
```

---

## Tips for Better Results

### Query Strategy

- Use **multi-dimensional keywords** — combine product + industry + tone + density: `"entertainment social vibrant content-dense"` not just `"app"`
- Try different keywords for the same need: `"playful neon"` → `"vibrant dark"` → `"content-first minimal"`
- Use `--design-system` first for full recommendations, then `--domain` to deep-dive any dimension you're unsure about
- Always add `--stack react-native` for implementation-specific guidance

### Common Sticking Points

| Problem | What to Do |
|---------|------------|
| Can't decide on style/color | Re-run `--design-system` with different keywords |
| Dark mode contrast issues | Quick Reference §6: `color-dark-mode` + `color-accessible-pairs` |
| Animations feel unnatural | Quick Reference §7: `spring-physics` + `easing` + `exit-faster-than-enter` |
| Form UX is poor | Quick Reference §8: `inline-validation` + `error-clarity` + `focus-management` |
| Navigation feels confusing | Quick Reference §9: `nav-hierarchy` + `bottom-nav-limit` + `back-behavior` |
| Layout breaks on small screens | Quick Reference §5: `mobile-first` + `breakpoint-consistency` |
| Performance / jank | Quick Reference §3: `virtualize-lists` + `main-thread-budget` + `debounce-throttle` |

### Pre-Delivery Checklist

- Run `--domain ux "animation accessibility z-index loading"` as a UX validation pass before implementation
- Run through Quick Reference **§1–§3** (CRITICAL + HIGH) as a final review
- Test on 375px (small phone) and landscape orientation
- Verify behavior with **reduced-motion** enabled and **Dynamic Type** at largest size
- Check dark mode contrast independently (don't assume light mode values work)
- Confirm all touch targets ≥44pt and no content hidden behind safe areas

---

## Common Rules for Professional UI

These are frequently overlooked issues that make UI look unprofessional:
Scope notice: The rules below are for App UI (iOS/Android/React Native/Flutter), not desktop-web interaction patterns.

### Icons & Visual Elements

| Rule | Standard | Avoid | Why It Matters |
|------|----------|--------|----------------|
| **No Emoji as Structural Icons** | Use vector-based icons (e.g., Lucide, react-native-vector-icons, @expo/vector-icons). | Using emojis (🎨 🚀 ⚙️) for navigation, settings, or system controls. | Emojis are font-dependent, inconsistent across platforms, and cannot be controlled via design tokens. |
| **Vector-Only Assets** | Use SVG or platform vector icons that scale cleanly and support theming. | Raster PNG icons that blur or pixelate. | Ensures scalability, crisp rendering, and dark/light mode adaptability. |
| **Stable Interaction States** | Use color, opacity, or elevation transitions for press states without changing layout bounds. | Layout-shifting transforms that move surrounding content or trigger visual jitter. | Prevents unstable interactions and preserves smooth motion/perceived quality on mobile. |
| **Correct Brand Logos** | Use official brand assets and follow their usage guidelines (spacing, color, clear space). | Guessing logo paths, recoloring unofficially, or modifying proportions. | Prevents brand misuse and ensures legal/platform compliance. |
| **Consistent Icon Sizing** | Define icon sizes as design tokens (e.g., icon-sm, icon-md = 24pt, icon-lg). | Mixing arbitrary values like 20pt / 24pt / 28pt randomly. | Maintains rhythm and visual hierarchy across the interface. |
| **Stroke Consistency** | Use a consistent stroke width within the same visual layer (e.g., 1.5px or 2px). | Mixing thick and thin stroke styles arbitrarily. | Inconsistent strokes reduce perceived polish and cohesion. |
| **Filled vs Outline Discipline** | Use one icon style per hierarchy level. | Mixing filled and outline icons at the same hierarchy level. | Maintains semantic clarity and stylistic coherence. |
| **Touch Target Minimum** | Minimum 44×44pt interactive area (use hitSlop if icon is smaller). | Small icons without expanded tap area. | Meets accessibility and platform usability standards. |
| **Icon Alignment** | Align icons to text baseline and maintain consistent padding. | Misaligned icons or inconsistent spacing around them. | Prevents subtle visual imbalance that reduces perceived quality. |
| **Icon Contrast** | Follow WCAG contrast standards: 4.5:1 for small elements, 3:1 minimum for larger UI glyphs. | Low-contrast icons that blend into the background. | Ensures accessibility in both light and dark modes. |


### Interaction (App)

| Rule | Do | Don't |
|------|----|----- |
| **Tap feedback** | Provide clear pressed feedback (ripple/opacity/elevation) within 80-150ms | No visual response on tap |
| **Animation timing** | Keep micro-interactions around 150-300ms with platform-native easing | Instant transitions or slow animations (>500ms) |
| **Accessibility focus** | Ensure screen reader focus order matches visual order and labels are descriptive | Unlabeled controls or confusing focus traversal |
| **Disabled state clarity** | Use disabled semantics (`disabled`/native disabled props), reduced emphasis, and no tap action | Controls that look tappable but do nothing |
| **Touch target minimum** | Keep tap areas >=44x44pt (iOS) or >=48x48dp (Android), expand hit area when icon is smaller | Tiny tap targets or icon-only hit areas without padding |
| **Gesture conflict prevention** | Keep one primary gesture per region and avoid nested tap/drag conflicts | Overlapping gestures causing accidental actions |
| **Semantic native controls** | Prefer native interactive primitives (`Button`, `Pressable`, platform equivalents) with proper accessibility roles | Generic containers used as primary controls without semantics |

### Light/Dark Mode Contrast

| Rule | Do | Don't |
|------|----|----- |
| **Surface readability (light)** | Keep cards/surfaces clearly separated from background with sufficient opacity/elevation | Overly transparent surfaces that blur hierarchy |
| **Text contrast (light)** | Maintain body text contrast >=4.5:1 against light surfaces | Low-contrast gray body text |
| **Text contrast (dark)** | Maintain primary text contrast >=4.5:1 and secondary text >=3:1 on dark surfaces | Dark mode text that blends into background |
| **Border and divider visibility** | Ensure separators are visible in both themes (not just light mode) | Theme-specific borders disappearing in one mode |
| **State contrast parity** | Keep pressed/focused/disabled states equally distinguishable in light and dark themes | Defining interaction states for one theme only |
| **Token-driven theming** | Use semantic color tokens mapped per theme across app surfaces/text/icons | Hardcoded per-screen hex values |
| **Scrim and modal legibility** | Use a modal scrim strong enough to isolate foreground content (typically 40-60% black) | Weak scrim that leaves background visually competing |

### Layout & Spacing

| Rule | Do | Don't |
|------|----|----- |
| **Safe-area compliance** | Respect top/bottom safe areas for all fixed headers, tab bars, and CTA bars | Placing fixed UI under notch, status bar, or gesture area |
| **System bar clearance** | Add spacing for status/navigation bars and gesture home indicator | Let tappable content collide with OS chrome |
| **Consistent content width** | Keep predictable content width per device class (phone/tablet) | Mixing arbitrary widths between screens |
| **8dp spacing rhythm** | Use a consistent 4/8dp spacing system for padding/gaps/section spacing | Random spacing increments with no rhythm |
| **Readable text measure** | Keep long-form text readable on large devices (avoid edge-to-edge paragraphs on tablets) | Full-width long text that hurts readability |
| **Section spacing hierarchy** | Define clear vertical rhythm tiers (e.g., 16/24/32/48) by hierarchy | Similar UI levels with inconsistent spacing |
| **Adaptive gutters by breakpoint** | Increase horizontal insets on larger widths and in landscape | Same narrow gutter on all device sizes/orientations |
| **Scroll and fixed element coexistence** | Add bottom/top content insets so lists are not hidden behind fixed bars | Scroll content obscured by sticky headers/footers |

---

## Pre-Delivery Checklist

Before delivering UI code, verify these items:
Scope notice: This checklist is for App UI (iOS/Android/React Native/Flutter).

### Visual Quality
- [ ] No emojis used as icons (use SVG instead)
- [ ] All icons come from a consistent icon family and style
- [ ] Official brand assets are used with correct proportions and clear space
- [ ] Pressed-state visuals do not shift layout bounds or cause jitter
- [ ] Semantic theme tokens are used consistently (no ad-hoc per-screen hardcoded colors)

### Interaction
- [ ] All tappable elements provide clear pressed feedback (ripple/opacity/elevation)
- [ ] Touch targets meet minimum size (>=44x44pt iOS, >=48x48dp Android)
- [ ] Micro-interaction timing stays in the 150-300ms range with native-feeling easing
- [ ] Disabled states are visually clear and non-interactive
- [ ] Screen reader focus order matches visual order, and interactive labels are descriptive
- [ ] Gesture regions avoid nested/conflicting interactions (tap/drag/back-swipe conflicts)

### Light/Dark Mode
- [ ] Primary text contrast >=4.5:1 in both light and dark mode
- [ ] Secondary text contrast >=3:1 in both light and dark mode
- [ ] Dividers/borders and interaction states are distinguishable in both modes
- [ ] Modal/drawer scrim opacity is strong enough to preserve foreground legibility (typically 40-60% black)
- [ ] Both themes are tested before delivery (not inferred from a single theme)

### Layout
- [ ] Safe areas are respected for headers, tab bars, and bottom CTA bars
- [ ] Scroll content is not hidden behind fixed/sticky bars
- [ ] Verified on small phone, large phone, and tablet (portrait + landscape)
- [ ] Horizontal insets/gutters adapt correctly by device size and orientation
- [ ] 4/8dp spacing rhythm is maintained across component, section, and page levels
- [ ] Long-form text measure remains readable on larger devices (no edge-to-edge paragraphs)

### Accessibility
- [ ] All meaningful images/icons have accessibility labels
- [ ] Form fields have labels, hints, and clear error messages
- [ ] Color is not the only indicator
- [ ] Reduced motion and dynamic text size are supported without layout breakage
- [ ] Accessibility traits/roles/states (selected, disabled, expanded) are announced correctly

Base directory for this skill: file:///home/hasan/.agents/skills/ui-ux-pro-max
Relative paths in this skill (e.g., scripts/, reference/) are relative to this base directory.
Note: file list is sampled.

<skill_files>
<file>/home/hasan/.agents/skills/ui-ux-pro-max/scripts/core.py</file>
<file>/home/hasan/.agents/skills/ui-ux-pro-max/scripts/design_system.py</file>
<file>/home/hasan/.agents/skills/ui-ux-pro-max/scripts/search.py</file>
<file>/home/hasan/.agents/skills/ui-ux-pro-max/data/_sync_all.py</file>
<file>/home/hasan/.agents/skills/ui-ux-pro-max/data/app-interface.csv</file>
<file>/home/hasan/.agents/skills/ui-ux-pro-max/data/charts.csv</file>
<file>/home/hasan/.agents/skills/ui-ux-pro-max/data/colors.csv</file>
<file>/home/hasan/.agents/skills/ui-ux-pro-max/data/design.csv</file>
<file>/home/hasan/.agents/skills/ui-ux-pro-max/data/draft.csv</file>
<file>/home/hasan/.agents/skills/ui-ux-pro-max/data/google-fonts.csv</file>
</skill_files>
</skill_content>
```

**Tool: skill**

**Input:**
```json
{
  "name": "web-design-guidelines"
}
```

**Output:**
```
<skill_content name="web-design-guidelines">
# Skill: web-design-guidelines

# Web Interface Guidelines

Review files for compliance with Web Interface Guidelines.

## How It Works

1. Fetch the latest guidelines from the source URL below
2. Read the specified files (or prompt user for files/pattern)
3. Check against all rules in the fetched guidelines
4. Output findings in the terse `file:line` format

## Guidelines Source

Fetch fresh guidelines before each review:

```
https://raw.githubusercontent.com/vercel-labs/web-interface-guidelines/main/command.md
```

Use WebFetch to retrieve the latest rules. The fetched content contains all the rules and output format instructions.

## Usage

When a user provides a file or pattern argument:
1. Fetch guidelines from the source URL above
2. Read the specified files
3. Apply all rules from the fetched guidelines
4. Output findings using the format specified in the guidelines

If no files specified, ask the user which files to review.

Base directory for this skill: file:///home/hasan/.agents/skills/web-design-guidelines
Relative paths in this skill (e.g., scripts/, reference/) are relative to this base directory.
Note: file list is sampled.

<skill_files>

</skill_files>
</skill_content>
```

---

## Assistant (Plan · Kimi K2.6 · 178.7s)

_Thinking:_

The skills have been loaded. Now I need to spawn multiple @explore subagents to analyze the frontend thoroughly. Since I'm in plan mode, I should only read and analyze, not make changes.

Let me spawn several explore subagents in parallel:
1. One to analyze the app/ directory structure, especially the landing page and key routes
2. One to analyze components/ and lib/ for UI patterns, theme, and design tokens
3. One to analyze the public/ assets and overall visual assets
4. I'll also try to fetch localhost:3000 if it's running

Let me create focused prompts for each subagent.

**Tool: task**

**Input:**
```json
{
  "description": "Explore app directory structure",
  "prompt": "You are an explore subagent. Please thoroughly analyze the frontend application structure at /home/hasan/code2/atom-learn/frontend/app/.\n\nFocus on:\n1. What pages/routes exist (especially the landing page / homepage)\n2. The layout files (layout.tsx, any root layout)\n3. Key page files like page.tsx, any route groups\n4. The overall routing structure\n5. How navigation works\n6. Any global styles or CSS files\n7. The tailwind config or global CSS\n\nRead all important files fully. Return a comprehensive summary of:\n- All routes/pages found\n- The landing page code and structure\n- Layout wrappers and shared UI\n- Global styling approach\n- Any design system or theme tokens\n- Navigation patterns used\n\nBe very thorough - read file contents, not just directory listings.",
  "subagent_type": "explore"
}
```

**Output:**
```
task_id: ses_1dd54d0a4ffeHuAdzfhyLxcZxm (for resuming to continue this task if needed)

<task_result>
Here is a comprehensive analysis of the frontend application structure at `/home/hasan/code2/atom-learn/frontend/app/`.

---

## 1. All Routes / Pages Found

The app uses the Next.js App Router with route groups, dynamic segments, and nested layouts.

### Public Routes (no sidebar)
| Route | File | Purpose |
|-------|------|---------|
| `/` | `app/page.tsx` | Landing / homepage |
| `/sign-in` | `app/(auth)/sign-in/page.tsx` | Login (email + GitHub + Google) |
| `/sign-up` | `app/(auth)/sign-up/page.tsx` | Registration |
| `/register` | `app/(auth)/register/page.tsx` | Post-sign-up profile completion (role selection) |
| `/onboarding` | `app/onboarding/page.tsx` | Multi-step onboarding wizard (background, goals, style, assessment) |

### Student Dashboard (`/student/*`)
Wrapped by `app/student/layout.tsx` (sidebar + mobile bottom nav).

| Route | Purpose |
|-------|---------|
| `/student` | Dashboard (stats, progress, learning path, badges) |
| `/student/courses` | Browse all courses with search/filter |
| `/student/courses/[id]` | Course detail |
| `/student/courses/[id]/lessons/[lessonId]` | Lesson viewer |
| `/student/courses/[id]/assessment` | Module assessment |
| `/student/content` | AI Content Studio (select lesson → generate flashcards/exercises/quiz) |
| `/student/content/flashcards` | Flashcards tool |
| `/student/content/exercises` | Practice exercises tool |
| `/student/podcasts` | Podcast list |
| `/student/podcasts/[id]` | Podcast player |
| `/student/tutor` | AI Tutor (RAG-powered chat) |
| `/student/talk` | Voice Tutor (Vapi real-time voice + transcript) |
| `/student/profile` | Edit preferences (language, learning style, goals) + XP/badges |

### Instructor Dashboard (`/instructor/*`)
Wrapped by `app/instructor/layout.tsx`.

| Route | Purpose |
|-------|---------|
| `/instructor` | Class overview (stats, student table, AI insights, risk predictions) |
| `/instructor/students` | Student list |
| `/instructor/students/[id]` | Individual student detail |
| `/instructor/groups` | Study groups |

### Admin Dashboard (`/admin/*`)
Wrapped by `app/admin/layout.tsx`.

| Route | Purpose |
|-------|---------|
| `/admin` | Platform analytics (enrollments, active users, completion rate, AI narrative) |
| `/admin/courses` | Course management (search, filter, inline edit) |

### API Routes
| Route | Purpose |
|-------|---------|
| `/api/auth/[...all]` | better-auth catch-all handler |
| `/api/auth/sync-role` | Internal role lookup for middleware |
| `/api/courses` | Prisma course list endpoint |

---

## 2. Layout Files & Shared UI

### Root Layout (`app/layout.tsx`)
- **Fonts**: Uses Next.js `next/font/google` with:
  - `Outfit` (heading font, variable `--font-heading`)
  - `Raleway` (sans font, variable `--font-sans`)
  - `Geist_Mono` (mono font, variable `--font-mono`)
- **Global wrappers**:
  - `<Navigation />` (top nav bar, shown on every page)
  - `<Toaster richColors position="bottom-right" theme="dark" />` (Sonner toast notifications)
  - `<Suspense fallback={<Loading />}>` with a full-screen spinner overlay
- **Body styling**: Hardcoded `bg-[#101113] text-white` (dark theme)

### Role-Based Dashboard Layouts
All three dashboard layouts (`student`, `instructor`, `admin`) are nearly identical in structure:

- **Fixed left sidebar** (`w-64`, `bg-[#0c0d0f]`, `border-r border-white/[0.06]`) containing:
  - Logo link back to home (`atomlearn` with emerald accent)
  - Navigation links with active state (`bg-white/[0.08]`, white text)
  - User avatar + name + role label + logout button
- **Mobile bottom nav** (`md:hidden`, fixed bottom, `bg-[#0c0d0f]/95 backdrop-blur-md`)
- **Main content area** (`md:ml-64`, centered `max-w-6xl`)

Each layout defines its own link array:
- **Student**: Dashboard, Courses, Content Studio, Podcasts, AI Tutor, Voice Tutor, Profile
- **Instructor**: Overview, Students, Study Groups
- **Admin**: Analytics, Manage Courses

### Auth Layout (`app/(auth)/layout.tsx`)
- Split-screen: left form area (centered, `max-w-md`), right side decorative panel (hidden on mobile)
- Right panel shows an AI agent illustration (`/agentPic.avif`) and tagline
- Background: `#101113` with a blurred radial glow

---

## 3. Landing Page Code & Structure (`/`)

The homepage (`app/page.tsx`) is a simple composition of six section components:

```tsx
<main>
  <Hero />
  <Companies />
  <Banner />
  <Features />
  <Contact />
  <Footer />
</main>
```

### Hero (`components/Hero.tsx`)
- Two-column layout (text left, image right)
- **Motion**: Staggered entrance animations using `motion/react` (blur + fade + slide up)
- "Now Available" pill badge with emerald ping dot
- Headline: "Learning that adapts to every student."
- CTA buttons: "Start Learning Free" (white bg) and "See How It Works" (outline)
- Right side: Dashboard screenshot image (`/homepage-manifesto.avif`) with top-edge glow and bottom fade
- Floating stat badges ("Active Learners 12,400+", "Completion Rate 87%")

### Companies (`components/Companies.tsx`)
- Infinite marquee of company logos (fetched from `simple-icons` CDN via SVG)
- CSS animation `animate-[marquee_30s_linear_infinite]`
- Fade edges via gradient overlays

### Banner (`components/Banner.tsx`)
- Full-width rounded card with animated gradient background (`Grainient` shader component)
- Floating spaceman image (`/spaceman.png`) with gentle hover animation
- CTA: "Start Building"

### Features (`components/Features.tsx`)
- **Scroll-driven animation**: Uses `useScroll` + `useTransform` from `motion/react`
- Sticky split-screen: image left, text right
- 4 features with opacity/y transitions tied to scroll progress
- Vertical progress line with emerald scrubber dot on the right

### Contact (`components/Contact.tsx`)
- Email capture form + contact links
- Background pattern overlay (`/square-pattern.png`)

### Footer (`components/Footer.tsx`)
- Minimal footer with social links
- Large `TextHoverEffect` component displaying "AGENTS"

---

## 4. Global Styling Approach

### Tailwind v4 (CSS-based config)
There is **no `tailwind.config.ts` file**. Tailwind v4 is configured entirely in CSS:

**PostCSS** (`postcss.config.mjs`):
```js
plugins: { "@tailwindcss/postcss": {} }
```

**Global CSS** (`app/globals.css`):
- `@import "tailwindcss"`
- `@import "tw-animate-css"`
- `@import "shadcn/tailwind.css"`
- Custom `@theme inline` block maps CSS variables to Tailwind theme keys (colors, fonts, radius)

### Theme Tokens (CSS Variables)
The file defines a full OKLCH-based design system:

**Light mode** (`:root`):
- `--background`: white
- `--foreground`: near-black
- `--primary`: dark gray
- Standard shadcn tokens: card, popover, muted, accent, destructive, border, ring, sidebar, chart-1...5

**Dark mode** (`.dark`):
- Inverted palette with `--background` as dark gray

**Custom `@theme inline` mappings**:
- `--font-sans`, `--font-heading`
- All color tokens mapped to `bg-*`, `text-*`, etc.
- Radius tokens: `--radius-sm` through `--radius-4xl`

### Base Layer
```css
@layer base {
  * { @apply border-border outline-ring/50; }
  body { @apply bg-background text-foreground; }
  button:not(:disabled), [role="button"]:not(:disabled) { cursor: pointer; }
  html { @apply font-sans; }
}
```

### Hardcoded Dark Theme
Despite having CSS variables for both light and dark, the app **hardcodes dark mode**:
- Root layout: `body className="bg-[#101113] text-white"`
- Dashboard layouts: `bg-[#101113]` or `bg-[#0c0d0f]`
- Most components use explicit `text-white/40`, `border-white/[0.06]`, `bg-white/[0.02]` patterns rather than semantic tokens

### Custom Animations
- `@keyframes marquee` for the logo scroll
- `.perspective-1000` and `.backface-hidden` utilities for flashcard flips

---

## 5. Design System & Theme Tokens

### Color Palette (de facto from usage)
| Token | Value | Usage |
|-------|-------|-------|
| Background (main) | `#101113` | Root body, student dashboard |
| Background (sidebar) | `#0c0d0f` | Sidebar panels, instructor/admin bg |
| Primary accent | `emerald-400` / `emerald-500` | Active nav, badges, CTAs, progress |
| Secondary accent | `violet-400` / `violet-500` | AI features, instructor insights, tutor |
| Tertiary accent | `cyan-400` / `cyan-500` | Gradients with emerald |
| Warning | `amber-400` | Medium risk, drafts |
| Danger | `red-400` | High risk, errors, destructive |
| Text primary | `white` | Headings |
| Text secondary | `white/70` | Active nav text |
| Text muted | `white/40` | Descriptions, labels |
| Text subtle | `white/25` | Metadata, timestamps |
| Border | `white/[0.06]` | Cards, dividers |
| Border hover | `white/[0.12]` | Hover states |
| Surface card | `white/[0.02]` | Card backgrounds |

### Typography
- **Headings**: `font-heading` (Outfit variable)
- **Body**: `font-sans` (Raleway variable)
- **Mono**: `font-mono` (Geist Mono) — used for feature numbers
- **Tracking**: Generous letter-spacing on labels (`tracking-[0.2em]`, `tracking-widest`)

### Radius
- `--radius: 0` (sharp by default in shadcn config)
- Components override with explicit `rounded-xl`, `rounded-2xl`, `rounded-full`

### shadcn/ui Configuration (`components.json`)
- **Style**: `radix-maia`
- **Base color**: `neutral`
- **CSS variables**: enabled
- **Icon library**: `phosphor` (Phosphor Icons)
- **Registries**: magicui, react-bits, aceternity

---

## 6. Navigation Patterns

### Top Navigation (`components/Navigation.tsx`)
- Fixed top bar with `backdrop-blur-md` and `bg-[#101113]/80`
- Logo links to role-appropriate dashboard (`/student`, `/instructor`, `/admin`, or `/`)
- **Role-based links** (desktop only, hidden on dashboard routes):
  - Student: My Courses, Content Studio, Features dropdown (Voice Tutor, Podcasts)
  - Instructor: Overview, Students, Groups
  - Admin: Dashboard, Courses
- **Auth state**: Sign In button (white, rounded-full) or Sign Out button
- **Features dropdown**: Click-outside-to-close, animated fade-in/slide-down

### Sidebar Navigation (Dashboard Layouts)
- Fixed left sidebar on desktop (`md:flex`)
- Active state: `bg-white/[0.08] font-medium text-white` with filled icon
- Inactive state: `text-white/40 hover:bg-white/[0.04]`
- Grouped under uppercase section labels (`Learning`, `Instructor`, `Admin`)
- Bottom section: user avatar, name, role badge, logout button

### Mobile Navigation
- Fixed bottom bar (`md:hidden`) with icon + label for each link
- Active: `text-emerald-400` with filled icon
- Inactive: `text-white/30`

---

## 7. Key Architectural Observations

1. **No middleware route guards**: The AGENTS.md notes that auth checks are client-side or page-level; middleware does not protect `/admin` or `/instructor`.
2. **better-auth integration**: Auth is handled via `@/lib/auth-client` with email/password + GitHub + Google OAuth.
3. **Role-based routing**: After sign-in, users are routed based on `UserProfile.role` (`STUDENT` → `/student`, `INSTRUCTOR` → `/instructor`, `ADMIN` → `/admin`).
4. **Client-heavy**: Almost all pages are `"use client"` with data fetching in `useEffect` via a typed API client (`@/lib/api`).
5. **Animation-first**: Heavy use of `motion/react` (Framer Motion successor) for page transitions, scroll-driven features, and entrance animations.
6. **Tailwind v4**: Fully CSS-configured, no JS config file. The project imports `tailwindcss` directly in CSS.
</task_result>
```

**Tool: task**

**Input:**
```json
{
  "description": "Explore components and UI patterns",
  "prompt": "You are an explore subagent. Please thoroughly analyze the UI components and design patterns at /home/hasan/code2/atom-learn/frontend/.\n\nFocus on:\n1. components/ directory - what components exist, especially in components/ui/ (shadcn components) and components/lms/\n2. lib/ directory - utility files, API client, types, any design tokens\n3. hooks/ directory - custom hooks\n4. package.json - what UI libraries are installed (shadcn, tailwind version, animation libs, icon libs, etc.)\n5. Any global CSS, tailwind config, or theme files\n6. How dark mode is handled (or hardcoded dark theme)\n7. Typography, color, spacing patterns used across components\n8. Animation and motion usage\n9. Icon usage patterns\n\nRead the actual component code. Return a comprehensive summary of:\n- Component inventory (shadcn components, custom LMS components)\n- Design system patterns (colors, spacing, typography)\n- Animation/motion patterns\n- How components are composed\n- Any repeating UI patterns or anti-patterns\n- Styling conventions (Tailwind classes, CSS variables, etc.)\n\nBe very thorough - read file contents.",
  "subagent_type": "explore"
}
```

**Output:**
```
task_id: ses_1dd54c4e6ffeNYCE6SHuIoMyOU (for resuming to continue this task if needed)

<task_result>
Here is the comprehensive analysis of the UI components and design patterns in `/home/hasan/code2/atom-learn/frontend/`.

---

## 1. Technology Stack & Configuration

### Package.json Key Dependencies
- **Framework**: Next.js 16.1.7 with React 19.2.4
- **Styling**: Tailwind CSS v4.2.1 (`@tailwindcss/postcss`), `tw-animate-css`
- **UI System**: shadcn/ui v4.7.0 with `radix-ui` primitives, `class-variance-authority` (CVA)
- **Animation**: `motion` (v12.38.0) — the successor to Framer Motion
- **Icons**: `@phosphor-icons/react` v2.1.10 (configured as the shadcn icon library)
- **Theme**: `next-themes` v0.4.6 (installed but dark theme is effectively hardcoded)
- **Fonts**: Google Fonts via `next/font` — **Raleway** (sans), **Outfit** (heading), **Geist Mono** (mono)
- **Other**: `ogl` (WebGL), `sonner` (toasts), `jspdf`

### Tailwind v4 Configuration
- No traditional `tailwind.config.ts`. Uses the new Tailwind v4 CSS-first approach in `app/globals.css`:
  - `@import "tailwindcss"`
  - `@theme inline` block maps CSS variables to Tailwind theme keys
  - `@custom-variant dark (&:is(.dark *))`
- PostCSS config uses `@tailwindcss/postcss` plugin

---

## 2. Component Inventory

### A. shadcn/ui Components (`components/ui/`)
Located at `components/ui/`. These are custom-styled Radix primitives using the **radix-maia** style (from components.json).

| Component | Source | Key Patterns |
|-----------|--------|--------------|
| `button.tsx` | Radix Slot + CVA | 7 variants: default, outline, secondary, ghost, destructive, link. 7 sizes including icon variants. `rounded-4xl`, `focus-visible:ring-[3px]`, `active:translate-y-px` |
| `card.tsx` | Custom divs | `rounded-2xl`, `ring-1 ring-foreground/10`, `bg-card`. Subcomponents: Header, Title, Description, Action, Content, Footer. Supports `size="sm"` |
| `input.tsx` | Native input | `rounded-4xl`, `border-input`, `bg-input/30`, `focus-visible:ring-[3px]` |
| `textarea.tsx` | Native textarea | `rounded-xl`, `field-sizing-content`, `resize-none` |
| `progress.tsx` | Radix Progress | `rounded-4xl`, `h-3`, `bg-muted`. Indicator uses CSS transform `translateX` |
| `select.tsx` | Radix Select | Full composite with Portal, scroll buttons, check icons. `rounded-4xl` trigger, `rounded-2xl` content with shadow-2xl |
| `slider.tsx` | Radix Slider | `rounded-4xl` track, white thumb with `hover:ring-4` |
| `sonner.tsx` | Sonner lib | Toast wrapper that reads `next-themes` theme. CSS variables mapped to popover colors |
| `light-rays.tsx` | Custom (Magic UI style) | Framer Motion animated light rays with random generation, radial gradients, `mix-blend-screen` |
| `text-hover-effect.tsx` | Custom (Aceternity style) | SVG text mask with gradient reveal on hover, `strokeDashoffset` animation |

### B. Custom LMS Components (`components/lms/`)
Exported via `components/lms/index.ts`. These are the application's domain-specific UI pieces.

| Component | Purpose | Motion |
|-----------|---------|--------|
| `ProgressRing` | SVG circular progress with gradient stroke | `motion.circle` animates `strokeDashoffset` over 1.2s. Percent text scales in |
| `XPBar` | Level progress bar with shimmer | `motion.div` width animation + infinite shimmer translateX |
| `BadgeCard` | Gamification badge display | `motion.div` staggered fade-up. Gradient icon containers |
| `AvailableBadges` | Claimable badges list | Same pattern as BadgeCard with claim buttons |
| `RiskBadge` | Risk level indicator (LOW/MEDIUM/HIGH) | Static, no motion. Color-coded: emerald/amber/red |
| `StatCard` | Dashboard metric cards | `motion.div` fade-up + scale-in for value |
| `DataCard` | Generic titled container card | `motion.div` fade-up with staggered delay |
| `LessonCard` | Lesson list item with status | `motion.button` fade-up. Status icons: completed (emerald), in-progress (cyan), not-started (white/20) |
| `ModuleCard` | Module accordion trigger | `motion.button` slide-in from left. Progress bar width animation |
| `ChatBubble` | AI tutor chat message | `motion.div` fade-up. User messages right-aligned, assistant left. Streaming cursor blink |

### C. Other Notable Components
- `Navigation.tsx` — Top nav with role-based links, dropdown menu with `animate-in fade-in slide-in-from-top-1`
- `Hero.tsx` — Landing hero with staggered `motion.div` blur-to-focus animations
- `Grainient.tsx` — WebGL OGL shader background with animated noise/gradient
- `VapiButton.tsx` — Voice call button with pulse rings, volume visualizer bars, mute toggle
- `Footer.tsx` — Uses `TextHoverEffect` with `automatic` animation
- `podcast/*` — Audio player, card, generate form, transcript viewer

---

## 3. Design System Patterns

### A. Colors (Hardcoded Dark Theme)

The app is **effectively hardcoded dark**. Despite `next-themes` being installed:
- `app/layout.tsx` sets `<body className="bg-[#101113] text-white">`
- `Toaster` is forced `theme="dark"`
- Dashboard layouts use `bg-[#101113]` (student) and `bg-[#0c0d0f]` (instructor/admin)

**Primary background hierarchy**:
| Token | Hex | Usage |
|-------|-----|-------|
| Page bg | `#101113` | Main page background |
| Sidebar bg | `#0c0d0f` | Side navigation |
| Card bg | `white/[0.02]` | Cards and containers |
| Hover bg | `white/[0.04]` | Card/list hover states |
| Active bg | `white/[0.08]` | Active nav items |

**Semantic accent colors** (consistent across LMS and pages):
| Purpose | Color |
|---------|-------|
| Primary action / success | `emerald-400`, `emerald-500` |
| Progress / active | `cyan-400`, `cyan-500` |
| Warning / medium risk | `amber-400`, `amber-500` |
| Error / high risk | `red-400`, `red-500` |
| AI / tutor / insights | `violet-400`, `violet-500`, `purple-500` |
| XP / level | `amber-500` to `orange-400` gradient |

### B. Borders
Extremely consistent border treatment:
- Default card border: `border-white/[0.06]`
- Hover border: `border-white/[0.12]`
- Active/selected border: `border-emerald-500/30` or `border-white/[0.12] ring-1`
- Divider borders: `border-white/[0.06]` (used in sidebars, lists)

### C. Border Radius
| Token | Value | Usage |
|-------|-------|-------|
| `rounded-4xl` | pill shape | Buttons, inputs, progress bars, slider thumbs |
| `rounded-2xl` | 16px | Cards, dropdowns, modals |
| `rounded-xl` | 12px | Smaller cards, containers, inner panels |
| `rounded-lg` | 8px | List items, nav links, badges |
| `rounded-md` | 6px | Small badges, tags |
| `rounded-full` | 50% | Avatars, status dots, pills |

### D. Typography
- **Headings**: `font-heading` (Outfit), bold weight, tight tracking (`tracking-tight`)
  - Dashboard titles: `text-2xl font-bold`
  - Section titles: `text-lg font-semibold`
  - Card titles: `text-base font-medium`
- **Body**: `font-sans` (Raleway)
  - Primary text: `text-sm`
  - Secondary/meta: `text-xs`, `text-[11px]`, `text-[10px]`
  - Uppercase labels: `text-[10px] font-semibold tracking-widest uppercase`
- **Opacity scale for text**:
  - Primary: `text-white`
  - Secondary: `text-white/80`
  - Muted: `text-white/50`, `text-white/40`
  - Very muted: `text-white/30`, `text-white/25`, `text-white/20`

### E. Spacing
- Cards/panels: `p-4`, `p-5`, `p-6`
- Internal gaps: `gap-3`, `gap-4`
- Section spacing: `space-y-6`, `space-y-4`
- Dashboard grid: `grid-cols-2 lg:grid-cols-4` for stats, `lg:grid-cols-3` for main layout

---

## 4. Animation & Motion Patterns

### Library: `motion/react` (Framer Motion successor)

### A. Entrance Animations (Staggered)
Nearly every page and component uses the same entrance pattern:
```tsx
<motion.div
  initial={{ opacity: 0, y: 16 }}
  animate={{ opacity: 1, y: 0 }}
  transition={{ delay: index * 0.08, duration: 0.4 }}
>
```
- **Stagger delay**: `index * 0.08` is the most common multiplier
- **Direction**: `y: 16` or `y: 12` for cards, `x: -12` for module cards, `y: -12` for headers
- **Scale entrances**: `scale: 0.95` to `scale: 1` for badges

### B. Blur-to-Focus (Landing Page)
Hero section uses a sophisticated blur reveal:
```tsx
initial={{ opacity: 0, y: 24, filter: "blur(8px)" }}
animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
transition={{ duration: 0.8, delay: 0.12, ease: "easeOut" }}
```
Staggered delays: 0s, 0.12s, 0.28s, 0.42s, 0.5s, 0.9s, 1.1s

### C. Progress Animations
- **ProgressRing**: SVG `strokeDashoffset` animated over 1.2s
- **XPBar**: Width animation over 1s + infinite shimmer `x: [0, 200]`
- **Module progress bars**: Width animation with `delay: index * 0.06 + 0.2`

### D. Interactive Micro-animations
- Buttons: `active:translate-y-px`, `group-hover:translate-x-1` on arrows
- `AnimatePresence` used in:
  - VapiButton (pulse rings, controls)
  - Onboarding page (step transitions)
  - Dropdown menus
- **Spring physics**: Used in onboarding result icon: `type: "spring", stiffness: 200`

### E. Loading States
- Global loading: `Spinner` icon with `animate-spin`, `bg-[#101113]/80 backdrop-blur-sm`
- Inline loading: `Spinner size={32} className="animate-spin text-emerald-400"`
- Skeleton pattern: Not used. Instead, full-page spinners or blur-to-focus reveals.

---

## 5. Icon Usage Patterns

### Library: `@phosphor-icons/react`

### Icon Conventions
- **Size hierarchy**:
  - Nav icons: `size={18}` or `size={20}`
  - Card/list icons: `size={16}`
  - Inline/meta: `size={12}`, `size={11}`
  - Large feature icons: `size={28}`, `size={36}`
- **Weight**: Dynamic based on state:
  - Active/filled: `weight="fill"`
  - Inactive: `weight="regular"` (or omitted)
- **Color**: Icons inherit from parent text color or get explicit Tailwind colors (`text-emerald-400`, etc.)

### Common Icon-to-Meaning Mapping
| Icon | Meaning |
|------|---------|
| `House` / `BookOpen` | Dashboard / Courses |
| `ChatsCircle` / `Robot` | AI Tutor |
| `Microphone` / `Waveform` | Voice / Podcast |
| `GraduationCap` | Brand logo accent |
| `CheckCircle` | Completed status |
| `Circle` + dot | In-progress status |
| `Lock` | Locked module |
| `Fire` | Streak / Hot |
| `Trophy` / `Star` / `Medal` | Badges |
| `Warning` / `Info` | Risk levels |
| `Spinner` | Loading (with `animate-spin`) |
| `ArrowRight` | CTA / navigation |
| `Clock` | Duration / time |

---

## 6. Component Composition Patterns

### A. Card Composition
The `DataCard` component is the primary composition pattern:
```tsx
<DataCard title="Your Progress" icon={<BookOpen size={16} />} action={<Button />} index={0}>
  <ProgressRing />
  <XPBar />
</DataCard>
```
- `index` prop drives staggered animation delay
- `action` prop for top-right buttons
- `icon` prop for consistent icon containers (`h-7 w-7 rounded-lg bg-white/[0.06]`)

### B. Status Badge Pattern
Consistent 4-state pattern across LessonCard, ModuleCard, RiskBadge:
1. **Completed**: emerald color, `CheckCircle` icon, sometimes `line-through` text
2. **Active/In Progress**: cyan color, filled dot or ring highlight
3. **Default/Upcoming**: `white/20` or `white/40`, hollow circle
4. **Locked**: `white/20`, `Lock` icon, `opacity-50`, `cursor-not-allowed`

### C. Gradient Containers
Icon containers consistently use subtle gradients:
```tsx
<div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-violet-500/20 to-purple-500/20 text-violet-400">
  <Icon size={20} weight="fill" />
</div>
```
This pattern appears in: ChatBubble avatars, BadgeCard icons, Tutor header, Onboarding step icons.

### D. Sidebar Layout Pattern
Three role-based sidebars (`student`, `instructor`, `admin` layouts) are nearly identical:
- Fixed `w-64` sidebar on desktop, bottom nav on mobile
- `bg-[#0c0d0f]`, `border-r border-white/[0.06]`
- Active link: `bg-white/[0.08] font-medium text-white`
- Inactive link: `text-white/40 hover:bg-white/[0.04] hover:text-white/70`
- User footer with avatar fallback gradient + logout

---

## 7. Styling Conventions

### A. Tailwind Class Patterns
1. **Opacity fractions over hex**: `white/[0.06]` instead of `#ffffff10`
2. **Arbitrary values for precise sizing**: `text-[11px]`, `text-[10px]`, `h-[18px]`
3. **Group modifiers**: `group-hover:translate-x-1`, `group-data-[size=sm]/card:px-4`
4. **Container queries**: `@container/card-header` in CardHeader
5. **Has selectors**: `has-[>img:first-child]:pt-0`, `has-data-[slot=card-action]:grid-cols-[1fr_auto]`

### B. CSS Variables / oklch
`globals.css` defines CSS variables in oklch format for both light and dark modes:
- Light: `--background: oklch(1 0 0)` (white)
- Dark: `--background: oklch(0.145 0 0)` (near black)
However, the app overrides these with hardcoded hex values (`#101113`, `#0c0d0f`).

### C. shadcn Token Mapping
The `@theme inline` block maps shadcn tokens:
- `--color-card`, `--color-primary`, `--color-muted`, etc.
- Radius tokens: `--radius-sm`, `--radius-md`, `--radius-lg` (base `--radius: 0` means effectively no radius by default, but components override with `rounded-2xl`, `rounded-4xl`)

---

## 8. Repeating UI Patterns & Anti-Patterns

### A. Strong Patterns (Consistently Applied)
1. **Staggered entrance animations** on every list/grid
2. **White-opacity hierarchy** for depth without introducing new colors
3. **Gradient icon containers** for feature/emphasis items
4. **Pill-shaped inputs/buttons** (`rounded-4xl`) vs **rounded cards** (`rounded-2xl`)
5. **Error state pattern**: `Warning` icon + `text-white/50` message + retry button
6. **Loading state pattern**: Centered `Spinner` with `text-emerald-400`
7. **Card hover pattern**: `hover:border-white/[0.12] hover:bg-white/[0.04]`

### B. Anti-Patterns / Inconsistencies
1. **Mixed input styling**: Some pages use the shadcn `Input` component (`rounded-4xl`), while others use raw `<input>` elements with `rounded-xl` (e.g., tutor chat input, courses search). The raw inputs duplicate styling logic.
2. **Select inconsistency**: Tutor page uses a native `<select>` instead of the shadcn `Select` component.
3. **Image component inconsistency**: Some places use Next.js `Image`, others use raw `<img>` (e.g., `session.user.image` in sidebars).
4. **Hardcoded dark theme**: CSS variables support dark mode, but the body has a hardcoded `bg-[#101113]` and the Toaster is locked to `theme="dark"`. The `ThemeProvider` with hotkey "D" exists but is largely non-functional because no elements use the CSS variable backgrounds in practice.
5. **Duplicated layout code**: Student, Instructor, and Admin layouts are ~90% identical copy-paste. They could be a single `DashboardLayout` component with config props.
6. **Inline styles for backgrounds**: The Grainient and LightRays components use inline `style` props with CSS custom properties rather than Tailwind utilities.

### C. Accessibility Notes
- `aria-invalid` patterns are well-implemented in shadcn inputs
- Focus rings use `focus-visible:ring-[3px]` consistently
- `aria-expanded` used on Button variants
- No visible focus management for modal/dialog patterns (no Dialog component present)

---

## 9. Summary Table

| Category | Details |
|----------|---------|
| **Framework** | Next.js 16 + React 19 + TypeScript |
| **Styling** | Tailwind CSS v4 (CSS-first config) |
| **UI Kit** | shadcn/ui (radix-maia style) + custom LMS components |
| **Animation** | `motion/react` (Framer Motion v12) |
| **Icons** | Phosphor Icons (React) |
| **Theme** | Hardcoded dark (`#101113`, `#0c0d0f`) |
| **Typography** | Outfit (headings), Raleway (body), Geist Mono |
| **Radius** | `4xl` for interactive, `2xl` for cards, `lg` for items |
| **Borders** | `white/[0.06]` default, `[0.12]` hover, `[0.08]` active |
| **Color accents** | Emerald (success), Cyan (active), Violet (AI), Amber (warning), Red (error) |
| **Motion pattern** | `initial={{opacity:0, y:16}}` + stagger `index*0.08` |
| **Data fetching** | Custom `api.ts` wrapper around fetch with typed endpoints |
</task_result>
```

**Tool: task**

**Input:**
```json
{
  "description": "Explore public assets and branding",
  "prompt": "You are an explore subagent. Please analyze the visual assets and branding at /home/hasan/code2/atom-learn/frontend/.\n\nFocus on:\n1. public/ directory - images, logos, fonts, favicons, etc.\n2. Any font imports or configurations\n3. Any manifest, metadata, or SEO config in layout files\n4. The overall branding approach based on assets and code\n5. Check next.config.mjs for any image/domain configs\n\nReturn a summary of:\n- What visual assets exist\n- Branding elements used\n- Font strategy\n- Image usage patterns\n\nBe thorough.",
  "subagent_type": "explore"
}
```

**Output:**
```
task_id: ses_1dd54bcc2ffe9miHmyVJD936b9 (for resuming to continue this task if needed)

<task_result>
## Visual Assets & Branding Analysis — `/home/hasan/code2/atom-learn/frontend/`

### 1. Visual Assets in `public/`

The `public/` directory contains **35 files** (no subdirectories). The asset mix is:

| Category | Files | Notes |
|----------|-------|-------|
| **Images (AVIF)** | `agentPic.avif`, `continous linear.avif`, `design more then code.avif`, `graph.avif`, `Graphs.avif`, `graphsDotted.avif`, `homepage-manifesto.avif`, `linear agents.avif`, `props.avif`, `selfDrivingSaaS.avif`, `team lines.avif`, `track.avif` | Modern AVIF format; used for feature illustrations and hero imagery |
| **Images (PNG)** | `hero-bg.png`, `blue grid.png`, `crypto box.png`, `gemini-landing.png`, `Man bald.png`, `pencils.png`, `phone in hand.png`, `purple Waves.png`, `sea.png`, `spaceman.png`, `square-pattern.png` | Used for backgrounds, decorative elements, and CTA illustrations |
| **Images (WebP/GIF)** | `ai_group.webp`, `circle.webp`, `Metaphoric-Spots_trusted2_blue.webp`, `Three_hands_drawing.webp`, `4-up-16-9.gif` | Mixed usage; some appear to be unused in current codebase |
| **SVGs** | `Coin.svg`, `openai.svg`, `wave.svg` | Minimal inline assets |
| **Videos** | `an-agent-first-experience.mp4`, `an-ai-ide-core.mp4`, `glass-phone.webm`, `glass-phone 2.webm`, `higher-level-abstractions.mp4`, `notion video.mp4` | **6 video files** present in `public/` but **not referenced** in any current page/component (likely template leftovers) |
| **Other** | `.gitkeep` | |

**Key branded assets actually used in code:**
- `/agentPic.avif` — used as the **logo** in `Navigation.tsx` and as the auth-side illustration in `(auth)/layout.tsx`
- `/homepage-manifesto.avif` — hero dashboard mockup in `Hero.tsx`
- `/spaceman.png` — floating illustration in `Banner.tsx`
- `/square-pattern.png` — subtle background texture in `Contact.tsx`
- `/continous linear.avif`, `/design more then code.avif`, `/graph.avif`, `/Graphs.avif` — feature section images in `Features.tsx`

---

### 2. Font Strategy

Fonts are loaded via `next/font/google` in `/app/layout.tsx`:

| Font | Variable | Purpose |
|------|----------|---------|
| **Outfit** | `--font-heading` | Headings (`font-heading` utility) |
| **Raleway** | `--font-sans` | Body text / sans-serif base |
| **Geist_Mono** | `--font-mono` | Monospace (code, labels, feature indices) |
| **Geist** | *(imported but unused)* | Imported but not assigned to a CSS variable |

Tailwind v4 `@theme inline` in `globals.css` wires these variables:
```css
@theme inline {
    --font-sans: var(--font-sans);
    --font-heading: var(--font-heading);
}
```

**Pattern:** Clean, modern sans-serif stack. Outfit for display headings gives a slightly geometric, tech-forward feel. Raleway for body text provides good readability. Mono is used sparingly for labels and numbering (e.g., "01", "02" in feature sections).

---

### 3. Metadata, Manifest & SEO Config

**Status: Essentially unconfigured.**

- **No `metadata` export** found in any `layout.tsx` or `page.tsx`
- **No `manifest.json`** file
- **No `robots.txt`** file
- **No OpenGraph/Twitter card images** or meta tags
- **Favicon:** `/app/favicon.ico` exists (default Next.js App Router location), but no other icon sizes or apple-touch-icon
- **No structured data** or SEO components

The `layout.tsx` only sets `lang="en"` on the `<html>` tag. There is no site title, description, or social sharing configuration anywhere.

---

### 4. Branding Approach

**Brand Identity:**
- **Name:** "atomlearn" (styled as `atom<span class="text-emerald-400">learn</span>` in sidebars)
- **Logo image:** `agentPic.avif` — a small robot/AI agent illustration used in the top nav
- **Primary accent:** `emerald-400` / `emerald-500` — vibrant green used for CTAs, active states, progress indicators, badges
- **Secondary accents:** `cyan-500` (gradients with emerald), `violet-400/500` (loading states, instructor accents), `amber-400` (admin accents)
- **Base palette:** Hardcoded dark theme — `bg-[#101113]` (main), `bg-[#0c0d0f]` (sidebars/cards), white text at varying opacities (`text-white/30`, `text-white/50`, etc.)

**Visual Language:**
- **Glassmorphism & subtle borders:** `border-white/[0.06]`, `bg-white/[0.03]`, `backdrop-blur-md`
- **Glow effects:** Emerald glow dots, gradient top-edge highlights on cards
- **Grid pattern:** CSS `linear-gradient` grid overlay in Hero at `opacity-[0.025]`
- **Animations:** Heavy use of `motion/react` for entrance animations, scroll-driven feature transitions, and floating elements
- **Icons:** `@phosphor-icons/react` exclusively — clean, weight-adjustable icons

**Inconsistencies / Template Leftovers:**
- Footer says **"Agents Inc."** instead of "atomlearn" or "atomcamp"
- Contact page uses placeholder emails: `hello@example.com`, `careers@example.com`
- Auth layout copy talks about **"Build, deploy, and scale AI agents"** — mismatched with LMS positioning
- Several video files and images in `public/` appear unused (likely from the original template)
- `Companies.tsx` pulls tech company logos (Vercel, GitHub, Stripe, etc.) from `jsdelivr` CDN at runtime via `simple-icons`

---

### 5. `next.config.mjs` — Image/Domains

```js
/** @type {import('next').NextConfig} */
const nextConfig = {}

export default nextConfig
```

**Completely empty.** No image remote patterns, no domains, no optimization settings. Since all used images are local (`/public/`), this works fine, but it blocks any future use of external images without config updates.

---

### Summary Table

| Aspect | Finding |
|--------|---------|
| **Total public assets** | 35 files (images, videos, SVGs) |
| **Actually used assets** | ~8 images referenced in code; 6 videos unused |
| **Logo** | `agentPic.avif` (image) + text logo "atomlearn" |
| **Favicon** | `/app/favicon.ico` only |
| **Fonts** | Outfit (headings), Raleway (body), Geist Mono (code) |
| **Primary color** | Emerald-400/500 (`#34d399` range) |
| **Theme** | Hardcoded dark (`#101113`, `#0c0d0f`) |
| **SEO/Meta** | None configured |
| **Manifest** | None |
| **Next.js image config** | Empty — no remote domains |
</task_result>
```

**Tool: bash**

**Input:**
```json
{
  "command": "curl -s -o /tmp/landing_page.html -w \"%{http_code}\" http://localhost:3000 || echo \"FETCH_FAILED\"",
  "description": "Fetch localhost:3000 landing page"
}
```

**Output:**
```
200
```

**Tool: bash**

**Input:**
```json
{
  "command": "curl -s -o /tmp/landing_page_ss.png \"http://localhost:3000\" 2>&1 | head -20 || echo \"SS_FAILED\"",
  "description": "Try screenshot via curl"
}
```

**Output:**
```
(no output)
```

---

## Assistant (Plan · Kimi K2.6 · 172.7s)

_Thinking:_

I have comprehensive data from all three explore subagents plus the landing page was fetched successfully (HTTP 200). Let me now analyze the landing page HTML to see what it actually renders, and then compile everything into a detailed assessment and plan.

Let me read the fetched landing page HTML to see what's actually rendered.

**Tool: read**

**Input:**
```json
{
  "filePath": "/tmp/landing_page.html",
  "limit": 200
}
```

**Output:**
```
<path>/tmp/landing_page.html</path>
<type>file</type>
<content>
1: <!DOCTYPE html><html lang="en" class="antialiased geist_mono_b4d4e0d7-module__vc6T-a__variable font-sans raleway_6b2d9ace-module__y7KPzq__variable outfit_9b94e638-module__y0whcG__variable"><head><meta charSet="utf-8"/><meta name="viewport" content="width=device-width, initial-scale=1"/><link rel="preload" as="image" imageSrcSet="/_next/image?url=%2Fhomepage-manifesto.avif&amp;w=640&amp;q=75 1x, /_next/image?url=%2Fhomepage-manifesto.avif&amp;w=1200&amp;q=75 2x"/><link rel="stylesheet" href="/_next/static/chunks/%5Broot-of-the-server%5D__1fa030ea._.css" data-precedence="next_static/chunks/[root-of-the-server]__1fa030ea._.css"/><link rel="preload" as="script" fetchPriority="low" href="/_next/static/chunks/%5Bturbopack%5D_browser_dev_hmr-client_hmr-client_ts_6c7ddeb0._.js"/><script src="/_next/static/chunks/54301_next_dist_compiled_react-dom_fd46e481._.js" async=""></script><script src="/_next/static/chunks/54301_next_dist_compiled_react-server-dom-turbopack_59265fe3._.js" async=""></script><script src="/_next/static/chunks/54301_next_dist_compiled_next-devtools_index_5ff4a958.js" async=""></script><script src="/_next/static/chunks/54301_next_dist_compiled_aaf5449d._.js" async=""></script><script src="/_next/static/chunks/54301_next_dist_client_3e8a91ad._.js" async=""></script><script src="/_next/static/chunks/54301_next_dist_4c9afe5f._.js" async=""></script><script src="/_next/static/chunks/69652_%40swc_helpers_cjs_679851cc._.js" async=""></script><script src="/_next/static/chunks/_a0ff3932._.js" async=""></script><script src="/_next/static/chunks/turbopack-_b589751a._.js" async=""></script><script src="/_next/static/chunks/54301_next_dist_d90b7df1._.js" async=""></script><script src="/_next/static/chunks/app_favicon_ico_mjs_023cf42f._.js" async=""></script><script src="/_next/static/chunks/actions_user_actions_ts_d9e13997._.js" async=""></script><script src="/_next/static/chunks/node_modules__pnpm_9bb7de0a._.js" async=""></script><script src="/_next/static/chunks/_f1... (line truncated to 2000 chars)
2: $RC=function(a,b){if(b=document.getElementById(b))(a=document.getElementById(a))?(a.previousSibling.data="$~",$RB.push(a,b),2===$RB.length&&("number"!==typeof $RT?requestAnimationFrame($RV.bind(null,$RB)):(a=performance.now(),setTimeout($RV.bind(null,$RB),2300>a&&2E3<a?2300-a:$RT+300-a)))):b.parentNode.removeChild(b)};$RC("B:0","S:0")</script><script>(self.__next_f=self.__next_f||[]).push([0])</script><script>self.__next_f.push([1,"8:I[\"[project]/node_modules/.pnpm/next@16.1.7_@babel+core@7.29.0_react-dom@19.2.6_react@19.2.6__react@19.2.6/node_modules/next/dist/next-devtools/userspace/app/segment-explorer-node.js [app-client] (ecmascript)\",[\"/_next/static/chunks/54301_next_dist_d90b7df1._.js\",\"/_next/static/chunks/app_favicon_ico_mjs_023cf42f._.js\"],\"SegmentViewNode\"]\na:\"$Sreact.fragment\"\n1d:\"$Sreact.suspense\"\n1f:I[\"[project]/app/loading.tsx [app-client] (ecmascript)\",[\"/_next/static/chunks/actions_user_actions_ts_d9e13997._.js\",\"/_next/static/chunks/node_modules__pnpm_9bb7de0a._.js\",\"/_next/static/chunks/_f1cc9ff9._.js\",\"/_next/static/chunks/app_layout_tsx_fd11917a._.js\"],\"default\"]\n21:I[\"[project]/components/Navigation.tsx [app-client] (ecmascript)\",[\"/_next/static/chunks/actions_user_actions_ts_d9e13997._.js\",\"/_next/static/chunks/node_modules__pnpm_9bb7de0a._.js\",\"/_next/static/chunks/_f1cc9ff9._.js\",\"/_next/static/chunks/app_layout_tsx_fd11917a._.js\"],\"default\"]\n23:I[\"[project]/node_modules/.pnpm/next@16.1.7_@babel+core@7.29.0_react-dom@19.2.6_react@19.2.6__react@19.2.6/node_modules/next/dist/client/components/layout-router.js [app-client] (ecmascript)\",[\"/_next/static/chunks/54301_next_dist_d90b7df1._.js\",\"/_next/static/chunks/app_favicon_ico_mjs_023cf42f._.js\"],\"default\"]\n25:I[\"[project]/node_modules/.pnpm/next@16.1.7_@babel+core@7.29.0_react-dom@19.2.6_react@19.2.6__react@19.2.6/node_modules/next/dist/client/components/render-from-template-context.js [app-client] (ecmascript)\",[\"/_next/static/chunks/54301_... (line truncated to 2000 chars)

(End of file - total 2 lines)
</content>
```

**Tool: todowrite**

**Input:**
```json
{
  "todos": [
    {
      "content": "Explore frontend codebase structure and landing page",
      "status": "completed",
      "priority": "high"
    },
    {
      "content": "Fetch and analyze localhost:3000 landing page",
      "status": "in_progress",
      "priority": "high"
    },
    {
      "content": "Review existing UI components and design patterns",
      "status": "completed",
      "priority": "high"
    },
    {
      "content": "Analyze current theme, colors, typography",
      "status": "completed",
      "priority": "high"
    },
    {
      "content": "Compile findings and present improvement plan",
      "status": "pending",
      "priority": "high"
    }
  ]
}
```

**Output:**
```
[
  {
    "content": "Explore frontend codebase structure and landing page",
    "status": "completed",
    "priority": "high"
  },
  {
    "content": "Fetch and analyze localhost:3000 landing page",
    "status": "in_progress",
    "priority": "high"
  },
  {
    "content": "Review existing UI components and design patterns",
    "status": "completed",
    "priority": "high"
  },
  {
    "content": "Analyze current theme, colors, typography",
    "status": "completed",
    "priority": "high"
  },
  {
    "content": "Compile findings and present improvement plan",
    "status": "pending",
    "priority": "high"
  }
]
```

---

## Assistant (Plan · Kimi K2.6 · 14.8s)

_Thinking:_

The HTML output is mostly Next.js hydration scripts (since it's a client-side rendered app). The actual content isn't easily visible in the raw HTML because of React streaming/hydration. I should try to get a screenshot using a headless browser approach, or use the text extraction from the page.

Let me try using a different approach - maybe using lynx or a text-mode browser, or just curl with JS rendering isn't possible. I could also use the playwright skill, but in plan mode I should avoid making changes. Let me try `lynx -dump` or a simple text extraction.

Actually, let me just analyze what I already have from the subagents. The subagents read the actual component source code, which is more valuable than the rendered HTML. I have extremely detailed information already.

Let me compile the findings and create a comprehensive assessment with a concrete plan for UI/UX improvements. I should also ask the user clarifying questions about their specific concerns.

Let me structure my response:

1. Current State Summary (what we found)
2. Key UI/UX Issues Identified (categorized by severity)
3. Improvement Plan / Recommendations
4. Clarifying Questions for the user

The user said "I need to change it across the entire web app" and is "very concerned about the UI/UX and frontend design." I should give them a solid analysis and ask what specific direction they want to take.

Key issues found:
1. **Template leftovers / brand mismatch**: Footer says "Agents Inc.", auth page talks about AI agents, unused video files, company logos from simple-icons (Vercel, GitHub, etc.) don't match an LMS
2. **Hardcoded dark theme**: next-themes installed but not functional, CSS variables for light mode unused
3. **No SEO/metadata**: No title, description, OG tags, manifest
4. **Inconsistent input/component usage**: Some raw inputs instead of shadcn components
5. **Duplicated layout code**: 90% identical student/instructor/admin layouts
6. **Accessibility gaps**: No skip links, no dialog component, focus management missing
7. **Typography concerns**: Raleway as body font can be thin/readability issues at small sizes; text sizes go down to 10px
8. **Brand identity weak**: Logo is just an image, no strong visual identity
9. **Spacing/density**: Very dense in some areas, could use more breathing room
10. **Mobile UX**: Bottom nav exists but some pages may not be fully optimized

The user wants to change UI/UX across the entire app. I should ask them what their vision is - do they want a complete rebrand, or just polish and fix issues?

Actually, the user explicitly said to "use applicable /skills to help yourself" and "analyze in detail." They also said "I need to change it across the entire web app." This sounds like they want a comprehensive redesign.

Let me compile a thorough assessment and present a plan with options.

**Tool: bash**

**Input:**
```json
{
  "command": "lynx -dump -nolist http://localhost:3000 2>/dev/null | head -150 || w3m -dump http://localhost:3000 2>/dev/null | head -150 || echo \"NO_TEXT_BROWSER\"",
  "description": "Extract text from landing page"
}
```

**Output:**
```
(no output)
```

**Tool: read**

**Input:**
```json
{
  "filePath": "/home/hasan/code2/atom-learn/frontend/components/Hero.tsx"
}
```

**Output:**
```
<path>/home/hasan/code2/atom-learn/frontend/components/Hero.tsx</path>
<type>file</type>
<content>
1: "use client"
2: 
3: import { motion } from "motion/react"
4: import { ArrowRight, GraduationCap, ChartLineUp, UsersThree } from "@phosphor-icons/react"
5: import { Button } from "./ui/button"
6: import Image from "next/image"
7: import { LightRays } from "./ui/light-rays"
8: 
9: const Hero = () => {
10:     return (
11:         <>
12:             <LightRays />
13:             <section className="relative flex w-full flex-col md:flex-row">
14:                 <div
15:                     className="pointer-events-none absolute inset-0 opacity-[0.025]"
16:                     style={{
17:                         backgroundImage:
18:                             "linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)",
19:                         backgroundSize: "80px 80px",
20:                     }}
21:                 />
22:                 <div className="relative z-10 flex w-full flex-col justify-center px-8 py-10 sm:px-12 sm:py-16 md:w-1/2 md:px-16 md:py-20 lg:px-24">
23:                     <motion.div
24:                         initial={{ opacity: 0, y: 16, filter: "blur(6px)" }}
25:                         animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
26:                         transition={{ duration: 0.7, ease: "easeOut" as const }}
27:                         className="mb-10"
28:                     >
29:                         <span className="inline-flex items-center gap-2.5 rounded-full border border-white/[0.06] bg-white/[0.03] px-5 py-2 text-[11px] tracking-[0.2em] text-white/40 uppercase">
30:                             <span className="relative flex h-1.5 w-1.5">
31:                                 <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
32:                                 <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-400" />
33:                             </span>
34:                             Now Available
35:                         </span>
36:                     </motion.div>
37: 
38:                     <motion.h1
39:                         initial={{ opacity: 0, y: 24, filter: "blur(8px)" }}
40:                         animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
41:                         transition={{ duration: 0.8, delay: 0.12, ease: "easeOut" as const }}
42:                         className="mb-6 text-[2.5rem] leading-[1.08] font-light tracking-tight text-white sm:text-5xl md:text-5xl lg:text-6xl xl:text-7xl"
43:                     >
44:                         Learning that
45:                         <br />
46:                         adapts to
47:                         <br />
48:                         <span className="text-white/30">every student.</span>
49:                     </motion.h1>
50: 
51:                     <motion.p
52:                         initial={{ opacity: 0, y: 24, filter: "blur(6px)" }}
53:                         animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
54:                         transition={{ duration: 0.8, delay: 0.28, ease: "easeOut" as const }}
55:                         className="mb-10 max-w-md text-[15px] leading-[1.7] text-white/35 sm:text-base md:text-lg"
56:                     >
57:                         Build, orchestrate, and scale autonomous AI agents that handle
58:                         complex workflows — so your team can focus on what truly matters.
59:                     </motion.p>
60: 
61:                     <motion.div
62:                         initial={{ opacity: 0, y: 24, filter: "blur(6px)" }}
63:                         animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
64:                         transition={{ duration: 0.8, delay: 0.42, ease: "easeOut" as const }}
65:                         className="flex flex-col gap-4 sm:flex-row"
66:                     >
67:                         <Button className="group relative overflow-hidden rounded-full bg-white px-8 py-3 text-sm font-medium text-black transition-all hover:bg-white/90">
68:                             Start Learning Free
69:                             <ArrowRight
70:                                 size={16}
71:                                 weight="bold"
72:                                 className="ml-2 transition-transform group-hover:translate-x-1"
73:                             />
74:                         </Button>
75:                         <Button
76:                             variant="outline"
77:                             className="rounded-full border-white/[0.08] bg-white/[0.02] px-8 py-3 text-sm font-medium text-white/50 transition-all hover:border-white/15 hover:text-white/70"
78:                         >
79:                             See How It Works
80:                         </Button>
81:                     </motion.div>
82:                 </div>
83: 
84:                 <div className="relative flex w-full items-center justify-center px-8 pb-12 md:w-1/2 md:px-0 md:pb-0">
85:                     <motion.div
86:                         initial={{ opacity: 0, y: 30, filter: "blur(10px)" }}
87:                         animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
88:                         transition={{ duration: 1, delay: 0.5, ease: "easeOut" as const }}
89:                         className="relative z-10 w-[80%] max-w-lg"
90:                     >
91:                         <div className="relative overflow-hidden rounded-2xl border border-white/[0.06] shadow-2xl shadow-black/50">
92:                             {/* Subtle top-edge glow */}
93:                             <div className="pointer-events-none absolute -top-px left-1/2 h-px w-3/4 -translate-x-1/2 bg-gradient-to-r from-transparent via-white/20 to-transparent" />
94:                             <Image
95:                                 src="/homepage-manifesto.avif"
96:                                 alt="atomcamp Adaptive Learning Dashboard"
97:                                 width={600}
98:                                 height={750}
99:                                 className="w-full object-cover"
100:                                 priority
101:                             />
102:                             {/* Bottom fade */}
103:                             <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#101113] to-transparent" />
104:                         </div>
105:                     </motion.div>
106: 
107:                     {/* Active Learners badge */}
108:                     <motion.div
109:                         initial={{ opacity: 0, scale: 0.8 }}
110:                         animate={{ opacity: 1, scale: 1 }}
111:                         transition={{ duration: 1, delay: 0.9, ease: "easeOut" as const }}
112:                         className="absolute bottom-16 left-8 z-20 hidden rounded-xl border border-white/[0.06] bg-white/[0.03] px-5 py-3 backdrop-blur-md md:flex"
113:                     >
114:                         <div className="flex items-center gap-3">
115:                             <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500/10">
116:                                 <UsersThree size={16} weight="fill" className="text-emerald-400" />
117:                             </div>
118:                             <div>
119:                                 <p className="text-xs font-medium text-white/60">Active Learners</p>
120:                                 <p className="font-heading text-lg font-semibold text-white">12,400+</p>
121:                             </div>
122:                         </div>
123:                     </motion.div>
124: 
125:                     <motion.div
126:                         initial={{ opacity: 0, scale: 0.8 }}
127:                         animate={{ opacity: 1, scale: 1 }}
128:                         transition={{ duration: 1, delay: 1.1, ease: "easeOut" as const }}
129:                         className="absolute top-20 right-12 z-20 hidden rounded-xl border border-white/[0.06] bg-white/[0.03] px-5 py-3 backdrop-blur-md md:flex"
130:                     >
131:                         <div className="flex items-center gap-3">
132:                             <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/[0.06]">
133:                                 <ChartLineUp size={16} weight="fill" className="text-white/50" />
134:                             </div>
135:                             <div>
136:                                 <p className="text-xs font-medium text-white/60">Completion Rate</p>
137:                                 <p className="font-heading text-lg font-semibold text-white">87%</p>
138:                             </div>
139:                         </div>
140:                     </motion.div>
141:                 </div>
142:             </section>
143:         </>
144:     )
145: }
146: 
147: export default Hero

(End of file - total 147 lines)
</content>
```

**Tool: read**

**Input:**
```json
{
  "filePath": "/home/hasan/code2/atom-learn/frontend/components/Features.tsx"
}
```

**Output:**
```
<path>/home/hasan/code2/atom-learn/frontend/components/Features.tsx</path>
<type>file</type>
<content>
1: "use client"
2: 
3: import { useRef, useState, useEffect } from "react"
4: import { motion, useScroll, useTransform, useMotionValueEvent, MotionValue } from "motion/react"
5: import Image from "next/image"
6: 
7: const features = [
8:     {
9:         title: "Adaptive Learning Paths",
10:         subtitle: "No two journeys are the same",
11:         description:
12:             "Our system continuously analyses each learner's progress, pace, and knowledge gaps to personalise content recommendations — ensuring every student is always challenged at the right level.",
13:         image: "/continous linear.avif",
14:     },
15:     {
16:         title: "Instructor Intelligence",
17:         subtitle: "See who's struggling and why",
18:         description:
19:             "Give instructors real-time visibility into cohort performance. Identify at-risk learners early, understand where drop-offs occur, and intervene before students fall behind.",
20:         image: "/design more then code.avif",
21:     },
22:     {
23:         title: "Progress & Outcomes Tracking",
24:         subtitle: "Goals to completion in one view",
25:         description:
26:             "Unify goals, progress, feedback, and outcomes in a single dashboard. Track completion rates, skill acquisition, and learning velocity across every bootcamp and course.",
27:         image: "/graph.avif",
28:     },
29:     {
30:         title: "Smart Onboarding Engine",
31:         subtitle: "Start right, stay engaged",
32:         description:
33:             "Assess each learner's background and goals from day one. Automatically place them on the right track, surface relevant resources, and set expectations that drive long-term retention.",
34:         image: "/Graphs.avif",
35:     },
36: ]
37: 
38: const N = features.length
39: 
40: function useAllFeatureMotionValues(scrollYProgress: MotionValue<number>) {
41:     const slice = 1 / N
42: 
43:     const opacities = features.map((_, i) => {
44:         const s = i * slice
45:         const e = s + slice
46: 
47:         if (i === 0) {
48:             return useTransform(
49:                 scrollYProgress,
50:                 [0, e * 0.70, e * 0.85, e],
51:                 [1, 1, 0, 0],
52:             )
53:         }
54: 
55:         if (i === N - 1) {
56:             return useTransform(
57:                 scrollYProgress,
58:                 [s, s + slice * 0.15, s + slice * 0.30, 1],
59:                 [0, 0, 1, 1],
60:             )
61:         }
62: 
63:         return useTransform(
64:             scrollYProgress,
65:             [s, s + slice * 0.10, s + slice * 0.25, s + slice * 0.75, s + slice * 0.90, e],
66:             [0, 0, 1, 1, 0, 0],
67:         )
68:     })
69: 
70:     const ys = features.map((_, i) => {
71:         const s = i * slice
72:         const e = s + slice
73: 
74:         if (i === 0) {
75:             return useTransform(scrollYProgress, [0, e], [0, -16])
76:         }
77: 
78:         if (i === N - 1) {
79:             return useTransform(
80:                 scrollYProgress,
81:                 [s, s + slice * 0.30, 1],
82:                 [16, 0, -8],
83:             )
84:         }
85: 
86:         return useTransform(
87:             scrollYProgress,
88:             [s, s + slice * 0.25, s + slice * 0.75, e],
89:             [16, 0, 0, -16],
90:         )
91:     })
92: 
93:     const scrubberTop = useTransform(scrollYProgress, [0, 1], ["0%", "100%"])
94:     const fillScale = scrollYProgress
95: 
96:     const dotOpacities = features.map((_, i) => {
97:         const mid = i * slice + slice / 2
98:         const half = slice * 0.30
99:         return useTransform(
100:             scrollYProgress,
101:             [Math.max(0, mid - half), mid, Math.min(1, mid + half)],
102:             [0.2, 1, 0.2],
103:         )
104:     })
105: 
106:     return { opacities, ys, scrubberTop, fillScale, dotOpacities }
107: }
108: 
109: const Features = () => {
110:     const containerRef = useRef<HTMLDivElement>(null)
111:     const { scrollYProgress } = useScroll({
112:         target: containerRef,
113:         offset: ["start start", "end end"],
114:     })
115: 
116:     const { opacities, ys, scrubberTop, fillScale, dotOpacities } =
117:         useAllFeatureMotionValues(scrollYProgress)
118: 
119:     const [vhPerFeature, setVhPerFeature] = useState(200)
120:     useEffect(() => {
121:         const update = () => setVhPerFeature(window.innerWidth < 768 ? 100 : 200)
122:         update()
123:         window.addEventListener("resize", update)
124:         return () => window.removeEventListener("resize", update)
125:     }, [])
126: 
127:     return (
128:         <section className="w-full py-16 md:py-24">
129:             {/* Section header */}
130:             <motion.div
131:                 initial={{ opacity: 0, y: 20 }}
132:                 whileInView={{ opacity: 1, y: 0 }}
133:                 viewport={{ once: true }}
134:                 transition={{ duration: 0.7, ease: "easeOut" }}
135:                 className="mb-16 px-8 sm:px-12 md:mb-24 md:px-20 lg:px-32"
136:             >
137:                 <p className="mb-4 text-xs tracking-[0.2em] text-white/20 uppercase sm:text-sm">
138:                     Platform Features
139:                 </p>
140:                 <h2 className="font-heading max-w-xl text-3xl font-semibold tracking-tight text-white sm:text-4xl md:text-5xl">
141:                     Everything you need to
142:                     <br />
143:                     <span className="text-white/30">learn without limits.</span>
144:                 </h2>
145:             </motion.div>
146: 
147:             <div ref={containerRef} className="relative" style={{ height: `${N * vhPerFeature}vh` }}>
148:                 <div className="sticky top-0 flex h-screen w-full flex-col overflow-hidden md:flex-row">
149: 
150:                     {/* Left — images */}
151:                     <div className="relative h-[45vh] w-full md:h-full md:w-1/2">
152:                         {features.map((feature, index) => (
153:                             <FeatureImage
154:                                 key={feature.title}
155:                                 src={feature.image}
156:                                 alt={feature.title}
157:                                 opacity={opacities[index]}
158:                                 y={ys[index]}
159:                                 isFirst={index === 0}
160:                             />
161:                         ))}
162:                     </div>
163: 
164:                     {/* Right — text + progress line */}
165:                     <div className="relative h-[55vh] w-full md:h-full md:w-1/2">
166:                         <ProgressLine
167:                             scrubberTop={scrubberTop}
168:                             fillScale={fillScale}
169:                             dotOpacities={dotOpacities}
170:                         />
171:                         <div className="relative h-full w-full">
172:                             {features.map((feature, index) => (
173:                                 <FeatureText
174:                                     key={feature.title}
175:                                     feature={feature}
176:                                     index={index}
177:                                     opacity={opacities[index]}
178:                                     y={ys[index]}
179:                                     isFirst={index === 0}
180:                                 />
181:                             ))}
182:                         </div>
183:                     </div>
184: 
185:                 </div>
186:             </div>
187:         </section>
188:     )
189: }
190: 
191: function ProgressLine({
192:     scrubberTop,
193:     fillScale,
194:     dotOpacities,
195: }: {
196:     scrubberTop: MotionValue<string>
197:     fillScale: MotionValue<number>
198:     dotOpacities: MotionValue<number>[]
199: }) {
200:     return (
201:         <div className="absolute right-5 top-1/2 -translate-y-1/2 flex h-[min(300px,55vh)] flex-col items-center md:right-7">
202:             <div className="relative flex h-full w-px flex-col">
203:                 <div className="absolute inset-0 rounded-full bg-white/[0.07]" />
204:                 <motion.div
205:                     className="absolute top-0 left-0 w-full rounded-full origin-top"
206:                     style={{
207:                         scaleY: fillScale,
208:                         height: "100%",
209:                         backgroundColor: "rgb(52 211 153 / 0.45)",
210:                     }}
211:                 />
212:                 {features.map((_, i) => (
213:                     <motion.div
214:                         key={i}
215:                         style={{ top: `${(i / (N - 1)) * 100}%`, opacity: dotOpacities[i] }}
216:                         className="absolute left-1/2 -translate-x-1/2 -translate-y-1/2 w-[5px] h-[5px] rounded-full bg-emerald-400"
217:                     />
218:                 ))}
219:                 <motion.div
220:                     className="absolute left-1/2 -translate-x-1/2 -translate-y-1/2 w-2.5 h-2.5 rounded-full bg-emerald-400 shadow-[0_0_10px_3px_rgb(52_211_153/0.55)]"
221:                     style={{ top: scrubberTop }}
222:                 />
223:             </div>
224:         </div>
225:     )
226: }
227: 
228: function FeatureImage({
229:     src,
230:     alt,
231:     opacity,
232:     y,
233:     isFirst,
234: }: {
235:     src: string
236:     alt: string
237:     opacity: MotionValue<number>
238:     y: MotionValue<number>
239:     isFirst?: boolean
240: }) {
241:     return (
242:         <motion.div
243:             style={isFirst ? { opacity } : { opacity, y }}
244:             className="absolute inset-0 flex items-center justify-center p-6 md:p-12 lg:p-16"
245:         >
246:             <div className="relative w-full overflow-hidden rounded-2xl border border-white/[0.06] bg-white/[0.02] shadow-xl shadow-black/20">
247:                 <div className="pointer-events-none absolute -top-px left-1/2 h-px w-2/3 -translate-x-1/2 bg-gradient-to-r from-transparent via-white/15 to-transparent" />
248:                 <Image
249:                     src={src}
250:                     alt={alt}
251:                     width={600}
252:                     height={400}
253:                     className="w-full object-cover"
254:                 />
255:             </div>
256:         </motion.div>
257:     )
258: }
259: 
260: function FeatureText({
261:     feature,
262:     index,
263:     opacity,
264:     y,
265:     isFirst,
266: }: {
267:     feature: (typeof features)[number]
268:     index: number
269:     opacity: MotionValue<number>
270:     y: MotionValue<number>
271:     isFirst?: boolean
272: }) {
273:     const [visible, setVisible] = useState(isFirst ?? false)
274:     useMotionValueEvent(opacity, "change", (v) => setVisible(v > 0.005))
275: 
276:     if (!visible) return null
277: 
278:     return (
279:         <motion.div
280:             style={isFirst ? { opacity } : { opacity, y }}
281:             className="absolute inset-0 flex flex-col justify-center px-8 pr-14 sm:px-12 md:px-14 lg:px-16"
282:         >
283:             <span className="mb-3 font-mono text-[10px] tracking-[0.2em] text-white/15 uppercase sm:text-xs">
284:                 0{index + 1}
285:             </span>
286:             <p className="mb-2 text-xs tracking-widest text-emerald-400/50 uppercase sm:text-sm">
287:                 {feature.subtitle}
288:             </p>
289:             <h3 className="font-heading mb-4 text-2xl font-semibold tracking-tight text-white sm:text-3xl md:text-4xl">
290:                 {feature.title}
291:             </h3>
292:             <p className="max-w-md text-sm leading-[1.7] text-white/30 sm:text-base">
293:                 {feature.description}
294:             </p>
295:         </motion.div>
296:     )
297: }
298: 
299: export default Features

(End of file - total 299 lines)
</content>
```

---

## Assistant (Plan · Kimi K2.6 · 13.7s)

_Thinking:_

Now I have extremely detailed information about the entire frontend. Let me compile a comprehensive assessment and plan. I need to:

1. Summarize the current state clearly
2. Identify specific UI/UX issues with severity
3. Present a concrete improvement plan
4. Ask clarifying questions

Key findings to highlight:

**CRITICAL Issues (Brand/Product-Market Fit):**
1. Hero copy mismatch: "Build, orchestrate, and scale autonomous AI agents" — this is NOT an LMS message. It's an AI agent platform message.
2. Footer says "Agents Inc." not "atomlearn" or "atomcamp"
3. Auth layout says "Build, deploy, and scale AI agents" 
4. Companies marquee shows Vercel, GitHub, Stripe, etc. — tech companies, not education partners
5. Unused video files and template assets leftover
6. No SEO metadata at all

**HIGH Issues (UX/Visual Design):**
1. Typography: Raleway is a display font, not ideal for body text at small sizes. Text goes down to 10px which is too small.
2. Hardcoded dark theme with unused light mode CSS variables — inconsistent
3. Low contrast text in many places (white/30, white/25, white/20) — accessibility issues
4. No empty states, skeleton screens, or loading states beyond spinners
5. Inconsistent component usage (raw inputs vs shadcn)
6. Duplicated layout code across 3 roles

**MEDIUM Issues (Polish/Consistency):**
1. No design token discipline — many arbitrary values
2. Next config empty
3. Image optimization not configured
4. Mobile UX could be improved

I should present this as a professional audit with clear priorities and ask the user what their vision is. Do they want:
- A complete rebrand?
- Just fix the template leftovers and polish?
- A specific aesthetic direction?

Let me formulate my response.

**Tool: todowrite**

**Input:**
```json
{
  "todos": [
    {
      "content": "Explore frontend codebase structure and landing page",
      "status": "completed",
      "priority": "high"
    },
    {
      "content": "Fetch and analyze localhost:3000 landing page",
      "status": "completed",
      "priority": "high"
    },
    {
      "content": "Review existing UI components and design patterns",
      "status": "completed",
      "priority": "high"
    },
    {
      "content": "Analyze current theme, colors, typography",
      "status": "completed",
      "priority": "high"
    },
    {
      "content": "Compile findings and present improvement plan",
      "status": "in_progress",
      "priority": "high"
    }
  ]
}
```

**Output:**
```
[
  {
    "content": "Explore frontend codebase structure and landing page",
    "status": "completed",
    "priority": "high"
  },
  {
    "content": "Fetch and analyze localhost:3000 landing page",
    "status": "completed",
    "priority": "high"
  },
  {
    "content": "Review existing UI components and design patterns",
    "status": "completed",
    "priority": "high"
  },
  {
    "content": "Analyze current theme, colors, typography",
    "status": "completed",
    "priority": "high"
  },
  {
    "content": "Compile findings and present improvement plan",
    "status": "in_progress",
    "priority": "high"
  }
]
```

---

## Assistant (Plan · Kimi K2.6 · 26.7s)

_Thinking:_

The user wants me to analyze their frontend landing page and UI/UX in detail. I've already gathered comprehensive data from explore subagents. Now I need to compile everything into a clear, actionable assessment and plan.

Let me structure the response:

1. **Executive Summary** — what the subagents found
2. **Critical Issues** (product-market fit / brand integrity)
3. **High-Priority Design Issues** (typography, contrast, accessibility)
4. **Medium-Priority Polish Issues** (consistency, code quality)
5. **What Works Well** (so we preserve good things)
6. **Recommended Plan** (phased approach)
7. **Clarifying Questions** (to help the user decide direction)

I should be concise but thorough. The user said they're "very concerned" so I should be direct about problems.

Let me write this up.

I've completed a deep analysis of your entire frontend using multiple explore subagents and design skills. Here's the comprehensive assessment.

---

## Executive Summary

Your frontend is a **Next.js 16 + Tailwind v4 + shadcn/ui** app with a hardcoded dark theme (`#101113`). The dashboard areas (Student, Instructor, Admin) have solid component architecture with `motion/react` animations and consistent card patterns. However, the **landing page and brand layer have significant template leftovers and product-market fit mismatches** that undermine credibility.

---

## Critical Issues (Fix Immediately)

| Issue | Where | Impact |
|-------|-------|--------|
| **Hero copy is for an AI agent platform, not an LMS** | `Hero.tsx` line 57: *"Build, orchestrate, and scale autonomous AI agents..."* | Visitors will think they're on the wrong site |
| **Auth page sells AI agents** | `(auth)/layout.tsx` | Same mismatch — this is an LMS, not an agent builder |
| **Footer says "Agents Inc."** | `Footer.tsx` | Brand identity completely broken |
| **Companies marquee = tech logos** | `Companies.tsx` pulls Vercel, GitHub, Stripe via CDN | Wrong industry — should be education partners or atomcamp alumni |
| **6 unused video files** | `public/` (`.mp4`, `.webm`) | Bloat + evidence of template reuse |
| **Zero SEO metadata** | No `metadata` export anywhere | No title, description, OG tags, or favicon variants |

---

## High-Priority Design Issues

| Issue | Evidence | Recommendation |
|-------|----------|----------------|
| **Body font = Raleway** | `layout.tsx` | Raleway is a display font with thin strokes. At `text-sm` / `text-xs` on dark backgrounds, readability suffers. **Switch body font to a geometric sans with better legibility** (e.g., Outfit for everything, or Inter, DM Sans) |
| **Text contrast too low** | `text-white/30`, `white/25`, `white/20` used for body copy | WCAG failure. Many descriptions are nearly invisible. Bump secondary text to `white/60` minimum |
| **10px font sizes** | `text-[10px]` in features, badges | Below accessibility minimum. Never go below 12px for functional text |
| **No skeleton/empty states** | Dashboards use full-page spinners only | Perceived performance is poor. Add skeleton screens for async data |
| **Inconsistent form inputs** | Tutor page uses raw `<input>` + `<select>` instead of shadcn | Breaks visual consistency |
| **Hardcoded theme kills `next-themes`** | `bg-[#101113]` everywhere, `theme="dark"` on Toaster | Either commit to hardcoded dark (remove next-themes) or properly use CSS variables |

---

## Medium-Priority Polish Issues

1. **Duplicated layout code** — Student, Instructor, Admin layouts are ~90% copy-paste. Should be a single `DashboardLayout` with config.
2. **Empty `next.config.mjs`** — No image domains, no optimization settings.
3. **No `manifest.json` or PWA config** — Missed opportunity for installability.
4. **Mixed `Image` vs `<img>` usage** — Some avatars use raw `<img>` (sidebars).
5. **Arbitrary values everywhere** — `white/[0.06]`, `text-[11px]`, etc. Design tokens would help consistency.

---

## What Works Well (Preserve)

- **Animation system** — Staggered `motion/react` entrances are polished and consistent
- **shadcn component base** — Button, Card, Input variants are well-structured
- **Color accent strategy** — Emerald/cyan/violet hierarchy is logical (success/active/AI)
- **Card hover pattern** — `hover:border-white/[0.12] hover:bg-white/[0.04]` is subtle and effective
- **Dashboard sidebar/mobile nav** — Functional and consistent across roles

---

## Recommended Phased Plan

### Phase 1: Brand Integrity (1–2 days)
- Rewrite all landing page copy to match LMS positioning
- Fix Footer branding → "atomlearn" / "atomcamp"
- Replace company marquee with relevant logos or remove
- Add proper SEO metadata to all layouts
- Remove unused assets from `public/`

### Phase 2: Typography & Readability (1–2 days)
- Replace Raleway body font with a more legible geometric sans
- Establish minimum `text-xs` (12px) rule — eliminate 10px/11px functional text
- Audit contrast: bump `white/30` body text to `white/60`+, reserve `white/30` for decorative only
- Normalize form inputs to shadcn components everywhere

### Phase 3: Design System Hardening (2–3 days)
- Consolidate 3 dashboard layouts into one configurable `DashboardLayout`
- Replace arbitrary opacity values with semantic tokens (e.g., `--text-muted`, `--border-subtle`)
- Add skeleton screens for all async data surfaces
- Fix `next-themes` integration or remove it

### Phase 4: Visual Identity Upgrade (2–3 days)
- Stronger landing page visual hierarchy
- Better hero imagery (actual product screenshots, not generic dashboard mockup)
- Consistent empty states across all pages
- Iconography audit (Phosphor is good, ensure weight consistency)

---

## Clarifying Questions

Before I start implementing, I need to know:

1. **Brand direction**: Is this "atomlearn" (the product) or "atomcamp" (the institution)? The code uses both.
2. **Aesthetic vision**: Do you want to keep the current dark, minimal, "glassmorphism" feel, or are you open to a bolder redesign (different color palette, more editorial, more playful, etc.)?
3. **Scope priority**: Should I start with the landing page only, or do you want the entire app (dashboards, auth, onboarding) redesigned in one sweep?
4. **Target audience**: Are learners mostly young professionals (bootcamp style) or a broader demographic? This affects typography and density choices.

Let me know your answers and I'll generate a precise implementation plan with design mocks and code.

---

