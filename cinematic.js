(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = s => document.querySelector(s);

  // nav: glass after scrolling, active section follows the viewport
  const nav = $('.nav'), links = [...document.querySelectorAll('nav a')];
  const setCur = h => links.forEach(a => a.setAttribute('aria-current', a.getAttribute('href') === h));
  const glass = () => { nav.classList.toggle('scrolled', scrollY > 30); if (scrollY + innerHeight >= document.documentElement.scrollHeight - 4) setCur('#contact'); };
  addEventListener('scroll', glass, { passive: true }); glass();
  const spy = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) setCur('#' + e.target.id); }), { rootMargin: '-40% 0px -55% 0px' });
  links.forEach(a => { const s = $(a.getAttribute('href')); if (s) spy.observe(s); });

  if (reduce) { $('.ribbons')?.pauseAnimations?.(); return; }

  // two glass butterflies (cut from the reference art), slow flight driven by scroll
  const hero = $('.hero'), stage = $('#stage'), story = $('#story h2');
  const img = new Image(); img.src = 'assets/butterfly.webp';
  const cv = Object.assign(document.createElement('canvas'), { id: 'fly' });
  cv.setAttribute('aria-hidden', 'true'); document.body.appendChild(cv);
  const cx = cv.getContext('2d');
  let W, H, mx = 0, my = 0, sx = 0, sy = 0;
  const size = () => { const d = Math.min(devicePixelRatio || 1, 1.5); W = innerWidth; H = innerHeight; cv.width = W * d; cv.height = H * d; cx.setTransform(d, 0, 0, d, 0, 0); };
  size(); addEventListener('resize', size);
  addEventListener('pointermove', e => { mx = e.clientX / innerWidth * 2 - 1; my = e.clientY / innerHeight * 2 - 1; }, { passive: true });
  const cl = (v, a, b) => Math.max(a, Math.min(b, v)), mix = (a, b, t) => a + (b - a) * t, sm = t => t * t * (3 - 2 * t);
  const B = [
    { lead: true, x: 0, y: 0, ph: 0, trail: [] },
    { lead: false, x: 0, y: 0, ph: 2.1, trail: [] }
  ];
  let last = performance.now(), prevY = scrollY, vel = 0, t = 0, ready = false;
  const frame = now => {
    requestAnimationFrame(frame);
    if (document.hidden || !img.complete) { last = now; return; }
    const dt = Math.min((now - last) / 1000, .05) || .016; last = now; t += dt;
    vel += ((scrollY - prevY) / dt - vel) * Math.min(1, dt * 5); prevY = scrollY;
    const v = Math.min(Math.abs(vel) / 2500, 1);
    const p = scrollY / Math.max(document.documentElement.scrollHeight - H, 1);
    const e = sm(cl(scrollY / (H * .65), 0, 1));
    sx += (mx - sx) * Math.min(1, dt * 3); sy += (my - sy) * Math.min(1, dt * 3);
    if (scrollY < H * 1.2) { hero.style.setProperty('--mx', sx.toFixed(3)); hero.style.setProperty('--my', sy.toFixed(3)); }
    const sr = stage.getBoundingClientRect(), st = story.getBoundingClientRect();
    const Lw = Math.min(W * (W < 820 ? .55 : .27), 440), ar = img.naturalHeight / img.naturalWidth;
    cx.clearRect(0, 0, W, H);
    for (const b of B) {
      const w = b.lead ? Lw : Lw * .42;
      let tx, ty, alpha = 1;
      if (b.lead) {                                    // portrait -> story heading -> slow drift
        const ax = sr.left + sr.width * .2, ay = sr.top + sr.height * .72;
        const bx = cl(st.left + 420, w / 2, W - w / 2), by = cl(st.top - w * .5, 110, H - 120);
        alpha = 1 - .35 * e;
        const free = sm(cl((scrollY - H * 1.5) / (H * .9), 0, 1));
        tx = mix(mix(ax, bx, e), W * (.3 + .22 * Math.sin(p * 6.9)), free);
        ty = mix(mix(ay, by, e), H * (.55 + .2 * Math.cos(p * 5)), free);
      } else {                                         // small companion, only after the hero
        alpha = sm(cl((scrollY - H * .45) / (H * .4), 0, 1)) * .85;
        tx = W * (.8 + .12 * Math.sin(p * 7.5 + 1)); ty = H * (.3 + .25 * Math.cos(p * 5.5));
      }
      tx += Math.sin(t * .35 + b.ph) * 18 + sx * 8; ty += Math.cos(t * .3 + b.ph) * 14 + sy * 6 + v * 40 * Math.sign(vel);
      if (!ready) { b.x = tx; b.y = ty; }
      const ox = b.x, k = 1 - Math.exp(-(.9 + v * 1.6) * dt);
      b.x += (tx - b.x) * k; b.y += (ty - b.y) * k;
      b.trail.push(b.x, b.y); if (b.trail.length > 36) b.trail.splice(0, 2);
      cx.globalCompositeOperation = 'lighter';
      if (v > .06 && b.trail.length > 6) {              // faint long-exposure streak, only while moving
        const g = cx.createLinearGradient(b.trail[0], b.trail[1], b.x, b.y);
        g.addColorStop(0, 'rgba(99,140,255,0)'); g.addColorStop(1, `rgba(255,40,77,${Math.min(.35, v * .8) * alpha})`);
        cx.strokeStyle = g; cx.lineWidth = 2; cx.beginPath(); cx.moveTo(b.trail[0], b.trail[1]);
        for (let i = 2; i < b.trail.length; i += 2) cx.lineTo(b.trail[i], b.trail[i + 1]);
        cx.stroke();
      }
      cx.save(); cx.translate(b.x, b.y);
      cx.rotate((b.lead ? -.1 : .18) + Math.sin(t * .6 + b.ph) * .045 + cl((b.x - ox) / dt / 2500, -.15, .15));
      cx.scale((b.lead ? 1 : -1) * (1 + .035 * Math.sin(t * 1.5 + b.ph)), 1 + .02 * Math.sin(t * 1.5 + b.ph + 1.2));
      cx.globalAlpha = alpha; cx.globalCompositeOperation = 'screen';
      cx.drawImage(img, -w / 2, -w * ar / 2, w, w * ar);
      cx.globalCompositeOperation = 'lighter'; cx.globalAlpha = alpha * .55; cx.drawImage(img, -w / 2, -w * ar / 2, w, w * ar);
      cx.restore();
    }
    ready = true;
  };
  requestAnimationFrame(frame);
})();
