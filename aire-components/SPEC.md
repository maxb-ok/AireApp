# Handoff: Aire — breathing webapp + Chrome extension

## Overview
Aire is a breathing app. Two surfaces are designed here:

1. **WebApp** (`Breathe.dc.html`) — passwordless login (email → magic link / 6-digit code), pattern + duration picker, live breathing session with an animated orb, and a completion summary that feeds a streak counter.
2. **Chrome extension** (`Aire Extension.dc.html`) — toolbar popup (360×600), New Tab override, signed-out popup state, and a reminder notification.

## About the Design Files
The files in this bundle are **design references created in HTML** — prototypes showing intended look and behavior, not production code to copy directly. The task is to **recreate these designs in the target codebase's existing environment** (React, Vue, Svelte, etc.) using its established patterns, component library, and styling approach. If no environment exists yet, pick the framework that fits the project and implement the designs there.

The HTML uses a custom template runtime (`support.js`, `<x-dc>`, `{{ }}` holes, `<sc-if>`, `<sc-for>`). Ignore that machinery — it is a prototyping harness. What matters is the markup structure, the inline styles, the state model, and the timing values, all documented below.

## Fidelity
**High-fidelity.** Colors, typography, spacing, radii, borders, blurs, and animation timings are final. Recreate pixel-perfectly using the codebase's own primitives. The one deliberately loose part is responsive behavior (see below).

## Design tokens

### Colors
| Token | Value | Use |
|---|---|---|
| canvas | `#08080B` | Page background outside the app frame |
| ink | `#0B0B12` | Text on white buttons |
| glass panel | `rgba(8,10,18,.5)` | All card/panel fills (over photo) |
| glass border | `rgba(255,255,255,.16)` | Panel borders |
| glass top light | `inset 0 1px 0 rgba(255,255,255,.14)` | Panel top highlight |
| panel shadow | `0 34px 80px rgba(0,0,0,.5)` | Screen cards |
| control rest | `rgba(255,255,255,.05)` fill / `rgba(255,255,255,.12)` border | Unselected rows, pills, code cells |
| control selected | `rgba(255,255,255,.11)` fill / `rgba(255,255,255,.34)` border | Selected pattern row, focused code cell |
| control selected (pill) | `rgba(255,255,255,.14)` fill / `rgba(255,255,255,.34)` border | Selected duration pill |
| input rest | `rgba(255,255,255,.07)` fill / `rgba(255,255,255,.16)` border | Email field |
| input focus | `rgba(255,255,255,.11)` fill / `rgba(255,255,255,.5)` border | Email field focused |
| error | `#FF8A8A` text, `rgba(255,138,138,.55)` border, `rgba(255,138,138,.1)` fill | Validation states |
| accent (webapp) | `#9DB4FF` | Progress fill, pattern rhythm when selected |
| accent (extension) | `#D9B08C` | Same role + toolbar badge |
| text primary | `#fff` | |
| text secondary | `rgba(255,255,255,.5)` | Descriptions, labels |
| text tertiary | `rgba(255,255,255,.3–.38)` | Hints, legal |
| browser chrome | `#141419` bar, `#1D1D23` URL pill, `#37373E` dots | Frame only, not part of the product |

Alternate accents offered as a theme prop: `#9DB4FF`, `#D9B08C`, `#8FD6BD`, `#E4E4E7`.

### Typography
System stack: `-apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", "Helvetica Neue", system-ui, sans-serif`. Antialiased.

| Role | Size / weight / tracking |
|---|---|
| Screen title | 30px / 600 / -.9px |
| Home pattern name | 32px / 600 / -1px |
| Done headline | 34px / 600 / -1.1px |
| New Tab headline | 44px / 600 / -1.6px |
| Section subtitle | 14.5px / 400 / normal, line-height 1.5, 45% white |
| Field label | 11px / 600 / 1.6px, uppercase, 38% white |
| Body / row title | 15.5px / 500 / -.2px |
| Row description | 12.5px / 400 / 38% white |
| Button | 15.5–16px / 600 / -.2px |
| Secondary button | 13–15px / 500 |
| Session counter | 62px / 200 / -2px, tabular-nums |
| Phase label | 11.5px / 400 / 2.4px, uppercase, 70% white |
| Done minutes | 52px / 200 / -2px |
| Code cell digit | 22px / 500 |
| Error message | 13px / 400 / -.1px |

### Spacing, radii, effects
- Radii: `24px` screen cards · `22px`/`20px` glass bars · `18px` session control bar · `14px` summary panel, notification · `12px` inputs, primary buttons, code cells · `11px` duration pills · `10px`/`9px`/`8px` small chips and buttons · `50%` orb and logo.
- Glass: `backdrop-filter: blur(28px) saturate(120%)` on screen cards and bars; `blur(26px)` on the orb; `blur(18–20px)` on small pills. Always paired with `-webkit-` prefix.
- Control heights: primary button 50–52px · input 50px · code cell 60px · duration pill 42px · small button 32–36px.
- Photo scrims (two stacked layers, both `pointer-events: none`):
  1. `linear-gradient(180deg, rgba(6,7,14,.5) 0%, rgba(6,7,14,.34) 45%, rgba(6,7,14,.72) 100%)`
  2. `radial-gradient(62% 56% at 50% 46%, rgba(6,7,14,.42) 0%, rgba(6,7,14,0) 100%)`
  Extension popup uses `.45 / .32 / .75` linear only; New Tab uses `.38 / .26 / .7`.

### Motion
- `fadeUp`: `opacity 0→1`, `translateY(10px→0)`, 500ms `cubic-bezier(.22,1,.36,1)` — on every screen entry.
- `pulseRing`: `opacity .5→.85→.5`, 8s ease-in-out infinite — the halo behind the orb.
- Orb scale (the core interaction, see State below): duration = the phase's length in seconds; `Inhale` → `cubic-bezier(.33,0,.2,1)`; `Exhale` → `cubic-bezier(.5,0,.3,1)`; `Hold` → 300ms `ease-out`; paused → 400ms.
- Progress bar fill: `width` transition 1s linear.
- Buttons: `opacity .9` on hover (white buttons), 200ms; row selection transitions `background`/`border-color` 250ms.

## Screens — WebApp (`Breathe.dc.html`)
All screens are a single centered column inside a full-bleed photo background. Frame in the mock is 1180×720 (browser viewport), content padding 48px.

### 1. Sign in
- Card: 440px wide, padding `34px 32px 32px`, glass.
- Logo: 44px circle, 1px `rgba(255,255,255,.3)` border, 16px white dot inside, 32px bottom margin.
- Title "Sign in to Aire". Sub "We send a magic link and a 6-digit code. Use whichever is closer."
- Label "EMAIL" (margin `30px 0 8px`), then the input, placeholder `you@email.com`.
- Error row (when invalid): 14px circular `!` badge + message "That doesn't look like an email address."
- Primary button "Continue", full width, 50px, white, 20px top margin.
- Footer: "No password. By continuing you accept the terms." — `terms` is a link.

### 2. Check your mail
- Card: 440px, padding `30px 32px 32px`.
- "Back" button top-left, 34px tall, 13px text, glass.
- Title "Check your mail". Sub "Code sent to {email}. It expires in 10 minutes."
- Six code cells: `flex:1`, 60px tall, 12px radius, 9px gap. The cell at the caret index carries a `rgba(255,255,255,.5)` border. Implementation in the mock is a transparent full-cover `<input maxlength=6 inputmode=numeric>` over the cells; in production use per-cell inputs or a single masked input, whichever the codebase prefers — behavior must include paste of a full 6-digit code.
- Error row (same treatment as above), plus all six cells switch to the error fill/border.
- "Verify" primary button. Footer row: demo hint (remove in production) on the left, "Resend code" link on the right.

### 3. Home
- Card: 460px, padding `28px 30px 30px`.
- Header row: "Tonight · 9:41 PM" (13px, 50% white, `nowrap`) and "Sign out" button (32px, `nowrap`, glass). Both `flex: none`.
- Pattern name 32px + "{minutes} minutes · {rhythm}" 14.5px at 42% white.
- Pattern list: 3 rows, 9px gap, padding `15px 17px`, 14px radius. Left: 10px dot (accent when selected, `rgba(255,255,255,.22)` when not) + name/description stack. Right: rhythm string in accent, tabular-nums.
- Duration row: four pills `1m 3m 5m 10m`, `flex:1`, 42px, 8px gap.
- "Begin" primary button 52px, 22px top margin.
- Footer: "{n}-day streak", centered, 12.5px, 32% white.

### 4. Session
- No card — content sits directly on the photo so the session feels immersive.
- Top row: "End" button (36px, glass) left; remaining time pill (36px, glass, tabular-nums) right.
- Orb stack, centered: 300px ring (`1px rgba(255,255,255,.14)`), 300px pulsing radial scrim, then the 260px orb — `rgba(10,12,20,.42)` fill, `blur(26px) saturate(120%)`, `1px rgba(255,255,255,.32)` border, `inset 0 1px 0 rgba(255,255,255,.22)`, `0 30px 70px rgba(0,0,0,.45)`.
- Inside the orb: count (62px/200) and phase label.
- Progress bar: full width, 3px, `rgba(8,10,18,.55)` track, accent fill.
- Control bar: glass, 18px radius, padding `14px 18px`. Left: pattern name + "Cycle {n} · {rhythm}". Right: Pause/Resume button (40px, `rgba(255,255,255,.08)`).

### 5. Complete
- Card: 440px, centered content.
- "Session complete" / "Nicely done."
- 180px circle, `rgba(255,255,255,.08)` fill, `1px rgba(255,255,255,.26)` border, showing minutes (52px/200) + "MINUTES".
- Summary panel: three rows (Pattern, Breaths, Streak), 14px labels at 50% white, values 14.5px/500 white, 1px `rgba(255,255,255,.07)` dividers, no divider on the last row.
- Buttons: "Home" (glass) and "Again" (white), equal width, 48px, 9px gap.

### Error states (documented as separate frames in the design file)
1. **Invalid email** — field in error colors, message, and the Continue button disabled: `rgba(255,255,255,.06)` fill, `rgba(255,255,255,.35)` label.
2. **Wrong code** — all six cells in error colors, "Wrong code. 2 attempts left." Attempts decrement 2 → 1; on the third failure the message becomes "Too many attempts. Request a new code." Resend footer reads "Resend code in 0:42" while the timer runs.
3. **Expired magic link** — a dedicated view: 40px circular `!` badge in error color, "This link expired", "Magic links last 10 minutes. Send yourself a new one, or ask for a fresh code.", then "Send a new link" (white) and "Use a code instead" (glass).

## Screens — Extension (`Aire Extension.dc.html`)

### Popup — 360×600, 16px radius, 16px padding
- Header: 26px logo circle + "Aire" (14px/600) left; "{n} days" pill (26px, glass) right.
- Home: content bottom-aligned. One glass panel (18px radius, 18px padding, 12px gap) holding pattern name (21px/600), pattern rows (11px×13px padding, 12px radius, 8px dots, 14px names), duration pills (36px), and a 46px white "Begin". Below the panel: "Reminder every 2h · on" and an "Options" link, 11.5px.
- Session: 220px ring + 190px orb (48px count), progress bar, then a control bar with pattern name, "{remaining} left · cycle {n}", Pause and End (34px each).
- Complete: "Nicely done.", 140px minutes circle, two-row summary (Pattern, Streak), "Done" + "Again" (44px).
- Signed out: same shell; glass panel with "Sign in to sync", "You can breathe without an account. Sign in on aire.app to keep your streak across devices.", "Open aire.app" (white, 44px) and "Breathe without signing in" (glass, 44px).

### Toolbar icon
26px rounded-7px square, `#22222A` fill, `1px rgba(255,255,255,.14)`; streak badge top-right offset -5px, min-width 16px, height 16px, 8px radius, accent fill, `#0B0B12` 10px/700 text.

### New Tab override — full viewport
Full-bleed photo, lighter scrim, centered stack with 34px gaps:
- Headline "One breath before you go" (44px/600/-1.6px, `text-shadow: 0 2px 30px rgba(0,0,0,.5)`), sub "{n}-day streak · {pattern} for {minutes} minutes" (15px, 70% white).
- One glass bar (20px radius, 12px padding, 10px gap) with three pattern cards (name + rhythm stacked, `14px 18px` padding, 14px radius), a 1px vertical divider, then four 52px-wide duration pills.
- "Begin {minutes} minutes" — white, 52px, padding `0 46px`, 14px radius, `0 20px 40px rgba(0,0,0,.35)`.
- "Skip to my tabs" link, 13px, 60% white.

### Reminder notification (Chrome notification, rendered as a card)
360px wide, `#1C1C22` fill, `1px rgba(255,255,255,.09)`, 14px radius, padding `15px 16px`. 36px rounded-9px icon tile (`#0F1A2E` with a 12px accent dot), then title "Two hours at the desk" (13.5px/600), body "Three minutes of Calm and you're back. Your streak is at {n}." (12.5px, 55% white, line-height 1.45), then "Breathe now" (white, 30px) + "Later" (glass, 30px).

## Interactions & behavior
- **Login**: Continue validates `^[^\s@]+@[^\s@]+\.[^\s@]{2,}$`. Invalid → inline error, stay put. Valid → code screen, attempts reset to 0.
- **Code**: input strips non-digits and caps at 6. Verify with fewer than 6 digits → "Enter all six digits." Wrong code → increment attempts and show remaining ("2 attempts left." / "1 attempt left." / then the lockout message). Correct code → home. "Resend code" clears the field, the error, and attempts. "Back" returns to the email screen.
- **Home**: selecting a pattern or duration is immediate, no confirm. "Begin" starts a session with counters reset.
- **Session** (1-second tick): each tick advances the phase counter; at the end of a phase it moves to the next step, and wrapping to step 0 increments the cycle. The displayed number counts DOWN within the phase (`phaseLength - elapsedInPhase`, floor 1). The orb sits at scale 1 during Inhale and during the post-inhale Hold, and at 0.66 during Exhale and the post-exhale Hold. Reaching the target duration ends the session and increments the streak. "End" ends early and still counts. Pause freezes the tick and shows "Paused" as the phase label.
- **Complete**: "Again" restarts with the same settings; "Home" returns to the picker.
- **Hover**: white buttons drop to `opacity .9`; rows and pills shift fill/border only. No transforms.

### Patterns (data)
| id | Name | Description | Rhythm | Steps (phase, seconds) |
|---|---|---|---|---|
| calm | Calm | Longer exhale, settles the nerves | 4·6 | Inhale 4, Exhale 6 |
| box | Box | Even counts, steadies focus | 4·4·4·4 | Inhale 4, Hold 4, Exhale 4, Hold 4 |
| unwind | Unwind | For winding down before sleep | 4·7·8 | Inhale 4, Hold 7, Exhale 8 |

Durations offered: 1, 3, 5, 10 minutes. Default 3.

## State management
```
screen    'login' | 'code' | 'home' | 'session' | 'done'   (extension: 'home' | 'session' | 'done' | signed-out)
email     string
emailError string
code      string (0–6 digits)
codeError string
attempts  number (0–3)
pattern   'calm' | 'box' | 'unwind'
minutes   1 | 3 | 5 | 10
stepIdx   index into the pattern's steps
count     seconds elapsed in the current step
elapsed   seconds elapsed in the session
paused    boolean
cycle     number (starts at 1)
completed number of finished sessions (streak = 4 + completed in the mock; real app reads it from the server)
lastCycles cycles at the moment the session ended, shown as "Breaths"
```
Data needs in production: send-code / verify-code endpoints (rate limited, 10-minute expiry, 3 attempts), session cookie shared with the extension on the aire.app domain, and a per-user streak + session log.

## Responsive behavior
The webapp column is 440–460px and centered; below ~520px viewport width it should go full-width with 20px side padding, and the session orb should scale from 260px down to roughly 220px. The prototype only shows the desktop width — treat mobile as a small adaptation of the same layout, not a different design.

## Extension platform notes
Manifest V3: `action.default_popup` for the popup, `chrome_url_overrides.newtab` for the New Tab page, `chrome.alarms` + `chrome.notifications` for the 2-hour reminder, `commands` for the keyboard shortcut, `action.setBadgeText` for the streak badge, and a `cookies`/host permission for aire.app to pick up the web session.

## Assets
- `GPT Forrest.png` — the forest canopy background, user-supplied, used full-bleed in the webapp, popup, and New Tab. Included in this bundle. In production serve a compressed, responsive version (it is a large, bright image; the scrims above are what keep the UI legible, so do not drop them).
- No icon set is used. The few glyphs in the design (dots, `!` badge, hamburger-free header) are CSS shapes and can be reproduced with the codebase's own icon library where an icon is warranted.

## Files
- `Breathe.dc.html` — webapp: login, code + error states, home, session, complete, plus three error frames.
- `Aire Extension.dc.html` — extension: popup (home/session/complete), signed-out popup, reminder notification, New Tab override.
- `support.js`, `image-slot.js` — prototyping runtime and the drag-and-drop image placeholder. Not part of the product; do not port.
- `GPT Forrest.png` — background photo.

Open either HTML file in a browser to click through the flows (webapp demo code: `424242`).
