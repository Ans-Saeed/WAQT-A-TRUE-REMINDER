# Waqt — Installable Offline Prayer Times PWA

A zero-dependency, offline-first **Progressive Web App (PWA)** for the five daily prayers with a live Digital & Analog clock, Adhan & reminder alerts, Qibla compass, home-screen widget studio, and 7-day `.ics` calendar alarm export.

Defaults to **University of Islamic Sciences, Karachi (Fajr 18° / Isha 18°)** and **Hanafi Asr**, with full support for MWL, Umm al-Qura (Makkah), ISNA, and Egyptian General Authority methods.

**Live App (GitHub Pages):** https://ans-saeed.github.io/WAQT-A-TRUE-REMINDER/

## Files Included
- `index.html` — Semantic app shell with PWA install meta tags
- `styles.css` — Standalone Vanilla CSS with automatic Light / Dark theme + safe-area support
- `app.js` — Offline astronomical calculation engine, Service Worker lifecycle, Web Audio call chime, Qibla compass, `.ics` alarm exporter, and daily streak tracker
- `sw.js` — Offline-first Service Worker (app-shell caching, updates, notification click handling)
- `manifest.webmanifest` — Web App Manifest with Home Screen shortcuts & maskable icons
- `icons/` — Anti-aliased PNG icons (`192×192`, `512×512`, `maskable 512×512`, `apple-touch-icon 180×180`) + `icon.svg`

## Test Locally
Service Workers require `http://localhost` or `https://` (not `file://`):

```bash
cd waqt-pwa
python3 -m http.server 8080
```

Then open `http://localhost:8080` in your browser.

## Host Free & Install on Your Phone
Deploy the `waqt-pwa/` folder to any free static HTTPS host:
- **GitHub Pages** — Push `waqt-pwa/` contents to a repo → *Settings → Pages*.
- **Netlify / Cloudflare Pages** — Drag and drop the `waqt-pwa/` folder.

Once opened on HTTPS on your phone:
- **Android (Chrome)**: Tap the **Install** banner (or **⋮ → Install app**).
- **iPhone / iPad (Safari)**: Tap **Share → Add to Home Screen**.

## Tip: Locked-Phone Alarms
Mobile browsers pause background JavaScript timers when the screen is locked. To get guaranteed OS-level alarms when Waqt is closed, open **Alerts → Download 7-Day Prayer Calendar (.ics)** and import the file into **Google Calendar** or **Apple Calendar**.
