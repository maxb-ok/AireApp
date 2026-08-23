# Aire

A calm breathing overlay for Chrome. No account. Opens on the page you are already on.

Spanish and English. Three patterns (Calm, Box, Unwind). Optional name greeting, forest sound, and a two-hour reminder.

## Install from source

You need [Node.js](https://nodejs.org/) 20+.

```bash
npm install
npm run pack
```

Then in Chrome: `chrome://extensions` → Developer mode → **Load unpacked** → choose the `dist` folder.

Pin Aire in the toolbar. Open a normal https page (Gmail, Docs, Notion — not `chrome://` or the Web Store) and click the icon, or press **⌘⇧A** / **Ctrl+Shift+A**.

You can change the shortcut in `chrome://extensions/shortcuts`.

## What Chrome will not overlay

Chrome blocks extensions on `chrome://` pages, the Web Store, PDFs, and local files. On those tabs Aire opens its own page instead.

## Development

```bash
npm install
npm run dev
```

Reload the extension on `chrome://extensions` after a rebuild, then refresh the webpage.

## Chrome Web Store

Privacy: [PRIVACY.md](PRIVACY.md) · Store listing notes: [STORE.md](STORE.md)

Repository: [github.com/maxb-ok/AireApp](https://github.com/maxb-ok/AireApp)

## License

Private source until you choose otherwise.
