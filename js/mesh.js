'use strict';
// Malla low poly animada: los vértices flotan, los polígonos brillan y reaccionan al cursor.
(function () {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const PAL = {
    dark: { base: [10, 15, 29], blue: [29, 74, 168], orange: [168, 70, 15], glow: [110, 165, 255], v: .07 },
    light: { base: [228, 236, 250], blue: [143, 180, 255], orange: [255, 191, 143], glow: [255, 255, 255], v: .06 }
  };
  const rnd = (seed) => () => {
    seed = (seed + 0x6D2B79F5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), seed | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  const mouse = { x: -9999, y: -9999 };
  addEventListener('pointermove', (e) => { mouse.x = e.clientX; mouse.y = e.clientY; }, { passive: true });

  function createMesh(canvas, forcedTheme, seed) {
    const ctx = canvas.getContext('2d');
    let W, H, pts, polys, last = 0, running = true;
    const R = rnd(seed || 7);
    const theme = () => forcedTheme || (document.documentElement.dataset.theme === 'light' ? 'light' : 'dark');

    function build() {
      const dpr = Math.min(devicePixelRatio || 1, 2);
      W = canvas.clientWidth; H = canvas.clientHeight;
      canvas.width = W * dpr; canvas.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const cols = Math.max(7, Math.round(W / 115)), rows = Math.max(5, Math.round(H / 115));
      const cw = W / (cols - 1), ch = H / (rows - 1), n = cols + 2; pts = [];
      for (let r = -1; r <= rows; r++) for (let c = -1; c <= cols; c++) {
        const bx = c * cw + (R() - .5) * .76 * cw, by = r * ch + (R() - .5) * .76 * ch;
        pts.push({ bx, by, ax: 5 + R() * 14, ay: 5 + R() * 14, px: R() * 6.28, py: R() * 6.28, s: .18 + R() * .35, x: bx, y: by });
      }
      polys = [];
      for (let r = 0; r < rows + 1; r++) for (let c = 0; c < cols + 1; c++) {
        const a = r * n + c, b = a + 1, d = a + n + 1, e = a + n, x = R(), o = { k: (R() - .5) * 2, ph: R() * 6.28 };
        const add = (ids) => { const cx = ids.reduce((s, i) => s + pts[i].bx, 0) / ids.length, cy = ids.reduce((s, i) => s + pts[i].by, 0) / ids.length; polys.push({ ids, nx: cx / W, ny: cy / H, ...o, k: (R() - .5) * 2 }); };
        if (x < .14) add([a, b, d, e]);
        else if (x < .34) { const m = pts.length; pts.push({ fan: [a, b, d, e], x: 0, y: 0, bx: 0, by: 0 }); add([a, b, m]); add([b, d, m]); add([d, e, m]); add([e, a, m]); }
        else if (x < .67) { add([a, b, e]); add([b, d, e]); } else { add([a, b, d]); add([a, d, e]); }
      }
    }

    function draw(now) {
      const t = now / 1000, P = PAL[theme()];
      for (const p of pts) {
        if (p.fan) { p.x = p.fan.reduce((s, i) => s + pts[i].x, 0) / 4; p.y = p.fan.reduce((s, i) => s + pts[i].y, 0) / 4; continue; }
        p.x = p.bx + (reduce ? 0 : Math.sin(t * p.s + p.px) * p.ax); p.y = p.by + (reduce ? 0 : Math.cos(t * p.s + p.py) * p.ay);
      }
      for (const q of polys) {
        const b = Math.pow(Math.max(0, 1 - Math.hypot(q.nx - .1, q.ny - .05) * 1.7), 1.6), o = Math.pow(Math.max(0, 1 - Math.hypot(q.nx - .95, q.ny - .95) * 1.9), 1.6);
        let c = mix(mix(P.base, P.blue, b * .9), P.orange, o * .8);
        const k = 1 + P.v * 2.2 * q.k + (reduce ? 0 : Math.sin(t * .7 + q.ph) * P.v * 1.1);
        c = c.map((v) => Math.min(255, Math.max(0, v * k)));
        const v0 = pts[q.ids[0]], d = Math.hypot(q.nx * W - mouse.x, q.ny * H - mouse.y);
        if (d < 280) c = mix(c, P.glow, Math.pow(1 - d / 280, 2) * .32);
        const col = `rgb(${c[0] | 0},${c[1] | 0},${c[2] | 0})`;
        ctx.beginPath(); ctx.moveTo(v0.x, v0.y);
        for (let i = 1; i < q.ids.length; i++) ctx.lineTo(pts[q.ids[i]].x, pts[q.ids[i]].y);
        ctx.closePath(); ctx.fillStyle = col; ctx.strokeStyle = col; ctx.lineWidth = .7; ctx.fill(); ctx.stroke();
      }
    }

    function frame(now) {
      if (!canvas.isConnected) return;
      if (running && !document.hidden && now - last > 33) { last = now; draw(now); }
      if (!reduce) requestAnimationFrame(frame);
    }
    let timer; addEventListener('resize', () => { clearTimeout(timer); timer = setTimeout(() => { build(); draw(performance.now()); }, 150); });
    new MutationObserver(() => draw(performance.now())).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    build(); draw(performance.now()); requestAnimationFrame(frame);
  }

  document.addEventListener('DOMContentLoaded', () => {
    const bg = document.getElementById('mesh'); if (bg) createMesh(bg, null, 7);
    const lo = document.querySelector('.loader-mesh'); if (lo) createMesh(lo, 'dark', 21);
  });
})();
