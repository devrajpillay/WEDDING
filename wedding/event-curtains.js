(() => {
  const schedule = document.querySelector('#events > ol');
  if (!schedule || !window.gsap || !('IntersectionObserver' in window)) return;

  const wideLayout = matchMedia('(min-width: 900px)');
  const curtains = [...schedule.querySelectorAll('.event-curtain')].map(panel => ({
    card: panel.parentElement,
    opening: gsap.to(panel, {
      '--curtain-travel': '103%',
      duration: 1,
      ease: 'power2.inOut',
      paused: true
    })
  }));
  let nearby = false;
  let frame = 0;

  function update() {
    frame = 0;
    const start = innerHeight * .86;
    const distance = Math.min(innerHeight * .34, 280);
    const positions = curtains.map(({ card }) => card.getBoundingClientRect().top);

    curtains.forEach(({ opening }, index) => {
      const delay = wideLayout.matches ? index * distance * .20 : 0;
      const progress = Math.max(0, Math.min(1, (start - positions[index] - delay) / distance));
      opening.progress(progress);
    });
    schedule.classList.add('curtains-ready');
  }

  function requestUpdate() {
    if (nearby && !frame) frame = requestAnimationFrame(update);
  }

  new IntersectionObserver(entries => {
    nearby = entries[entries.length - 1].isIntersecting;
    requestUpdate();
  }, { rootMargin: '25% 0px' }).observe(schedule);

  if ('ResizeObserver' in window) new ResizeObserver(requestUpdate).observe(schedule);
  window.addEventListener('scroll', requestUpdate, { passive: true });
  window.addEventListener('resize', requestUpdate);
})();
