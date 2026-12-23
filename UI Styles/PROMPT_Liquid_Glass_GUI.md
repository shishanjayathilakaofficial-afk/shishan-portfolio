# Prompt: Build a "Liquid Glass" GUI (based on Apple WWDC25 - "Meet Liquid Glass", session 219)

Copy everything between the `=== PROMPT START ===` and `=== PROMPT END ===` lines into Cursor (or any coding agent).
All referenced assets already exist in this `UI Styles/` folder.

---

## What the video teaches (distilled)

| Timestamp | Idea in the video | How to apply it |
|---|---|---|
| ~1:40 / ~2:10 | Glass is a **dynamic, translucent material** (toolbar over content, glass sphere) that lenses and reflects what is behind it | `backdrop-filter` blur + saturate, specular rim, soft inner glow (`.lg`) |
| ~3:40 - 5:40 | Controls (buttons, sliders, switches, segmented) **float above content** and "materialise" under a finger | Capsules, circles, scale + glow on hover/press (`.lg--interactive`) |
| ~1:40, ~6:35 | **Grouped by function**: related actions share one capsule, the primary action is a separate circle | `.lg-toolbar` groups + a separate `.lg--circle` button |
| ~9:30 | **Scroll-edge effect**: content softens under floating bars instead of a hard divider | `.lg-edge` |
| ~10:00 | Sidebars / large sheets are glass panels over the wallpaper (Finder window) | `.lg-sidebar`, `.lg--sheet` |
| ~11:30, ~14:25 | Lock-screen glass clock; media controls (skip 15 / pause) as clear glass circles over rich imagery | `.lg-clock`, `.lg--clear` |
| ~13:25 | Rule: **Avoid glass-on-glass** (never stack glass layers) | `.lg .lg` flattens nested glass |
| ~13:55 | **Variants: Regular and Clear.** Clear is more transparent - add a dim layer over bright media | `.lg--regular`, `.lg--clear` + `.lg-dim` |
| ~16:20 - 17:20 | Dialog with Cancel / Accept; **"Use tinting for emphasis"** - only the primary action | `.lg-dialog`, `.lg--tint-blue/green/red/...` |
| ~17:50 | Back chip + toolbars over colourful content stay legible via adaptive tone | `.lg-btn` + `.lg-toolbar` over photos |
| ~19:15 | Same material across Mac, iPad, iPhone, Watch, TV | Responsive layout, same tokens everywhere |

Reference frames extracted from the video are in `reference-frames/` (named `frame_<index>_<second>s.jpg`).

---

## Asset manifest (already generated)

```
UI Styles/
  liquid-glass.css            <- design tokens + all glass components (framework-agnostic)
  liquid-glass-demo.html      <- open in a browser (or `python -m http.server`) to see everything
  icons/                      <- 60 SVG icons (24px grid, 1.75 stroke, round caps, currentColor)
    *.svg  sprite.svg  sprite.js
  backgrounds/                <- 1920x1080 wallpapers
    aqua-flow.png  dune-mono.png  botanical-dark.png  sunrise-warm.png  frost-light.png
  images/                     <- 1200x800 "content" images that glass floats over
    water-ripples.png  contour-terrain.png  energy-peaks.png  petal-bloom.png  refraction-grid.png
  previews/                   <- screenshots of the finished demo (target look)
  reference-frames/           <- key frames from the WWDC video
  tools/generate_assets.py    <- regenerates icons, wallpapers, images
```

Icon names: trash, folder, reply, compose, bookmark, refresh, more, archive, plus, chevron-left/right/down, share,
play, pause, stop, skip-back-15, skip-fwd-15, search, home, grid, settings, user, users, lock, logout, check, x, calendar,
filter, download, file-text, sun, moon, power, send, toggle, clock, map-pin, **IoT / SCADA set:** activity, factory, cpu,
server, signal, wifi-off, plug, battery, wind, gauge, droplet, thermometer, zap, pipe, chart-line, chart-bar, bell, alert,
shield, tag, calculator. Flow-meter icons (droplet, gauge, pipe) are just one device type among many.

---

=== PROMPT START ===

You are a senior front-end engineer and UI designer. Build a **Liquid Glass** user interface in the style of Apple's
WWDC25 session "Meet Liquid Glass" (video: `wwdc2025-219_hd.mp4`, key frames in `UI Styles/reference-frames/`).

### 0. Inputs you must use (do not invent replacements)
- Design system: `UI Styles/liquid-glass.css` (tokens + components). Import it as-is, then extend; do not rewrite it.
- Icons: `UI Styles/icons/*.svg` (copy to `public/icons/` or inline via `sprite.svg`). Use `currentColor`. No emoji, no other icon packs.
- Wallpapers: `UI Styles/backgrounds/*.png`. Content images: `UI Styles/images/*.png`.
- Target look: the screenshots in `UI Styles/previews/` and the working page `UI Styles/liquid-glass-demo.html`. Match them first, then adapt.

### 1. Product context
**HCB IOT Portal** - a full **IoT monitoring AND controlling** dashboard for a factory (not a single-device-type app).
It ingests many device types (compressors, HVAC/AHUs, chillers, energy meters, flow meters, temperature/pressure sensors,
relays/PLCs ...) over many protocols (MQTT default; Modbus TCP/RTU, OPC UA, BACnet, HTTP, Kafka, AMQP; Matter/Zigbee "soon"),
organised as **Factory -> Plant -> Line -> Machine -> Device** with per-device *measurements* (topic + tag -> label, kind, unit).
Users can **monitor** (dashboard, status, trends, alarms, reports) and **control** (start/stop, setpoints, mode, relay outputs,
schedules, acknowledge alarms, reboot gateway) subject to role permissions (`role_permissions`, Admin always allowed).

Existing navigation (keep it): **Monitor** - Dashboard, Status, Alarms, Trends (readings), Reports; **Factory map** - Assets, Devices,
Device Manager; **Administration** - Cost Manager, Accounts, Settings. Header health chips: MQTT broker, Database, Live data.

Existing stack in `mqtt_python_app/web`: React + Vite, `src/styles/index.css`, feature pages under `src/features/*`
(accounts, alarms, assets, auth, costs, dashboard, devices, live, overview, readings, reports, settings), shared UI under
`src/components/ui/*` (`KpiCard`, `FilterBar`, `ScopeFilter`, `SegmentedTabs`, `StatusBanner`, `ModalOverlay`, `ThemeSelect`,
`LiquidBackdrop`, ...), layout in `src/components/layout/AppShell.jsx`, nav + permissions in `src/lib/access.js`.
**Restyle these in place - do not change data flow, API calls, routing, auth or permissions.** Keep every existing feature working.
Where a control surface does not exist yet, build the UI against the existing API/permission pattern and clearly stub the command call.

### 2. Design principles (non-negotiable - these come straight from the video)
1. **Glass is a floating control layer, not the content.** Use it for: sidebar, top toolbar, filter bar, KPI cards,
   dialogs/modals, tab bars, floating buttons, toasts, control cards. Table bodies, chart plot areas and long text sit on a calm
   surface *inside* a glass container - never make every element glass.
2. **Group by function.** Related actions live in ONE capsule (`.lg-toolbar`); the primary action is a separate circle/capsule.
3. **Two variants.** `Regular` (default; blurred, adaptive, most UI) and `Clear` (highly transparent; only over
   rich media such as charts-over-imagery or media controls; add `.lg-dim` behind it when the media is bright).
4. **Tint only the primary action** on a screen (`.lg--tint-blue` for Export/Save/Accept, green for confirm, red for
   destructive). Never tint secondary buttons, never tint more than one button per toolbar.
5. **No glass-on-glass.** Never nest glass inside glass. Inside a glass card use plain tinted fills / hairlines
   (the CSS already flattens nested `.lg`).
6. **Concentric geometry.** Inner radius = outer radius - padding (sidebar 36px -> nav item 18px; card 28px -> chip 999px).
   Capsules for controls, circles for single-icon buttons, continuous rounded rects for cards.
7. **Materialise on interaction.** Hover: `scale(1.03)` + stronger inner glow. Press: `scale(.97)` + brighter fill. Springy easing
   `cubic-bezier(.34,1.56,.64,1)`. Switch knob stretches on press. Active tab/nav item = brighter glass "lens".
8. **Scroll-edge effect** instead of hard dividers: wrap scrolling regions with `.lg-edge` so content blurs/fades under
   floating bars (sticky headers, filter bars, tab bars).
9. **Legibility first.** Body text >= 15px, WCAG AA contrast (4.5:1) against the *worst-case* background; use `--lg-text`
   tokens, add `.lg-dim` or switch to a stronger fill if contrast fails. Numbers use `font-variant-numeric: tabular-nums`.
10. **Safe control UX (this is a controlling system).** Every command shows its state: idle -> pending (spinner in the button) -> confirmed / failed
    (toast + chip). Destructive or process-affecting commands (Stop, E-stop, setpoint changes beyond limits, reboot) require a glass
    **confirmation dialog** with the target device, protocol and consequence named; the confirm button is the single red-tinted action.
    Controls are disabled (with tooltip "Offline" / "No permission") when the device is offline or `can(...)` is false - never hidden-but-clickable.
    Setpoint sliders show min/max, units and live value; apply on release, not while dragging. Never colour alone: icon + text for status.
11. **Icons**: 22-24px, 1.75 stroke, same family only; icon + label for navigation, icon-only for toolbars (with `aria-label`/`title`).

### 3. Visual tokens (already in `liquid-glass.css`, reuse - do not hard-code)
- Font: SF Pro / Inter Variable. Sizes: title 30/800, section label 12/700 uppercase +0.08em, body 15/500, KPI value 36/700.
- Glass (light): fill `rgba(255,255,255,.34)`, blur 18px, saturate 1.7, top specular rim, bottom catch-light, soft inner glow, long soft shadow.
- Glass (dark, `[data-theme="dark"]`): fill `rgba(40,44,54,.38)`, rim `rgba(255,255,255,.55)`.
- System colours: blue `#0a84ff`, green `#30d158`, red `#ff453a`, orange `#ff9f0a`, yellow `#ffd60a`, purple `#bf5af2`.
- Motion: 320ms, ease `cubic-bezier(.2,.8,.2,1)`; honour `prefers-reduced-motion`, `prefers-reduced-transparency`, `prefers-contrast`.
- Background: a full-bleed wallpaper per theme (`aqua-flow.png` or `botanical-dark.png` for dark, `frost-light.png` or
  `sunrise-warm.png` for light) fixed behind the app; keep the existing animated `LiquidBackdrop` as a subtle
  overlay *or* replace it with the PNG wallpaper (user-selectable in Settings).

### 4. Screens to build / restyle
For each screen: glass chrome on a wallpaper, calm content surfaces, sample data shown if the API is empty.
Target look: `previews/p1-app-shell.png` (monitor) and `previews/p2-control-panel.png` (control).

1. **App shell** - left glass sidebar (brand "HCB IOT Portal" + grouped nav: Monitor / Factory map / Administration with icons
   `grid, activity, bell (count badge), chart-line, file-text, factory, cpu, settings, calculator, users, shield`), top scope bar
   (`map-pin` Factory > Plant > Line picker, range segmented 1h/24h/7d, refresh circle, **one tinted** Export capsule, theme toggle `sun/moon`,
   user menu) and a row of health chips (MQTT broker, Database, Live data, per-protocol warnings).
   Below 900px collapse the sidebar into a floating bottom **tab bar** (Dashboard, Status, Trends, Devices + More) - same four as `mobilePrimaryPaths()`.
2. **Dashboard** - 4 KPI glass cards that adapt to the selected scope (Devices online `cpu`, Power demand `zap`, Avg temperature `thermometer`,
   Active alarms `alert`) each with value, unit, delta chip (green up / red down) and sparkline; below, a glass card with the device table:
   Device | Protocol | Location (breadcrumb) | Value | Status chip (glowing dot: green running/online, orange warning, red offline) | inline **control capsule**
   (play / stop / more, setpoint, power, acknowledge, reconnect depending on device type and permission).
3. **Control panel (per device / machine)** - dark-capable glass cards, one per device: header (type icon, name, protocol + location, status chip);
   big circular Start (green tint) and Stop; Auto / Manual / Off segmented mode; labelled setpoint sliders with live value; output switches
   (relays/valves/fans) with green "on" glass; HVAC style +/- setpoint stepper; schedule switch; **Quick actions** (Ack alarms, Reboot gateway,
   Schedules, E-stop = red tint); confirmation dialog for Stop/E-stop (see principle 10). Works for ANY device type - render controls from the
   device's declared capabilities/measurements, not hard-coded to one machine.
4. **Status** - per-plant grid of device tiles (glass cards) with live value, health chip and last-seen; offline tiles dimmed with `wifi-off`.
5. **Trends (readings)** - sticky glass filter bar (scope, tag/measurement, date range) with scroll-edge effect; chart on a calm surface inside a glass
   card; series use system colours; tooltips are small `Regular` glass; Latest/Min/Max/Avg stat chips.
6. **Alarms** - severity chips, bell with count badge, list with scroll-edge fading, acknowledge as the primary action, rule/threshold editing in a glass sheet.
7. **Assets / Devices / Device Manager** - factory tree (`factory`, `map-pin`) + device table; row hover lens; "Add device" as the single tinted primary (`plus`);
   protocol picker (MQTT, Modbus, OPC UA, BACnet, HTTP, Kafka, AMQP; Matter/Zigbee shown as "Soon"); edit (`compose`) / delete (`trash`) grouped in one
   row capsule; measurement mapping editor; delete confirmation via glass dialog.
8. **Reports & Cost Manager** - report builder with segmented/range controls, Export (`download`) tinted, preview on a calm surface; cost rates via glass sliders.
9. **Login / Register / Accounts / Roles** - centred glass sheet over `aqua-flow.png`, inset glass fields, one tinted Sign-in capsule; permission matrix as a
   table of glass switches.
10. **Settings** - theme (Light / Dark / Auto), wallpaper picker with the 5 wallpapers as thumbnails, reduce-transparency toggle, broker/DB health detail.
11. **Hero / wall-display mode (optional)** - glass clock + site status (`.lg-clock`) with `Clear` circular buttons over `botanical-dark.png`
    for control-room screens, mirroring the lock-screen frames in the video.

### 5. Component checklist
Sidebar, scope picker, health chip, toolbar group, control card (Start/Stop, mode, setpoint slider, relay switch, stepper), confirmation dialog, command-state toast, permission-disabled control, circular icon button, text button (regular + tinted), segmented control, switch, slider,
tab bar, dialog/alert, KPI card, status chip, table (calm surface), tooltip, toast, input field, dropdown menu (glass sheet),
loading skeleton (shimmering glass), empty state (illustration = `images/water-ripples.png` under glass).

### 6. Implementation rules
- Framework: keep React + Vite. Create small presentational components (`GlassPanel`, `GlassButton`, `GlassToolbar`,
  `GlassSegmented`, `GlassSwitch`, `GlassSlider`, `GlassDialog`, `Icon`) in `src/components/ui/` that only wrap the CSS classes.
  `Icon` renders `<svg class="ic"><use href="/icons/sprite.svg#i-NAME"/></svg>`.
- Import `liquid-glass.css` once in `src/main.jsx`; theme via `data-theme` on `<html>` (persist in `localStorage`, default = system).
- No new heavy dependencies. No inline colours - use CSS variables. No emoji. No Tailwind unless it already exists.
- Accessibility: real `<button>`/`<input>` elements, visible `:focus-visible` ring, `aria-label` on icon-only buttons, keyboard-operable
  tabs/segmented controls, `role="dialog"` + focus trap for modals, colour is never the only status signal (icon/text too).
- Performance: max ~12 simultaneous backdrop-filter elements per view; avoid backdrop-filter on scrolling children (use `.lg-edge` on the container);
  wallpapers `background-attachment: fixed` + `will-change: transform` only if needed; lazy-load images.
- Fallbacks: browsers without `backdrop-filter` get an opaque frosted surface (already in CSS); `prefers-reduced-transparency` -> solid surface.
- Don't break tests: run `npm run lint` and `npm test` in `mqtt_python_app/web`; keep `src/lib/*.test.js` green.

### 7. Acceptance criteria
- Side-by-side with `previews/p1-app-shell.png` the Dashboard is visually equivalent, and with `previews/p2-control-panel.png` the Control panel is, in both light and dark themes.
- Exactly one tinted primary action per toolbar/dialog; no glass nested in glass; radii are concentric.
- Every command has idle/pending/success/failed states, destructive commands ask for confirmation, and controls disable themselves when offline or not permitted.
- Hover/press/focus states exist on every control; reduced-motion and reduced-transparency modes are usable.
- All screens render with real or sample data, no console errors, Lighthouse accessibility >= 95.
- Responsive at 1440, 1024, 768 and 390 px widths (sidebar -> floating tab bar on small screens).

### 8. Deliverables
1. Updated/new files (list them), 2. a short "How to theme" note (tokens to change), 3. screenshots of each screen in light + dark
saved to `UI Styles/previews/` (name `after-<screen>-<theme>.png`).

=== PROMPT END ===

---

### Short version (one-liner for chat)

> Restyle the React "HCB IOT Portal" (full IoT monitoring + control dashboard, any device type, many protocols) in `mqtt_python_app/web` as an Apple "Liquid Glass" UI per
> `UI Styles/PROMPT_Liquid_Glass_GUI.md`: use `UI Styles/liquid-glass.css`, the icons in `UI Styles/icons`, wallpapers in `UI Styles/backgrounds` and images in `UI Styles/images`;
> match `UI Styles/previews/p1-app-shell.png` and `p2-control-panel.png`. Glass only for floating chrome, group actions in capsules, tint only the primary action, no glass-on-glass,
> concentric radii, scroll-edge effect, light + dark themes, safe control UX (pending/confirm/disabled states), keep all existing features, lint and tests green.

### Regenerating / tweaking assets

```powershell
python "UI Styles/tools/generate_assets.py"          # icons, sprite, wallpapers, sample images
python -m http.server 8765 --directory "UI Styles"   # then open http://localhost:8765/liquid-glass-demo.html
```
Add an icon: add one line to the `ICONS` dict in `tools/generate_assets.py` (24x24 path data), rerun, and add its name to the gallery list in the demo.
