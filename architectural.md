# Architecture

## Overview

### Cache ownership

The root service worker owns only `my-blog-` caches; cache reads target the current
version explicitly. Dictionary routes (`/dictionary` and `/dictionary/`), external
requests, and range requests bypass its fetch handler. Manual reset unregisters
only the root-scope worker and deletes only blog caches. This preserves a future
dictionary worker and cache on the same origin without changing existing blog URLs.
This is a static HTML/CSS/JS blog and portfolio site intended to run from GitHub Pages or any static host. Content is rendered client-side from `data/posts.json`, which is generated from markdown sources or edited directly. The UI is a Replit-inspired layout implemented with compiled Tailwind CSS utilities.

## File Tree
```
Blog/
  ├── 404.html
  ├── README.md
  ├── PWA-GUIDE.md
  ├── agent.md
  ├── architectural.md
  ├── releasenotes.md
  ├── about.html
  ├── blog.html
  ├── index.html
  ├── post.html
  ├── projects.html
  ├── manifest.json
  ├── service-worker.js
  ├── favicon.png
  ├── opengraph.jpg
  ├── package.json
  ├── package-lock.json
  ├── data/
  │   └── posts.json
  ├── posts/
  │   ├── *.md
  │   └── *.html
  ├── scripts/
  │   └── generate-json.js
  ├── assets/
  │   ├── css/
  │   │   ├── styles.css
  │   │   └── custom.css
  │   ├── js/
  │   │   ├── app.js
  │   │   ├── visitor-config.js
  │   │   ├── fingerprint.js
  │   │   ├── tracker.js
  │   │   ├── one-tap.js
  │   │   ├── personalizer.js
  │   │   ├── typewriter.js
  │   │   ├── notifications.js
  │   │   └── pwa.js
  │   └── img/
  │       ├── circuit_infinity_tech_logo.png
  │       ├── og/
  │       ├── apple-touch-icon-*.png
  │       ├── icon-192.png
  │       └── icon-512.png
  └── node_modules/ (generated)
```

## Content Pipeline
- Source: Markdown files in `posts/` with frontmatter metadata.
- Generator: `scripts/generate-json.js` converts markdown into `data/posts.json`.
- Output: `posts/<slug>.html` pages with Open Graph/Twitter metadata for social previews.
- Cover images default to `opengraph.jpg` when a post omits `coverImage`.
- Alternative: Direct edits to `data/posts.json` for quick changes.
- Automation: GitHub Actions runs nightly and uses the `DEPLOY_KEY` secret to push updates when branch rulesets block direct pushes.

## Runtime Behavior
- Pages are static HTML: `index.html`, `about.html`, `projects.html`, `blog.html`, `post.html`.
- `assets/js/visitor-config.js` stores the Apps Script endpoint, Google client ID, localStorage keys, and canonical Sheet field order.
- `assets/js/fingerprint.js` collects anonymous session, device, preference, network, rendering, performance, and behavioral signals; computes the visitor profile; and derives bot-scoring fields.
- `assets/js/tracker.js` serializes one ordered payload per page view and sends it to Google Apps Script using `sendBeacon` with `fetch keepalive` fallback.
- `assets/js/one-tap.js` loads Google Identity Services, restores cached identity, and prompts for consent-based Google profile capture.
- `assets/js/personalizer.js` applies dark/reduced-motion/touch/perf classes, welcome-back UI, nav identity UI, and footer privacy controls.
- `assets/js/app.js` loads `data/posts.json` and renders:
  - Home: recent project cards.
  - Projects: featured and additional project grids.
  - Blog: category pills, post list, and social share actions per card.
  - Post: full article view with computed read time and social share links.
- `assets/js/app.js` also uses the visitor locale/timezone profile to format dates and re-renders once the profile is ready on first load.
- `post.html` reads a `slug` query parameter and renders a single post/project.
- `posts/<slug>.html` pages include static meta tags for social previews and set a post slug for client-side rendering.
- Share buttons generate X/LinkedIn/Facebook share URLs and use the Web Share API with clipboard fallback.
- Layout styling is provided by the compiled Tailwind output in `assets/css/styles.css` plus local overrides in `assets/css/custom.css`.
- The footer privacy notice and clear-data control are injected client-side so every shell page and generated post page stays in sync.

## Data Model
Each post entry is a JSON object with:
- `id`, `type` (`blog` or `project`), `title`, `slug`, `date`, `summary`
- `contentHtml` (rendered HTML from markdown)
- Optional `coverImage`, `tags`, `category`, `featured`

## PWA and Offline
- `manifest.json` defines app metadata and icons.
- `index.html` declares iOS home screen icons via `apple-touch-icon` tags.
- `service-worker.js` provides basic caching for offline use, including icon assets.

## Constraints and Assumptions
- No server-side rendering or database.
- Analytics persistence depends on Google Sheets + Google Apps Script rather than a traditional backend.
- No framework dependencies; performance comes from minimal JS and CSS.
- Content updates require regenerating `data/posts.json` or direct JSON edits.
- Bot scoring is currently observational only; personalization still runs for every visitor while thresholds are tuned.


## Site efficiency — September 29, 2026

Listing pages now load generated `data/posts-index.json` with metadata and precomputed read times. Full article HTML stays in `data/posts.json` for article views. Requests are shared per page, including personalization refreshes; failed requests can retry. The publishing workflow tracks both data files and reruns for generator/template edits. Service worker v5 precaches both the small index and the full article JSON during installation, preserving offline article access after installation completes. Listing pages use the small index for rendering; the full dataset still downloads in the background. Both JSON endpoints retain the existing offline refresh strategy. Homepage scripts use ordered deferred execution; logo dimensions reserve layout space.


## Article rendering performance — September 29, 2026

Generated article pages include complete HTML from a renderer shared with the dynamic offline fallback. Prerendered articles only bind share controls; personalization does not rebuild them. Published dates are stable UTC dates. The existing logo has a 140px WebP delivery variant with explicit dimensions. Source pages allow zoom and use ordered deferred scripts. Service-worker v6 preserves full JSON precaching and includes the shared renderer and small logo. Initial service-worker activation no longer reloads a first-time visit; updates for existing controlled sessions retain the existing refresh behavior.

The footer displays this visit’s navigation-to-load duration using Navigation Timing, with reserved space and an unavailable fallback. It is a real visit measurement, not a Lighthouse score.

## Paperlens scanner — October 5, 2026

- `scan/index.html` is a self-contained HTML/CSS/JavaScript app with inline SVG icons and no runtime downloads, build step, image uploads, or backend.
- Canvas-based bright-region detection proposes document corners; users can correct the convex quadrilateral. A projective homography and bilinear resampling straighten the page. Detection is heuristic and works best for light paper on a contrasting background.
- Draft pages retain original/base JPEG blobs, corners, rotation, filter, brightness, contrast, and sharpening in the `paperlens-v2` IndexedDB store. Export preferences use `paperlens-options` in localStorage. Scan processing caps the long edge at 2200 pixels; export presets preserve available detail or reduce size.
- Image exports are prepared before a direct share-button action. The image preview provides a touch-and-hold fallback. A self-contained PDF writer embeds each processed JPEG with A4, Letter, or fitted page dimensions and selected margins; PDF preparation and sharing are separate taps.
- Mobile layout uses a larger preview and a fixed save toolbar. Desktop layout separates the preview from editing controls. Camera/corner overlays use the full viewport; the viewer adds 100–300% zoom. Studio options add JPEG/PNG, compression presets, contrast, sharpening, and page order.
- Root blog service worker `my-blog-v7` bypasses `/scan` and `/scan/` (alongside dictionary routes), removing stale scanner responses when the prior blog cache is cleaned up. Existing blog assets and both JSON datasets remain precached.
- Validation: JavaScript syntax; real canvas fixtures for detection, homography, perspective resampling, filters, sharpening, rotation, JPEG/PNG encoding, reordering, and PDF generation; parsed two-page Letter PDF with embedded images. Actual iPhone camera, native Photos sharing, and browser layout still require device verification.

## Paperlens content publication — October 5, 2026

Project ID 13 and blog ID 14 are defined in `posts/paperlens-browser-document-scanner.md` and `posts/building-paperlens-single-html-document-scanner.md`. The existing generator publishes them into both JSON feeds and static article pages. Both entries use `assets/img/og/paperlens.jpg` for card/social metadata; the blog also includes a responsive, full-aspect screenshot with alternative text and intrinsic dimensions. Generated output uses the existing template and shared article renderer. Scanner code, runtime dependencies, and publishing workflow are unchanged by the content publication.

## Paperlens two-sided ID composition — October 5, 2026

- Explicit ID mode reuses camera/import, four-corner cropping, and perspective correction; it does not attempt unreliable automatic ID classification.
- Each side retains original/base Blob and corner coordinates. A guided dialog selects the side, supports retakes and re-cropping, and enables composition only with both sides present. Fresh retakes detect new corners instead of reusing coordinates from a different image.
- Composition decodes two sides in parallel, scales them to a common width while preserving aspect ratios, and draws them vertically with white padding/gap. The canvas longest dimension is capped at 2200 pixels. A lossless PNG base is generated only when accepted; normal rendering and JPEG/PNG/PDF export reuse the existing pipeline.
- Composite pages retain cardSides so editing replaces the same page. Reordering/deletion adjust the pending edit target. Draft snapshots include cardSides and pendingId, excluding object URLs; older page-only records remain compatible. Object URLs are released on preview refresh/completion/discard.
- Validation: real canvas fixtures confirm white spacing, front/back order, aspect-preserving size, JPEG/PNG output and small-file limits, single-page embedded-image PDF, side-edit replacement, fresh capture corners, cancellation, ordinary document scans, IndexedDB serialization and recovery. Browser layout, live camera and native Photos sharing require actual-device QA.

## Developer photo print studio — October 5, 2026

- Local export preferences gain developer:false; the accessible checkbox/switch persists changes immediately and reveals the experimental entry point. This is feature visibility, not an authentication/security boundary.
- A separate portrait state/input/dialog isolates passport cropping and files from document/ID drafts. Input decoding reuses the existing Blob decoder and bounds source canvases to 3500 pixels. Portraits are intentionally memory-only; file object URLs are released on crop/preset changes, rebuild and clear.
- Crop uses a source-space rectangle constrained to the preset aspect ratio, a cover fit, zoom 100–300%, normalized horizontal/vertical offsets and optional pointer dragging. Slider updates coalesce preview work through requestAnimationFrame. Aspect ratios and framing are changed without document enhancement filters or perspective distortion.
- Pure layout calculation packs exact inch dimensions into a landscape 6 × 4 sheet, optionally reserving 0.1-inch outer padding/gaps. Nominal 2-inch presets fit six without spacing; exact 51 mm fits fewer rather than shrinking it silently. Conditional 35 × 45 mm is explicitly not a universal Indian passport preset.
- Export draws repeated crops directly into one 1800 × 1200 canvas, writes/updates JFIF 300-dpi density, and prepares files before user-triggered sharing/download. The PDF writer optionally consumes this sheet with a fixed 432 × 288-point MediaBox, zero margin and high JPEG quality; ordinary document PDF behavior is unchanged.
- A sequence guard discards stale asynchronous preparation after edits; all edits invalidate prepared files. Print instructions flag edge-to-edge risks, borderless overscan and actual-size printing. Country guidance links official sources but does not certify acceptance or alter faces/backgrounds.
- Validation: developer gating; six/spacing/exact-mm/35×45 layout counts; aspect-preserving pan/zoom; sheet pixel placement; JPEG dimensions/density; PDF page size/image count; independence from document export settings; invalidation and memory clear; prior ID/draft/document canvas regression tests. Real Safari camera/sharing/layout and printer physical output remain device QA.

## Pastel theme and inline developer workspace — October 5, 2026

- Move the existing portrait workspace into a labelled section inside main, before the scan start screen. It retains its controls/canvas/export handlers, removing modal role, Close button and Escape-dismissal behavior.
- syncDeveloper maps the persisted Boolean preference to section visibility and a developer-enabled main class. Invoke it after script initialization and toggle changes so reload restores the same visibility. The settings entry scrolls to the section; enabled scanner start layout becomes compact.
- Append one shared light-theme stylesheet using lavender, mint, peach and sky-blue surfaces with dark foregrounds. It covers document inputs, dialogs, settings selects, scanner controls, thumbnail/preview surfaces, overlays, save toolbar and status feedback; actual document pixels and live image overlays retain appropriate contrast.
- Responsive portrait section uses normal page scrolling with no modal height cap and mobile stacked selectors. Existing image processing, draft storage and exports are unchanged.
- Validation: existing document/ID/draft and passport canvas tests pass. Updated passport regression checks inline main membership, toggle on/off/on visibility and removal of the old modal. Browser layout and device visual QA remain pending.


## Dayboard Kanban — October 6, 2026

- `cards/index.html` contains its own HTML/CSS/JavaScript with no backend, telemetry, runtime dependencies or external requests.
- Board model: version 1, stable ID, editable name, cards with title, description, status, local due date/time and timer duration/remaining/absolute deadline.
- `?board=<id>` selects localStorage `dayboard.v1.<id>`. New board creates a UUID URL and independent store, preserving prior boards. Existing default board data remains compatible. Bookmark URLs identify a board but do not transmit its contents.
- Title input synchronizes document.title and apple-mobile-web-app-title; blur normalizes empty names. JSON export filenames and HTML copies derive from the name. HTML export uses a fresh board ID, escaped embedded JSON, and serialized title metadata.
- Timer countdown derives from Date.now rather than trusting interval ticks. Reload/visibility catch-up detects expiry. Page-open alerts only; no background notification scheduling.
- JSON imports validate bounded schemas, duplicate IDs and timers, then confirm replacement. Rendered user content uses textContent. Storage failures expose an export warning.
- Root blog service worker v8 bypasses `/cards` and `/cards/`, matching existing scanner/dictionary isolation and retaining blog-owned cache cleanup.
- Functional checks cover title persistence, independent URL reloads and stores, previous-board preservation, empty-name normalization and named exports. Actual iOS shortcut/install behavior still needs device verification.


## Dayboard content publishing — October 6, 2026

- Add active Markdown project/blog entries with unique IDs 15/16, existing frontmatter conventions and links to the deployed `/cards/?board=dayboard-default` app.
- Use separate aspect-preserving JPEG copies of the supplied desktop and mobile screenshots as covers and in-body figures; retain originals unchanged. Figures specify dimensions, lazy loading and asynchronous decoding.
- The existing push-triggered Generate Posts JSON workflow renders both content feeds and static article pages with cover/social metadata; no runtime app changes or new production dependencies.
- Copy distinguishes localStorage persistence and bookmark identity from cloud sync, sharing or offline installation; countdown recovery does not imply background alerts.


## QR Lab — October 9, 2026

- `qr/index.html` contains the full light-theme UI, QR encoder and jsQR 1.4.0 decoder, including license notices. No build step, backend, CDN fetches or telemetry.
- Typed payload builders create HTTP(S) links, vCard 3.0, Wi-Fi, text, mailto, SMSTO, tel, WhatsApp, geo, UTC iCalendar events and UPI URIs. UTF-8 byte encoding supports Unicode. Native form validation plus scheme/number/date checks constrain inputs.
- SVG and PNG preserve four quiet-zone modules and square QR modules. Optional small emoji badges select H correction; a local decoder round-trip rejects unverified designs. Color pairs require at least 7:1 dark-on-light contrast and a light background.
- A modal gear picker drafts appearance settings. Save stores only validated character/foreground/background in `qr-lab-style`; close/Escape/backdrop restore saved settings. Payload fields exist only in memory. Home defaults to Wi-Fi and uses one type selector.
- Camera uses getUserMedia with an environment-camera preference. Bounded canvas frames decode locally; tracks stop on success, mode switch, page hide or explicit Stop. Image import releases object URLs and guards stale asynchronous results. Scanned text is displayed as text; only reviewed HTTP(S) links receive an explicit Open action.
- Root blog worker v9 bypasses `/qr` and `/qr/`, matching the independent scanner/cards routes. Existing blog cache ownership and offline datasets remain intact; QR Lab does not claim offline installation.
- Validation covers 33 SVG/payload round-trips across 11 types, all nine characters, six palettes, script syntax, Save/close persistence and Wi-Fi default. Headless browser installation was unavailable; live camera, visual layout and native sharing remain device checks.


## QR Lab contact selection — October 9, 2026

- Contact-only controls feature-detect secure-context navigator.contacts.select. A preliminary supported-property query chooses name/email/tel/address without requesting contacts; select runs directly in the click handler with multiple:false.
- The native selection fills the contact form, retaining the returned full name rather than guessing its first/last split. Existing fields clear to avoid mixing contacts; the user reviews and explicitly generates. Cancellation/denial leaves fields unchanged; generation guards ignore results after type switch or clear.
- Unsupported browsers use an ordinary local file input for .vcf. UTF-8 parsing unfolds continued lines, respects escaped delimiters and handles grouped property names, structured names/addresses and common text fields. Photos and irrelevant fields are skipped. Encoded text fields are rejected rather than decoded incorrectly. Size/card limits bound parsing; multi-card imports use a textContent-only selector.
- Contact data stays in memory and is not added to localStorage. No server, cloud-contact integration or new runtime dependency. Existing QR generation, style persistence and reader behavior remain unchanged.
- Regression tests use built-in Node VM/assert to cover native selection, cancellation, empty selection, file fallback, field replacement, Unicode/folding/escaping, photo skipping, multi-card selection, malformed/encoded/oversized rejection and script syntax. Real browser/contact-provider checks remain device QA.


## QR Lab current-location capture — October 9, 2026

- Location-only Use current location calls navigator.geolocation.getCurrentPosition from a button tap. No automatic call on page load/type selection, no permission preflight and no watchPosition.
- Request enableHighAccuracy:true, timeout:10000, maximumAge:0. Browser-managed permission handles first use; insecure/unsupported contexts fall back to typed coordinates. Browser/OS location-service networking is outside QR Lab's on-device QR processing.
- Validate coordinate bounds and finiteness, fill to six decimal places and show reported accuracy without claiming GPS precision. Clear the prior QR and require explicit Generate. Denial/unavailable/timeout preserve existing typed fields.
- Sequence tokens ignore late results after type change, clear or page hide. Coordinates remain in memory, never in appearance localStorage. Contact controls and picker/import tests stay intact.
- Regression tests cover no unsolicited permission request, successful fill/rounding/accuracy, permission denial, unavailable fixes, timeout, stale success, invalid coordinates and insecure/unsupported fallback. Real-device permission and geolocation quality remain device QA.


## Shared-page icon consistency — October 9, 2026

- Generate opaque square PNG sizes from the existing circuit-infinity raster mark, preserving its full aspect ratio and centering it with margins. Avoid the old differently rendered text-pattern Apple/PWA icon. Original artwork and Open Graph covers are retained.
- Blog shells and post.html declare absolute versioned 16/32px favicon and 180px Apple-touch URLs. The existing generator carries those static tags to every article, so link-preview crawlers need no JavaScript. Root favicon.png/favicon.ico/apple-touch-icon.png and legacy touch/PWA assets are refreshed for fallback paths.
- Manifest declares regular any icons separately from a more padded 512px maskable icon. Worker v10 precaches new asset paths while preserving existing app bypasses, blog ownership and offline datasets.
- Validation checks PNG opacity/dimensions, whole-mark centered bounds and padding, manifest declarations, shell references, all generated article metadata and live asset availability. These checks do not emulate the Messages client or its preview cache.


## QR Lab voluntary support — October 9, 2026

- Add a plain `/support/` navigation anchor below existing QR footer guidance. It is in document flow, keyboard focusable, responsive, and hidden when printing. No popup, sticky banner, QR logic change, or runtime dependency is introduced.
- Serve the self-contained support HTML as `support/index.html`, with the existing logo embedded. $1/$5/$10 presets and a validated custom amount are local UI state only.
- Public Stripe Payment Links remain empty. Unconfigured actions show a coming-soon dialog and explicitly state that no payment was taken. Fixed-amount links must match their labels; a custom link requires entering/confirming the amount on hosted checkout. Source-code purchases require separate license/delivery setup.
- Verify exact preservation of QR scripts, valid support JavaScript, link target, and print suppression. Browser visual QA is limited by the unavailable local browser runtime.


## Shared app support navigation — October 9, 2026

Each single-file app embeds a small cream/red footer-style anchor to the absolute support-page URL, so downloaded copies keep a correct destination. Dayboard, Staylight, and X Calendar use their existing footers; Paperlens places it after the main studio footnote, outside camera/viewer overlays. Styling is scoped to app-support classes, uses document flow, supports keyboard focus and wrapping, and hides on print. All existing app scripts are preserved byte-for-byte. No shared dependency, popup, storage change, or payment integration is added.

## Canvas Lab Studio

The `/canvas-lab/index.html` editor embeds all CSS and vanilla JavaScript with no runtime library dependencies. A Canvas 2D scene renderer owns artwork, while a second canvas owns editing overlays. Independent photo, text, drawing and sticker layers carry transforms and styles. Photo source pixels are preserved alongside a separate alpha mask for manual erase/restore. Drawing layers receive independent canvases when duplicated.

Scene snapshots support bounded undo/redo (12 entries). Serialized IndexedDB writes auto-save the single current project after edits. Portable JSON exports contain image sources and masks. Import validates types, dimensions and embedded raster sources; failed asset hydration restores the prior scene. Files are processed locally and never uploaded by the app.

Canvas sizes, export sizes, layer counts and import sizes are bounded. Imported photo rasters are reduced to a 1600-pixel long edge and backdrops to 2000 pixels. PNG supports transparency; JPG composites onto white. Native file sharing is progressive enhancement with download fallback. Cropping translates layers and captures gradient/image backdrop framing. Resize scales content uniformly or changes the canvas around it.

The scoped `/canvas-lab/sw.js` owns only `canvas-lab-` caches and serves app-shell fallbacks after a successful online visit. Its manifest uses standalone display. No root caching logic is modified. Core editing in the single HTML can also operate without its hosted companion files.

Premium AI is explicitly labeled Coming soon inside settings; no inference library, API key or paid provider is connected. Support opens the existing `/support/` page. Functional verification uses a simulated DOM and native Canvas; actual mobile touch, installation and sharing remain device checks.


## Dayboard offline shell — October 11, 2026

- `cards/service-worker.js` owns only the `/cards/` scope and `dayboard-shell-` caches. Installation fetches and validates `/cards/index.html` as HTML, caches it before skipWaiting, and activation removes only older Dayboard shell caches before claiming clients.
- GET navigations to `/cards/` or `/cards/index.html`, including arbitrary board query parameters, reuse one canonical cached HTML shell. The browser retains the requested URL so existing board selection/localStorage logic loads the correct board. Non-navigation requests, other routes and other origins are not intercepted.
- Cached navigations return immediately, with event-bound background network refresh. Failed/non-HTML responses never replace the cached shell. Uncached offline navigation produces an explanatory 503 response rather than a blog homepage.
- Hosted HTML registers the worker with updateViaCache none and reports readiness only when an activated Cards worker controls the page. File downloads skip worker registration; support links and unrelated apps are unchanged.
- No board data is stored in Cache Storage and no localStorage keys/schema are changed. First installation still needs a connection; eviction/site-data clearing can remove both cached code and saved board data. This supersedes the original no-offline-delivery limitation.
- Isolated worker checks cover multi-board offline reload, canonical shell reuse, background refresh, response validation, cache ownership, route boundaries, missing-shell fallback and syntax. Actual iPhone shortcut/airplane-mode behavior remains device QA.


## QR Lab offline shell — October 11, 2026

- `/qr/sw.js` owns only `/qr/` registration scope and `qr-lab-offline-*` caches. The existing root worker already bypasses QR routes; no other apps' worker registrations, caches or local data are changed.
- Install fetches and validates the generic index HTML (including app marker), manifest and three icon assets before populating the versioned cache. It activates/claims after successful installation and deletes only outdated QR caches. No query strings or form data enter cache keys.
- Navigation to `/qr/` or `/qr/index.html` (including query variants) uses the canonical index response. Fresh network has a 2.5-second bound; valid HTML refreshes cache, while errors, bad responses or slow network fall back to the saved shell. No cache returns an honest 503. Non-GET, range, external and unrelated routes pass through.
- Inline registration works only in secure web contexts, never downloaded file URLs. A message-channel readiness handshake confirms every required asset exists before displaying Offline ready. Manifest scopes Home Screen launches to `/qr/`; no forced reload interrupts working form data.
- UI and published articles explain the mandatory first online visit, browser/profile isolation and storage-eviction limits. Offline QR processing does not imply network-independent linked destinations or OS positioning.
- Node regressions cover installation, activation/cache ownership, offline reopen and query variants, fresh shell updates, failed/slow/invalid response fallback, readiness, first-use failure and request bypasses; contact/location tests remain passing. Actual browser and iPhone airplane-mode checks remain device QA.


## 2026-10-21 — Mobile presentation and state boundaries

- Stable, wrapping home headline; featured apps appear before implementation details. The brand no longer types/deletes itself.
- Shared CSS gives navigation and sharing controls larger hit areas, preserves reduced-motion preferences, and prevents the mobile brand from crowding navigation.
- Recent/featured project cards separate direct app launch from the existing article. Routes are explicitly mapped for Canvas Lab, QR Lab, Dayboard, and Paperlens; unknown projects retain article navigation. Existing project covers are reused where available.
- QR Lab retains its embedded encoder/decoder, contact/location logic and offline worker. Touch controls are at least 44px, forms stack on phones, safe-area padding is respected, and explicit successful generation announces and scrolls to the preview. Background generation does not move the page.
- Dayboard adds optional mobile column filters with counts. All remains the default; saved board schema, keys, timers, JSON import/export, standalone HTML and desktop columns are preserved. New-board/import reset the view; closing a moved card follows its destination.
- Portfolio cache advances to v11 so the matching shared CSS and JavaScript refresh together. Dedicated QR/Dayboard cache ownership and algorithms are unchanged.
- Validation: existing QR contacts, location and offline regressions pass; inline JavaScript parses. Browser checks cover 320px layouts for home, projects, QR article, QR and Dayboard; QR generation/settings and Dayboard create/move/reload persistence pass. Physical iPhone Safari, keyboard, camera and Home Screen testing remain device checks.

What's next? The user's requested next step is safe mobile/touch improvement. This branch is ready for PR review; physical-device acceptance precedes release.


## 2026-10-21 — Stable, lighter portfolio listings

- Preserve the Apple-inspired direction: clear hierarchy, pastel surfaces, readable contrast, 44px touch controls, reduced-motion support and predictable layouts.
- Generate home project cards, featured/other projects, blog articles and category counts directly into HTML using `assets/js/listing-renderer.js`. JavaScript enhances existing blog rows by toggling visibility; profile detection no longer replaces listings or resets the selected category. Publish dates use UTC calendar dates consistently.
- `npm run generate` now creates hashed 160/480/960px WebP thumbnails with Sharp, rebuilds article and listing HTML/metadata, and trims unused compiled CSS conservatively. Original article/social images remain available. The 2.35MB Visitor Intelligence image now has 4.4KB/32KB/87KB variants.
- Preserve the original compiled stylesheet in `scripts/styles-source.css`; the PostCSS build removes only unreferenced utility selectors, retaining base styles, theme variables, keyframes, properties and dynamic classes found in source templates. Pages load one combined `assets/css/site.css`; utility CSS falls from 109,803 to 39,903 bytes. Native app files keep their standalone styles and data logic.
- Media slots reserve dimensions; decorative glows cannot enlarge the viewport. Blog metadata wraps on narrow screens. Introductory text colors are darker while maintaining the pastel palette. The navigation identity slot reserves equal geometry before/after personalization.
- Cached identity restores without loading Google. An explicit Personalize control opens a dialog containing Google's official rendered sign-in button; no automatic SDK load or FedCM prompt during ordinary page loads. Provider load failure is retryable, and credential storage/event handling remains unchanged. OAuth provider configuration and real-account consent require production verification.
- New-post notification checks use embedded initial metadata on listing pages and the small index on subsequent checks, rather than downloading full article bodies. Notifications and offline functionality remain available.
- Advance the portfolio cache to v12, precaching the combined stylesheet and shared listing renderer; preserve project-specific cache ownership. GitHub Pages controls HTTP cache lifetimes; versioned thumbnail names and the existing service worker improve repeat access without claiming custom response headers.
- Nightly/push generation now commits updated listings, thumbnails and CSS. A PR validation workflow runs generation, listing/sign-in tests, existing QR regressions and checks that generated artifacts match tracked outputs.
- Validation includes repeatable generation, initial HTML content/thumbnail references, category filtering without DOM replacement, profile-event stability, no initial listing fetch, lazy SDK loading/retry/cache restoration, existing QR contact/location/offline suites and browser width checks. Actual PageSpeed scores must be measured after deployment; local responsive frames are not physical iPhone Safari tests.

What's next? The user's requested next step is performance improvement while retaining Apple design principles. Review the PR, then rerun the provided mobile/desktop PageSpeed reports after deployment.

## InfinitiMarkets · December 13, 2026

The shared listing renderer maps the featured project slug `infinitimarkets` to `/markets/`. Its secondary link opens the generated project guide. The blog and project share a demo screenshot and responsive WebP variants. The portfolio cache advances to v13 so returning readers receive the new listings. The root worker leaves the markets route to the app's own worker. Publishing editorial content does not rebuild the dashboard.
