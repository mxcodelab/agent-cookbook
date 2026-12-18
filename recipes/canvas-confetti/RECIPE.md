---
slug: canvas-confetti
title: Canvas confetti burst (vanilla, no npm)
tags: [animation, canvas, celebration, vanilla-js]
difficulty: medium
trust: verified
stack: [vanilla-js, css]
min_deps: []
tested: ["Chrome 120", "Firefox 121", "Safari 17", "iOS Safari 17"]
contributor: "play / @MrPpant"
source_repo: ""
---

# Canvas confetti burst (vanilla, no npm)

## Agent brief

- Use when you need a short celebration burst (checkout success, achievement, easter egg) without adding npm or a CDN script.
- Do not use for minutes-long ambient particle fields; use a dedicated library or WebGL for that.
- Default: one fullscreen fixed canvas, pointer-events none, z-index above content but below modals (`z-index: 40` typical).
- Fire-and-forget: particles live ~2–4s then the canvas removes itself when empty.
- Always respect `prefers-reduced-motion`: skip burst or show a static flash (recipe includes both).

## Copy-paste implementation

```javascript
(function initConfetti(global) {
    'use strict';

    const REDUCE_MOTION = global.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const COLORS = ['#f472b6', '#c084fc', '#fb923c', '#facc15', '#34d399', '#38bdf8'];

    function burst(options) {
        if (REDUCE_MOTION) {
            if (typeof options.onReducedMotion === 'function') options.onReducedMotion();
            return function cancel() {};
        }

        const originX = options.x ?? 0.5;
        const originY = options.y ?? 0.35;
        const count = options.count ?? 120;
        const spread = options.spread ?? 0.55;

        const canvas = document.createElement('canvas');
        canvas.setAttribute('aria-hidden', 'true');
        canvas.style.cssText =
            'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:40;';
        document.body.appendChild(canvas);

        const ctx = canvas.getContext('2d');
        if (!ctx) {
            canvas.remove();
            return function cancel() {};
        }

        let width = 0;
        let height = 0;
        let dpr = 1;
        let raf = 0;
        const particles = [];

        function resize() {
            dpr = Math.min(global.devicePixelRatio || 1, 2);
            width = global.innerWidth;
            height = global.innerHeight;
            canvas.width = Math.floor(width * dpr);
            canvas.height = Math.floor(height * dpr);
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        }

        resize();
        global.addEventListener('resize', resize);

        for (let i = 0; i < count; i += 1) {
            const angle = (Math.random() - 0.5) * Math.PI * spread + -Math.PI / 2;
            const speed = 280 + Math.random() * 420;
            particles.push({
                x: originX * width,
                y: originY * height,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed,
                w: 6 + Math.random() * 6,
                h: 4 + Math.random() * 5,
                rot: Math.random() * Math.PI,
                vr: (Math.random() - 0.5) * 8,
                color: COLORS[i % COLORS.length],
                life: 0,
                maxLife: 2.2 + Math.random() * 1.6,
                gravity: 520 + Math.random() * 180
            });
        }

        let lastTs = 0;

        function frame(ts) {
            const dt = lastTs ? Math.min(0.033, (ts - lastTs) / 1000) : 0.016;
            lastTs = ts;
            ctx.clearRect(0, 0, width, height);

            let alive = 0;
            for (let i = 0; i < particles.length; i += 1) {
                const p = particles[i];
                p.life += dt;
                if (p.life > p.maxLife) continue;
                alive += 1;
                p.vy += p.gravity * dt;
                p.x += p.vx * dt;
                p.y += p.vy * dt;
                p.rot += p.vr * dt;
                const fade = 1 - p.life / p.maxLife;
                ctx.save();
                ctx.translate(p.x, p.y);
                ctx.rotate(p.rot);
                ctx.globalAlpha = Math.max(0, fade);
                ctx.fillStyle = p.color;
                ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
                ctx.restore();
            }

            if (alive === 0) {
                cleanup();
                return;
            }
            raf = global.requestAnimationFrame(frame);
        }

        function cleanup() {
            if (raf) global.cancelAnimationFrame(raf);
            global.removeEventListener('resize', resize);
            canvas.remove();
        }

        raf = global.requestAnimationFrame(frame);
        return cleanup;
    }

    global.MXConfetti = { burst };
})(window);
```

```css
/* Optional reduced-motion fallback: brief gold wash, no particles */
.confetti-reduced-flash {
  position: fixed;
  inset: 0;
  pointer-events: none;
  z-index: 40;
  background: radial-gradient(circle at 50% 35%, rgba(250, 204, 21, 0.35), transparent 55%);
  animation: confetti-flash 500ms ease-out forwards;
}

@keyframes confetti-flash {
  from { opacity: 1; }
  to { opacity: 0; }
}

@media (prefers-reduced-motion: reduce) {
  .confetti-reduced-flash {
    animation: none;
    opacity: 0;
  }
}
```

## Integration steps

1. Save the script as `js/shared/confetti.js` (or inline once on a landing page).
2. Load it before you call `MXConfetti.burst`.
3. On success (button click or API resolve):

```javascript
document.getElementById('celebrate-btn')?.addEventListener('click', () => {
  window.MXConfetti?.burst({
    x: 0.5,
    y: 0.4,
    count: 140,
    onReducedMotion: () => {
      const el = document.createElement('div');
      el.className = 'confetti-reduced-flash';
      document.body.appendChild(el);
      setTimeout(() => el.remove(), 600);
    }
  });
});
```

4. Keep confetti **below** modal overlays (`z-index` on modals should be higher, e.g. `100+`).

## Pitfalls

- **DPR:** Cap `devicePixelRatio` at 2 so retina laptops do not allocate huge canvases.
- **Memory:** Remove the canvas when `alive === 0`; do not leave a permanent full-screen canvas.
- **Scroll / layout:** `position: fixed` avoids layout shift; never use confetti inside a scrolling container only.
- **Reduced motion:** OS setting must disable chaotic motion; offer a non-moving fallback.
- **Double bursts:** Debounce rapid clicks or queue bursts; overlapping canvases waste GPU.
- **Safari:** `getContext('2d')` can fail in low-memory tabs; bail out and call `onReducedMotion`.

## Verification

1. Click the trigger → colorful rectangles spray upward and fall with gravity for ~3s, then the canvas disappears.
2. Console has no errors; `document.querySelectorAll('canvas')` count returns to previous baseline after animation ends.
3. Enable **Reduce motion** in OS settings → trigger fires fallback flash only, no particle loop.
4. Resize the window mid-burst → particles stay visible (resize handler runs).
5. Open a modal above the page → modal remains clickable; confetti does not block clicks (`pointer-events: none`).