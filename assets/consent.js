// The consent bar and Google Analytics. Nothing is loaded from Google Analytics, and no cookie is set, until someone presses Accept.
(() => {
  const me = document.currentScript, ID = me.dataset.ga, TALLY = me.dataset.tally, KEY = 'analytics-choice', DAYS = 180;
  const bar = document.getElementById('consent');
  const read = () => { try { const c = JSON.parse(localStorage.getItem(KEY)); return c && Date.now() - c.at < DAYS * 864e5 ? c.choice : null; } catch { return null; } };
  const save = choice => { try { localStorage.setItem(KEY, JSON.stringify({ choice, at: Date.now() })); } catch { } };
  let on = false;

  // A plain number: which button was pressed. No cookie, no id, no page address.
  const tally = choice => { if (TALLY) fetch(TALLY, { method: 'POST', mode: 'no-cors', keepalive: true, credentials: 'omit', referrerPolicy: 'no-referrer', body: new URLSearchParams({ choice }) }).catch(() => { }); };

  function start() {
    if (on) return; on = true;
    window[`ga-disable-${ID}`] = false;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { dataLayer.push(arguments); };
    gtag('consent', 'default', { analytics_storage: 'granted', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' });
    gtag('js', new Date());
    gtag('config', ID, { allow_google_signals: false, allow_ad_personalization_signals: false, cookie_expires: DAYS * 86400, cookie_flags: 'SameSite=Lax;Secure' });
    const s = document.createElement('script'); s.async = true; s.src = `https://www.googletagmanager.com/gtag/js?id=${ID}`; document.head.append(s);
  }
  function stop() {
    on = false; window[`ga-disable-${ID}`] = true;
    for (const c of document.cookie.split('; ')) { const n = c.split('=')[0]; if (/^_ga/.test(n)) for (const d of ['', `; domain=${location.hostname}`, `; domain=.${location.hostname}`]) document.cookie = `${n}=; path=/; max-age=0${d}`; }
  }
  const track = (name, data) => { if (on) gtag('event', name, data); };

  const choice = read(), refused = navigator.globalPrivacyControl === true;   // the browser already says no: respect it and don't ask
  if (choice === 'accepted') start(); else if (!choice && !refused) bar.hidden = false;
  bar.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    const c = b.value, before = read(); save(c); bar.hidden = true;
    if (c !== before) tally(c);
    c === 'accepted' ? start() : stop();
    if (bar.dataset.from) { document.getElementById('consent-open').focus(); delete bar.dataset.from; }
  });
  document.getElementById('consent-open').addEventListener('click', () => { bar.dataset.from = '1'; bar.hidden = false; bar.querySelector('button').focus(); });

  // What people use. Capture phase, so this sees a player link before site.js replaces it.
  const where = el => el.closest('header') ? 'menu' : el.closest('footer') ? 'footer' : el.closest('.hero') ? 'top' : (el.closest('section')?.querySelector('h1,h2')?.textContent || 'page').slice(0, 90);
  document.addEventListener('click', e => {
    if (!on) return;
    const a = e.target.closest('a[href]'); if (!a) return;
    const u = new URL(a.href, location.href), place = where(a), here = !(e.metaKey || e.ctrlKey || e.shiftKey);
    if (a.matches('a.player') && here) return track('site_video_play', { video_id: a.dataset.id, video_name: a.dataset.title, video_kind: a.classList.contains('tall') ? 'short' : 'full', placement: place });
    if (a.dataset.start && here) return track('chapter_play', { chapter: a.querySelector('span')?.textContent || '', start_seconds: Number(a.dataset.start), placement: place });
    if (/(^|\.)youtube\.com$|(^|\.)youtu\.be$/.test(u.hostname)) {
      const id = u.searchParams.get('v') || (u.pathname.match(/^\/shorts\/([\w-]+)/) || [])[1] || (u.hostname.endsWith('youtu.be') ? u.pathname.slice(1) : '');
      return track('youtube_click', { youtube_target: u.searchParams.has('sub_confirmation') ? 'subscribe' : id ? (u.pathname.startsWith('/shorts/') ? 'short' : 'video') : 'channel', video_id: id, video_name: a.dataset.title || '', placement: place, link_url: u.href });
    }
    if (u.hostname.endsWith('buymeacoffee.com')) return track('support_click', { placement: place });
    if (/instagram\.com$|facebook\.com$/.test(u.hostname)) return track('social_click', { network: u.hostname.replace(/^www\./, ''), placement: place });
    if (/^https?:$/.test(u.protocol) && u.host !== location.host) return track('source_click', { link_url: u.origin + u.pathname, placement: place });
    if (u.protocol === 'mailto:') track('email_click', { placement: place });
  }, true);
  document.addEventListener('toggle', e => { if (e.target.matches?.('details') && e.target.open) track('transcript_open', {}); }, true);
  document.addEventListener('contact-sent', e => track(e.detail ? 'contact_sent' : 'contact_failed', {}));

  // How far a video gets, for the player on this site.
  window.trackPlayer = (frame, src, id, name) => {
    if (!on) return src;
    const host = 'https://www.youtube-nocookie.com', done = new Set();
    frame.addEventListener('load', () => frame.contentWindow.postMessage(JSON.stringify({ event: 'listening', id: 1, channel: 'widget' }), host));
    addEventListener('message', e => {
      if (e.origin !== host || e.source !== frame.contentWindow) return;
      let i; try { i = JSON.parse(e.data).info; } catch { return; }
      if (!i) return;
      frame.total = i.duration || frame.total;
      if (i.currentTime && frame.total) for (const p of [25, 50, 75, 95]) if (i.currentTime / frame.total * 100 >= p && !done.has(p)) { done.add(p); track('site_video_progress', { video_id: id, video_name: name, percent: p }); }
    });
    return `${src}&enablejsapi=1&origin=${encodeURIComponent(location.origin)}`;
  };
})();
