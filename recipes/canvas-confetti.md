---
slug: canvas-confetti
title: Confetti celebrations with canvas-confetti (v1.9.4)
tags: [animation, confetti, celebration, canvas-confetti, party-js]
difficulty: medium
trust: verified
stack: [javascript, canvas-confetti, party-js]
min_deps: ["canvas-confetti@^1.9.4"]
tested: ["Chrome 120+", "Android WebView (Capacitor 7)"]
contributor: "play / @MrPpant"
source_repo: "https://github.com/mxcodelab/wordC"
---

# Confetti celebrations with canvas-confetti (v1.9.4)

## Agent brief

- Use when you need reward bursts, achievement stars, a 3-star result celebration, fireworks, or twin side cannons on web or in a Capacitor WebView.
- Use the npm package `canvas-confetti@^1.9.4` (the version MX WordCoach ships in `src/logic/confetti.ts`) instead of hand-rolling canvas physics or copying an unversioned CDN snippet.
- `canvas-confetti` covers rectangular paper, star and circle shapes. Add `party-js@^3.0.0` only when you also want twinkling sparkles or glossy 3D tumbling paper.
- Defaults used by MX WordCoach: `zIndex: 1200` (above app modals), the six-colour reward palette, element-anchored origins clamped to the viewport, and `prefers-reduced-motion` skipped both in JS and via `disableForReducedMotion: true`.
- Multi-wave recipes return a cleanup callback: clear timers/intervals/RAF on unmount and call `confetti.reset()` when leaving a celebration screen.

## Copy-paste implementation

Install the primary dependency:

```bash
npm install canvas-confetti@^1.9.4
```

Save this as `src/logic/confetti.js` (or `.ts`). It mirrors MX WordCoach's celebration helpers built on `canvas-confetti` 1.9.x:

```javascript
import confetti from 'canvas-confetti'

const CELEBRATION_Z_INDEX = 1200

const REWARD_COLORS = [
  '#FFD43B',
  '#23A447',
  '#38BDF8',
  '#FF5E7E',
  '#8B6EFF',
  '#FFB020',
]

const STAR_COLORS = ['#FFE400', '#FFBD00', '#E89400', '#FFCA6C', '#FDFFB8']

function prefersReducedMotion() {
  return (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  )
}

/** Clamp an element's viewport centre into canvas-confetti's 0..1 origin space. */
function originFromElement(el) {
  if (!el || typeof window === 'undefined') {
    return { x: 0.5, y: 0.55 }
  }
  const rect = el.getBoundingClientRect()
  const vw = Math.max(1, window.innerWidth)
  const vh = Math.max(1, window.innerHeight)
  return {
    x: Math.min(0.92, Math.max(0.08, (rect.left + rect.width / 2) / vw)),
    y: Math.min(0.9, Math.max(0.12, (rect.top + rect.height / 2) / vh)),
  }
}

/** Normal reward: 55 particles. Grand reward: 85 particles + twin side cannons at 140ms. */
export function burstRewardConfetti(originEl, intensity = 'normal') {
  if (typeof window === 'undefined' || prefersReducedMotion()) return () => {}

  const origin = originFromElement(originEl)

  void confetti({
    particleCount: intensity === 'grand' ? 85 : 55,
    spread: intensity === 'grand' ? 84 : 68,
    startVelocity: intensity === 'grand' ? 40 : 32,
    scalar: intensity === 'grand' ? 1 : 0.9,
    ticks: 150,
    zIndex: CELEBRATION_Z_INDEX,
    colors: REWARD_COLORS,
    origin,
    disableForReducedMotion: true,
  })

  if (intensity !== 'grand') return () => {}

  const timer = window.setTimeout(() => {
    void confetti({
      particleCount: 40,
      angle: 60,
      spread: 55,
      startVelocity: 36,
      zIndex: CELEBRATION_Z_INDEX,
      colors: REWARD_COLORS,
      origin: { x: 0.12, y: 0.65 },
      disableForReducedMotion: true,
    })
    void confetti({
      particleCount: 40,
      angle: 120,
      spread: 55,
      startVelocity: 36,
      zIndex: CELEBRATION_Z_INDEX,
      colors: REWARD_COLORS,
      origin: { x: 0.88, y: 0.65 },
      disableForReducedMotion: true,
    })
  }, 140)

  return () => window.clearTimeout(timer)
}

/** Multi-wave golden stars (star + circle mix), ideal for badge/frame unlocks. */
export function burstStars(originEl, { count = 22, colors = STAR_COLORS, waves = 2 } = {}) {
  if (typeof window === 'undefined' || prefersReducedMotion()) return () => {}

  const origin = originFromElement(originEl)
  const waveCount = Math.max(1, Math.min(4, waves))
  const baseDefaults = {
    spread: 360,
    ticks: 50,
    gravity: 0,
    decay: 0.94,
    startVelocity: 26,
    colors,
    origin,
    zIndex: CELEBRATION_Z_INDEX,
    disableForReducedMotion: true,
  }

  const timers = []
  const shoot = () => {
    void confetti({
      ...baseDefaults,
      particleCount: count,
      scalar: 1.15,
      shapes: ['star'],
    })
    void confetti({
      ...baseDefaults,
      particleCount: Math.max(6, Math.round(count * 0.4)),
      scalar: 0.72,
      shapes: ['circle'],
    })
  }

  for (let i = 0; i < waveCount; i += 1) {
    timers.push(window.setTimeout(shoot, i * 110))
  }

  return () => timers.forEach((id) => window.clearTimeout(id))
}

/** 3-star result screen: realistic 5-layer cannon + staggered golden star waves. */
export function burstThreeStarCelebration(starAnchorEl) {
  if (typeof window === 'undefined' || prefersReducedMotion()) return () => {}

  const timers = []
  const schedule = (fn, delayMs) => {
    timers.push(window.setTimeout(fn, delayMs))
  }

  // 1. Realistic 5-layer confetti cannon (count = 200, origin near the lower third).
  const count = 200
  const realisticDefaults = {
    origin: { y: 0.7 },
    zIndex: CELEBRATION_Z_INDEX,
    disableForReducedMotion: true,
  }
  const fire = (particleRatio, opts) => {
    void confetti({
      ...realisticDefaults,
      ...opts,
      particleCount: Math.floor(count * particleRatio),
    })
  }

  fire(0.25, { spread: 26, startVelocity: 55 })
  fire(0.2, { spread: 60 })
  fire(0.35, { spread: 100, decay: 0.91, scalar: 0.8 })
  fire(0.1, { spread: 120, startVelocity: 25, decay: 0.92, scalar: 1.2 })
  fire(0.1, { spread: 120, startVelocity: 45 })

  // 2. Golden stars burst behind the 3-star row (or upper-centre fallback).
  const starDefaults = {
    spread: 360,
    ticks: 50,
    gravity: 0,
    decay: 0.94,
    startVelocity: 30,
    colors: STAR_COLORS,
    zIndex: CELEBRATION_Z_INDEX,
    disableForReducedMotion: true,
  }

  const shoot = () => {
    const origin =
      starAnchorEl && starAnchorEl.isConnected
        ? originFromElement(starAnchorEl)
        : { x: 0.5, y: 0.38 }
    void confetti({
      ...starDefaults,
      origin,
      particleCount: 40,
      scalar: 1.2,
      shapes: ['star'],
    })
    void confetti({
      ...starDefaults,
      origin,
      particleCount: 10,
      scalar: 0.75,
      shapes: ['circle'],
    })
  }

  shoot()
  schedule(shoot, 140)
  schedule(shoot, 300)

  return () => timers.forEach((id) => window.clearTimeout(id))
}

/** Multi-origin fireworks show; particles taper down as the duration runs out. */
export function burstFireworks(durationMs = 2400) {
  if (typeof window === 'undefined' || prefersReducedMotion()) return () => {}

  const endAt = Date.now() + durationMs
  const randomInRange = (min, max) => Math.random() * (max - min) + min
  let intervalId = 0

  const fireWave = () => {
    const timeLeft = endAt - Date.now()
    if (timeLeft <= 0) {
      window.clearInterval(intervalId)
      return
    }
    const particleCount = Math.max(12, Math.round(36 * (timeLeft / durationMs)))
    const shared = {
      startVelocity: 28,
      spread: 360,
      ticks: 60,
      zIndex: CELEBRATION_Z_INDEX,
      colors: REWARD_COLORS,
      disableForReducedMotion: true,
    }
    void confetti({
      ...shared,
      particleCount,
      origin: { x: randomInRange(0.12, 0.35), y: Math.random() * 0.3 + 0.15 },
    })
    void confetti({
      ...shared,
      particleCount,
      origin: { x: randomInRange(0.65, 0.88), y: Math.random() * 0.3 + 0.15 },
    })
  }

  intervalId = window.setInterval(fireWave, 260)
  fireWave()

  return () => window.clearInterval(intervalId)
}

/** Twin edge cannons firing inward from left and right, throttled to ~48ms. */
export function burstSideCannons(durationMs = 1400, colors = REWARD_COLORS) {
  if (typeof window === 'undefined' || prefersReducedMotion()) return () => {}

  const endAt = Date.now() + durationMs
  let rafId = null
  let lastShotAt = 0

  const frame = (now) => {
    if (Date.now() >= endAt) {
      rafId = null
      return
    }
    if (now - lastShotAt >= 48) {
      lastShotAt = now
      void confetti({
        particleCount: 4,
        angle: 60,
        spread: 55,
        origin: { x: 0, y: 0.65 },
        colors,
        zIndex: CELEBRATION_Z_INDEX,
        disableForReducedMotion: true,
      })
      void confetti({
        particleCount: 4,
        angle: 120,
        spread: 55,
        origin: { x: 1, y: 0.65 },
        colors,
        zIndex: CELEBRATION_Z_INDEX,
        disableForReducedMotion: true,
      })
    }
    rafId = window.requestAnimationFrame(frame)
  }

  rafId = window.requestAnimationFrame(frame)

  return () => {
    if (rafId !== null) {
      window.cancelAnimationFrame(rafId)
      rafId = null
    }
  }
}

/** Clear active canvas-confetti particles immediately (e.g. on route exit). */
export function clearCelebrations() {
  if (typeof window === 'undefined') return
  confetti.reset()
}
```

### Optional companion: `party-js@^3.0.0`

The game also uses `party-js` for gold sparkles and glossy 3D paper flutter. Install it only if you need those effects:

```bash
npm install party-js@^3.0.0
```

```javascript
import { confetti as partyConfetti, sparkles as partySparkles } from 'party-js'

const SPARKLE_PRESETS = {
  gold: ['#FFD43B', '#FFE885', '#FFB020', '#FFF3BF'],
  gem: ['#38BDF8', '#8B6EFF', '#FFD43B', '#A5F3FC'],
  mint: ['#23A447', '#4ADE80', '#FFD43B', '#BBF7D0'],
}

const REWARD_COLORS = [
  '#FFD43B',
  '#23A447',
  '#38BDF8',
  '#FF5E7E',
  '#8B6EFF',
  '#FFB020',
]

/** Accepts an HTMLElement, { x, y } page point, mouse/pointer event, or null. */
function resolvePartyTarget(target) {
  if (typeof window === 'undefined') return { x: 0, y: 0 }
  if (target instanceof HTMLElement) return target
  if (target && 'pageX' in target && 'pageY' in target) {
    return { x: target.pageX, y: target.pageY }
  }
  if (target && 'x' in target && 'y' in target) return target
  return {
    x: window.scrollX + window.innerWidth / 2,
    y: window.scrollY + window.innerHeight * 0.45,
  }
}

/** Twinkling four-pointed sparkles; reducedMotion: 'skip' is party-js's built-in guard. */
export function burstSparkles(target, { preset = 'gold', colors, ...opts } = {}) {
  if (typeof document === 'undefined') return null
  return partySparkles(resolvePartyTarget(target), {
    colors: colors ?? SPARKLE_PRESETS[preset],
    reducedMotion: 'skip',
    ...opts,
  })
}

/** Glossy, 3D-tumbling paper flutter. */
export function burstPartyConfetti(target, opts = {}) {
  if (typeof document === 'undefined') return null
  return partyConfetti(resolvePartyTarget(target), {
    colors: opts.colors ?? REWARD_COLORS,
    ...opts,
    reducedMotion: opts.reducedMotion ?? 'skip',
  })
}
```

## Integration steps

1. Install `canvas-confetti@^1.9.4` and save the primary file as `src/logic/confetti.js` (or `.ts`). Add `party-js@^3.0.0` only if you use the optional companion.
2. Trigger a normal or grand reward from the element that was claimed so the burst starts at that spot:

```javascript
button.addEventListener('click', (event) => {
  burstRewardConfetti(event.currentTarget, 'grand')
})
```

3. For timed recipes, keep the returned cleanup callback and call it when the view unmounts:

```javascript
// React effect example
useEffect(() => {
  const cancel = burstStars(starRowRef.current, { waves: 2 })
  return cancel
}, [])
```

4. Pick the recipe by moment:
   - Normal claim / daily reward / gift: `burstRewardConfetti(el, 'normal')` (55 particles).
   - Day 7, referral bonus, Collect All, legendary tier: `burstRewardConfetti(el, 'grand')` (85 particles + twin side cannons at 140ms).
   - Badge, frame, prestige ring, streak milestone: `burstStars(el)`.
   - Result screen with three stars: `burstThreeStarCelebration(starRowEl)`.
   - 1v1 victory or major milestone: `burstFireworks(2400)`.
   - New high score or rank promotion: `burstSideCannons(1400)`.
5. Optional `party-js` accents: call `burstSparkles(starRowEl, { preset: 'gold', count: 14 })` as stars land, or `burstPartyConfetti(el)` for 3D paper flutter. Keep the returned `Effect` if you want to cancel it with `effect.cancel()`.
6. On abrupt screen changes (leaving a quiz/result route), call `clearCelebrations()` after cancelling any recipe timers so particles do not bleed into the next screen.

## Pitfalls

- **Wrong library or version:** the old hand-rolled vanilla canvas snippet is not what this app ships. Import `canvas-confetti` 1.9.x from npm; do not paste an unversioned CDN bundle or mix in `confetti` globals from another package.
- **Modal stacking:** `canvas-confetti`'s default canvas z-index is 100. Celebration bursts on modals need `zIndex: 1200` (or whatever sits above your highest overlay); otherwise the sheet hides them.
- **Reduced motion needs both guards:** `disableForReducedMotion: true` stops particle emission, but your own `setTimeout`/`setInterval`/`requestAnimationFrame` loops still run unless the helper early-returns. For `party-js`, rely on `reducedMotion: 'skip'` (the default used here).
- **Coordinates are normalized:** `origin` is `{ x, y }` in `0..1` of the viewport, not pixels. Clamp element-derived origins to about `0.08–0.92` and `0.12–0.9` so edge buttons still spray into view.
- **Element may unmount:** for delayed waves (3-star stars, grand cannons), check `el.isConnected` before anchoring to it; fall back to a fixed viewport origin or let the delayed burst use its default.
- **Cleanup timers, not just particles:** `burstStars`, `burstThreeStarCelebration`, `burstFireworks` and `burstSideCannons` schedule future work. Call the returned canceller on unmount; otherwise a burst fires after navigation. Use `confetti.reset()` only when leaving the screen, not in every component's unmount, or sibling celebrations get wiped.
- **Don't fire per pointermove:** rapid calls stack fullscreen canvases/particles. Throttle bursts to real user events; side cannons already throttle shots to ~48ms.
- **SSR / Capacitor:** `window` and `document` are not available during SSR; the guards return early. In Capacitor WebViews, verify the burst appears above the status bar/safe-area insets rather than behind native chrome.
- **`party-js` targets are not `canvas-confetti` origins:** `party-js` takes an element, page-space `{ x, y }`, or pointer event; keep the two option shapes separate and install it rather than copying its CDN script.

## Verification

1. `npm install` then build/typecheck — the module resolves with no CDN script and no global `confetti` symbol.
2. Click a normal reward: 55 coloured papers fire upward and fall for about 2–3s, then no leftover canvas blocks clicks. Click a grand reward: 85 particles plus inward side cannons from both edges after ~140ms.
3. Trigger `burstStars`: two staggered waves of gold stars with small circles at the anchor. Unmount before the second wave and confirm no burst fires afterward.
4. Trigger `burstThreeStarCelebration`: five overlapping layers around the lower centre and three star/circle waves at roughly 0, 140 and 300ms. Leaving the result screen early cancels pending waves.
5. Trigger `burstFireworks(2400)`: random bursts across upper-left and upper-right for ~2.4s, thinning near the end. Trigger `burstSideCannons(1400)`: twin edge streams stop after ~1.4s. Call `clearCelebrations()` mid-show and confirm particles disappear immediately.
6. Enable OS **Reduce motion** and repeat every trigger: no particles and no lingering interval/RAF work; with `party-js`, sparkles/flutter are skipped.
7. Confirm celebrations render above your modals (`zIndex: 1200`) and that modal buttons remain clickable while particles are on screen.
