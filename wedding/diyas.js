(() => {
  const section = document.getElementById('diyas');
  if (!section) return;

  const wishes = [
    ['प्रेम', 'तुमच्या प्रेमाला रोज नवा बहर येवो.'],
    ['मैत्री', 'तुमच्या गप्पा कधीच संपू नयेत.'],
    ['विश्वास', 'एकमेकांच्या शब्दावरचा विश्वास दृढ होत जावो.'],
    ['साथ', 'कठीण वळणांवरही हातात हात राहो.'],
    ['हसू', 'तुमच्या हसण्याने घर भरून जावो.'],
    ['स्वप्ने', 'दोघांच्या स्वप्नांना एकमेकांचे बळ मिळो.'],
    ['जिव्हाळा', 'संध्याकाळचा चहा नेहमी दोघांचा असो.'],
  ];
  const numbers = '०१२३४५६७';
  const ornament = wishes.map((_, i) => `<use href="#diya-petal" transform="rotate(${i * 360 / 7})"/>`).join('');

  section.innerHTML = `
    <h2 id="diya-title">सप्तपदी</h2>
    <p>दिव्यांना स्पर्श करून वधूवरांना शुभेच्छा द्या.</p>
    <div class="diya-wheel">
      <svg class="diya-art" viewBox="-200 -200 400 400" aria-hidden="true">
        <defs>
          <linearGradient id="diya-metal">
            <stop stop-color="#713015"/><stop offset=".17" stop-color="#c28735"/>
            <stop offset=".34" stop-color="#ffe09a"/><stop offset=".6" stop-color="#bc7520"/>
            <stop offset=".8" stop-color="#854215"/><stop offset="1" stop-color="#f8cb6e"/>
          </linearGradient>
          <radialGradient id="diya-halo">
            <stop stop-color="#ffb500"/><stop offset="1" stop-color="#ffbd22" stop-opacity="0"/>
          </radialGradient>
          <g id="diya-bowl" stroke="#854214" fill="url(#diya-metal)">
            <ellipse cx="40" cy="77" rx="24" ry="3" fill="#662400" opacity=".15" stroke="none"/>
            <path d="M29 67H51Q50 71 56 73V76H24V73Q30 71 29 67Z"/>
            <path d="M7 47Q17 70 40 70T73 47Z"/>
            <path d="M13 56Q40 62 67 56M24 73H56" fill="none" stroke="#ffe29c"/>
            <path d="M17 59Q40 66 63 59" fill="none" stroke="#ffdc81" stroke-width="2" stroke-linecap="round" stroke-dasharray=".1 4"/>
            <path d="M35 63L40 58L45 63L40 68Z" stroke="#fff3ab" fill="#952236"/>
            <ellipse cx="40" cy="47" rx="34" ry="7"/>
            <ellipse cx="40" cy="46" rx="30" ry="5" fill="#834112" stroke="#ffe29c"/>
            <path d="M16 48Q36 42 64 48Q40 53 16 48" fill="#e8a62b" stroke="none"/>
            <path d="M39 49L40 42" stroke="#592813" stroke-width="3" stroke-linecap="round"/>
          </g>
          <g id="diya-spark">
            <circle cx="40" cy="30" r="37" fill="url(#diya-halo)"/>
            <path d="M40 44C21 34 39 20 42 7C44 23 59 34 40 44" fill="#f88b19" stroke="#d65d13"/>
            <path d="M40 43Q30 38 41 19Q52 38 40 43" fill="#ffdf68"/>
            <path d="M40 43Q33 39 41 30Q47 40 40 43" fill="#fffdf1"/>
          </g>
          <g id="diya-petal" stroke="#bd834a" fill="none">
            <path fill="#ffefd3" d="M-34-86Q-72-136-37-158Q-10-172 0-186Q10-172 37-158Q72-136 34-86"/>
            <path d="M-30-88Q-65-135-32-154Q-9-167 0-177Q9-167 32-154Q65-135 30-88"/>
            <circle cy="-192" r="2.2" fill="#821d31"/>
            <g transform="rotate(25.714)">
              <path d="M0-92Q-17-113 0-138Q17-113 0-92ZM0-99V-127"/>
              <path fill="#a64c43" d="M0-144Q-10-156 0-170Q10-156 0-144Z"/>
              <path d="M-5-143Q-16-139-22-160Q-11-158-5-143ZM5-143Q16-139 22-160Q11-158 5-143Z"/>
              <circle cy="-177" r="2" fill="#bd834a"/>
            </g>
          </g>
        </defs>
        ${ornament}
        <circle r="97" fill="#fff3d9" stroke="#c18c53"/>
        <circle r="92" fill="none" stroke="#b9763f" stroke-width="2.8" stroke-linecap="round" stroke-dasharray=".1 6.32"/>
        <circle r="87" fill="#791d32" stroke="url(#diya-metal)" stroke-width="4"/>
        <circle r="81" fill="none" stroke="#ffd78f"/>
      </svg>
      <div class="diya-centre">
        <svg aria-hidden="true"><use href="#lotus"/></svg>
        <span class="diya-name">शुभेच्छा</span>
        <span class="diya-count">० / ७</span>
      </div>
    </div>
    <div class="diya-message" role="status" aria-atomic="true">
      <p class="diya-wish">सात दिवे, सात शुभेच्छा</p>
      <p class="diya-thanks" hidden>सातही दिवे उजळले. मनापासून धन्यवाद!</p>
    </div>`;

  const wheel = section.querySelector('.diya-wheel');
  const title = section.querySelector('.diya-name');
  const count = section.querySelector('.diya-count');
  const wish = section.querySelector('.diya-wish');
  let lit = 0;
  wishes.forEach(([name, text], i) => {
    const lamp = document.createElement('button');
    const angle = i * Math.PI * 2 / wishes.length;
    lamp.className = 'diya';
    lamp.type = 'button';
    lamp.style.left = (50 + 35 * Math.sin(angle)) + '%';
    lamp.style.top = (50 - 35 * Math.cos(angle)) + '%';
    lamp.setAttribute('aria-label', `दिवा ${numbers[i + 1]} लावा`);
    lamp.innerHTML = `<svg viewBox="0 0 80 88" aria-hidden="true">
      <use href="#diya-bowl"/>
      <g class="diya-flame"><use href="#diya-spark"/></g>
    </svg>`;
    lamp.addEventListener('click', () => {
      wheel.querySelector('[aria-current]')?.removeAttribute('aria-current');
      lamp.setAttribute('aria-current', 'true');
      title.textContent = name;
      wish.textContent = text;
      if (lamp.classList.contains('lit')) return;
      lamp.classList.add('lit');
      lamp.setAttribute('aria-label', `दिवा ${numbers[i + 1]} उजळला. ${name}`);
      count.textContent = `${numbers[++lit]} / ७`;
      if (lit === wishes.length) {
        section.querySelector('.diya-thanks').hidden = false;
        const bounds = wheel.getBoundingClientRect();
        document.dispatchEvent(new CustomEvent('petal-shower', {
          detail: { x: bounds.left + bounds.width / 2, y: bounds.top + bounds.height / 2 },
        }));
      }
    });
    wheel.append(lamp);
  });
  section.setAttribute('aria-labelledby', 'diya-title');
  section.hidden = false;
})();
