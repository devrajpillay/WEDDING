(() => {
  const get = id => document.getElementById(id);
  const fold = get('fold'), silk = get('silk'), pull = get('pull');
  const retie = get('retie'), paper = get('invocation'), next = fold.querySelector('.continue');
  const still = () => document.documentElement.classList.contains('still');
  const shower = el => {
    const {left,top,width,height} = el.getBoundingClientRect();
    if (top < innerHeight && top + height > 0)
      document.dispatchEvent(new CustomEvent('petal-shower',{detail:{x:left+width/2,y:Math.min(innerHeight,top+height*.84),spread:width,sides:true}}));
  };

  // A plain, readable invitation remains available without the enhancements.
  get('pending').hidden = Boolean(get('date').textContent);
  if (!('inert' in paper) || !window.PointerEvent) return;
  const veil=get('veil'), occasion=get('occasion'), lower=get('lowerVeil');
  function coverDate(closed) {
    veil.setAttribute('aria-expanded', !closed);
    veil.parentElement.classList.toggle('veiled', closed);
    occasion.inert = closed;
    veil.inert = !closed;
  }
  veil.hidden = lower.hidden = false;
  coverDate(true);
  veil.onclick = () => {
    coverDate(false);
    occasion.focus({preventScroll:true});
    if (!still() && window.Motion) {
      Motion.animate(occasion,{opacity:[.3,1],transform:['translateY(18px)','translateY(0px)']},{duration:1.05});
      if (get('date').children.length)
        Motion.animate('#date span',{opacity:[0,1],transform:['scale(.88)','scale(1)']},
          {delay:Motion.stagger(.12,{startDelay:.55}),duration:.55});
    }
  };
  lower.onclick = () => { coverDate(true); veil.focus(); };

  const sealedTitle = document.title;
  const names = get('names');
  let gesture, ignoreClick = false, timer, flourish, sequence = 0;
  function stretch(dy) {
    const length = Math.max(0, Math.min(95, dy));
    fold.style.setProperty('--distance', length+'px');
    fold.style.setProperty('--progress', length/72);
  }
  function tie() {
    clearTimeout(timer);
    flourish?.cancel();
    sequence++;
    names.hidden = true;
    document.title = sealedTitle;
    fold.className = 'tied';
    fold.hidden = silk.hidden = silk.inert = false;
    paper.inert = next.hidden = true;
    pull.setAttribute('aria-expanded','false');
    ignoreClick = false;
    stretch(0);
  }
  function open() {
    if (!fold.classList.contains('tied')) return;
    fold.classList.replace('tied','unfurled');
    pull.setAttribute('aria-expanded','true');
    silk.inert = true;
    paper.inert = false;
    fold.classList.add('opening');
    const current = sequence;
    const reveal = () => {
      if (current !== sequence) return;
      names.hidden = next.hidden = false;
      fold.classList.remove('opening');
      document.title = 'अंकित व प्रणिता | शुभविवाह';
      const target = get(location.hash.slice(1));
      if (target?.closest('main')) target.scrollIntoView();
    };
    // Wait for the paper itself, including interrupted or disabled transitions.
    const opening = paper.getAnimations?.().find(a => a.transitionProperty === 'clip-path');
    if (opening) opening.finished.then(reveal, reveal);
    else reveal();
    get('scroll-title').focus({preventScroll:true});
    if (still()) { silk.hidden = true; return; }
    timer=setTimeout(() => { silk.hidden = true; shower(paper); },1150);
    if (window.Motion) {
      flourish=Motion.animate('#invocation > img, .invocation-prayer, #scroll-title, .jaswand',
        {opacity:[0,1],transform:['translateY(16px) scale(.9)','translateY(0) scale(1)']},
        {delay:Motion.stagger(.105,{startDelay:.55}),duration:.55,ease:'easeOut'});
    }
  }
  pull.onpointerdown = e => {
    if (!e.isPrimary || e.button !== 0 || gesture) return;
    gesture = {id:e.pointerId,x:e.clientX,y:e.clientY};
    ignoreClick = false;
    pull.setPointerCapture(e.pointerId);
    fold.classList.add('held');
  };
  pull.onpointermove = e => {
    if (gesture?.id !== e.pointerId) return;
    const dy = e.clientY-gesture.y;
    if (Math.abs(dy)>9 || Math.abs(e.clientX-gesture.x)>9) ignoreClick = true;
    stretch(dy);
  };
  function release(e) {
    if (gesture?.id !== e.pointerId) return;
    const dy = e.clientY-gesture.y;
    const released = e.type === 'pointerup';
    ignoreClick ||= !released || Math.abs(dy)>9 || Math.abs(e.clientX-gesture.x)>9;
    gesture = null;
    fold.classList.remove('held');
    if (released && dy >= 58) open();
    else stretch(0);
  }
  pull.onpointerup = pull.onpointercancel = pull.onlostpointercapture = release;
  pull.onclick = e => { if (!ignoreClick || e.detail === 0) open(); };
  silk.querySelector('.pull-hint').onclick = open;
  retie.hidden = false;
  retie.onclick = () => {
    if (location.hash) history.replaceState(history.state,'',location.pathname+location.search);
    tie();
    window.scrollTo({top:0,behavior:'instant'});
    pull.focus({preventScroll:true});
  };
  // Old invitation links open straight at their named section.
  if (!location.hash || location.hash === '#top' || location.hash === '#fold') tie();
  window.addEventListener('hashchange', () => {
    if (fold.hidden || !fold.classList.contains('tied')) return;
    const target = document.getElementById(location.hash.slice(1));
    if (target?.closest('main')) open();
  });
})();
