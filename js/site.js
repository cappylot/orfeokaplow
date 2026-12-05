/* orfeokaplow.de — small progressive enhancements, no dependencies */
(() => {
  const root = document.documentElement;

  /* ---- theme toggle (system by default, manual override remembered) ---- */
  const store = {
    get: () => { try { return localStorage.getItem('theme'); } catch { return null; } },
    set: v => { try { v ? localStorage.setItem('theme', v) : localStorage.removeItem('theme'); } catch {} }
  };
  const mq = matchMedia('(prefers-color-scheme: dark)');
  const effective = () => root.dataset.theme || (mq.matches ? 'dark' : 'light');
  const syncMeta = () => {
    const m = document.querySelector('meta[name="theme-color"]:not([media])');
    if (m) m.content = effective() === 'dark' ? '#0f0f0e' : '#f2f1ec';
  };
  document.querySelectorAll('[data-theme-toggle]').forEach(btn => {
    const label = () => btn.setAttribute('aria-label', `Switch to ${effective() === 'dark' ? 'light' : 'dark'} theme`);
    label();
    btn.addEventListener('click', () => {
      const next = effective() === 'dark' ? 'light' : 'dark';
      // if the choice matches the system, drop the override so the site follows the OS again
      if ((next === 'dark') === mq.matches) { delete root.dataset.theme; store.set(null); }
      else { root.dataset.theme = next; store.set(next); }
      label(); syncMeta();
    });
    mq.addEventListener?.('change', () => { label(); syncMeta(); });
  });
  syncMeta();

  /* ---- Berlin clock in the top bar ---- */
  const clock = document.querySelector('[data-clock]');
  if (clock) {
    const fmt = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Berlin', hour: '2-digit', minute: '2-digit', hour12: false });
    const tick = () => { clock.textContent = `Berlin ${fmt.format(new Date())}`; };
    tick(); setInterval(tick, 15000);
  }

  /* ---- year ---- */
  document.querySelectorAll('[data-year]').forEach(el => { el.textContent = new Date().getFullYear(); });

  /* ---- copy e-mail ---- */
  document.querySelectorAll('[data-copy]').forEach(btn => {
    btn.addEventListener('click', async () => {
      const text = btn.dataset.copy;
      try { await navigator.clipboard.writeText(text); }
      catch {
        const t = Object.assign(document.createElement('textarea'), { value: text });
        document.body.append(t); t.select(); document.execCommand('copy'); t.remove();
      }
      const prev = btn.textContent;
      btn.textContent = 'Copied'; btn.classList.add('done');
      setTimeout(() => { btn.textContent = prev; btn.classList.remove('done'); }, 1600);
    });
  });

  /* ---- active section in nav ---- */
  const links = [...document.querySelectorAll('.nav a[href^="#"]')];
  const targets = links.map(a => document.querySelector(a.getAttribute('href'))).filter(Boolean);
  if (targets.length && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (!e.isIntersecting) return;
        links.forEach(a => a.classList.toggle('on', a.getAttribute('href') === `#${e.target.id}`));
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    targets.forEach(t => io.observe(t));
  }

  /* ---- screenshot peek on project rows (fine pointers only) ---- */
  const fine = matchMedia('(hover: hover) and (pointer: fine)');
  const rows = document.querySelectorAll('[data-peek]');
  if (rows.length && fine.matches) {
    const peek = document.createElement('div');
    peek.className = 'peek'; peek.setAttribute('aria-hidden', 'true');
    const img = document.createElement('img'); img.alt = ''; peek.append(img);
    document.body.append(peek);
    rows.forEach(r => { const i = new Image(); i.src = r.dataset.peek; }); // warm cache
    let x = 0, y = 0, raf = 0, minX = 0;
    const place = () => {
      raf = 0;
      const w = peek.offsetWidth, h = peek.offsetHeight;
      // keep the preview clear of the description the visitor is reading
      const px = Math.min(Math.max(x + 28, minX), innerWidth - w - 16);
      const py = Math.max(16, Math.min(y - h / 2, innerHeight - h - 16));
      peek.style.transform = `translate3d(${px}px,${py}px,0)`;
    };
    rows.forEach(r => {
      r.addEventListener('mouseenter', () => {
        img.src = r.dataset.peek; peek.classList.add('on');
        const t = r.querySelector('.t'); minX = t ? t.getBoundingClientRect().right + 24 : 0;
      });
      r.addEventListener('mouseleave', () => peek.classList.remove('on'));
      r.addEventListener('mousemove', e => { x = e.clientX; y = e.clientY; if (!raf) raf = requestAnimationFrame(place); });
    });
  }
})();
