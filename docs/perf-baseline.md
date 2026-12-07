# Performance & UX Baseline Audit (`codiac.online`)

**Audit Date:** December 2026  
**Audited Targets:** `https://www.codiac.online/en` and `https://www.codiac.online/ar`, plus local Next.js `16.3.0` repository inspection.

---

## 1. Current Architecture & Sections Audited

| Route / Component                 | Purpose                                                     | Observations                                                                                                                                                                                                                                         |
| :-------------------------------- | :---------------------------------------------------------- | :--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/app/[lang]/layout.tsx`       | Locale shell, JSON-LD, Google Fonts                         | Loads **all 4 font families** (`Rajdhani`, `Space Grotesk`, `Cairo`, `Tajawal` — 13 WOFF2 files, `185.6 KB`) regardless of active language                                                                                                           |
| `src/components/Navbar.tsx`       | Top ruler bar + boxed navbar + fullscreen mobile drawer     | `window.scrollY` listener fails to reflect scroll state because `html, body { height: 100% }` traps scroll inside `body`; AR desktop links collide with Track switcher                                                                               |
| `src/components/Hero.tsx`         | Asymmetric desktop hero + dark background-image mobile hero | **Duplicate DOM**: renders two separate `<section>` trees (`lg:hidden` and `hidden lg:flex`); only `<h1>` sits inside mobile `lg:hidden` (`vis: false` on desktop); mobile hides Musa's portrait behind dark gradient CSS background and drops stats |
| `src/components/Marquee.tsx`      | Infinite tech ticker                                        | Pure CSS marquee; pauses on hover; RTL keyframes exist                                                                                                                                                                                               |
| `src/components/About.tsx`        | Bio, skill bars, 4 stat cards, Quick Contact                | Animates `width` CSS property on skill bars; brutalist `4px` hard shadows                                                                                                                                                                            |
| `src/components/Stack.tsx`        | 3 specialization cards                                      | Static grid with `hover:-translate-y-1`                                                                                                                                                                                                              |
| `src/components/Projects.tsx`     | Featured work grid                                          | Hard-caps with `.slice(0, 6)`, **omitting `Quranic` (2026)** on the homepage                                                                                                                                                                         |
| `src/components/Experience.tsx`   | 4-item vertical timeline                                    | Static timeline; uses non-composited `box-shadow` pulse keyframe (`dot-pulse`)                                                                                                                                                                       |
| `src/components/Testimonials.tsx` | 4-card 2×2 grid                                             | Heavy vertical stack (~`1000px+` tall on mobile)                                                                                                                                                                                                     |
| `src/components/CTA.tsx`          | Contact banner                                              | Loads raw `406 KB` `public/cta-layer.png` via unoptimized CSS `backgroundImage`                                                                                                                                                                      |
| `src/components/Footer.tsx`       | Brand, 4 columns, legal bar                                 | Low-contrast `text-zinc-500` on `#0A0E11` and link distinguishable only by color (`A1 info tech`)                                                                                                                                                    |

---

## 2. Visible Bugs, Contrast, RTL & Asset Issues

1. **Broken Root Scroll Container (`src/app/globals.css`):**
   - `html, body { height: 100%; width: 100vw; overflow-x: hidden; }` locks `documentElement.scrollHeight` at `900px` (`844px` on mobile) while `document.body.scrollHeight` is `8,225px` (desktop) / `15,776px` (mobile). Consequently, `window.scrollY` stays `0`, breaking scroll-reactive UI, sticky positioning, and ScrollTrigger/Lenis.
2. **Hidden `<h1>` on Desktop (`src/components/Hero.tsx`):**
   - Desktop renders `<p aria-hidden="true">` instead of `<h1>`, leaving the sole `<h1>` inside `lg:hidden` (`vis: false` in Playwright desktop metrics).
3. **Arabic (`ar`) RTL Header Collisions:**
   - Desktop `/ar` navbar (`1440px`) clips `CODIAC` on the left of the ruler bar, and `آراء العملاء` crowds/collides with the Track dropdown pill because `max-w-7xl` + fixed horizontal padding cannot accommodate wider Arabic labels alongside two brand names and three action controls.
4. **Heavy Unoptimized Images & Competing Preloads:**
   - `public/profile.jpeg` (`436 KB`, `1200×1200`) has ungraded outdoor background clutter (van, yellow buildings, palms) and is rendered via CSS `background-image` on mobile (invisible to Next.js `<Image>` optimization and Lighthouse LCP preload discovery).
   - `public/cta-layer.png` (`406 KB`, `1920×1080`) loads unoptimized via CSS `backgroundImage`.
   - `public/3d-grid.png` (`83 KB`) has `priority` on desktop Hero, competing with the portrait for early bandwidth.
5. **Accessibility Contrast & Link Semantics:**
   - Lighthouse Accessibility `92` flags `color-contrast` (`#FF634E` text on `#FFFFFF`/`#FAFAFA` achieves ~`3.0:1`, below WCAG AA `4.5:1`) and `link-in-text-block` in footer attribution.
6. **Dead Dependencies & Orphaned Components:**
   - `three` (`^0.185.1`) and `react-icons` (`^5.7.0`) are installed in `package.json` with zero imports in `src/`.
   - `gsap` (`^3.15.0`) and `lenis` (`^1.3.26`) are installed but completely unused.
   - `src/components/TrackSwitcher.tsx` exists in `src/components/` but is unused, and `src/app/[lang]/projects/page.tsx` imports `headers` unused.
7. **Inconsistent Brand Palette Artifacts:**
   - `src/app/manifest.ts` and `src/app/opengraph-image.tsx` still use legacy `#00FF66` neon green instead of Codiac's actual brand tokens.
8. **`src/proxy.ts` Matcher Gap:**
   - Static exclusion regex excludes `webp`, `jpg`, `png`, `svg`, etc., but omits `avif` — risking redirect interference if `.avif` assets are served from `public/`.

---

## 3. Baseline Mobile Lighthouse Audit (`codiac.online`)

Run via `lighthouse` CLI (`--chrome-flags="--headless=new"`, mobile profile, simulated throttling):

| Metric                             |       `/en` (Live)       |       `/ar` (Live)       |    Target    |
| :--------------------------------- | :----------------------: | :----------------------: | :----------: |
| **Performance**                    |          **65**          |          **58**          |  **>= 90**   |
| **Accessibility**                  |            92            |            92            |    >= 95     |
| **Best Practices**                 |           100            |           100            |     100      |
| **SEO**                            |           100            |           100            |     100      |
| **First Contentful Paint (FCP)**   |          1.1 s           |          1.1 s           |   < 1.8 s    |
| **Largest Contentful Paint (LCP)** |        **4.8 s**         |        **6.4 s**         | **< 2.5 s**  |
| **Total Blocking Time (TBT)**      |        **730 ms**        |        **830 ms**        | **< 200 ms** |
| **Cumulative Layout Shift (CLS)**  |            0             |            0             |    < 0.05    |
| **Speed Index**                    |          1.9 s           |          2.2 s           |   < 3.0 s    |
| **Time to Interactive (TTI)**      |          6.7 s           |          7.4 s           |      —       |
| **Total Transfer Size**            | **1,646.3 KB** (33 reqs) | **1,649.5 KB** (33 reqs) |      —       |

### Resource Breakdown (`/en` Mobile)

| Type        | Requests | Transfer Size | Notes                                                                                    |
| :---------- | :------: | :-----------: | :--------------------------------------------------------------------------------------- |
| Images      |    4     | **937.9 KB**  | Unoptimized `/cta-layer.png` + CSS bg `/profile.jpeg` + `/3d-grid.png`                   |
| Other       |    5     |   321.7 KB    | —                                                                                        |
| Fonts       |  **13**  | **185.6 KB**  | All 4 font families (`Rajdhani`, `Space Grotesk`, `Cairo`, `Tajawal`) downloaded upfront |
| Scripts     |    9     |   166.0 KB    | Includes `unused-javascript` (~30 KiB) & `legacy-javascript` (~24 KiB)                   |
| Document    |    1     |    25.3 KB    | (`27.0 KB` on `/ar`)                                                                     |
| Stylesheets |    1     |    9.8 KB     | Render-blocking CSS (`~100 ms` penalty)                                                  |

### Key Bottleneck Diagnostics (Lighthouse)

- `largest-contentful-paint` (`4.8s` EN / `6.4s` AR) + `lcp-discovery-insight`: Mobile LCP uses a CSS `background-image` (`url('/profile.jpeg')`), preventing browser preload discovery and inflating payload (`image-delivery-insight`: est. `201 KiB` savings).
- `total-blocking-time` (`730ms` EN / `830ms` AR) + `mainthread-work-breakdown` (`3.2s` EN / `3.8s` AR).
- `color-contrast` & `link-in-text-block` accessibility failures.
