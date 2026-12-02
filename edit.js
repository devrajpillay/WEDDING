'use strict';

function validMap(value) {
  if (!value) return true;
  try {
    const { protocol, hostname, pathname, username, password, port } = new URL(value);
    if (protocol !== 'https:' || username || password || port) return false;
    if (hostname === 'maps.app.goo.gl') return pathname.length > 1;
    if (['maps.google.com', 'maps.google.co.in'].includes(hostname)) return true;
    return ['google.com', 'www.google.com', 'google.co.in', 'www.google.co.in', 'goo.gl'].includes(hostname)
      && (pathname === '/maps' || pathname.startsWith('/maps/'));
  } catch {
    return false;
  }
}

const editor = document.querySelector('#editor');
const feedback = document.querySelector('#status');
const fields = editor.elements;
const keys = ['font', 'engagement', 'haldi', 'date', 'time', 'venue', 'address', 'map', 'message'];
const current = history.state?.weddingDraft ?? window.wedding;
for (const key of keys) {
  if (typeof current?.[key] === 'string') fields.namedItem(key).value = current[key];
}

function update() {
  const sample = editor.querySelector('input[name=font]:checked + .sample');
  editor.style.setProperty('--marathi', sample.style.fontFamily);
  const map = fields.namedItem('map');
  map.setCustomValidity(validMap(map.value.trim()) ? '' :
    'Paste an HTTPS link from Google Maps → Share → Copy link.');
  feedback.textContent = '';
}

editor.addEventListener('input', update);
window.addEventListener('pageshow', update);

editor.addEventListener('submit', event => {
  event.preventDefault();
  update();
  if (!editor.reportValidity()) return;
  const draft = Object.fromEntries(keys.map(key => [key, fields.namedItem(key).value.trim()]));

  if (event.submitter?.value !== 'download') {
    try {
      sessionStorage.setItem('weddingPreview', JSON.stringify(draft));
      history.replaceState({ weddingDraft: draft }, '');
      location.assign('./index.html?preview');
    } catch {
      feedback.textContent = 'Preview needs browser storage. Open the editor on localhost or your website and allow site data. You can still download your settings.';
    }
    return;
  }

  const script = 'window.wedding = ' + JSON.stringify(draft, null, 2) + ';\n';
  const url = URL.createObjectURL(new Blob([script], { type: 'text/javascript;charset=utf-8' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = 'details.js';
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
  feedback.textContent = 'Check your downloads. The live invitation hasn’t changed yet.';
});

update();
editor.hidden = false;
