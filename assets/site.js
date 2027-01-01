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
