# Design Research & Adaptation Plan

**Target Portfolio:** [codiac.online/en](https://www.codiac.online/en) & `/ar` (Musa Musa Kannike — Codiac)  
**Reference Sites Studied:**
1. [Jan Decker (`deckerj.com`)](https://www.deckerj.com/) — Group Product Design Lead
2. [Patrick Tischendorf (`patricktischendorf.de`)](https://www.patricktischendorf.de/) — Webdesigner & Webflow Developer

Audited in Chromium (`1440×1000` desktop) via Playwright DOM/CSS/JS extraction, bundle inspection, slow-scroll capture, and hover/click probing. The December 6 refinement pass reconfirmed the computed palettes, font stacks, transition curves, section geometry, loaded libraries, and canvas counts below.

---

## 1. Reference Audit: `https://www.deckerj.com/`

### Visual Language
- **Color Palette:**
  - Primary Canvas: `#FFFFFF` (`--bg`)
  - Elevated / Subtle Panels: `#F5F5F3` (`--p1`), `#FAFAF9` (`--p2`), `#F2F2F0` (`--tile`)
  - Primary Ink: `#141414` (`--ink`)
  - Secondary / Muted Stone Inks: `#6B6B66` (`--muted`), `#8C8C87` (`--g`), `#9D9D98`
  - Hairline Borders: `#E8E8E4` (`--line`), crisp `2px solid #141414` outlines on pills/cards
  - Accent: `#1F3DFF` (`--brand`, electric cobalt) — used selectively for key highlights, active indicators, and the closing footer canvas
- **Typography:**
  - Display: `"Bricolage Grotesque"` (`font-weight: 650–720`, tight negative tracking `-0.02em` to `-0.025em`, `line-height: 1.0–1.15`)
  - Body: `"Inter"` (`15px`, `400`, `line-height: 1.5`)
  - Monospace / Micro-tags: `"JetBrains Mono"` (`11px–13px`, crisp technical tags & timestamps)
  - Handwritten accent notes: `"Reenie Beanie"` for informal margin annotations around the hero portrait
  - Fluid Type Scale: `--h1: clamp(36px, 4vw, 62px)`; H2 scales `46px–76px`; H3 `20px`
  - Signature **two-tone headline hierarchy**: primary clause in `#141414`, secondary clause in `#8C8C87` (e.g., *"I design products, lead teams & ship code."*).
- **Grid, Spacing & Surfaces:**
  - Full-bleed sticky story stages paired with `1400px` centered editorial containers (`border-radius: 999px` on floating pills, `16px–24px` on cards/drawers).
  - Minimal elevation (`box-shadow` used sparingly on floating pill buttons and the bottom "Back to top" button).
- **Imagery & Texture:**
  - Stippled/dithered black-and-white portrait centerpiece with interactive glasses lens and floating monospace ambient specs (`200 OK`, `p < 0.05`, `avg()`, `.tsx`).
  - SVG `feTurbulence` grain token (`--grain`) applied gently at very low opacity.
  - Light-mode dominant with an assertive full-bleed electric blue footer (`border-radius` top corners).

### Motion System
- **Libraries Detected:** Zero GSAP, zero Lenis, zero Framer Motion. Pure bespoke vanilla JS (`IntersectionObserver`, `ResizeObserver`, scroll progress mapped to CSS custom properties) paired with CSS transitions/keyframes (50 custom CSS keyframes) and `THREE` / custom `fluffbots.js` physics for interactive canvases.
- **Easing Curves & Durations:**
  - Editorial smooth-out: `--ease: cubic-bezier(.2, .8, .2, 1)` (`180ms` tactile clicks, `500ms–900ms` surface transitions)
  - Spring overshoot: `--spring: cubic-bezier(.3, 1.5, .5, 1)` plus `cubic-bezier(.34, 1.56, .64, 1)` and `cubic-bezier(.3, 1.6, .5, 1)` (`450ms–700ms` for pill hover lifts, rotating stamps, and active nav highlight sliding)
- **Animation Categories:**
  - **Preloader / Page Load:** No blocking preloader — hero typography and portrait render immediately, with playful CSS micro-animations (`bob`, `drift`, `wave`).
  - **Hero:** Centerpiece portrait surrounded by subtle floating tags and interactive micro-greeting (`Hi, I'm JD`) + handwritten annotation.
  - **Scroll-Scrubbed & Pinned Sections:**
    - *Illuminated Manifesto (`#about`)*: Large narrative statement where each line/word transitions smoothly from muted grey (`opacity ~0.32`) to crisp `#141414` ink as the user scrolls past, accented by tilted inline badge pills.
    - *Sticky Multi-Step Product Showcase (`#what`)*: `position: sticky` stage (approximately `6200px` scroll runway in the latest capture) morphing through 5 workflow phases (*Listen -> Think -> Design & Code -> Ship -> Measure*) where sticky stakeholder notes connect via animated dashed SVG paths onto a live interactive product screen.
  - **Cards & Hover States:**
    - 4 numbered methodology cards (`01`–`04`) with crisp hover lift and pill category filter chips.
    - Floating nav links use a sliding `.hl` spring indicator pill (`left .5s var(--spring), width .5s var(--spring)`).
    - Top-right email pill includes a built-in one-click **`Copy` micro-interaction** that swaps label/state smoothly.
  - **Navigation:** Fixed floating 3-part pill bar (`top: 18px`): left brand monogram pill, center navigation pill (`Process · Growth · AI · Work · Play · Contact`), right email + `Copy` pill. Auto-tucks cleanly on scroll (`transform .7s var(--ease), opacity .5s`) and uses a slide-over right drawer (`.drawer` + `.scrim`) for detailed project deep dives.
  - **Footer:** Vibrant `#1F3DFF` rounded-top closing band containing a **live timezone & availability strip** (Prague home base + Kraków, London, New York clocks + online overlap window), social pills, `Back to top` pill, and an **edge-to-edge monumental display wordmark** (`Jan Decker`).

### What Makes It Feel Premium vs. Too Heavy for Low-End Devices
- **Premium:** Restraint in typography (two-tone contrast), tactile spring micro-interactions on pills, one-click Copy Email utility, scroll-illuminated manifesto, and purposeful real-time timezone context in the footer.
- **Too Heavy / Avoid:** 9 active `<canvas>` instances (`canvases=9`), a massive `17,907px` scroll height in the latest capture with a roughly `6,200px` pinned stage, SVG `feTurbulence` noise overlays on mobile, and draggable 2D physics sandboxes (`fluffbots.js`).

---

## 2. Reference Audit: `https://www.patricktischendorf.de/`

### Visual Language
- **Color Palette:**
  - Hero Surface: Pure `#FFFFFF`
  - Main Canvas: Warm Alabaster `#F7F7F7` (`--base-color-neutral--light`)
  - Primary Ink / Dark Surface: Matte Charcoal `#212121` (`--base-color-neutral--dark`)
  - Secondary Ink: Slate `#666666` (`--base-color-neutral--neutral`)
  - Hairlines: `1px solid rgba(33, 33, 33, 0.14)` dividers separating every major section and project row.
- **Typography:**
  - Single-family geometric precision: `"Artific"` (`400`), fluidly scaled via root `html { font-size }` (`13.93px` at `1440px`).
  - Monumental display scale: Hero `<h1>` and Selected Project `<h3>` titles at `139.33px` (`10rem`, `line-height: 1.0–1.1`); section labels (`Ausgewählte Projekte`, `Womit kann ich dir helfen?`, `Das sagen meine Kunden`) at `13.93px` (`1rem`) in `#666666`.
  - Oversized **outlined ghost numerals** (`01`, `02`, `03`) at `209px` (`15rem`), `color: transparent` with subtle `1px` stroke.
- **Grid, Spacing & Surfaces:**
  - Extreme architectural whitespace (`padding-section-large` blocks spanning `700px–1500px`), `0px` radii on editorial rows/images paired with pill radii (`999px`) on interactive CTA/menu triggers and circular (`50%`) arrow buttons.
- **Imagery & Dark/Light Handling:**
  - Crisp studio-lit portrait on light neutral `#E5E5E5` backdrop framed inside an `overflow: hidden` parallax container.
  - High-contrast structural transition from `#FFFFFF` hero -> `#F7F7F7` alabaster body -> `#212121` matte charcoal footer.

### Motion System
- **Libraries Detected:** GSAP `3.15.0` (`ScrollTrigger`, `Flip`, `SplitText`, `CustomEase`, `Observer`) + `Lenis` (`duration: 1.5`, `smoothWheel: true`, `autoRaf: true`), strictly guarded by `prefers-reduced-motion: reduce` and `(hover: hover) and (pointer: fine)` media queries.
- **Easing Curves & Durations:**
  - Custom Osmo Ease: `CustomEase.create('osmo', 'M0,0 C0.625,0.05 0,1 1,1')` (`0.8s–1.5s` curtain exits and large surface glides)
  - Power curves: `power3` / `power3.inOut` (`0.6s–0.7s` for cursor quickTo & grid transitions), `power2.out` / `power2.inOut` (`0.45s–0.5s` for preview image swaps and fade-ins), `elastic.out(1, 0.7)` for dropping-cards intro stack.
- **Animation Categories:**
  - **Preloader (`initDroppingCardsLoadingAnimation`):** Session-gated (`sessionStorage.getItem('osmoDroppingCardsShown')`) dropping deck of cards followed by a full-viewport `yPercent: 100` curtain lift with `--ease-osmo`. (~3.5s total on first visit; bypassed on repeat loads).
  - **Hero:** Staggered monumental 3-line display lockup (`Webdesigner / & Webflow / Developer`) with interactive per-character `.is-magnetic` cursor repulsion/stretch (`translate3d + rotate + scale(scaleX, scaleY)`) on fine pointers.
  - **Scroll-Scrubbed Parallax:** Portrait `.parallax-image` scrubs smoothly from `yPercent: -12` to `yPercent: 12` via `ScrollTrigger` (`min-width: 992px` + `no-preference`).
  - **Projects Index + Floating Cursor Preview (`initPreviewFollower`):** Full-width alternating editorial rows (`01`–`03`) separated by `1px` rules. Hovering any row reveals a `gsap.quickTo`-tracked floating preview card centered on the pointer (`xPercent: -50, yPercent: -50`, `duration: 0.6, ease: 'power3'`) whose inner screenshot slides vertically (`yPercent: ±100 -> 0`) depending on hover direction (`index > prevIndex`).
  - **Services Accordion Grid:** 3 hairline-divided vertical columns (`01 Webdesign`, `02 Entwicklung`, `03 ...und mehr`) expanding the active column (`50% 25% 25%`) and fading in its description (`autoAlpha`, `y: 12 -> 0`, `delay: 0.25s`).
  - **Testimonials Sequential Stage:** Single large quote stage with two-phase sequential fade (`fadeOut 450ms -> pause 70ms -> fadeIn 600ms`) driven by circular Prev/Next buttons.
  - **Navigation (`.morph-menu`):** Fixed top-right dark pill (`open +`) morphing smoothly into a dark rounded corner menu sheet (`Home`, `Service`, `Work`, `Blog`, `Kontakt`) over a dimmed `.menu-overlay` scrim, managing `tabIndex`, `aria-expanded`, outside-click, and `Escape` focus return.
  - **Custom Cursor & Magnetic Buttons:** Idle-pausing `.cursor-dot` (`lerp 0.08`, auto-cancels `rAF` when delta `< 0.1px` or tab hidden) + damped spring magnetic pull (`strength: 22px`, `spring: 180`, `damping: 6`) on desktop fine pointers.
  - **Footer:** Matte `#212121` closing block with bold CTA heading (`LASS UNS STARTEN!`), contact info, 3 clean link columns, and giant `tischendorf.` footer wordmark.

### What Makes It Feel Premium vs. Too Heavy for Low-End Devices
- **Premium:** Gallery restraint, hairline divisions, contrast between `14px` section labels and `100px+` project titles, the cursor-following image swapper on project rows, clean idle-pausing `rAF` discipline, and the dark architectural footer.
- **Too Heavy / Avoid:**
  1. **3.5s first-visit blocking preloader** destroys mobile FCP/LCP (`>= 4s`). Must be shortened to `<= 0.85s` and skipped on mobile/reduced-motion/low-power tiers.
  2. **Per-character DOM splitting** (`magnetic-letter` spans) breaks Arabic cursive letter joining (`[dir="rtl"]`) and adds layout measurement overhead.
  3. **Animating `gridTemplateColumns` (`50% 25% 25%`)** triggers layout recalculation on every frame; replace with GPU-composited transforms/opacity/surface accents.

---

## 3. Adaptation Plan for Codiac (`musamusakannike`)

**Brand Identity (Unique to Musa Musa Kannike — Codiac):**
- **Palette ("Warm Alabaster, Obsidian & Burnt Vermilion"):**
  - Canvas `#F8F7F4` (warm architectural paper), Elevated `#FFFFFF`, Subtle `#EFECE6`, Closing Dark Canvas `#111214` (matte obsidian), Primary Ink `#121316`, Secondary Ink `#54565B`, Accent Vermilion `#D94126` / `#C2351C` (accessible ≥ 5.2:1 text contrast on light) and `#FF6B4A` (bright vermilion on dark), crisp `1px` hairlines (`rgba(18, 19, 22, 0.12)`).
  - Replaces heavy `4px` hard-drop brutalist borders and `#ece0e0` pink-grey backgrounds with clean architectural poise while honoring Codiac's signature vermilion-coral + obsidian DNA.
- **Typography:**
  - English (`en`, LTR): `Space Grotesk` (display) + `Plus Jakarta Sans` (body) — loaded *only* on `/en`.
  - Arabic (`ar`, RTL): variable `Cairo` for both display and body — loaded *only* on `/ar`, with `letter-spacing: 0` enforced on headings to preserve cursive shaping and a single font payload to reduce shaping work.

| Codiac Section | Inspiration Mapping (Synthesized, Not Cloned) | Performance & RTL Safeguard |
| :--- | :--- | :--- |
| **Intro Curtain** | Patrick's session-gated curtain lift, condensed to `< 0.9s` (`MK · CODIAC`) | Desktop + `"full"` tier only; completely bypassed on mobile, reduced-motion, and repeat views (`0ms` mobile LCP penalty) |
| **Navbar** | Decker's floating 3-part pill bar + copy-email pill + scroll auto-hide; Patrick's morphing corner drawer sheet on mobile (`Menu +` / `Close ×`) | `transform`-only hide/show; logical `inset-inline` layout eliminates AR text collisions; keyboard + Escape focus restoration |
| **Hero** | Patrick's monumental display typography + subtle desktop portrait parallax; Decker's two-tone headline contrast + crisp portrait stage & inline track framing | Single unified responsive DOM (fixes duplicate `<h1>` bug!); line-mask reveal (no Arabic char split); studio-graded AVIF/WebP portrait `< 45 KB` |
| **Marquee** | Codiac's signature obsidian ticker strip refined with hairline borders & geometric vermilion diamonds | Pure CSS `translate3d`, RTL-mirrored `marquee-rtl`, static grid fallback under `prefers-reduced-motion` |
| **About** | Decker's scroll-scrubbed illuminated manifesto + numbered `01`–`04` metric cards | Word-level (space-preserving) opacity scrub on desktop `"full"` tier; `scaleX` skill bars with logical origin (no `width` animation) |
| **Stack** | Patrick's 3-column hairline-divided panels (`01`–`03`) | Zero `gridTemplateColumns` layout animation; compositor-only surface/accent transitions; touch/click/focus parity |
| **Projects** | Patrick's monumental Index rows (`01`–`07`) + `gsap.quickTo` floating cursor preview card + Decker's Grid card option | Displays all 7 projects (including `Quranic`); cursor preview active only on desktop fine pointer; mobile/Grid uses lazy-loaded touch cards |
| **Experience** | Codiac's career timeline reimagined as an editorial hairline ledger with vertical scroll-linked `scaleY` progress rail | `transform: scaleY` only; logical `inset-inline-start` rail flips cleanly for RTL |
| **Testimonials** | Patrick's single-focus oversized testimonial stage with sequential fade, counter (`01 / 04`), and circular magnetic arrow buttons | `transform + opacity` transitions; RTL-mirrored arrows; keyboard arrow support; `aria-live="polite"` |
| **CTA & Footer** | Unified rounded-top `#111214` obsidian finale combining Decker's live timezone clocks (`WAT` Lagos + `AST` Riyadh) & `Back to top` pill with Patrick's giant bottom wordmark (`CODIAC.` / `كودياك.`) | Zero 406 KB background PNG; hydration-safe client-effect clock; WCAG AA `#A8AAB0` footer contrast & underlined links |
