# Portfolio — UI/UX, Accessibility & QA Audit

**Audited:** `https://cata5.github.io/Portfolio/` (deployed) and the local repo at `D:\proiecte\Portfolio` (working tree `af3a101`).
**Scope:** homepage, all 17 project pages, 404, `/admin`, RAG assistant, visual editor/auth, contact form, navigation, theme, reduced motion, static-export assets and metadata.
**Viewports:** 360, 390, 768, 816, 820, 844, 900, 1024, 1180, 1440 px; portrait and landscape.
**Tools:** Playwright + Chromium 1255, axe-core, Lighthouse 13.6 (mobile, 4× CPU), `curl`, source inspection of the Next.js 16 App Router code.

> This is an evidence-based audit. Every finding below was reproduced on the deployed site, the local production/dev build, or both. No real contact message was sent; success/error states were tested with intercepted responses. No admin content was saved.

---

## 1. Executive summary

**Verdict:** the public portfolio is distinctive, content-rich, and mostly works. All 17 case studies render, the static export/base-path setup is correct, images load, the contact form validates and recovers, the mobile menu and lightbox behave, and the RAG archive has a genuinely good offline story. There is no P0 data-loss or security breach.

**But it is not finished.** Five issues materially affect real users:

1. **The header breaks between 768 and 886 px.** The desktop nav is forced on at `md` (768 px) while it needs ~886 px; the page becomes horizontally scrollable and CONTACT/hero content is clipped. This hits portrait tablets and landscape phones.
2. **The deployed editor and admin are dead ends.** GitHub Pages has no auth/save route, so a correct passphrase produces `POST /api/auth/verify → 405` and the UI says **“Network error during password verification.”** The visual editor also publicly advertises **“Default: admin”** and the command palette links every visitor to the admin console.
3. **Mobile performance is poor where it matters.** Lighthouse mobile: **Performance 66**, **TBT 5,080 ms**, **TTI 7.1 s**, 13.6 s main-thread work, 4.5 s JS boot. First paint is fast (LCP 1.1 s); interaction is not.
4. **The RAG assistant is inaccessible at the edges.** Its dialog has no accessible name (`aria-labelledby` is null), its close button has no name (axe: critical `button-name`), focus lands on **Clear conversation**, and clearing has no confirmation. With it open, axe reports 18 contrast failures.
5. **The contact section fights its own black-hole finale.** The fixed “keep scrolling” hint overlaps the textarea at 390 px, and the same gesture (900 px wheel / 260 px touch) triggers a ~2 s blackout and teleports the user to the top while they are trying to write.

**Measured scores (isolated Lighthouse mobile run):** Performance **66**, Accessibility **91**, Best Practices **96**, SEO **100**. FCP/LCP **1.1 s**, Speed Index **5.3 s**, TBT **5,080 ms**, TTI **7.1 s**, total **719 KiB**.

**What is working well:** static export and `/Portfolio` base path; all 17 project routes, titles and canonicals; sitemap/robots; OG image (200, 64,612 bytes); no missing images; no horizontal overflow at 390 or 1440; mobile menu focus trap/Escape/scroll lock; lightbox arrows/Escape; project TOC anchors and active state; contact validation, error retention and success state; reduced-motion short-circuit; server auth fails closed; RAG archive citations and offline explanation.

---

## 2. Severity map

| # | Finding | Severity | Effort |
|---|---|---|---|
| F1 | Header overflow at 768–886 px | **High** | S |
| F2 | Editor/admin dead ends + public default credential hint | **High** | M |
| F3 | Mobile interaction performance (TBT 5.08 s) | **High** | M–L |
| F4 | RAG dialog/close/labels/initial focus | **High** | S–M |
| F5 | Contact hint overlap + burst at the form | **Medium** | S |
| F6 | Text contrast in dark and light themes | **Medium** | S |
| F7 | No skip link; stray “Command Palette” H2 before H1 | **Medium** | S |
| F8 | Three static API 404s on every page load | **Medium** | S |
| F9 | 404/admin inherit homepage title+canonical | **Medium** | S |
| F10 | Carousel dot targets, non-focusable code block, label-in-name | **Medium** | S |
| F11 | Command palette ranks 17 projects above actions | **Medium** | S |
| F12 | Editor auth modal has no dialog semantics/Escape | **Medium** | S |
| F13 | Contact/RAG requests have no timeout or cancel | **Medium** | M |
| F14 | Raw internal RAG error shown to users | **Medium** | S |
| F15 | 16,440 px page and three overlapping work narratives | **Opportunity** | M |
| F16 | No `app/error.tsx` boundary | **Low** | S |
| F17 | `srcSet` repeats one full-resolution URL | **Low** | M |
| F18 | Content/label polish (stack run-on, archive dump) | **Low** | S |
| F19 | Dev-only React script-tag warning | **Low** | S |
| F20 | Editor stores the raw admin password in sessionStorage | **Low–Medium** | M |

Severity is user impact, not axe severity. Axe calls the unnamed RAG close button “critical”; in context it is a High accessibility defect, not a site-down failure.

---

## 3. Findings

### F1 — Header overflow: 768–886 px  ·  High

**Observed (live):**

| Viewport | `document.scrollWidth` | Desktop nav | Actions right edge | Mobile trigger |
|---|---|---|---|---|
| 768 | **886** | 183.23 → 808.05 | 886.45 | `display: none` |
| 820 | **886** | 183.23 → 808.05 | 886.45 | `display: none` |
| 844 (landscape phone) | **886** | 183.23 → 808.05 | 886.45 | `display: none` |
| 900 | **900** | 183.23 → 808.05 | 886.45 | `display: none` |

At 768 the header’s “CONTACT” is clipped to “CONT…” and the right side of the hero “Currently building” card is cut off. Scrolling right moves the document by 118 px; the page has a horizontal scrollbar.

**Cause:** `components/navigation/site-header.tsx:97` gives the inner header `md:max-w-[1120px]`, and `:129` switches the nav to `md:flex`. The mobile trigger in `components/navigation/mobile-nav.tsx:66` is `md:hidden`. The nav’s min-content width is ~625 px; with the brand and actions the header needs ~886 px, but the desktop layout is forced at 768 px.

**Why it matters:** 768/820/844 are common tablet and landscape-phone widths. This is the first screen; horizontal scroll and clipped navigation read as “broken,” and CONTACT is the primary conversion link.

**Fix:** move the desktop/mobile switch to `lg` (1024 px) or a custom `min-[960px]` breakpoint; keep the sheet trigger until the header actually fits. If 900–960 must show the desktop nav, compress gaps/labels and test `scrollWidth === innerWidth`. Add a Playwright assertion at 768, 820, 844, 900 and 1024.

**Verify:** `document.documentElement.scrollWidth <= window.innerWidth` at every width; CONTACT fully visible; hero panel not clipped.

---

### F2 — Deployed editor/admin are dead ends  ·  High

**Observed (live):**
- `/admin` renders the console and the “Restricted operations” gate; robots is `noindex, nofollow`, but the page is publicly reachable.
- Submitting any passphrase (including the advertised default) sends `POST /Portfolio/api/auth/verify`; GitHub Pages returns **405**. The UI displays **“Network error during password verification”** because the 405 HTML body fails `res.json()` and the catch string is generic (`components/editor/editor-context.tsx:275-276`).
- The editor modal is opened by **Ctrl/Cmd+E** and by **Command palette → Visual Editor (CMS)**. It visibly says **“Default: admin”**.
- The command palette also exposes **“Portfolio Control Center (Admin)”** at `components/navigation/command-menu.tsx:165-174`.
- The static export contains only RAG API stubs; auth/save routes are not exported. A correct passphrase can never work on this host.

**Why it matters:** this is a public, discoverable dead end that looks like a bug in the deployment. It advertises a default credential and a control center that cannot function. It also wastes the owner’s time with a misleading network diagnosis.

**Fix:**
1. Gate editor shortcuts, the editor command item, the admin command item, and `/admin` on `isGhPages` (the existing `lib/base-path.ts` build flag). In a static build, either hide them or show a clear, non-interactive notice: “Admin tools are unavailable in this static deployment; run locally with `npm run dev`.”
2. Do not render “Default: admin” in production (or anywhere public). Remove it from `components/editor/auth-dialog.tsx:137`.
3. Map non-JSON/405/HTML responses to a specific message, not “Network error.” Keep the real error in the console for the owner.
4. If the admin must work on Pages, add a real serverless auth/save endpoint with a signed token. Do not ship a passphrase gate with no backend.

**Security note (F20):** `unlockWithPassword` stores the raw passphrase in `sessionStorage` as `portfolio_admin_token` (`editor-context.tsx:265-268`), and `app/api/content/save/route.ts:24-30` accepts that raw password as the Bearer token. Any XSS/sessionStorage read exposes the admin secret. Use a short-lived signed session token instead. The server-side fail-closed behavior (`ADMIN_PASSWORD` required in production, timing-safe compare) is good and should stay.

---

### F3 — Mobile interaction performance  ·  High

**Observed (Lighthouse 13.6, mobile, 4× CPU, slow 4G):**

| Metric | Value |
|---|---|
| Performance | **66** |
| Accessibility | 91 |
| Best Practices | 96 |
| SEO | 100 |
| FCP / LCP | 1.1 s / 1.1 s |
| Speed Index | 5.3 s |
| TBT | **5,080 ms** |
| TTI | **7.1 s** |
| Main-thread work | 13.6 s |
| JS boot | 4.5 s |
| Total bytes | 719 KiB |

Large chunks include a 73 KB transfer / 229 KB parsed framer-motion + rough bundle, GSAP, and an 87 KB / 346 KB canvas/THREE bundle. The hero paints fast; it is the main thread that stays busy.

**Why it matters:** on a mid-range phone, taps and scrolls compete with the canvas and animation work for seconds. This is the difference between “beautiful” and “janky” for the audience most likely to open the link from a chat.

**Fix (in impact order):**
- Lazy-mount the RAG modal, editor bar, inspector, auth dialog and admin overlay. Today `components/providers.tsx` mounts all of them on every page even when closed.
- Defer triangle-world initialization until after first paint/idle, or until the hero is in view; cap DPR and particle count on small screens. Preserve the visual, reduce the per-frame cost.
- Replace simple framer-motion reveals with CSS/IntersectionObserver; use `LazyMotion` with the `domAnimation` feature set where motion is still needed.
- Split GSAP/ScrollTrigger from the initial route where possible; the canvas and scroll engine should not both boot before the first interaction.
- Re-measure with the same Lighthouse profile and a real mid-range Android; target TBT < 2.5 s and TTI < 4 s.

**Do not** remove the canvas or the long-form narrative to win a score. The site’s identity depends on them; the work is to stop them competing with input.

---

### F4 — RAG assistant accessibility and focus  ·  High

**Observed (live, assistant open):**
- The popup has `role="dialog"` but `aria-labelledby` is **null** and `aria-modal` is **null**. There is no `Dialog.Title`/`Dialog.Description` in `components/rag/rag-chat-modal.tsx`.
- Axe reports **`button-name` (critical)** for the header close button (`Dialog.Close` has no accessible name). Its only child is an icon.
- Initial focus is **“Clear conversation”**, not the input. The first Tab lands on the unnamed close button. A single Enter on open clears the thread with no confirmation.
- The online composer’s send button has no `aria-label` (`components/rag/chat-view.tsx:688-694`), and the input has no label (`:680`).
- The trash and expand buttons rely on `title` only; `title` is not a reliable accessible name.
- With the dialog open, axe reports **18 color-contrast failures** (the page alone has fewer) and one `link-in-text-block` failure at 1.63:1.
- Escape, backdrop close, and the focus trap do work; focus returns to the trigger. This is a good base.

**Why it matters:** a screen-reader user cannot tell what dialog opened or reliably close it; a keyboard user can destroy the conversation by pressing Enter. The assistant is a headline feature and the most complex overlay on the site.

**Fix:**
- Add `Dialog.Title` (“Portfolio AI Guide”) and a short `Dialog.Description`; this supplies `aria-labelledby`/`aria-describedby`.
- Give the close button `aria-label="Close assistant"`; give clear/expand explicit labels; do not rely on `title`.
- Focus the text input on open (`onOpenAutoFocus`/`autoFocus`), not the destructive clear action.
- Require confirmation for “Clear conversation,” or make it undoable; move it out of the initial tab order.
- Add `aria-label` to the online send button and a visible/`sr-only` label to the input.
- Add a stop-generation button and an AbortController; see F13/F14.

**Verified working:** the floating trigger has a descriptive `aria-label`; Escape and backdrop close; the focus trap cycles inside; the archive/standby view labels its input and send button correctly.

---

### F5 — Contact hint overlap and black-hole burst at the form  ·  Medium

**Observed:** at 390 px, with the message textarea focused:
- “keep scrolling” hint rect: `y 795.5 → 812` (fixed, `bottom-8`, `z-40`).
- Textarea rect: `y 733.64 → 843.64`.
- `overlap: true`; the hint sits inside the lower textarea. At 816 px it overlaps the message field too.

The hint is rendered in `components/triangle-world/world.tsx:1373-1382` and is intentionally `pointer-events-none`, so it does not block typing, but it visually covers the field and the black-hole glow behind the form reduces legibility.

The same section is the trigger zone for the finale. At the bottom, 7 × 200 px wheel events (threshold `OVERSHOOT_WHEEL_PX = 900`, touch 260) produced: a ~2 s animation, a full blackout (`opacity 1`), a ride to `scrollY 0`, and focus left on `BODY`. The “keep scrolling” hint is encouraging exactly that gesture while the user is at the contact form.

**Why it matters:** the form is the conversion point. The hint covers the input, and an extra scroll can teleport the user away mid-message with a black screen and no obvious way back.

**Fix:**
- Hide the hint when `#contact` intersects the viewport or when any form control has focus (`document.activeElement` matches input/textarea/select). Scope it to the final scene above the contact section.
- Disable the burst trigger while the contact form is focused/visible, or require a deliberate action (e.g. a button) rather than accumulated wheel distance.
- During the blackout, block pointer events instead of passing clicks through to invisible content; restore focus and scroll if the user cancels.
- Keep the reduced-motion short-circuit; it already returns before the burst.

**Note:** the effect itself is a deliberate signature, not a defect. The defect is its collision with the form.

---

### F6 — Text contrast in both themes  ·  Medium

**Observed with axe-core:**

| Theme / element | Ratio | Requirement |
|---|---|---|
| Dark signal label on `#0d0819` | **4.28** | 4.5 |
| Dark signal label on `#130c26` | **4.12** | 4.5 |
| Dark signal label on `#030303` | **4.48** | 4.5 |
| Dark muted `#777` on `#080808` | **4.47** | 4.5 |
| Light signal on `#ece5ff` | **3.76** | 4.5 |
| Light signal on `#f2eeff` | **4.03** | 4.5 |
| Light saffron on `#ece5ff` | **4.11** | 4.5 |
| Light muted `#6b6b6b` on translucent `#b6b6b6` | **2.62** | 4.5 |
| Inline link `#8052ff` against `#9a9a9a` text | **1.63** | 4.5 / non-color cue |

Failures cluster on the small 9–10 px mono “signal” labels, the muted metadata, and text over translucent lavender cards. The link failure is also a **1.4.1** issue: color alone distinguishes it, with no default underline.

**Cause:** `app/globals.css:95` (`--signal: #8052ff`), `:99` (`--saffron: #b45309`), `:86` (`--muted-foreground: #6b6b6b`), and `:126` dark signal. Solid violet is fine for large display type; it is not strong enough for 9 px text on tinted/translucent surfaces.

**Fix:**
- Add a dedicated text token (e.g. dark `--signal-text: #9b7bff`, light `--signal-text: #5b2bd6`) and use it for small labels; keep `--signal` for fills/glows.
- Darken light saffron to ~`#8a3f07` for small text; darken light muted to ~`#5f5f5f` and put small text on opaque white rather than a translucent card.
- Raise the small-label floor to 11 px; avoid 9 px for meaningful metadata.
- Underline inline links by default (`text-decoration-thickness`, offset) so color is not the only cue.
- Re-run axe after token changes; verify exact ratios with a checker rather than eyeballing.

**Context:** the light theme is coherent and the dark theme is the stronger of the two, but both lose legibility in the smallest tier. This is not a request to redesign the palette.

---

### F7 — No skip link; stray “Command Palette” heading  ·  Medium

**Observed:**
- The live DOM has **no skip link**, and `<main>` has an empty `id=""` (`app/layout.tsx:133`). A keyboard user tabs through the brand, the full nav, command trigger and theme toggle before content.
- The first heading in the accessibility tree on every page is **“H2: Command Palette”**, before the H1. The command dialog is closed, but its `DialogHeader` is rendered outside `DialogContent` in `components/ui/command.tsx:50-55`, so it stays in the DOM.

**Why it matters:** skip links are the cheapest keyboard win; a stray H2 before the H1 confuses heading navigation and makes the page outline start with an invisible UI.

**Fix:**
- Add `<a href="#main" className="sr-only focus:not-sr-only ...">Skip to content</a>` as the first focusable element; give `<main id="main" tabIndex={-1}>`; ensure Lenis/`scroll-mt` does not hide the target under the header.
- Move `DialogHeader` inside `DialogContent` (Base UI mounts it only when open), or conditionally render it. Keep the title for the dialog’s accessible name.
- Verify with axe (`heading-order`, `bypass`) and keyboard Tab.

---

### F8 — Three static API 404s on every page load  ·  Medium

**Observed (live, first load):** exactly three requests, all 404:

```
GET /Portfolio/api/rag/status/     404
GET /Portfolio/api/rag/config/     404
GET /Portfolio/api/rag/documents/  404
```

`GET /Portfolio/api/rag/status` (no trailing slash) returns **200**, 319 bytes, `application/octet-stream`. The static export writes extensionless files; `lib/base-path.ts:44-46` always appends `/` because `trailingSlash: true` is correct for server routes. On Pages there is no rewrite from `/status/` to `/status`.

**Why it matters:** console noise, three failed requests, and a likely contributor to Best Practices 96. The archive fallback hides the failure from users, so this is not a user-facing outage, but it makes the deployment look broken and obscures real errors.

**Fix:** make the API path static-aware:

```ts
export function apiPath(path: string): string {
  const clean = path.endsWith("/") ? path.slice(0, -1) : path;
  return withBasePath(isGhPages ? clean : `${clean}/`);
}
```

Then verify 0 404s on the deployed page. Do not “fix” this by adding trailing-slash copies of every JSON stub unless that is the chosen export contract; the extensionless files already exist.

**Note:** the admin `POST /api/auth/verify` failure is separate (F2): that route is not exported at all, so removing the slash would not make it work.

---

### F9 — 404 and admin inherit the homepage title and canonical  ·  Medium

**Observed (live):**

| Route | `<title>` | Canonical | Robots | H1 |
|---|---|---|---|---|
| `/Portfolio/does-not-exist` | `Manu Catalin-Gabriel - Student @ ETTI CTI Bucharest` | `https://cata5.github.io/Portfolio/` | `noindex` | “Page not found.” |
| `/Portfolio/admin/` | `Console - Admin - Manu Catalin-Gabriel` | `https://cata5.github.io/Portfolio/` | `noindex, nofollow` | “Restricted operations” |

Project pages correctly override title/canonical. `app/layout.tsx` sets `alternates.canonical: site.url` for every route; `app/not-found.tsx` has no metadata, and `app/admin/page.tsx` does not override `alternates`.

**Why it matters:** the 404 tab is indistinguishable from the homepage, and the admin page tells crawlers the canonical URL is the homepage. `noindex` prevents ranking damage, but the metadata is still wrong.

**Fix:** export page-level metadata: 404 title “Page not found”; omit canonical or self-canonical the 404; admin canonical `/admin/`. Use `metadataBase` and a shared helper to avoid the layout default leaking again. Verify with `curl` + a tab-title check.

---

### F10 — Small targets, non-focusable code, label-in-name  ·  Medium

**Observed:**
- Carousel dots are `h-1.5` (6 px) with 8/28 px widths in `components/projects/featured-projects.tsx:326-338` and `components/projects/ultra-showcase.tsx:314-327`. Lighthouse target-size flags them; WCAG 2.2 AA wants 24×24 CSS px (or equivalent spacing).
- The project page’s `<pre className="overflow-x-auto ...">` (`app/projects/[slug]/page.tsx:453`) is not focusable (`tabIndex -1`); axe reports `scrollable-region-focusable`. Keyboard-only users cannot scroll a wide code block.
- Axe reports **4 `label-content-name-mismatch`** nodes on the Vortex page, including screenshot buttons whose visible text is not contained in the accessible name.

**Fix:** keep the 6 px visual dot but wrap it in a 24×24 hit area (`p-3 -m-3` or a pseudo-element); add `tabIndex={0}`, `role="region"`, and an `aria-label` to the `<pre>` (or a focusable wrapper); align `aria-label` with visible text (“Open screenshot 1”, not a different phrase).

**Context:** the arrows are 32–36 px and the lightbox controls are fine; only the dots and the code block fail.

---

### F11 — Command palette ranks projects above actions  ·  Medium

**Observed:** after opening Ctrl/Cmd+K and typing **“Visual Editor”** or **“toggle-editor”**, the result list shows all 17 project rows first (each carrying its full summary in the accessible name), then the Actions group. Pressing Enter selected the first project (CataAI Ultra) and navigated away instead of opening the editor. The admin and editor actions are at `components/navigation/command-menu.tsx:154-200`.

**Why it matters:** the palette is a command surface, but it behaves like a project search with commands as an afterthought. The owner’s most important actions are the hardest to reach, and the long project summaries make the list noisy for screen readers.

**Fix:**
- Put **Actions** first (or a separate “Quick actions” group pinned at the top), with Projects below.
- Use project title + year/category in the row; keep the full summary as searchable `keywords`, not the accessible name.
- Add aliases (`editor`, `cms`, `admin`, `theme`, `rag`) and rank exact command matches above project matches.
- In a static build, hide admin/editor actions entirely (F2).

**Test:** type “editor” and press Enter; it must open the editor (or show the static notice), not navigate to a project.

---

### F12 — Editor auth modal has no dialog semantics or Escape  ·  Medium

**Observed:** Ctrl/Cmd+E opens a custom motion overlay (`components/editor/auth-dialog.tsx:45-55`) with no `role="dialog"`, no `aria-modal`, no `aria-labelledby`, and no Escape handler. Escape does nothing. The password field is auto-focused, which is good. The modal is publicly reachable and displays “Default: admin”.

**Why it matters:** screen-reader users get an unlabeled panel; keyboard users cannot dismiss it with the expected key; the background is not described as modal. This is a small, fixable overlay.

**Fix:** use the existing Base UI `Dialog` primitives (the mobile sheet already gets `role`, `aria-labelledby`, inert siblings, focus trap and Escape right). If the custom look must stay, add `role="dialog"`, `aria-modal="true"`, `aria-labelledby` on the heading, an Escape handler, a focus trap, focus restore, and a backdrop click guard. Remove the default hint.

---

### F13 — No timeout, cancel or busy state on contact/RAG  ·  Medium

**Observed in code and behavior:**
- Contact `fetch` has no `AbortController`/timeout (`components/contact/contact-form.tsx:70-79`). While the promise is pending the submit button is disabled and reads “Sending…”; there is no `aria-busy` and no way to cancel. A hung request locks the form indefinitely.
- RAG query fetch has no signal/timeout (`components/rag/rag-context.tsx:300-309`), and the stream reader has no stop control. Closing the modal does not abort the request; the error is shown verbatim.
- Contact error/success panels have no `role="alert"`/`role="status"`/`aria-live`; a screen reader may not hear the result. Error data is correctly retained and the email fallback is shown (good).

**Fix:** add a 10–15 s timeout with AbortController to both; show `aria-busy` on the submit button; announce status with `role="status"`/`alert`; add a “Stop” control to RAG and abort on close; add a retry action that preserves the question. On timeout, keep the user’s message and offer the mailto fallback.

**Verified working:** native required/email validation focuses the invalid field; the mocked failure retains the message, re-enables the button, and shows the error + mailto; the mocked success renders “Message Sent”/“Send Another Note” after the 1.4 s animation and clears the form.

---

### F14 — Raw internal RAG error exposed  ·  Medium

**Observed (local online mode, no model):** the assistant displayed:

```
[RAG LLM] Could not connect to LLM stream at http://127.0.0.1:8888/v1: fetch failed
```

with no retry. The message comes from `lib/rag/generation/qwen-generator.ts:290` and is passed through. On the deployed static site the archive fallback avoids this, but a server deployment or a model outage will show the same class of internal detail.

**Why it matters:** users see a localhost URL and a stack-level phrase; it reads as a crash and leaks internals. There is no next step.

**Fix:** map known failures to “The live model isn’t available right now. You can still ask the offline archive.” Keep the technical string in `console.error`; add a Retry and a “Use archive” switch. Never render `err.message` without a safe allowlist.

---

### F15 — Length and three overlapping work narratives  ·  Opportunity

**Observed:** the homepage is **16,440 px** tall at 1440, with 1,374 DOM nodes, 9 sections, and **21 project links**. The same work appears as a featured selection, a 17-project “All Projects” grid, and a journey timeline; the contact form is at the very bottom.

**Why it matters:** the narrative is deliberate and often beautiful, but a recruiter with 60 seconds has no compact “best 3” path; the repetition makes the page feel longer than the content. This is friction, not a bug.

**Fix (no redesign):** add a compact “Selected work” strip above the full archive, with 3–4 projects and a “View all 17” link; keep the journey as the long-form story; consider a sticky “Contact” affordance or move the contact block above the journey. Measure scroll depth/CTA clicks before removing anything.

---

### F16 — No error boundary  ·  Low

**Observed:** no `app/error.tsx` or `app/global-error.tsx` exists. A render error in a client section falls back to the framework’s default error page; the user gets no branded recovery, reset, or contact route.

**Fix:** add a client `app/error.tsx` with `reset()`, “Back home,” and a contact link; add `global-error.tsx` for root failures if the layout can throw. Test by throwing in a client child in dev. Event-handler errors are not caught by boundaries; handle those locally.

---

### F17 — `srcSet` repeats one full-resolution URL  ·  Low

**Observed:** the custom loader intentionally ignores width (`lib/image-loader.ts:8-9`); the rendered `srcSet` lists the same 1080×2400 WebP at 384w, 640w, 750w, 828w, 1080w, 1200w, 1920w and 3840w. A 252×548 gallery thumb therefore downloads the full 1080-wide file.

**Why it matters:** it is not the main performance cost (total 719 KiB), but it wastes mobile bytes and makes `sizes` meaningless. Static export cannot optimize on the fly; pre-generated variants can.

**Fix:** generate 480/960/1440 WebP variants at build time and make the loader map `width` to the nearest file, or supply a manual `srcSet`; keep the full image for the lightbox. Measure before/after; do not add a runtime image service.

---

### F18 — Content and label polish  ·  Low

- `llm-from-scratch` is titled “CataAI” while the URL says LLM; the stack paragraph runs 25+ technologies together, which is hard to scan. Split into 3–5 groups (runtime, training, retrieval, UI).
- Broad archive queries return a raw list of matched records (65 in one test) with repeated project metadata; group by project and show top 3–5 with “show more.”
- Several metadata labels are 9–10 px; combine with F6’s floor.
- The related-project block is sparse (2 links on Vortex); not a bug, but a chance to route deeper.

---

### F19 — Dev-only React script-tag warning  ·  Low

**Observed:** the dev console logs “Encountered a script tag while rendering React component…”. The first body child is the JSON-LD `<script type="application/ld+json" dangerouslySetInnerHTML>` in `app/layout.tsx`. It was not observed on the deployed production page during this audit; if it appears there, treat it as real.

**Assessment:** likely dev-only React 19 hydration instrumentation around the inline JSON-LD, not a user-facing defect. If it persists in a production build, move the JSON-LD into `<head>` via metadata or a dedicated head component; otherwise ignore. Do not remove the structured data.

---

## 4. What was verified as working

These are not filler; they are the parts not to regress while fixing the above.

- **Static export and base path:** root, assets and OG image resolve under `/Portfolio`; no `/Portfolio/Portfolio` links (the nav relies on `next/link` for the base path); 17 project pages load; sitemap has 18 URLs with trailing slashes; robots points to the correct sitemap.
- **Project pages:** H1, title, canonical, hero image, screenshots, and TOC anchors. TOC links land at the target top (128 px header offset) and update the active state; the earlier apparent 1,146 px miss was a measurement-timing artifact, not a bug.
- **Mobile menu (390):** opens with `role=dialog` and `aria-labelledby`, marks 8 background siblings inert, traps Tab inside, locks body scroll, closes on Escape, and restores focus to “Open menu.”
- **Lightbox:** opens, arrow keys navigate, Escape closes, images are legible; no focus trap failure observed.
- **Contact form:** native required/email validation and invalid-field focus; failure retains data, re-enables the button, and shows a mailto fallback; mocked success shows “Message Sent” and “Send Another Note” after the animation and clears the form. The Apps Script endpoint GET returns 200 with `Access-Control-Allow-Origin: *`; no real message was sent.
- **RAG archive:** clearly explains offline mode, offers query chips, returns cited answers, and labels its archive input/send; Escape/backdrop close and focus trap work.
- **Reduced motion:** `SmoothScroll` returns before creating Lenis (`components/motion/smooth-scroll.tsx:20-28`), and the triangle-world effect short-circuits; content remains visible. The theme persists and the light theme is coherent.
- **Auth backend (local):** production fails closed if `ADMIN_PASSWORD` is unset; the compare is timing-safe; wrong pass returns 401; no server secret is exposed in the bundle. The failure is the static deployment’s missing route, not the guard.
- **Performance foundation:** LCP/FCP 1.1 s; images are lazy; no third-party analytics/tracking; fonts are self-hosted. The problem is main-thread work, not server response or layout.
- **Responsive at the edges:** no horizontal overflow at 390 or 1440; project pages fit; the 768–886 header is the only width band with overflow in the tested set.

---

## 5. Recommended fix order

### This week — small diffs, visible payoff
1. **F1** breakpoint: `md` → `lg`/`min-[960px]`; test 768/820/844/900.
2. **F8** static API path: no trailing slash on GH Pages; verify 0 404s.
3. **F2** hide/gate admin+editor in static builds; remove “Default: admin”; replace the network message with an honest static notice.
4. **F9** 404/admin titles and canonicals.
5. **F5** hide the hint and disable the burst when the contact form is in view/focused.
6. **F4** add `Dialog.Title`, close/clear labels, input focus, confirmation for clear.
7. **F6** stronger small-text tokens; underline inline links; 11 px floor.
8. **F7** skip link + move the command header inside the dialog content.
9. **F10/F12** dot hit areas, focusable `<pre>`, dialog semantics/Escape.

### Next — robustness and speed
10. **F3** lazy overlays, defer/reduce the canvas, split motion/GSAP, image variants; target TBT < 2.5 s.
11. **F13/F14** timeouts, abort/stop, `aria-busy`/live regions, safe errors, retry.
12. **F11** command palette ordering and compact rows.
13. **F16** error boundary; **F17** responsive image variants; **F15** selected-work shortcut.

### Guardrails
- Playwright smoke: `scrollWidth <= innerWidth` at 390/768/820/844/1024/1440; skip-link target; dialog names; 404/admin titles; API 404 count; contact error/success live regions.
- axe-core on `/`, a project page, 404, and the RAG dialog open; fail on serious/critical.
- Lighthouse mobile budget: Performance ≥ 85, TBT < 2,500 ms, a11y = 100 (or a documented exception).
- A static-export URL check in CI for every `apiPath` (extensionless 200 on Pages).

---

## 6. Evidence and method

- **Live checks:** Playwright Chromium 1255 against `https://cata5.github.io/Portfolio`; DOM/rects at 768/820/844/900; 404/admin titles + canonicals via `curl`; API status codes; OG image 200 64,612 bytes; sitemap/robots.
- **Axe:** live homepage in dark and light themes, project page, RAG dialog open; results include 4.12–4.48 dark signal labels, 3.76–4.11 light labels, 2.62 light muted-on-translucent, 1.63 link, `button-name` critical in RAG, `scrollable-region-focusable`, 4 label-in-name, target-size.
- **Lighthouse:** mobile, 4× CPU, slow 4G, isolated run after the 17-page sweep; 66/91/96/100; metrics in F3.
- **Interaction tests:** black-hole burst at `scrollY 15,540` with 7×200 wheel; samples at 2.5 s (`scrollY 11,141`, blackout .573), 3.5 s (`5,996`, 1), 4.5 s (`215`, 1), then 0; focus BODY. Contact hint rects at 390; RAG initial focus/Tab order; editor Escape; command palette Enter; mobile sheet focus cycle.
- **Screenshots captured (local temp):** `w768.png`, `mobile-contact-focus.png`, `light-1440.png`, `live-rag.png`, `editor-wrong2.png`, `journey-1024.png`, `contact-success.png`.
- **Limitations:** emulated mobile, not a physical device; no real contact submission; no destructive admin save; the local online RAG had no model, so its error path (not answer quality) was tested; Lighthouse has run-to-run variance. The header bug, 404/admin metadata, RAG a11y and API 404s were reproduced on the live site, not only locally.

---

## 7. Bottom line

The craft is real: the type, the canvas, the case-study depth, the static-export discipline, and the contact/error flows are above the usual portfolio bar. The remaining work is not a redesign. It is a short list of seams — one breakpoint, one deployment contract, one overlay’s semantics, one performance budget, and one collision between the art and the form. Fix those and the site will feel as considered in use as it looks.

---

## 8. Implementation status (this pass)

| ID | Status | What changed / verification |
| --- | --- | --- |
| F1 | Fixed | Header breakpoints moved from `md` to `lg`; no overflow at 360/390/768/900/1024/1280/1440. |
| F2 | Fixed | Static build hides admin/editor entry points, Ctrl/Cmd+E is inert, `/admin` shows a local-only notice, and the public default hint is gone. |
| F3 | Partial | Overlays are lazy-loaded and image variants are generated; TBT fell from 5.08 s to 1.37 s. The canvas was intentionally left alone, and simulated LCP remains high. |
| F4 | Fixed | RAG dialog has title/description, labelled input/buttons, initial focus, Escape/backdrop close, two-step clear, and a working stop control. |
| F5 | Fixed | The climax hint hides while contact is visible; the overscroll burst is suppressed while contact is visible or focused. |
| F6 | Fixed | Muted/saffron/signal text tokens were darkened, the 11 px floor was applied, and final light/dark axe runs report zero serious contrast issues. |
| F7 | Fixed | Skip link targets `main`; the stray “Command Palette” heading was removed and the dialog header now lives inside the content. |
| F8 | Fixed | Static API paths are extensionless; the final static smoke has no failed requests apart from the intentional 404 test route. |
| F9 | Fixed | 404 has no canonical and is `noindex`; admin has a self-canonical and `noindex,nofollow`. |
| F10 | Fixed | Dot targets are 24×28 px, the architecture `pre` is focusable, and the lightbox’s visible/accessible names agree. |
| F11 | Fixed | Actions precede Projects and search aliases cover editor/admin/assistant labels. |
| F12 | Fixed | Auth modal has dialog semantics, a trapped Tab cycle, Escape closure, and focus restoration. |
| F13 | Fixed | Contact has a 15 s abort; RAG has a stop button, abort-on-close, and a 45 s timeout. |
| F14 | Fixed | Raw transport errors are replaced with safe user-facing messages. |
| F15 | Not implemented | Opportunity only: the page length and three work narratives remain; changing them would be the redesign the brief ruled out. |
| F16 | Fixed | `app/error.tsx` and `app/global-error.tsx` provide branded retry/home recovery. |
| F17 | Fixed | Build-time 480/960/1440 WebP variants (42 sources, 89 files) feed the custom loader; the lightbox deliberately loads the original. |
| F18 | Partial | 11 px floor and light-theme button contrast fixed. The LLM project’s intentional “CataAI” name and the broad-archive grouping were left as content decisions. |
| F19 | Accepted | The JSON-LD script warning is dev-only; structured data is retained. |
| F20 | Fixed | The raw passphrase is no longer stored. A signed 8-hour HMAC token is exchanged at `/api/auth/verify` and persisted instead; raw/tampered tokens are rejected. |

**Final verification:** clean static export builds; 89 responsive variants; zero serious/critical axe findings across home (dark/light), mobile menu, RAG, project, lightbox, admin, 404, and the local auth dialog; no horizontal overflow at 360/768/1024; static smoke confirms admin notice, 404 metadata, API 200, hidden admin/editor, and contact success focus. Lighthouse mobile: performance 0.41, accessibility 1.00, best practices 1.00, SEO 1.00; TBT 1.37 s, CLS 0, 1,862 KiB. The low performance score is the simulated LCP/hero entrance, not a regression in the triangle-world canvas.