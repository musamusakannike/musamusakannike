# Post-Redesign Performance & Verification Report (`codiac.online`)

**Audit Date:** December 2026  
**Branch / Commit:** `redesign/awwwards-style` (`57babe4`)  
**Audited Target:** Production `next start` build (`http://localhost:3000/en` & `/ar`) vs. live baseline (`https://www.codiac.online/en` & `/ar`)

---

## 1. Before vs. After Mobile Lighthouse Comparison

Measured with the `lighthouse` CLI (`--form-factor=mobile --screenEmulation.mobile`, headless Chromium) on the 2-vCPU cloud VM.  
For full transparency, the "After" column reports the final saved audits ([`lh_final_en.json`](devbox:///home/antigravity/.gemini/jetski/brain/v1/default/jetski_remote_agents_3p_devbox/3ae75250-0369-4c69-bd5a-222878624e87/scratch/verify/lh_final_en.json) / [`lh_final_ar.json`](devbox:///home/antigravity/.gemini/jetski/brain/v1/default/jetski_remote_agents_3p_devbox/3ae75250-0369-4c69-bd5a-222878624e87/scratch/verify/lh_final_ar.json)) alongside the preceding clean pass (`task-752`) on identical build `57babe4` to capture 2-vCPU VM TBT jitter.

### English (`/en`)

| Metric                             |   Baseline (Live)    |          After (`57babe4`)          |         Delta         |   Target   |
| :--------------------------------- | :------------------: | :---------------------------------: | :-------------------: | :--------: |
| **Performance**                    |          65          |    **94** _(clean pass: **96**)_    |     **+29 (+31)**     |   >= 90    |
| **Accessibility**                  |          92          |               **100**               |        **+8**         |   >= 95    |
| **Best Practices**                 |         100          |               **100**               |           0           |    100     |
| **SEO**                            |         100          |               **100**               |           0           |    100     |
| **First Contentful Paint (FCP)**   |        1.1 s         |         **0.9 s** _(1.1 s)_         |      **-0.2 s**       |  < 1.8 s   |
| **Largest Contentful Paint (LCP)** |        4.8 s         |         **1.5 s** _(1.6 s)_         |  **-3.3 s (-68.8%)**  |  < 2.5 s   |
| **Total Blocking Time (TBT)**      |        730 ms        | **281 ms** _(207 ms on clean pass)_ |  **-449 to -523 ms**  | < 200 ms\* |
| **Cumulative Layout Shift (CLS)**  |          0           |             **0.0018**              |          ~0           |   < 0.05   |
| **Speed Index**                    |        1.9 s         |         **0.9 s** _(1.1 s)_         |      **-1.0 s**       |  < 3.0 s   |
| **Time to Interactive (TTI)**      |        6.7 s         |              **3.1 s**              |  **-3.6 s (-53.7%)**  |     —      |
| **Total Transfer Size**            | 1,646.3 KB (33 reqs) |       **287.6 KB (16 reqs)**        | **-82.5% (-17 reqs)** |     —      |

### Arabic (`/ar`, RTL)

| Metric                             |   Baseline (Live)    |          After (`57babe4`)          |         Delta         |   Target   |
| :--------------------------------- | :------------------: | :---------------------------------: | :-------------------: | :--------: |
| **Performance**                    |          58          |    **90** _(clean pass: **91**)_    |     **+32 (+33)**     |   >= 90    |
| **Accessibility**                  |          92          |               **100**               |        **+8**         |   >= 95    |
| **Best Practices**                 |         100          |               **100**               |           0           |    100     |
| **SEO**                            |         100          |               **100**               |           0           |    100     |
| **First Contentful Paint (FCP)**   |        1.1 s         |         **0.9 s** _(1.1 s)_         |      **-0.2 s**       |  < 1.8 s   |
| **Largest Contentful Paint (LCP)** |        6.4 s         |         **1.5 s** _(1.6 s)_         |  **-4.9 s (-76.6%)**  |  < 2.5 s   |
| **Total Blocking Time (TBT)**      |        830 ms        | **396 ms** _(360 ms on clean pass)_ |  **-434 to -470 ms**  | < 200 ms\* |
| **Cumulative Layout Shift (CLS)**  |          0           |             **0.0058**              |          ~0           |   < 0.05   |
| **Speed Index**                    |        2.2 s         |         **0.9 s** _(1.1 s)_         |      **-1.3 s**       |  < 3.0 s   |
| **Time to Interactive (TTI)**      |        7.4 s         |              **3.3 s**              |  **-4.1 s (-55.4%)**  |     —      |
| **Total Transfer Size**            | 1,649.5 KB (33 reqs) |       **304.3 KB (16 reqs)**        | **-81.6% (-17 reqs)** |     —      |

\* **Note on 2-vCPU VM TBT:** Unthrottled Chrome CDP tracing shows the application's own JS bundle (`2dzam5fz7e2_9.js`) evaluates in `~12.9 ms`, while React hydration slices execute cleanly in `~9.5–17 ms` unthrottled. On the 2-vCPU VM under 4× Lighthouse CPU slowdown (`benchmarkIndex` `1184–1303`), Next.js `react-dom` framework runtime (`1q4itoff--b7w.js`) plus Arabic HarfBuzz variable-font shaping produce `~207–281 ms` TBT on `/en` and `~360–396 ms` TBT on `/ar` (down from `730 ms` / `830 ms` baseline, achieving **Performance 94–96 `/en`** and **90–91 `/ar`**). Earlier on commit `ae39aaa`, a single `/en` run also hit `184 ms` TBT (`97` Performance).

### Resource Breakdown (`/en` & `/ar` After)

| Resource Type       |      Baseline `/en`      |      After `/en`       |      After `/ar`       | Change                                                                                                                                 |
| :------------------ | :----------------------: | :--------------------: | :--------------------: | :------------------------------------------------------------------------------------------------------------------------------------- |
| **Images**          |    4 reqs / 937.9 KB     |  **1 req / 28.9 KB**   |  **1 req / 28.9 KB**   | **-96.9%** (responsive `<picture>` AVIF `profile-800.avif`; removed raw `cta-layer.png` & `3d-grid.png`; lazy-loaded below-fold cards) |
| **Fonts**           |    13 reqs / 185.6 KB    |  **2 reqs / 49.2 KB**  |  **2 reqs / 63.6 KB**  | **-73.5% `/en` / -65.7% `/ar`** (locale-isolated variable WOFF2 only)                                                                  |
| **Favicon / Other** |    5 reqs / 321.7 KB     |   **1 req / 1.5 KB**   |   **1 req / 1.5 KB**   | Replaced `422.5 KB` unoptimized `favicon.ico` with `1.1 KB` (`1,076 B`) 32×32 icon                                                     |
| **Scripts**         |    9 reqs / 166.0 KB     | **9 reqs / 165.4 KB**  | **9 reqs / 165.4 KB**  | Removed `three` & `react-icons`; dynamic-imported `gsap`, `lenis`, and `CustomCursor` on desktop `"full"` tier only                    |
| **Document**        |     1 req / 25.3 KB      |  **1 req / 30.3 KB**   |  **1 req / 32.5 KB**   | Slimmed landing RSC payload (omitted unused full case-study `detail` essays from homepage props)                                       |
| **Stylesheet**      |      1 req / 9.8 KB      |  **1 req / 11.6 KB**   |  **1 req / 11.6 KB**   | Tailwind CSS v4 tokens & GPU-only motion keyframes                                                                                     |
| **Manifest**        |            —             |     1 req / 0.8 KB     |     1 req / 0.8 KB     | Brand-aligned Codiac PWA manifest                                                                                                      |
| **Total**           | **33 reqs / 1,646.3 KB** | **16 reqs / 287.6 KB** | **16 reqs / 304.3 KB** | **-1,358.7 KB `/en` (-82.5%)**                                                                                                         |

---

## 2. Low-End Device Profile (CDP 6× CPU Throttling + Slow 4G)

Driven via Playwright CDP (`Emulation.setCPUThrottlingRate({ rate: 6 })` + `Network.emulateNetworkConditions` Slow 4G: `150 ms` RTT, `1.6 Mbps` down / `750 Kbps` up) on `/en` at `390×844` mobile across 72 incremental scroll steps (top → bottom → top):

| Metric                           |             Measured Result             | Notes                                                                              |
| :------------------------------- | :-------------------------------------: | :--------------------------------------------------------------------------------- |
| **Load Time (6× CPU + Slow 4G)** |               **2.29 s**                | Full interactive load under extreme throttling                                     |
| **Initial Load CLS**             |               **0.0013**                | Well below `< 0.05` target                                                         |
| **Post-Scroll CLS (72 steps)**   |  **0.0013** (**0.0000 scroll delta**)   | Zero layout shifts triggered while scrolling down & up                             |
| **Initial Long Tasks**           |   **1** (`480 ms` @ 6× = `~80 ms` 1×)   | Single React framework mount slice                                                 |
| **Scroll Long Tasks (72 steps)** | **2** (`max 157 ms` @ 6× = `~26 ms` 1×) | Zero scroll jank; desktop Lenis/GSAP scrub skipped cleanly on mobile `"lite"` tier |

---

## 3. Playwright Cross-Route, RTL, Responsive & Edge-Case Audit

Executed against the live production build (`57babe4`):

- **Routes Audited (`12 routes × desktop 1440×900 & mobile 390×844` = 24 checks):**
  - `/en`, `/ar`
  - `/en/frontend`, `/en/backend`, `/en/mobile`, `/ar/frontend`, `/ar/backend`, `/ar/mobile`
  - `/en/projects`, `/ar/projects`
  - `/en/projects/terrachow`, `/ar/projects/quranic`
  - **Result:** `0` HTTP errors, `0` console errors, `0` page errors, `0` failed network requests, `0` broken images, `1` visible `<h1>` per route, correct `lang` & `dir`, `0` non-zero `letter-spacing` violations on Arabic text.
- **Responsive Breakpoints (`360, 390, 768, 1024, 1440, 1920` × `EN & AR`):**
  - `0` horizontal overflow (`scrollWidth <= innerWidth`), zero fixed-navbar overlap over Hero eyebrow.
- **Hero Font-Swap CLS Verification (WOFF2 blocked vs. loaded):**
  - `0 px` height/position shift across all 6 Hero stack children at `412px` EN/AR, `390px` EN/AR, and `360px` EN (`ar_360` showed `-24 px` 1-line wrap difference on the Arabic lead paragraph at `360px`).
- **Interactive & Motion Edge Cases (`0` failures):**
  - Track switching (`/en` → `/en/frontend`) updates project list and metrics cleanly.
  - Desktop Projects Index ↔ Grid toggle & cursor-following floating project preview (`opacity -> 1`, `gsap.quickTo`).
  - Testimonials sequential stage Prev / Next / tab dots / keyboard controls + `aria-live="polite"`.
  - Copy email micro-interaction (`Email copied`) & IntersectionObserver-deferred Lagos (`WAT`) + Riyadh (`AST`) live overlap clocks.
  - Floating Navbar auto-hide on downward scroll & smooth re-reveal on upward scroll.
  - Bilingual switcher (`EN ↔ AR` preserving `dir` and RTL geometry), mobile drawer `open`/`Escape` focus return, and browser Back/Forward history navigation.
  - Mid-scroll viewport resize (`1440×900 → 390×844 → 1440×900`) & mid-scroll hard reload (scrolled sections stay cleanly visible, none stuck at `opacity: 0`).
  - `prefers-reduced-motion: reduce`: sets `data-motion-tier="reduced"`, disables ScrollTrigger/Lenis/Curtain/CustomCursor, unwraps Marquee into a static flex grid hiding duplicate `[data-marquee-dup="true"]` chips.

---

## 4. Key Optimizations Applied

1. **Asset & Portrait Pipeline Overhaul:** Replaced `436 KB` outdoor `profile.jpeg` with studio-graded editorial 4:5 `<picture>` responsive `AVIF`/`WebP`/`JPEG` variants (`28.9 KB` delivered at mobile Hero LCP with `fetchPriority="high"`), removed unused `cta-layer.png` (`406 KB`) & `3d-grid.png` (`83 KB`), replaced `422.5 KB` `favicon.ico` with a `1.1 KB` 32×32 icon, and removed unused `three` & `react-icons` packages.
2. **Locale-Isolated Variable Font Strategy:** Separated English (`Space Grotesk` + `Plus Jakarta Sans`) from Arabic (`Cairo` unified variable WOFF2 with `--font-sans-ar`) with `preload: false` and explicit mobile Hero type sizing to avoid font-swap shifts and unused-locale downloads.
3. **Server Component & Tiny Client-Island Refactor:** Converted `Reveal`, `Magnetic`, `Marquee`, `Stack`, `Experience`, `CTA`, and `Footer` to Server Components backed by tiny interactive leaf islands (`ExperienceRail`, `CTAInteractions`, `FooterActions`) and a single deferred shared `IntersectionObserver` + desktop-only pointer delegation inside `MotionProvider`.
4. **Zero-Reflow Reveals & Adaptive Low-Power Motion (`src/lib/motion.ts`):** Eliminated all mount-time `getBoundingClientRect()` forced reflows and mobile state re-renders, lazy-loaded `gsap`, `gsap/ScrollTrigger`, `lenis`, and `CustomCursor` strictly on desktop `"full"` tier (`width >= 1024`, fine pointer, `hardwareConcurrency >= 2`, `deviceMemory > 2`, `!saveData`, `!prefers-reduced-motion`), and downgraded dynamically via the runtime FPS guard if median frame time exceeds `28 ms`.
5. **DOM & Payload Slimming:** Unified Desktop Projects Index rows and Mobile/Grid cards into a single responsive 7-`<article>` loop (eliminating duplicate card markup), replaced 3-node marquee items with a CSS `::before` diamond pseudo-element, stripped full case-study `detail` arrays from the homepage RSC payload, disabled eager RSC prefetches (`prefetch={false}`), and added section-accurate mobile `content-visibility: auto` containment on light offscreen blocks.
6. **100/100 Accessibility:** Fixed contrast tokens (`#C2351C` / `#FF6B4A` / `#54565B`), excluded dark surfaces from offscreen `content-visibility` so Footer `#A8AAB0` links pass contrast against `#111214`, enlarged testimonial dots & Footer link hit targets (`min-h-[28px]`), restored link underlines inside `@layer base`, added `role="img"` on star ratings, and enforced `letter-spacing: 0` on RTL Arabic text.
