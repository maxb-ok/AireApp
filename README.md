# Aire

A calm breathing panel for Chrome. No account. Opens beside the page you are already on.

Spanish and English. Three patterns (Calm, Box, Unwind). Optional name greeting, forest sound, and a two-hour reminder.

## Install from source

You need [Node.js](https://nodejs.org/) 20+.

```bash
npm install
npm run pack
```

Then in Chrome: `chrome://extensions` → Developer mode → **Load unpacked** → choose the `dist` folder.

Pin Aire in the toolbar. Click the icon, or press **⌥⇧A** / **Alt+Shift+A**. Aire opens as a side panel — including on `chrome://` pages, the Web Store, and PDFs.

You can change the shortcut in `chrome://extensions/shortcuts`.

## Development

```bash
npm install
npm run dev
```

Reload the extension on `chrome://extensions` after a rebuild.

## Chrome Web Store

Privacy: [PRIVACY.md](PRIVACY.md) · Store listing notes: [STORE.md](STORE.md)

Repository: [github.com/maxb-ok/AireApp](https://github.com/maxb-ok/AireApp)

## License

Private source until you choose otherwise.
