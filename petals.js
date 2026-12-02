(() => {
  const root = document.documentElement;
  const phone = matchMedia('(max-width: 700px), (pointer: coarse)').matches;
  const light = phone && (navigator.deviceMemory <= 4 || navigator.hardwareConcurrency <= 4);
  const budget = light ? 320000 : phone ? 530000 : 2000000;
  const interval = light ? 48 : 30;
  const motes = light ? 22 : phone ? 32 : 48;
  const sky = document.createElement('canvas');
  const ctx = sky.getContext('2d');
  if (!ctx) return;

  sky.setAttribute('aria-hidden', 'true');
  sky.style.cssText = 'position:fixed;inset:0;width:100%;height:100vh;height:100lvh;pointer-events:none;z-index:5';
  document.body.append(sky);

  // Paint both faces of a notched blossom petal once.
  function paint(base, tip) {
    const c = document.createElement('canvas');
    c.width = c.height = 72;
    const g = c.getContext('2d');
    const colour = g.createLinearGradient(20, 65, 50, 10);
    colour.addColorStop(0, base);
    colour.addColorStop(1, tip);
    g.fillStyle = colour;
    g.beginPath();
    g.moveTo(29, 67);
    g.bezierCurveTo(21, 53, 0, 35, 12, 15);
    g.bezierCurveTo(17, 6, 28, 3, 37, 6);
    g.lineTo(39, 15);
    g.lineTo(46, 8);
    g.bezierCurveTo(70, 14, 68, 37, 53, 50);
    g.quadraticCurveTo(42, 58, 29, 67);
    g.fill();
    g.clip();
    g.fillStyle = 'rgba(255,248,243,.30)';
    g.beginPath();
    g.moveTo(29, 67);
    g.quadraticCurveTo(60, 45, 63, 19);
    g.lineTo(72, 65);
    g.fill();
    g.strokeStyle = 'rgba(152,27,66,.16)';
    for (const x of [22, 38, 53]) {
      g.beginPath();
      g.moveTo(29, 65);
      g.quadraticCurveTo(x - 8, 40, x, 23);
      g.stroke();
    }
    return c;
  }

  const faces = [paint('#aa162f', '#ff91a1'), paint('#dd5057', '#ffe1b8')];
  const opening = document.getElementById('fold');
  // Defocused dust catching the light, behind the sharper falling petals.
  const mote = document.createElement('canvas');
  mote.width = mote.height = 24;
  const g = mote.getContext('2d'), glow = g.createRadialGradient(12,12,0,12,12,12);
  glow.addColorStop(0,'#fff3c0');
  glow.addColorStop(.27,'#ffce75aa');
  glow.addColorStop(1,'#fda62600');
  g.fillStyle=glow; g.fillRect(0,0,24,24);
  let drift=0;
  const random = Math.random;
  const petals = [];
  let width, height, scale, frame = 0, last, scroll, nextScroll, wind = 0;

  function petal(x, y, burst = false) {
    const z = .58 + .55 * random();
    return {
      x, y, z, burst, age: 0,
      size: (burst ? 27 : 19) * z,
      phase: 6.28 * random(),
      rate: 1.3 + 1.7 * random(),
      spin: random() > .5 ? 1 : -1,
      vx: burst ? (random() - .5) * Math.min(1100, width * 1.55) : 0,
      vy: burst ? -(380 + random() * Math.min(800, y * 1.55)) : 0,
    };
  }

  function resize(w, h) {
    if (!w || !h || (w === width && h === height)) return;
    width = w;
    height = h;
    scale = Math.min(window.devicePixelRatio || 1, light ? 1 : 1.5, Math.sqrt(budget / (w * h)));
    sky.width = Math.floor(w * scale);
    sky.height = Math.floor(h * scale);
    petals.length = 0;
    const count = Math.min(26, Math.round(8 + w / 96));
    for (let i = 0; i < count; i++) {
      petals.push(petal(w * random(), h * (i + random()) / count));
    }
  }

  function draw(now) {
    frame = requestAnimationFrame(draw);
    const elapsed = now - last;
    if (!width || elapsed < interval) return;
    const dt = Math.min(.06, elapsed / 1000);
    last = now;
    const delta = nextScroll - scroll;
    scroll = nextScroll;
    wind = Math.max(-1, Math.min(1, wind * Math.exp(-3 * dt) + delta / 310));
    const gust = Math.abs(wind);
    const drag = Math.exp(-2 * dt);

    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, sky.width, sky.height);
    if (opening && !opening.hidden && scroll < height) {
      drift += dt;
      ctx.scale(scale,scale);
      for(let i=0;i<motes;i++){
        const phase=(i*.4142+drift*(.012+i%5*.003))%1;
        const size=3+i%8;
        const x=width*((i*.618)%1)+13*Math.sin(drift*.45+i);
        ctx.globalAlpha=.6*Math.sin(Math.PI*phase)*(.67+.32*Math.sin(i+drift));
        ctx.drawImage(mote,x,(1-phase)*height-scroll,size,size);
      }
    }
    for (let i = petals.length - 1; i >= 0; i--) {
      const p = petals[i];
      p.age += dt;
      p.phase += p.rate * dt * (1 + gust + Math.abs(p.vy) / 320);
      const wave = Math.sin(p.phase);
      p.x += dt * (p.vx + p.z * (9 + 42 * wave + 115 * wind));
      p.y += dt * (p.vy + p.z * ((p.burst ? 152 : 46) + 11 * wave + 125 * gust));
      if (p.burst) {
        p.vx *= drag;
        p.vy *= drag;
        if (p.age > 6 || p.y > height + 32) {
          petals.splice(i, 1);
          continue;
        }
      } else if (p.y > height + 32) {
        p.x = width * random();
        p.y = -30;
      } else if (p.x < -32 || p.x > width + 32) {
        p.x += (width + 64) * (p.x < 0 ? 1 : -1);
      }

      if (p.y < -32 || p.x < -32 || p.x > width + 32) continue;
      const tilt = Math.cos(p.phase * .83);
      const angle = p.spin * (p.phase * .55 + .7 * wave);
      const cos = Math.cos(angle) * scale, sin = Math.sin(angle) * scale;
      const fold = (tilt < 0 ? -1 : 1) * (.14 + .86 * Math.abs(tilt));
      ctx.setTransform(cos * fold, sin * fold, -sin, cos, p.x * scale, p.y * scale);
      ctx.globalAlpha = p.burst ? .95 * Math.min(1, 6 - p.age) : .72 * p.z;
      ctx.drawImage(faces[tilt < 0 ? 1 : 0], -p.size / 2, -p.size / 2, p.size, p.size);
    }
  }

  function sync() {
    const paused = document.hidden || root.classList.contains('still');
    if (paused) {
      cancelAnimationFrame(frame);
      frame = 0;
      sky.style.display = 'none';
    } else if (!frame) {
      sky.style.display = 'block';
      scroll = nextScroll = window.scrollY;
      wind = 0;
      last = performance.now();
      frame = requestAnimationFrame(draw);
    }
  }

  function shower(x, y, spread = 76, sides = false) {
    if (!frame || !width) return;
    // Keep repeated taps from accumulating hundreds of petals.
    petals.splice(0, Math.max(0, petals.length - (light ? 28 : 54)));
    for (let i = 0; i < (sides ? 18 : 32); i++) {
      const side = i % 2 ? -1 : 1;
      const bloom = petal(x + spread * (sides ? side * .46 : random() - .5), y, true);
      if (sides) { bloom.vx *= .18; bloom.size *= .76; }
      petals.unshift(bloom);
    }
  }
  document.addEventListener('petal-shower', ({detail}) => shower(detail.x, detail.y, detail.spread, detail.sides));
  document.getElementById('bless')?.addEventListener('click', (event) => {
    const box = event.currentTarget.getBoundingClientRect();
    shower(box.left + box.width / 2, box.top, box.width / 2);
  });
  new MutationObserver(sync).observe(root, { attributes: true, attributeFilter: ['class'] });
  document.addEventListener('visibilitychange', sync);
  window.addEventListener('scroll', () => { nextScroll = window.scrollY; }, { passive: true });
  // Measure the stable large viewport, not every mobile browser chrome resize.
  new ResizeObserver(([{contentRect}]) => resize(contentRect.width, contentRect.height)).observe(sky);
  sync();
})();
