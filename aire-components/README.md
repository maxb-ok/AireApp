# Aire — componentes

Tres cosas en este paquete:

1. **`src/aire/`** — los componentes React listos para copiar (esto).
2. **`SPEC.md`** — el contexto completo del diseño: tokens exactos, especificación pantalla por pantalla, copy literal, casos de error, modelo de estado, comportamiento responsive y notas de Manifest V3 para la extensión. Leelo si vas a modificar el diseño o reimplementarlo en otro stack.
3. **`prototypes/`** — los prototipos HTML clickables originales. Abrilos en el browser para ver el comportamiento real (código demo del login: `424242`). Son referencia, no código de producción.

React + TypeScript + Tailwind. Copiá `src/` dentro de tu proyecto (o solo las carpetas que uses).

```
src/aire/
  theme.ts               tokens y class-strings compartidos (glass, botones, inputs)
  patterns.ts            los tres patrones de respiración + duraciones
  hooks/
    useBreathSession.ts     timer, fases, ciclos, escala del orbe
    usePasswordlessAuth.ts  validación de mail, código de 6 dígitos, intentos
  primitives/
    Button.tsx  GlassPanel.tsx  Field.tsx  ErrorNote.tsx
    CodeInput.tsx  Orb.tsx  PatternRow.tsx  DurationPills.tsx
  screens/
    SignIn.tsx  VerifyCode.tsx  LinkExpired.tsx  Home.tsx  Session.tsx  Complete.tsx
  AireApp.tsx            arma el flujo completo sobre la foto de fondo
  extension/
    Popup.tsx            360×600
    NewTab.tsx           override de pestaña nueva
```

## Uso

```tsx
import { AireApp } from './aire/AireApp';

<AireApp backgroundUrl="/img/forest.jpg" onSendCode={sendCode} onVerify={verifyCode} />
```

`onSendCode(email)` y `onVerify(email, code)` son async y devuelven `{ ok: boolean; error?: string }`.
Si no los pasás, corre en modo demo con el código `424242`.

## Tailwind

No hace falta configurar nada: todo usa valores arbitrarios (`bg-[rgba(...)]`, `backdrop-blur-[28px]`).
Necesitás Tailwind 3.3+ y estas dos animaciones en tu `tailwind.config`:

```js
extend: {
  keyframes: {
    fadeUp: { from: { opacity: '0', transform: 'translateY(10px)' }, to: { opacity: '1', transform: 'none' } },
    pulseRing: { '0%,100%': { opacity: '.5' }, '50%': { opacity: '.85' } },
  },
  animation: {
    fadeUp: 'fadeUp .5s cubic-bezier(.22,1,.36,1) both',
    pulseRing: 'pulseRing 8s ease-in-out infinite',
  },
}
```

## Notas
- El fondo es una foto clara: los dos scrims de `AireApp` son lo que mantiene legible la UI. No los saques.
- El acento del webapp es `#9DB4FF`; el de la extensión, `#D9B08C`. Se pasa por prop `accent`.
- La escala del orbe es la interacción central: 1 en inhalación y en el hold posterior, 0.66 en exhalación y su hold, con la duración de la fase como duración de la transición.
- `LinkExpired` es la pantalla para el magic link vencido; enchufala en la ruta que reciba el token inválido.
