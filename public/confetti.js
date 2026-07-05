// Lightweight confetti. No dependencies. Brand colors. Respects reduced motion.
// Usage: window.confettiBurst()
(function () {
  const COLORS = ["#FAC608", "#003642", "#6fb9ca", "#ECF4F9", "#4a7d5f"];

  window.confettiBurst = function () {
    const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return; // honor reduced-motion: no animation

    const count = 90;
    const pieces = [];
    for (let i = 0; i < count; i++) {
      const el = document.createElement("div");
      el.className = "confetti-piece";
      const size = 6 + Math.random() * 6;
      el.style.width = size + "px";
      el.style.height = size * (0.4 + Math.random() * 0.8) + "px";
      el.style.background = COLORS[(Math.random() * COLORS.length) | 0];
      el.style.left = Math.random() * 100 + "vw";
      el.style.opacity = "1";
      document.body.appendChild(el);
      pieces.push({
        el,
        x: 0,
        y: -12,
        vx: (Math.random() - 0.5) * 3,
        vy: 2 + Math.random() * 3,
        rot: Math.random() * 360,
        vrot: (Math.random() - 0.5) * 14,
        drift: (Math.random() - 0.5) * 2
      });
    }

    const start = performance.now();
    const DURATION = 2600;

    function frame(now) {
      const t = now - start;
      let alive = false;
      for (const p of pieces) {
        if (!p.el) continue;
        p.vy += 0.05; // gravity
        p.x += p.vx + Math.sin((t / 300) + p.drift) * 0.6;
        p.y += p.vy;
        p.rot += p.vrot;
        const fade = t > DURATION - 700 ? Math.max(0, (DURATION - t) / 700) : 1;
        p.el.style.transform = `translate(${p.x}px, ${p.y}px) rotate(${p.rot}deg)`;
        p.el.style.opacity = String(fade);
        if (p.y < window.innerHeight + 40 && t < DURATION) alive = true;
      }
      if (alive) {
        requestAnimationFrame(frame);
      } else {
        for (const p of pieces) if (p.el && p.el.parentNode) p.el.parentNode.removeChild(p.el);
      }
    }
    requestAnimationFrame(frame);
  };
})();
