window.startWeddingCountdown = ({ date, time }) => {
  const card = document.getElementById('countdown');
  if (!card || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return;

  const calendarDate = new Date(date + 'T00:00:00Z');
  if (Number.isNaN(calendarDate.getTime()) || calendarDate.toISOString().slice(0, 10) !== date) return;

  // The venue is in India. With no ceremony time, count down to the start of the date.
  const ceremonyTime = time || '00:00';
  if (!/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(ceremonyTime)) return;
  const target = Date.parse(date + 'T' + ceremonyTime + ':00+05:30');
  if (!Number.isFinite(target)) return;

  const digits = card.querySelectorAll('.countdown-number');
  const clock = card.querySelector('.countdown-clock');
  const live = card.querySelector('.countdown-live');
  const complete = card.querySelector('.countdown-complete');
  const format = new Intl.NumberFormat('mr-IN-u-nu-deva', {
    minimumIntegerDigits: 2,
    useGrouping: false
  });
  let tick;
  let inView = false;
  let revealed = false;
  const animate = () => inView && !document.hidden && !document.documentElement.classList.contains('still');

  function update() {
    clearTimeout(tick);
    const remaining = target - Date.now();
    if (remaining <= 0) {
      live.hidden = clock.hidden = true;
      complete.hidden = false;
      return;
    }

    const seconds = Math.ceil(remaining / 1000);
    const units = [Math.floor(seconds / 86400), Math.floor(seconds / 3600) % 24,
      Math.floor(seconds / 60) % 60, seconds % 60];
    digits.forEach((digit, index) => {
      const value = format.format(units[index]);
      if (digit.textContent === value) return;
      digit.textContent = value;
      if (animate()) {
        window.Motion?.animate(digit,
          { opacity: [.45, 1], transform: ['translateY(.18em)', 'translateY(0)'] },
          { duration: .26, ease: [.16, 1, .3, 1] });
      }
    });
    if (!document.hidden) tick = setTimeout(update, remaining % 1000 || 1000);
  }

  if ('IntersectionObserver' in window) {
    const revealThreshold = .16;
    new IntersectionObserver(entries => {
      inView = entries[entries.length - 1].intersectionRatio >= revealThreshold;
      card.classList.toggle('countdown-visible', inView);
      if (!inView || revealed) return;
      revealed = true;
      if (animate()) {
        window.gsap?.from(card.querySelectorAll('.countdown-header, .countdown-unit, .countdown-complete:not([hidden])'), {
          opacity: 0,
          y: 18,
          duration: .72,
          stagger: .075,
          ease: 'power3.out',
          clearProps: 'opacity,transform'
        });
      }
    }, { threshold: revealThreshold }).observe(card);
  }

  document.addEventListener('visibilitychange', update);
  update();
  card.hidden = false;
};
