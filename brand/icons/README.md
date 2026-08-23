# Aire — logo 4A (nube maciza)

## Archivos

**SVG (vectorial, usá esto siempre que puedas)**
- `aire-mark.svg` — `fill="currentColor"`: hereda el color del CSS. El más útil dentro de la app.
- `aire-mark-white.svg` / `aire-mark-periwinkle.svg` (#9DB4FF) / `aire-mark-ink.svg` (#0B0B12) — color fijo, fondo transparente.
- `aire-icon-dark.svg` — marca blanca sobre squircle #0B0B12. App icon / favicon.
- `aire-icon-periwinkle.svg` — igual pero la marca en #9DB4FF.
- `aire-icon-light.svg` — marca #3B4A80 sobre #F1F2F7, para fondos claros.

**PNG** (`png/`) — iconos con squircle en 16→512, y la marca sola con fondo transparente en 32/64/128/512.

## Cómo usarlo

**Inline en React (recomendado):** copiá el path del SVG a un componente y dejá `fill="currentColor"`; el color lo maneja el CSS.

```tsx
export const AireMark = ({ size = 24 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 96 96" fill="currentColor" aria-hidden>
    <rect x="14" y="48" width="68" height="24" rx="12" />
    <circle cx="34" cy="46" r="16" />
    <circle cx="57" cy="41" r="20" />
    <circle cx="74" cy="54" r="13" />
    <circle cx="22" cy="56" r="13" />
  </svg>
);
```

**Favicon (webapp):**

```html
<link rel="icon" type="image/svg+xml" href="/aire-icon-dark.svg" />
<link rel="icon" type="image/png" sizes="32x32" href="/png/aire-icon-32.png" />
<link rel="apple-touch-icon" sizes="180x180" href="/png/aire-icon-180.png" />
```

**Extensión de Chrome** — en `manifest.json`:

```json
"icons": { "16": "png/aire-icon-16.png", "48": "png/aire-icon-48.png", "128": "png/aire-icon-128.png" }
```

## Reglas

- Tamaño mínimo: 16px. Por debajo, la base y los círculos se empastan.
- Aire libre alrededor de la marca: la mitad de su alto.
- Sobre fondos oscuros va blanca; sobre claros, ink #0B0B12 o azul #3B4A80. El periwinkle #9DB4FF es para acentos, no para texto ni para fondos claros.
- No rotar, no inclinar, no agregar sombra ni degradado, no cambiar las proporciones internas.
