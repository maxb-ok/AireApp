# Chrome Web Store listing — Aire 1.1.0

Paste this into the [Developer Dashboard](https://chrome.google.com/webstore/devconsole) **Store listing** tab. It follows Google’s [great listing](https://developer.chrome.com/docs/webstore/best-listing) and [images](https://developer.chrome.com/docs/webstore/images) guides.

ZIP: `aire-chrome.zip` (`npm run pack`). Icon in the package: `icons/icon128.png`.

---

## Product details

**Name:** Aire

**Category:** Productivity

**Language:** English (add Spanish as a second locale with the ES copy below)

### Summary (≤132 characters)

English:

A calm breathing break beside the tab you are already in. No sign-up, no feed.

Spanish:

Una pausa para respirar al lado de la pestaña en la que estás. Sin registro ni cuenta.

### Description

Google’s preferred shape: one clear opener, then a short feature list. Do not repeat keywords.

**English**

Aire is a breathing panel beside the page you are already working in. Open it, follow the breath, then go back to your tab. No account and nothing is sent to a server.

- Side panel beside the current tab — Gmail, Docs, Notion, PDFs, and chrome:// pages
- Three patterns: Calm, Box, and Unwind
- Sessions of 1, 3, 5, or 10 minutes
- Optional forest sound, on your device only
- English and Spanish, plus an optional greeting by name stored locally
- Optional reminder every two hours

Open it from the toolbar or with Alt+Shift+A (Option+Shift+A on a Mac). Press Escape or the icon again to hide it.

**Spanish**

Aire es un panel para respirar al lado de la página en la que ya estás trabajando. Lo abrís, seguís el aire, y volvés a la pestaña. Sin cuenta y sin enviar nada a un servidor.

- Panel al costado de la pestaña actual — Gmail, Docs, Notion, PDFs y páginas chrome://
- Tres patrones: Calm, Box y Unwind
- Sesiones de 1, 3, 5 o 10 minutos
- Sonido de bosque opcional, solo en tu dispositivo
- Español e inglés, y un saludo opcional por nombre guardado en local
- Recordatorio opcional cada dos horas

Abrilo desde el ícono o con Alt+Shift+A (⌥⇧A en Mac). Escape o el ícono otra vez lo oculta.

---

## Graphic assets

Generate the PNG set with `npm run store-shots`. Upload from `store-listing/` in the order below.

| Asset | Size | Required | File |
| --- | --- | --- | --- |
| Store icon | 128×128 PNG | Yes | `public/icons/icon128.png` (already in the ZIP) |
| Screenshots | **1280×800** PNG | ≥1, **use 5** | `store-listing/01`–`05-*.png` |
| Small promo | **440×280** PNG | Yes for many placements | `store-listing/promo-440x280.png` |
| Marquee | **1400×560** PNG | Optional (needed to be featured) | `store-listing/marquee-1400x560.png` |
| YouTube | — | Optional | Skip until you have a 20–30s screen recording. |

### Screenshot set (upload in this order)

All **1280×800**, square corners, full bleed, real panel UI.

1. `store-listing/01-panel-on-page.png` — side panel beside a document
2. `store-listing/02-home.png` — greeting + phrase
3. `store-listing/03-patterns.png` — Calm / Box / Unwind
4. `store-listing/04-session.png` — orb + Inhale
5. `store-listing/05-options.png` — language, sound, reminder

Do not use blurry crops, fake phone frames, or walls of caption text.

Promo tiles: saturated forest, white cloud mark, almost no type. No “#1” or “Editor’s Choice”.

---

## Additional fields

- **Homepage:** https://github.com/maxb-ok/AireApp
- **Support:** https://github.com/maxb-ok/AireApp/issues
- **Privacy policy:** https://github.com/maxb-ok/AireApp/blob/main/PRIVACY.md
- **Official URL:** only if you verify a domain in Search Console (skip for v1)
- **Mature content:** No

---

## Privacy tab

**Single purpose:** Provide a breathing side panel when the user opens Aire.

**User data:** Yes, **only on the device** — optional name, language, pattern, duration, sound, reminder, local streak. Not transmitted. Not sold. Not used for ads.

**Remote code:** No. **Analytics:** No.

### Permission justifications

- **sidePanel** — Show Aire beside the current tab so you can breathe without leaving the page.
- **storage** — Save preferences on the device (`chrome.storage.local`).
- **alarms** — Optional two-hour reminder.
- **notifications** — Show that reminder only.

---

## Distribution & review

- Free, public. Regions: all, or ES + EN first.
- First submit: **deferred publish**.
- Test notes for reviewers:
  1. Open any tab, including chrome://extensions or a PDF.
  2. Click the Aire icon. Side panel on the right.
  3. Optional: name, Calm, 1 minute, Begin.
  4. Options: language, sound, reminder.
  5. Icon again or Escape hides it.
  6. Shortcut: Alt+Shift+A / ⌥⇧A.

Official refs: [Listing tab](https://developer.chrome.com/docs/webstore/cws-dashboard-listing) · [Great listing](https://developer.chrome.com/docs/webstore/best-listing) · [Images](https://developer.chrome.com/docs/webstore/images)
