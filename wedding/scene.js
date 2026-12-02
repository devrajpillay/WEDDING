(() => {
  const scene = document.querySelector('.scene');
  const painting = scene?.querySelector('img');
  if (!painting) return;
  const phone = matchMedia('(max-width: 700px), (pointer: coarse)').matches;
  const light = phone && (navigator.deviceMemory <= 4 || navigator.hardwareConcurrency <= 4);
  const scale = light ? .5 : phone ? .75 : 1;
  const interval = light ? 48 : 32;

  // Reuse the browser-selected image. Do not start a second eager request
  // while the painting is lazy-loading or a mobile source is being selected.
  const layers = ['groom', 'bride'].map(figure => {
    const layer = document.createElement('span');
    layer.setAttribute('aria-hidden', 'true');
    layer.className = 'portrait portrait-' + figure;
    scene.append(layer);
    return layer;
  });
  function matchPainting() {
    for (const layer of layers) layer.style.backgroundImage = 'url("' + painting.currentSrc + '")';
  }
  painting.addEventListener('load', matchPainting);
  if (painting.complete && painting.naturalWidth) matchPainting();

  const canvas = document.createElement('canvas');
  canvas.className = 'agni';
  canvas.setAttribute('aria-hidden', 'true');
  canvas.width = 352 * scale;
  canvas.height = 396 * scale;
  scene.append(canvas);
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Only the flame itself needs per-pixel work. Paint the glow and
  // sparks around this small, fixed-resolution texture separately.
  const plume = document.createElement('canvas');
  const width = plume.width = 144 * scale;
  const height = plume.height = 160 * scale;
  const pixels = plume.getContext('2d');
  const frame = pixels.createImageData(width, height);
  const { sin, floor, abs, max, min } = Math;
  let seed = 203;
  function random() {
    seed = seed * 16807 % 2147483647;
    return seed / 2147483647;
  }
  const field = Float32Array.from({length: 4096}, () => 2 * random() - 1);
  function noise(x, y) {
    const a = floor(x), b = floor(y);
    let u = x - a, v = y - b;
    u *= u * (3 - 2 * u);
    v *= v * (3 - 2 * v);
    const i = a + b * 64;
    return (1 - v) * ((1 - u) * field[i & 4095] + u * field[(i + 1) & 4095])
         + v * ((1 - u) * field[(i + 64) & 4095] + u * field[(i + 65) & 4095]);
  }

  const sparks = Array.from({length: 16}, () => ({
    phase: random(), speed: .32 + .4 * random(), rise: 130 + random() * 150,
    drift: 120 * random() - 60, size: .8 + random() * 1.6
  }));
  ctx.scale(scale, scale);
  ctx.translate(176, 297);
  const glow = ctx.createRadialGradient(0, -58, 0, 0, -58, 154);
  glow.addColorStop(0, 'rgba(255,203,63,.85)');
  glow.addColorStop(.48, 'rgba(255,153,23,.37)');
  glow.addColorStop(1, 'rgba(255,131,10,0)');

  function draw(time) {
    const data = frame.data;
    // Distort three tapered plumes with two scales of rising turbulence.
    for (let row = 0, i = 0; row < height; row++) {
      const y = 1 - row / height;
      const rise = y * 4 - time * 2.9;
      const wind = .16 * y * sin(rise * 2 + time * .4);
      const fade = min(1, y * 16, (1 - y) * 18);
      for (let col = 0; col < width; col++, i += 4) {
        const x = col * 2 / width - 1;
        const swirl = noise(2.5 * x + 20, rise);
        const bend = x + wind + (.06 + .22 * y) * swirl;
        const detail = noise(9 * bend, rise * 1.55);
        const z = bend + .043 * detail;
        const shape = max(
          .86 - y - 1.52 * abs(z),
          .54 - y - 1.85 * abs(z + .44 - .18 * y),
          .62 - y - 2.1 * abs(z - .42 + .19 * y)
        );
        // Neither noise term can brighten this pixel into view.
        if (shape <= -.26) { data[i + 3] = 0; continue; }
        const heat = shape + .16 * noise(5 * bend, rise) + .1 * detail;
        if (heat <= 0) { data[i + 3] = 0; continue; }
        data[i] = 255;
        data[i + 1] = 85 + 390 * heat;
        data[i + 2] = 12 + max(0, heat - .24) * 370;
        data[i + 3] = min(242, 1150 * heat) * fade;
      }
    }
    pixels.putImageData(frame, 0, 0);
    ctx.clearRect(-176, -297, 352, 396);
    ctx.globalAlpha = .8 + .14 * noise(time * 6, 3);
    ctx.fillStyle = glow;
    ctx.fillRect(-176, -297, 352, 396);
    ctx.globalAlpha = 1;
    ctx.drawImage(plume, -118, -214, 236, 218);
    for (const spark of sparks) {
      const life = (spark.phase + time * spark.speed) % 1;
      const x = spark.drift * (.65 + life) + 10 * sin(time * 3 + spark.phase * 27);
      const y = -10 - life * spark.rise;
      ctx.globalAlpha = sin(Math.PI * life) * .86;
      ctx.fillStyle = '#fff6ad';
      ctx.beginPath();
      ctx.ellipse(x, y, spark.size, spark.size * 1.52, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  let visible = false, fireVisible = false, request = null, last = null, elapsed = 0;
  function tick(now) {
    if (last === null) last = now;
    if (now - last >= interval) {
      elapsed += min(.07, (now - last) / 1000);
      last = now;
      draw(elapsed);
    }
    request = requestAnimationFrame(tick);
  }
  function sync() {
    const active = visible && !document.hidden &&
      !document.documentElement.classList.contains('still');
    scene.classList.toggle('scene-awake', active);
    if (active && fireVisible && request === null) request = requestAnimationFrame(tick);
    if ((!active || !fireVisible) && request !== null) {
      cancelAnimationFrame(request);
      request = last = null;
    }
  }
  draw(0);
  const visibility = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (entry.target === scene) visible = entry.isIntersecting;
      else fireVisible = entry.isIntersecting;
    }
    sync();
  });
  visibility.observe(scene);
  visibility.observe(canvas);
  new MutationObserver(sync).observe(document.documentElement, { attributeFilter: ['class'] });
  document.addEventListener('visibilitychange', sync);
})();
