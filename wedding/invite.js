(() => {
  const $ = id => document.getElementById(id);
  const root = document.documentElement;
  const fonts = {
    tiro:'Tiro Devanagari Marathi', yatra:'Yatra One', noto:'Noto Serif Devanagari',
    rozha:'Rozha One', gotu:'Gotu', eczar:'Eczar'
  };
  let details = window.wedding;
  if (new URLSearchParams(location.search).has('preview')) {
    try { details = JSON.parse(sessionStorage.getItem('weddingPreview')) || details; } catch {}
  }
  root.dataset.font = Object.prototype.hasOwnProperty.call(fonts, details.font) ? details.font : 'tiro';
  root.style.setProperty('--marathi', '"' + fonts[root.dataset.font] + '"');
  for (const id of ['venue','address','message']) {
    if (details[id]) $(id).textContent = details[id];
  }
  if (details.date) {
    const date = new Date(details.date+'T00:00:00Z');
    if (!isNaN(date)) {
      const parts = new Intl.DateTimeFormat('mr-IN-u-nu-deva', {
        weekday:'long', day:'numeric', month:'long', year:'numeric', timeZone:'UTC'
      }).formatToParts(date);
      const value = key => parts.find(p => p.type === key).value;
      for (const text of [value('weekday'), value('day'), value('month')+' '+value('year')]) {
        const line = document.createElement('span');
        line.textContent = text;
        $('date').append(line);
      }
    }
  }
  if (details.time) {
    const [h,m] = details.time.split(':').map(Number);
    const period = h < 5 ? 'रात्री' : h < 12 ? 'सकाळी' : h < 17 ? 'दुपारी' : h < 20 ? 'सायंकाळी' : 'रात्री';
    const digits = (''+(h%12||12)+':'+String(m).padStart(2,'0')).replace(/[0-9]/g, n=>'०१२३४५६७८९'[n]);
    $('time').textContent = period+' '+digits+' वाजता';
  }
  $('when').hidden = !($('date').textContent || details.time);
  const place = [details.venue,details.address].filter(Boolean).join(', ');
  let map = '';
  try {
    const url = new URL(details.map);
    if (url.protocol === 'https:' && !url.port && !url.username && !url.password &&
       (['maps.app.goo.gl','maps.google.com','maps.google.co.in'].includes(url.hostname) ||
       (['google.com','www.google.com','google.co.in','www.google.co.in','goo.gl'].includes(url.hostname) && /^\/maps(\/|$)/.test(url.pathname)))) map = url.href;
  } catch {}
  $('where').hidden = !(map || place);
  if (map || place) $('map').href = map || 'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(place);
  const englishDate = new Intl.DateTimeFormat('en-GB', {
    day:'2-digit', month:'long', year:'numeric', timeZone:'UTC'
  });
  document.querySelectorAll('#events time').forEach(el => {
    const value = details[el.dataset.key];
    const day = new Date(value+'T00:00:00Z');
    if (!isNaN(day)) {
      el.dateTime = value;
      el.textContent = englishDate.format(day);
    } else {
      el.removeAttribute('datetime');
      el.textContent = 'Date to be announced';
    }
  });
  $('eventMap').hidden = $('where').hidden;
  if (!$('where').hidden) $('eventMap').href = $('map').href;

  const pref = matchMedia('(prefers-reduced-motion: reduce)');
  let still, entrance, reveal;
  function setMotion(pause) {
    still = pause;
    root.classList.toggle('still', pause);
    $('motion').textContent = pause ? 'ॲनिमेशन सुरू करा' : 'ॲनिमेशन थांबवा';
    $("pause").setAttribute("aria-label", $("motion").textContent);

    if (pause) { entrance?.complete(); reveal?.complete(); }
  }
  setMotion(pref.matches);
  window.startWeddingCountdown?.(details);
  pref.addEventListener('change', e=>setMotion(e.matches));
  $('pause').onclick = $('motion').onclick = () => setMotion(!still);
  if (window.Motion) {
    Motion.inView(".lettering", () => { if (!still) entrance = Motion.animate('.lettering > *',
      { opacity:[.15,1], transform:['translateY(13px)','translateY(0px)'] },
      { duration:.73, delay:Motion.stagger(.09), ease:'easeOut' }); });
    Motion.inView('.letter', element => {
      if (!still) reveal = Motion.animate(element,
        {transform:['perspective(850px) rotateX(-9deg) translateY(22px)','perspective(850px) rotateX(0deg) translateY(0px)']},
        {duration:.87,ease:[.16,1,.3,1]});
    });
  }
  // Strike a brass bell only on an intentional tap. No autoplay or audio downloads.
  let audio;
  document.querySelectorAll('.bell').forEach((bell,i) => {
    bell.onclick = () => {
      bell.classList.remove('ring');
      void bell.offsetWidth;
      bell.classList.add('ring');
      if (!window.AudioContext) return;
      audio ||= new AudioContext();
      audio.resume().catch(()=>{});
      const t = audio.currentTime;
      [1,1.49,2.01,2.72,4.07,5.43].forEach((ratio,n) => {
        const tone=audio.createOscillator(), gain=audio.createGain();
        tone.frequency.value = (i ? 659 : 523) * ratio;
        gain.gain.setValueAtTime(.0001,t);
        gain.gain.linearRampToValueAtTime(.082/(n+1),t+.008);
        gain.gain.exponentialRampToValueAtTime(.0001,t+3.6/(1+n*.4));
        tone.connect(gain).connect(audio.destination);
        tone.start(t); tone.stop(t+3.65);
      });
    };
  });
  $('bless').onclick = () => {
    $('thanks').textContent = 'तुमच्या आशीर्वादासाठी मनःपूर्वक धन्यवाद!';
    if (!still && window.Motion) Motion.animate('#bless',{scale:[1,.955,1.04,1]},{duration:.48});
  };
})();

const viewer = document.getElementById('portraitView');
document.getElementById('keepsake').onclick = event => {
  if (!viewer.showModal || event.metaKey || event.ctrlKey) return;
  event.preventDefault();
  viewer.querySelector('img').src = event.currentTarget.href;
  viewer.showModal();
};
viewer.onclick = event => { if (event.target === viewer) viewer.close(); };

// Animate only the small symbols in view, keeping touch targets stationary.
if ('IntersectionObserver' in window) {
  const icons = new IntersectionObserver(entries => {
    for (const entry of entries) entry.target.classList.toggle('icon-visible', entry.isIntersecting);
  });
  document.querySelectorAll('.maps-button,.schedule-link,.continue,.pull-hint,#up')
    .forEach(control => icons.observe(control));
}
