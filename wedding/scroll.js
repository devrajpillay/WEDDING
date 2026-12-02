(() => {
  const root = document.documentElement;
  const fold = document.getElementById('fold');
  const portrait = document.getElementById('portraitView');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const pointer = matchMedia('(any-pointer: fine)');
  const animated = () => !reduced.matches && !root.classList.contains('still');
  let lenis;
  let nativeGlide = false;

  function sync() {
    const tied = fold.classList.contains('tied') && !fold.hidden;
    if (nativeGlide && (!animated() || tied || portrait.open)) {
      window.scrollTo({ top: window.scrollY, behavior: 'instant' });
      nativeGlide = false;
    }
    // Touch-only phones and the closed ribbon need no animation loop.
    if (!window.Lenis || !pointer.matches || !animated() || tied) {
      if (lenis) {
        lenis.stop();
        lenis.destroy();
        lenis = undefined;
      }
      return;
    }
    lenis ??= new window.Lenis({
      autoRaf: true, smoothWheel: true, syncTouch: false, lerp: .14,
      anchors: false, prevent: node => node === portrait
    });
    if (portrait.open) lenis.stop();
    else lenis.start();
  }

  const changes = new MutationObserver(sync);
  changes.observe(root, { attributes: true, attributeFilter: ['class'] });
  changes.observe(fold, { attributes: true, attributeFilter: ['class', 'hidden'] });
  changes.observe(portrait, { attributes: true, attributeFilter: ['open'] });
  reduced.addEventListener('change', sync);
  pointer.addEventListener('change', sync);
  window.addEventListener('scrollend', () => { nativeGlide = false; });
  sync();

  // Stop an in-flight wheel glide before native history or keyboard navigation.
  function interrupt() {
    if (lenis?.isScrolling !== 'smooth') return;
    lenis.stop();
    if (!portrait.open) lenis.start();
  }
  window.addEventListener('popstate', interrupt);
  window.addEventListener('hashchange', interrupt);
  document.addEventListener('keydown', event => {
    if (['Home','End','PageUp','PageDown','ArrowUp','ArrowDown',' ','Tab'].includes(event.key)) interrupt();
  });

  document.addEventListener('click', event => {
    const link = event.target.closest('a[href^="#"]');
    if (!link || !animated() || portrait.open || event.defaultPrevented || event.button !== 0 ||
        event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || link.target) return;

    const top = link.hash === '#top';
    const target = top ? (fold.hidden ? document.getElementById('couple') : fold)
      : document.getElementById(link.hash.slice(1));
    // Let ribbon.js handle deep links into the still-hidden invitation.
    if (!target?.getClientRects().length) return;
    if (location.hash !== link.hash) history.pushState(history.state, '', link.hash);
    event.preventDefault();
    if (!target.hasAttribute('tabindex')) {
      target.tabIndex = -1;
      target.addEventListener('blur', () => target.removeAttribute('tabindex'), { once: true });
    }
    target.focus({ preventScroll: true });
    const margin = parseFloat(getComputedStyle(target).scrollMarginTop) || 0;
    const y = top ? 0 : window.scrollY + target.getBoundingClientRect().top - margin;
    if (lenis) {
      interrupt();
      lenis.resize();
      lenis.scrollTo(y, { duration: .85, easing: t => 1 - (1 - t) ** 3 });
    } else {
      nativeGlide = true;
      window.scrollTo({ top: y, behavior: 'smooth' });
    }
  });
})();
