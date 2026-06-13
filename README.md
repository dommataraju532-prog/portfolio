# Raju Dommata — Portfolio

A modern, animated, fully responsive single-page portfolio. Pure HTML/CSS/JS — **no build step, no dependencies**.

## Files
- `index.html` — markup, SEO meta, Open Graph card, JSON-LD Person schema
- `styles.css` — design system, animations, dark/light themes, responsive + print styles
- `script.js` — scroll reveal, count-up stats, scroll-spy nav, theme toggle, skill filter, contact form, etc.

## View it locally
Just open `index.html` in a browser. Or run a tiny server (better — lets fonts/favicons resolve):

```bash
python3 -m http.server 8000
# then visit http://localhost:8000
```

## Features
- **Hero** with gold-leaf gradient-mesh background, grain texture, and a per-line name reveal on load.
- **Live market ticker** strip (ambient, pauses on hover, hidden when reduced-motion is on).
- **Animated count-up stats** (years, certificates, asset verticals, frameworks).
- **Scroll-linked experience timeline** with an animated gold trace.
- **Filterable skills** (All / Financial / Professional / Software).
- **Recognition cards** for the three Certificates of Excellence + education.
- **Contact form** with inline validation and a spam honeypot. Submissions are saved to a **Google Sheet** (see setup below); if no endpoint is configured, or the network fails, it falls back to opening the visitor's email app so nothing is lost. Direct phone / email / WhatsApp links alongside.
- **Dark "Private" + light "Paper Statement" themes**, remembered via `localStorage`, defaulting to the OS preference.
- **Download Résumé** triggers the browser print dialog; a dedicated print stylesheet renders a clean, designed document you can save as PDF.
- Accessible: keyboard focus rings, semantic landmarks, `prefers-reduced-motion` honored, WCAG-AA contrast.
- Responsive across mobile, tablet, and desktop (hamburger menu under 760px).

## Connect the contact form to Google Sheets
Submissions are written to this sheet:
`https://docs.google.com/spreadsheets/d/11nRtAZP5Ci0VDowygVel8Aqx-7KDiUBgrnRjQ8PwP7M/edit`

A static website can't write to Sheets on its own, so a small **Google Apps Script Web App** acts as the bridge. Full code + click-by-click steps are in [`google-apps-script.gs`](google-apps-script.gs). In short:

1. In the sheet: **Extensions ▸ Apps Script**, paste the contents of `google-apps-script.gs`, Save.
2. **Deploy ▸ New deployment ▸ Web app**, *Execute as: Me*, *Who has access: Anyone*, Deploy, authorize, and **copy the Web app URL** (`.../exec`).
3. In `script.js`, paste that URL into `const SHEET_ENDPOINT = "...";` (near the top), then re-upload `script.js`.

That's it — each submission appends a row: **Timestamp · Name · Email · Phone · Message**. Until the URL is set, the form gracefully falls back to opening the visitor's email app.

## Deploy (free options)
- **Netlify / Vercel:** drag-and-drop this folder, or connect a repo.
- **GitHub Pages:** push these files to a repo and enable Pages on the `main` branch root.
- Any static host / shared hosting: upload the three files.

## Customizing
- Colors/fonts live in the `:root` (and `[data-theme="light"]`) blocks at the top of `styles.css`.
- All text content is in `index.html`.
- To swap the print-based résumé for a real PDF download, replace the `data-download-resume` button handler in `script.js` with a link to your PDF file.
