"""
Generates the sample assets for the Liquid Glass UI kit.

  python "UI Styles/tools/generate_assets.py"

Outputs (relative to "UI Styles/"):
  icons/*.svg          24x24 stroke icons (currentColor)
  icons/sprite.svg     all icons as <symbol id="i-<name>">
  backgrounds/*.png    1920x1080 wallpapers (light + dark)
  images/*.png         1200x800 sample "content" images (what glass refracts)
Needs: numpy, opencv-python.
"""
from pathlib import Path
import numpy as np
import cv2

ROOT = Path(__file__).resolve().parent.parent
ICON_DIR = ROOT / "icons"
BG_DIR = ROOT / "backgrounds"
IMG_DIR = ROOT / "images"
for d in (ICON_DIR, BG_DIR, IMG_DIR):
    d.mkdir(parents=True, exist_ok=True)

# --------------------------------------------------------------------------
# ICONS  (24x24 grid, 1.75 stroke, round caps/joins - matches SF Symbols feel)
# --------------------------------------------------------------------------
ICONS = {
    # --- toolbar actions seen in the video ---
    "trash": '<path d="M4 7h16"/><path d="M10 11v6M14 11v6"/><path d="M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12"/><path d="M9 7V4.5A1.5 1.5 0 0 1 10.5 3h3A1.5 1.5 0 0 1 15 4.5V7"/>',
    "folder": '<path d="M3 7.5A2.5 2.5 0 0 1 5.5 5H9l2 2.5h7.5A2.5 2.5 0 0 1 21 10v7.5a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 17.5z"/>',
    "reply": '<path d="M9 14L4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5V20"/>',
    "compose": '<path d="M12 4H6.5A2.5 2.5 0 0 0 4 6.5v11A2.5 2.5 0 0 0 6.5 20h11a2.5 2.5 0 0 0 2.5-2.5V12"/><path d="M17.5 3.5a2.1 2.1 0 0 1 3 3L12 15l-4 1 1-4z"/>',
    "bookmark": '<path d="M6 4.5A1.5 1.5 0 0 1 7.5 3h9A1.5 1.5 0 0 1 18 4.5V21l-6-4.5L6 21z"/>',
    "refresh": '<path d="M20 11a8 8 0 1 0-2.3 5.7"/><path d="M20 4v7h-7"/>',
    "more": '<circle cx="5.5" cy="12" r="1.2" fill="currentColor"/><circle cx="12" cy="12" r="1.2" fill="currentColor"/><circle cx="18.5" cy="12" r="1.2" fill="currentColor"/>',
    "archive": '<rect x="3" y="4" width="18" height="5" rx="1.5"/><path d="M5 9v9.5A1.5 1.5 0 0 0 6.5 20h11a1.5 1.5 0 0 0 1.5-1.5V9"/><path d="M10 13h4"/>',
    "plus": '<path d="M12 5v14M5 12h14"/>',
    "chevron-left": '<path d="M15 5l-7 7 7 7"/>',
    "chevron-right": '<path d="M9 5l7 7-7 7"/>',
    "chevron-down": '<path d="M5 9l7 7 7-7"/>',
    "share": '<path d="M12 15V3"/><path d="M8 7l4-4 4 4"/><path d="M7 11h-.5A2.5 2.5 0 0 0 4 13.5v5A2.5 2.5 0 0 0 6.5 21h11a2.5 2.5 0 0 0 2.5-2.5v-5a2.5 2.5 0 0 0-2.5-2.5H17"/>',
    # --- media (the bunny player) ---
    "play": '<path d="M8 5v14l11-7z" fill="currentColor"/>',
    "pause": '<rect x="6.5" y="5" width="3.6" height="14" rx="1.2" fill="currentColor"/><rect x="13.9" y="5" width="3.6" height="14" rx="1.2" fill="currentColor"/>',
    "skip-back-15": '<path d="M4.6 12a7.4 7.4 0 1 0 2.3-5.4"/><path d="M4.2 3.8v4.3h4.3"/><text x="12" y="15.3" font-size="7.6" font-weight="700" text-anchor="middle" fill="currentColor" stroke="none" font-family="-apple-system,Inter,Segoe UI,sans-serif">15</text>',
    "skip-fwd-15": '<path d="M19.4 12a7.4 7.4 0 1 1-2.3-5.4"/><path d="M19.8 3.8v4.3h-4.3"/><text x="12" y="15.3" font-size="7.6" font-weight="700" text-anchor="middle" fill="currentColor" stroke="none" font-family="-apple-system,Inter,Segoe UI,sans-serif">15</text>',
    # --- general ---
    "search": '<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>',
    "home": '<path d="M4 11l8-7 8 7"/><path d="M6 10v9.5a.5.5 0 0 0 .5.5H10v-5h4v5h3.5a.5.5 0 0 0 .5-.5V10"/>',
    "grid": '<rect x="4" y="4" width="7" height="7" rx="2"/><rect x="13" y="4" width="7" height="7" rx="2"/><rect x="4" y="13" width="7" height="7" rx="2"/><rect x="13" y="13" width="7" height="7" rx="2"/>',
    "settings": '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>',
    "user": '<circle cx="12" cy="8" r="3.5"/><path d="M5 20a7 7 0 0 1 14 0"/>',
    "users": '<circle cx="9" cy="8.5" r="3.2"/><path d="M3 19.5a6 6 0 0 1 12 0"/><path d="M16 5.6a3.2 3.2 0 0 1 0 5.8"/><path d="M18 14a6 6 0 0 1 3 5.5"/>',
    "lock": '<rect x="5" y="10.5" width="14" height="9.5" rx="2.5"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/>',
    "logout": '<path d="M14 4h3.5A2.5 2.5 0 0 1 20 6.5v11a2.5 2.5 0 0 1-2.5 2.5H14"/><path d="M10 8l-4 4 4 4"/><path d="M6 12h9"/>',
    "check": '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    "x": '<path d="M6 6l12 12M18 6L6 18"/>',
    "calendar": '<rect x="4" y="5.5" width="16" height="14.5" rx="3"/><path d="M4 10h16M8.5 3.5v4M15.5 3.5v4"/>',
    "filter": '<path d="M4 6h16l-6 7v5l-4 2v-7z"/>',
    "download": '<path d="M12 4v11M7.5 11l4.5 4.5 4.5-4.5M5 20h14"/>',
    "file-text": '<path d="M7 3.5h6.5L19 9v10.5A1.5 1.5 0 0 1 17.5 21h-10A1.5 1.5 0 0 1 6 19.5v-14A2 2 0 0 1 7 3.5z"/><path d="M13 3.5V9h5.5M9 13h6M9 16.5h6"/>',
    "sun": '<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6L7 7M17 17l1.4 1.4M5.6 18.4L7 17M17 7l1.4-1.4"/>',
    "moon": '<path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/>',
    "power": '<path d="M12 3v8"/><path d="M7 6.5a7.5 7.5 0 1 0 10 0"/>',
    # --- IoT monitoring + control domain (HCB IOT Portal) ---
    "activity": '<path d="M3 12h4l3-7 4 14 3-7h4"/>',
    "factory": '<path d="M3.5 20.5V10l5.5 3.5V10l5.5 3.5V6.5a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1v14z"/><path d="M3 20.5h18M8 17h.01M12 17h.01M16 17h.01"/>',
    "stop": '<rect x="6" y="6" width="12" height="12" rx="2.5" fill="currentColor"/>',
    "server": '<rect x="4" y="4" width="16" height="6.5" rx="2"/><rect x="4" y="13.5" width="16" height="6.5" rx="2"/><path d="M8 7.2h.01M8 16.8h.01M12 7.2h4M12 16.8h4"/>',
    "shield": '<path d="M12 3.5l7 2.8v5.4c0 4.300-2.900 7.400-7 8.800-4.100-1.400-7-4.500-7-8.800V6.300z"/><path d="M9 12l2.200 2.200L15.200 10"/>',
    "plug": '<path d="M9 3.5v4M15 3.5v4"/><path d="M6.5 7.5h11v3.500a5.500 5.500 0 0 1-11 0z"/><path d="M12 16.500v4"/>',
    "wind": '<path d="M3 9h10.500a2.500 2.500 0 1 0-2.500-2.500"/><path d="M3 13.500h14a2.500 2.500 0 1 1-2.500 2.500"/><path d="M3 18h6"/>',
    "clock": '<circle cx="12" cy="12" r="8.500"/><path d="M12 7.500V12l3 2"/>',
    "map-pin": '<path d="M12 21s6.500-5.800 6.500-11a6.500 6.500 0 0 0-13 0c0 5.200 6.500 11 6.500 11z"/><circle cx="12" cy="10" r="2.300"/>',
    "wifi-off": '<path d="M3.500 9.500a12 12 0 0 1 4-2.500M20.500 9.500a12 12 0 0 0-8.500-3.500"/><path d="M6.500 12.800a8 8 0 0 1 3-1.800M17.500 12.800a8 8 0 0 0-3-1.800"/><path d="M9.500 16a4 4 0 0 1 5 0"/><path d="M4 4l16 16"/>',
    "toggle": '<rect x="3" y="7" width="18" height="10" rx="5"/><circle cx="16" cy="12" r="2.800" fill="currentColor"/>',
    "send": '<path d="M20.500 3.500L10 14"/><path d="M20.500 3.500L14 20.500l-4-6.500-6.500-4z"/>',
    "battery": '<rect x="3" y="7.500" width="16" height="9" rx="2.500"/><path d="M21 11v2M7 10.500v3M11 10.500v3"/>',
    # --- flow-meter specific (one device type among many) ---
    "gauge": '<path d="M4 17a8.5 8.5 0 1 1 16 0"/><path d="M12 15.5l4-5"/><circle cx="12" cy="15.5" r="1.1" fill="currentColor"/><path d="M4 17h2M18 17h2"/>',
    "droplet": '<path d="M12 3.5s6 6.2 6 10.5a6 6 0 0 1-12 0c0-4.300 6-10.500 6-10.500z"/>',
    "zap": '<path d="M13 3L5 13.5h6L10 21l9-11h-6z"/>',
    "chart-line": '<path d="M4 4v16h16"/><path d="M7.5 15l3.5-4.5 3 3L19 8"/>',
    "chart-bar": '<path d="M4 20h16"/><rect x="5.5" y="11" width="3.2" height="9" rx="1"/><rect x="10.4" y="6" width="3.2" height="14" rx="1"/><rect x="15.3" y="13" width="3.2" height="7" rx="1"/>',
    "bell": '<path d="M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 2h-15z"/><path d="M10 21h4"/>',
    "alert": '<path d="M12 4l9 16H3z"/><path d="M12 10v4M12 17v.01"/>',
    "cpu": '<rect x="6" y="6" width="12" height="12" rx="2.5"/><rect x="9.5" y="9.5" width="5" height="5" rx="1"/><path d="M9 3v3M15 3v3M9 18v3M15 18v3M3 9h3M3 15h3M18 9h3M18 15h3"/>',
    "signal": '<path d="M3.5 9.5a12 12 0 0 1 17 0"/><path d="M6.5 12.8a8 8 0 0 1 11 0"/><path d="M9.5 16a4 4 0 0 1 5 0"/><circle cx="12" cy="19" r="1" fill="currentColor"/>',
    "pipe": '<path d="M3 9h18v6H3z"/><path d="M7 9V6.5h3V9M14 9V6.5h3V9"/><path d="M7 15v2.5M17 15v2.5"/>',
    "thermometer": '<path d="M10 14.5V5a2 2 0 0 1 4 0v9.5a4 4 0 1 1-4 0z"/><path d="M12 9v7"/>',
    "tag": '<path d="M3.5 12.2V5.5a2 2 0 0 1 2-2h6.7l8.3 8.3a2 2 0 0 1 0 2.8l-6.7 6.7a2 2 0 0 1-2.8 0z"/><circle cx="8" cy="8" r="1.3" fill="currentColor"/>',
    "calculator": '<rect x="5" y="3.5" width="14" height="17" rx="3"/><path d="M8.5 8h7M9 12.5h.01M12 12.5h.01M15 12.5h.01M9 16h.01M12 16h.01M15 16h.01"/>',
}


def icon_svg(name, body, size=24):
    return (
        f'<svg xmlns="http://www.w3.org/2000/svg" width="{size}" height="{size}" viewBox="0 0 24 24" '
        f'fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">'
        f"{body}</svg>\n"
    )


def build_icons():
    for name, body in ICONS.items():
        (ICON_DIR / f"{name}.svg").write_text(icon_svg(name, body), encoding="utf-8")
    symbols = "".join(
        f'<symbol id="i-{n}" viewBox="0 0 24 24" fill="none" stroke="currentColor" '
        f'stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">{b}</symbol>'
        for n, b in ICONS.items()
    )
    sprite = f'<svg xmlns="http://www.w3.org/2000/svg" style="display:none" aria-hidden="true">{symbols}</svg>'
    (ICON_DIR / "sprite.svg").write_text(sprite + "\n", encoding="utf-8")
    # sprite.js works from file:// (external <use href="sprite.svg#..."> does not)
    (ICON_DIR / "sprite.js").write_text(
        "document.addEventListener('DOMContentLoaded',function(){document.body.insertAdjacentHTML('afterbegin',"
        + repr(sprite)
        + ");});\n",
        encoding="utf-8",
    )
    print(f"icons: {len(ICONS)}")


# --------------------------------------------------------------------------
# IMAGES
# --------------------------------------------------------------------------
rng = np.random.default_rng(7)


def xy(w, h):
    y, x = np.mgrid[0:h, 0:w].astype(np.float32)
    return x / w, y / h


def hexrgb(h):
    h = h.lstrip("#")
    return np.array([int(h[i : i + 2], 16) for i in (0, 2, 4)], np.float32) / 255.0


def vgrad(w, h, top, bottom):
    _, y = xy(w, h)
    return hexrgb(top) * (1 - y[..., None]) + hexrgb(bottom) * y[..., None]


def blob(img, cx, cy, rx, ry, color, strength=1.0):
    h, w = img.shape[:2]
    x, y = xy(w, h)
    g = np.exp(-(((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2))[..., None]
    img[:] = img * (1 - g * strength) + hexrgb(color) * g * strength


def grain(img, amount=0.012):
    img += rng.normal(0, amount, img.shape[:2])[..., None].astype(np.float32)


def save(img, path):
    out = np.clip(img, 0, 1)
    cv2.imwrite(str(path), cv2.cvtColor((out * 255).astype(np.uint8), cv2.COLOR_RGB2BGR))


def ribbons(img, color_a, color_b, amp, freq, phase, y0, width, strength):
    h, w = img.shape[:2]
    x, y = xy(w, h)
    center = y0 + amp * np.sin(x * freq * 6.283 + phase) + 0.5 * amp * np.sin(x * freq * 2.3 * 6.283 + phase * 1.7)
    d = (y - center) / width
    m = np.exp(-d**2)[..., None] * strength
    col = hexrgb(color_a) * (1 - x[..., None]) + hexrgb(color_b) * x[..., None]
    img[:] = img * (1 - m) + col * m


def build_backgrounds():
    W, H = 1920, 1080
    # 1. aqua-flow (blue liquid ribbons - dark friendly)
    img = vgrad(W, H, "#0b1f4a", "#0a6fb8")
    blob(img, 0.2, 0.2, 0.35, 0.35, "#2b7bff", 0.7)
    blob(img, 0.85, 0.85, 0.45, 0.35, "#18d0c6", 0.55)
    for i, (a, b, am, f, p, y0, w_, s) in enumerate(
        [
            ("#5ec8ff", "#2e6bff", 0.10, 0.9, 0.3, 0.55, 0.10, 0.75),
            ("#8af0e4", "#3aa0ff", 0.08, 1.2, 1.9, 0.70, 0.07, 0.6),
            ("#1d4fd8", "#0e2c78", 0.12, 0.7, 3.4, 0.40, 0.12, 0.55),
        ]
    ):
        ribbons(img, a, b, am, f, p, y0, w_, s)
    img = cv2.GaussianBlur(img, (0, 0), 6)
    grain(img)
    save(img, BG_DIR / "aqua-flow.png")

    # 2. dune-mono (grayscale desert dunes, like the video's glass-on-landscape shot)
    img = vgrad(W, H, "#e9ebee", "#9aa1ab")
    x, y = xy(W, H)
    for k, (y0, amp, f, ph, shade) in enumerate(
        [(0.52, 0.07, 0.8, 0.4, 0.55), (0.66, 0.09, 0.6, 2.0, 0.35), (0.82, 0.08, 0.9, 4.1, 0.18)]
    ):
        ridge = y0 + amp * np.sin(x * f * 6.283 + ph) + 0.4 * amp * np.sin(x * f * 2.1 * 6.283 + ph)
        mask = (y > ridge).astype(np.float32)
        mask = cv2.GaussianBlur(mask, (0, 0), 5)[..., None]
        light = np.clip(1 - (y - ridge) * 3, 0, 1)[..., None]
        col = (shade + 0.35 * light) * np.ones(3, np.float32)
        img = img * (1 - mask) + col * mask
    img = cv2.GaussianBlur(img, (0, 0), 2)
    grain(img, 0.01)
    save(img, BG_DIR / "dune-mono.png")

    # 3. botanical-dark (deep green + orange accent, like the lock-screen clock shot)
    img = vgrad(W, H, "#06150f", "#0c2a1c")
    blob(img, 0.28, 0.35, 0.28, 0.45, "#1f6b3d", 0.8)
    blob(img, 0.78, 0.7, 0.3, 0.4, "#134d2c", 0.8)
    blob(img, 0.52, 0.42, 0.12, 0.16, "#ff7a1a", 0.85)
    blob(img, 0.58, 0.5, 0.07, 0.1, "#ffb347", 0.7)
    for _ in range(14):  # leaf-like soft streaks
        cx, cy = rng.uniform(0, 1), rng.uniform(0, 1)
        blob(img, cx, cy, rng.uniform(0.03, 0.06), rng.uniform(0.18, 0.3), "#0a3b22", 0.5)
    img = cv2.GaussianBlur(img, (0, 0), 8)
    grain(img)
    save(img, BG_DIR / "botanical-dark.png")

    # 4. sunrise-warm
    img = vgrad(W, H, "#ffd9b0", "#ff8a7a")
    blob(img, 0.78, 0.25, 0.3, 0.4, "#fff2c8", 0.9)
    blob(img, 0.15, 0.85, 0.4, 0.4, "#b05cff", 0.55)
    blob(img, 0.5, 0.95, 0.5, 0.3, "#ff5d8f", 0.5)
    ribbons(img, "#fff1d6", "#ffb199", 0.07, 0.9, 1.0, 0.62, 0.08, 0.5)
    img = cv2.GaussianBlur(img, (0, 0), 10)
    grain(img, 0.008)
    save(img, BG_DIR / "sunrise-warm.png")

    # 5. frost-light (neutral light surface for light-mode apps)
    img = vgrad(W, H, "#f4f6fa", "#dfe4ec")
    blob(img, 0.15, 0.2, 0.3, 0.3, "#cfe0ff", 0.7)
    blob(img, 0.85, 0.8, 0.35, 0.3, "#d9f1ec", 0.6)
    blob(img, 0.7, 0.15, 0.2, 0.25, "#f0dcff", 0.5)
    img = cv2.GaussianBlur(img, (0, 0), 12)
    grain(img, 0.006)
    save(img, BG_DIR / "frost-light.png")
    print("backgrounds: 5")


def build_images():
    W, H = 1200, 800
    x, y = xy(W, H)

    # water-ripples : interfering circular waves (flow / hydraulics theme)
    img = vgrad(W, H, "#06324f", "#0d7fa3")
    d1 = np.hypot((x - 0.3) * 1.5, y - 0.45)
    d2 = np.hypot((x - 0.72) * 1.5, y - 0.6)
    wave = np.sin(d1 * 60) + np.sin(d2 * 52)
    shade = (wave / 4 + 0.5)[..., None]
    img = img * (0.65 + 0.7 * shade) + 0.08 * shade
    blob(img, 0.75, 0.2, 0.25, 0.2, "#aef2ff", 0.35)
    grain(img, 0.008)
    save(img, IMG_DIR / "water-ripples.png")

    # contour-terrain : topographic lines (asset map feel)
    t = (
        np.sin(x * 9 + np.sin(y * 7) * 1.5)
        + np.sin(y * 11 + np.cos(x * 5) * 1.3)
        + 0.6 * np.sin((x + y) * 14)
    )
    lines = np.exp(-(((t * 3) % 1.0) - 0.5) ** 2 * 80)[..., None]
    base = vgrad(W, H, "#f5efe3", "#d9ccb4")
    img = base * (1 - 0.55 * lines) + hexrgb("#8a6b3d") * 0.55 * lines
    blob(img, 0.3, 0.3, 0.2, 0.25, "#ffffff", 0.35)
    grain(img, 0.01)
    save(img, IMG_DIR / "contour-terrain.png")

    # energy-peaks : synthetic load curve on dark
    img = vgrad(W, H, "#0e0b1f", "#1b1440")
    blob(img, 0.8, 0.2, 0.3, 0.3, "#5b2bd6", 0.45)
    for k, (c, am) in enumerate([("#ff7ab8", 0.22), ("#7ad7ff", 0.16), ("#ffd166", 0.10)]):
        curve = 0.62 - am * np.sin(x * (7 + k * 3) + k) * np.sin(x * 3 + k * 2) - 0.05 * k
        band = np.exp(-(((y - curve) / 0.012) ** 2))[..., None]
        glow = np.exp(-(((y - curve) / 0.06) ** 2))[..., None]
        img = img + hexrgb(c) * (band * 0.95 + glow * 0.22)
    grain(img, 0.01)
    save(img, IMG_DIR / "energy-peaks.png")

    # petal-bloom : warm radial petals (organic content under glass)
    img = vgrad(W, H, "#fbe6ef", "#f6c3d6")
    cx, cy = x - 0.5, (y - 0.5) * (H / W)
    r = np.hypot(cx, cy)
    th = np.arctan2(cy, cx)
    petals = (np.cos(th * 7 + r * 8) * 0.5 + 0.5) * np.exp(-(r / 0.38) ** 2)
    img = img * (1 - 0.7 * petals[..., None]) + hexrgb("#d6246e") * 0.7 * petals[..., None]
    blob(img, 0.5, 0.5, 0.06, 0.09, "#ffe45e", 0.95)
    blob(img, 0.5, 0.5, 0.025, 0.04, "#ff9a1a", 0.9)
    img = cv2.GaussianBlur(img, (0, 0), 2.2)
    grain(img, 0.01)
    save(img, IMG_DIR / "petal-bloom.png")

    # refraction-grid : same trick the video uses to show lensing through glass
    img = vgrad(W, H, "#cfe6ff", "#f7d6e6")
    blob(img, 0.7, 0.4, 0.25, 0.3, "#ff8f3d", 0.75)
    blob(img, 0.25, 0.7, 0.25, 0.25, "#5aa7ff", 0.6)
    img = cv2.GaussianBlur(img, (0, 0), 6)
    step = 40
    for i in range(0, W, step):
        img[:, i : i + 2] = img[:, i : i + 2] * 0.55
    for j in range(0, H, step):
        img[j : j + 2, :] = img[j : j + 2, :] * 0.55
    save(img, IMG_DIR / "refraction-grid.png")
    print("images: 5")


if __name__ == "__main__":
    build_icons()
    build_backgrounds()
    build_images()
