// Three bees that drift after the cursor (or a dragging finger). Off for reduced motion.
(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const BEE = `<svg viewBox="0 0 48 32" aria-hidden="true">
    <g class="wings"><ellipse class="w w1" cx="22" cy="9" rx="8" ry="6" transform="rotate(-24 22 9)"/><ellipse class="w w2" cx="29" cy="8" rx="8" ry="5.5" transform="rotate(-8 29 8)"/></g>
    <ellipse cx="22" cy="19" rx="14" ry="8.5" fill="#F4B942" stroke="#0A213E" stroke-width="1.4"/>
    <path d="M17 11.2c2.2 5 2.2 10.6 0 15.6M24 10.6c2.4 5.4 2.4 11.2 0 16.8" fill="none" stroke="#0A213E" stroke-width="3.4" stroke-linecap="round"/>
    <path d="M8.5 19 4 19.6" stroke="#0A213E" stroke-width="2" stroke-linecap="round"/>
    <circle cx="38" cy="17.5" r="6" fill="#0A213E"/>
    <circle cx="40" cy="15.8" r="1.5" fill="#FFFEEB"/>
    <path d="M41.5 12.4c2.4-3 4.4-3.4 5.6-2.6M39.6 11.6c.6-3 2-4.6 3.6-4.8" fill="none" stroke="#0A213E" stroke-width="1.3" stroke-linecap="round"/>
  </svg>`;

  const bees = [
    { ease: .085, r: 30, spin: 1.15, ph: 0,   flap: .09 },
    { ease: .055, r: 48, spin: -.8,  ph: 2.1, flap: .11 },
    { ease: .035, r: 64, spin: .62,  ph: 4.2, flap: .1 }
  ].map(o => {
    const el = document.createElement('div');
    el.className = 'bee';
    el.innerHTML = BEE;
    el.querySelectorAll('.w').forEach(w => { w.style.animationDuration = o.flap + 's'; });
    document.body.appendChild(el);
    return Object.assign(o, { el, x: 0, y: 0, vx: 0, tilt: 0, face: 1, on: false });
  });

  let mx = innerWidth / 2, my = innerHeight / 2, seen = false;
  const move = e => {
    mx = e.clientX; my = e.clientY;
    if (!seen) {
      seen = true;
      bees.forEach((b, i) => { b.x = mx - 120 - i * 40; b.y = my - 90 - i * 30; b.on = true; b.el.classList.add('on'); });
    }
  };
  addEventListener('pointermove', move, { passive: true });
  addEventListener('pointerdown', move, { passive: true });
  document.documentElement.addEventListener('pointerleave', () => { seen && bees.forEach(b => b.el.classList.remove('on')); });
  document.documentElement.addEventListener('pointerenter', () => { seen && bees.forEach(b => b.el.classList.add('on')); });

  let t0 = performance.now();
  const tick = now => {
    const t = (now - t0) / 1000;
    bees.forEach(b => {
      // each bee circles a point near the cursor, so the three never stack
      const a = t * b.spin + b.ph;
      const tx = mx + Math.cos(a) * b.r + Math.sin(t * 2.3 + b.ph) * 6;
      const ty = my + Math.sin(a * 1.3) * b.r * .6 - 14 + Math.cos(t * 3.1 + b.ph) * 6;
      const px = b.x;
      b.x += (tx - b.x) * b.ease;
      b.y += (ty - b.y) * b.ease;
      b.vx += ((b.x - px) - b.vx) * .15;
      if (Math.abs(b.vx) > .35) b.face = b.vx > 0 ? 1 : -1;
      b.tilt += (Math.max(-22, Math.min(22, (b.y - ty) * -.35 + b.vx * 1.2)) - b.tilt) * .12;
      b.el.style.transform = `translate3d(${b.x - 17}px,${b.y - 12}px,0) scaleX(${b.face}) rotate(${b.tilt * b.face}deg)`;
    });
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
})();
