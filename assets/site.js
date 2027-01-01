// Nothing is loaded from YouTube until someone presses play.
document.addEventListener('click', e => {
  const c = e.target.closest('[data-start]');
  if (c) { const p = document.querySelector('.player'); if (p) { e.preventDefault(); play(p, c.dataset.start); p.scrollIntoView({block: 'center'}); } return; }
  const a = e.target.closest('a.player');
  if (!a || e.metaKey || e.ctrlKey || e.shiftKey) return;
  e.preventDefault(); play(a, a.closest('.page') && parseInt(new URLSearchParams(location.search).get('t')) || 0);
});
function play(a, start) {
  const f = document.createElement('iframe');
  f.src = `https://www.youtube-nocookie.com/embed/${a.dataset.id}?autoplay=1&rel=0&playsinline=1&start=${start}`;
  f.title = a.dataset.title; f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen'; f.allowFullscreen = true;
  f.referrerPolicy = 'strict-origin-when-cross-origin';
  const d = document.createElement('div');
  d.className = a.className; d.dataset.id = a.dataset.id; d.dataset.title = a.dataset.title;
  d.append(f); a.replaceWith(d); f.focus();
}

// The contact form. Nothing leaves the page until someone presses send.
for (const f of document.querySelectorAll('form.contact')) {
  const done = f.nextElementSibling, pick = f.querySelector('select'), button = f.querySelector('button');
  f.hidden = false;
  const show = (box, bad) => { document.getElementById(box.id + '-error').hidden = !bad; bad ? box.setAttribute('aria-invalid', 'true') : box.removeAttribute('aria-invalid'); return bad; };
  const wrong = { message: b => !b.value.trim(), email: b => b.value.trim() && !/^[^\s@<>,;]+@[^\s@<>,;]+\.[^\s@<>,;]+$/.test(b.value.trim()) };
  for (const n in wrong) f.elements[n].addEventListener('input', e => { if (e.target.hasAttribute('aria-invalid')) show(e.target, wrong[n](e.target)); });
  if (pick) { const m = document.referrer.match(/^https?:\/\/([^/]+)\/videos\/([^/]+)\//), o = m && m[1] === location.host && pick.querySelector(`option[data-slug="${CSS.escape(m[2])}"]`); if (o) o.selected = true; }
  f.addEventListener('submit', async e => {
    e.preventDefault();
    const bad = Object.keys(wrong).filter(n => show(f.elements[n], wrong[n](f.elements[n])));
    if (bad.length) return f.elements[bad[0]].focus();
    if (button.getAttribute('aria-disabled')) return;
    button.setAttribute('aria-disabled', 'true'); button.textContent = 'Sending…'; done.textContent = '';
    const data = new URLSearchParams(new FormData(f)); data.set('page', location.origin + location.pathname);
    let ok = false;
    try { ok = (await (await fetch(f.dataset.to, { method: 'POST', body: data, credentials: 'omit', referrerPolicy: 'no-referrer', signal: AbortSignal.timeout(30000) })).json()).ok; } catch { }
    button.removeAttribute('aria-disabled'); button.textContent = 'Send message';
    done.textContent = ok ? 'Thank you. Your message has been sent.' : 'Sorry, we could not confirm that your message was sent. It is still here, so you can try again, or email beforeitbrokethe@gmail.com.';
    if (ok) { f.hidden = true; done.focus(); }
  });
}
