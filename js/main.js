/* ISA Group — maquette de proposition de refonte (SIVA Technology) */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  /* barre de progression */
  const bar = $('#progress');
  const onScroll = () => {
    const h = document.documentElement;
    bar.style.width = (h.scrollTop / (h.scrollHeight - h.clientHeight) * 100) + '%';
  };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  /* menu mobile */
  const burger = $('.burger'), menu = $('nav.menu');
  burger && burger.addEventListener('click', () => menu.classList.toggle('open'));

  /* apparition au défilement */
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .12 });
  $$('.rv').forEach(el => io.observe(el));
  if (location.hash === '#all') $$('.rv').forEach(el => el.classList.add('in'));

  /* compteurs */
  const cio = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return; cio.unobserve(e.target);
    const to = +e.target.dataset.to, dur = 1600, t0 = performance.now(), plain = e.target.dataset.plain;
    const tick = t => { const p = Math.min((t - t0) / dur, 1), v = Math.round(to * (1 - Math.pow(1 - p, 4))); e.target.firstChild.nodeValue = plain ? v : v.toLocaleString('fr-FR'); if (p < 1) requestAnimationFrame(tick); };
    requestAnimationFrame(tick);
  }), { threshold: .6 });
  $$('[data-to]').forEach(el => cio.observe(el));

  /* hero : lettres animées */
  $$('.hero h1').forEach(h => {
    const walk = n => [...n.childNodes].forEach(c => {
      if (c.nodeType === 3) {
        const f = document.createDocumentFragment();
        c.textContent.split(/(\s+)/).forEach(w => { if (/^\s+$/.test(w) || !w) { f.append(' '); return; } const s = document.createElement('span'); s.className = 'w'; s.textContent = w; s.style.animationDelay = (.15 + i++ * .09) + 's'; f.append(s); });
        c.replaceWith(f);
      } else if (c.nodeType === 1) walk(c);
    });
    let i = 0; walk(h);
  });

  /* hero : particules (graines / pollen) */
  const cv = $('.hero canvas');
  if (cv) {
    const ctx = cv.getContext('2d'); let W, H, P = [], mx = -999, my = -999;
    const size = () => { W = cv.width = cv.offsetWidth; H = cv.height = cv.offsetHeight; P = Array.from({ length: Math.round(W * H / 14000) }, () => ({ x: Math.random() * W, y: Math.random() * H, r: Math.random() * 2.2 + .6, v: Math.random() * .45 + .12, a: Math.random() * 6.28 })); };
    size(); addEventListener('resize', size);
    cv.parentNode.addEventListener('mousemove', e => { const b = cv.getBoundingClientRect(); mx = e.clientX - b.left; my = e.clientY - b.top; const sp = $('.spot'); if (sp) { sp.style.left = mx + 'px'; sp.style.top = my + 'px'; } });
    const loop = () => {
      ctx.clearRect(0, 0, W, H);
      P.forEach(p => {
        p.y -= p.v; p.a += .012; p.x += Math.sin(p.a) * .35;
        if (p.y < -10) { p.y = H + 10; p.x = Math.random() * W; }
        const d = Math.hypot(p.x - mx, p.y - my);
        if (d < 130) { p.x += (p.x - mx) / d * 1.6; p.y += (p.y - my) / d * 1.6; }
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.28);
        ctx.fillStyle = d < 130 ? 'rgba(181,220,27,.95)' : 'rgba(190,240,210,.45)'; ctx.fill();
      });
      requestAnimationFrame(loop);
    };
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) loop();
  }

  /* inclinaison 3D des cartes filiales */
  $$('.fcard').forEach(c => {
    c.addEventListener('mousemove', e => {
      const b = c.getBoundingClientRect(), x = (e.clientX - b.left) / b.width, y = (e.clientY - b.top) / b.height;
      c.style.setProperty('--tilt-y', ((x - .5) * 10) + 'deg'); c.style.setProperty('--tilt-x', ((.5 - y) * 10) + 'deg');
      c.style.setProperty('--mx', x * 100 + '%'); c.style.setProperty('--my', y * 100 + '%');
    });
    c.addEventListener('mouseleave', () => { c.style.setProperty('--tilt-x', '0deg'); c.style.setProperty('--tilt-y', '0deg'); });
  });

  /* carte de Madagascar (contour stylisé + régions d'intervention) */
  const OUT = [[49.25,-11.95],[49.75,-12.9],[50.05,-14.2],[50.4,-15.4],[49.95,-16.9],[49.6,-17.6],[49.4,-18.2],[49.05,-19.4],[48.55,-20.7],[48.3,-21.6],[47.9,-22.6],[47.5,-23.8],[47.0,-24.9],[46.2,-25.3],[45.2,-25.6],[44.4,-25.2],[43.8,-24.4],[43.5,-23.3],[43.3,-22.0],[43.5,-21.2],[44.3,-20.3],[44.2,-19.0],[44.0,-17.6],[44.5,-16.6],[45.4,-15.9],[46.2,-15.6],[47.1,-15.4],[47.9,-14.3],[48.0,-13.5],[48.6,-13.3],[48.95,-12.5]];
  const REG = [
    ['Analamanga', 47.52, -18.91, 1], ['Itasy', 46.9, -19.0, 1], ['Bongolava', 46.05, -18.77, 1],
    ['Anosy', 46.98, -25.0, 0], ['Androy', 46.09, -25.17, 0], ['Atsimo Andrefana', 43.68, -23.35, 0], ['DIANA', 49.29, -12.28, 0],
    ['Vatovavy', 48.34, -21.23, 0], ['Fitovinany', 48.0, -22.15, 0], ['Atsimo Atsinanana', 47.83, -22.82, 0], ['Menabe', 44.3, -20.28, 0], ['Melaky', 44.02, -18.07, 0]
  ];
  const S = 52, px = lo => (lo - 42.9) * S, py = la => (-11.7 - la) * S;
  const smooth = pts => {
    const n = pts.length; let d = `M${pts[0][0].toFixed(1)},${pts[0][1].toFixed(1)}`;
    for (let i = 0; i < n; i++) {
      const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
      const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6], c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
      d += `C${c1[0].toFixed(1)},${c1[1].toFixed(1)} ${c2[0].toFixed(1)},${c2[1].toFixed(1)} ${p2[0].toFixed(1)},${p2[1].toFixed(1)}`;
    }
    return d + 'Z';
  };
  $$('[data-mada]').forEach(box => {
    const path = smooth(OUT.map(([lo, la]) => [px(lo), py(la)]));
    let g = ''; for (let i = 1; i < 8; i++) g += `<line class="grid" x1="${i * 50}" y1="0" x2="${i * 50}" y2="760"/>`; for (let i = 1; i < 16; i++) g += `<line class="grid" x1="0" y1="${i * 50}" x2="400" y2="${i * 50}"/>`;
    const dots = REG.map(([n, lo, la, perm], k) => `<g class="rg" data-n="${n}"><circle class="pulse" cx="${px(lo)}" cy="${py(la)}" r="${perm ? 9 : 6}" style="animation-delay:${(k * .35).toFixed(2)}s"/><circle class="dot ${perm ? '' : 'sm'}" cx="${px(lo)}" cy="${py(la)}" r="${perm ? 6 : 4}"/><title>${n}</title></g>`).join('');
    box.innerHTML = `<svg viewBox="-20 -30 440 780" role="img" aria-label="Carte stylisée de Madagascar et des régions d'intervention d'ISA Group"><defs><linearGradient id="lg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2a7d5f"/><stop offset="1" stop-color="#0f3d33"/></linearGradient></defs>${g}<path class="land" d="${path}"/>${dots}</svg>${box.dataset.ring ? '<svg class="ring" viewBox="0 0 400 400"><defs><path id="circ" d="M200,200 m-185,0 a185,185 0 1,1 370,0 a185,185 0 1,1 -370,0"/></defs><text><textPath href="#circ">MIARAKA • MAHOMBY • MAHARITRA • MIARAKA • MAHOMBY • MAHARITRA •</textPath></text></svg>' : ''}`;
  });
  $$('.tag[data-n]').forEach(t => {
    const on = v => $$('.rg').forEach(g => { if (g.dataset.n === t.dataset.n) g.style.transform = v ? 'scale(1.9)' : '', g.style.transformBox = 'fill-box', g.style.transformOrigin = 'center'; });
    t.addEventListener('mouseenter', () => { t.classList.add('hl'); on(true); }); t.addEventListener('mouseleave', () => { t.classList.remove('hl'); on(false); });
  });

  /* filtres projets */
  const fb = $$('.filters button');
  fb.forEach(b => b.addEventListener('click', () => {
    fb.forEach(x => x.classList.remove('on')); b.classList.add('on');
    $$('.pj').forEach(p => p.classList.toggle('hide', b.dataset.f !== 'all' && !p.dataset.p.split(' ').includes(b.dataset.f)));
  }));

  /* formulaire de contact orienté filiale */
  const form = $('#cform');
  if (form) {
    form.addEventListener('change', e => { if (e.target.name === 'dest') form.style.setProperty('--c', e.target.dataset.c); });
    form.addEventListener('submit', e => {
      e.preventDefault();
      const d = new FormData(form).get('dest') || 'ISA Group';
      const ok = $('.ok', form); ok.style.display = 'block';
      const en = document.documentElement.lang === 'en'; ok.innerHTML = en ? `Thank you! <span style="font-weight:500">In the production version, this message is automatically routed to the <b>${d}</b> team and a confirmation is sent to the visitor. (Mock-up: nothing is actually sent.)</span>` : `Merci ! <span style="font-weight:500">Dans la version en production, ce message est routé automatiquement vers l'équipe <b>${d}</b> et une confirmation est envoyée au visiteur. (Maquette : aucun envoi réel.)</span>`;
      form.reset();
    });
  }

})();

/* ===== v2 : newsletter, fenêtres animées, collines, filtres, cookies ===== */
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const en = document.documentElement.lang === 'en', T = (fr, e) => en ? e : fr;
  const ROOT = document.body.dataset.root || '';
  const store = { get: k => { try { return localStorage.getItem('isa_' + k); } catch (e) { return null; } }, set: (k, v) => { try { localStorage.setItem('isa_' + k, v); } catch (e) {} },
    ses: { get: k => { try { return sessionStorage.getItem('isa_' + k); } catch (e) { return null; } }, set: (k, v) => { try { sessionStorage.setItem('isa_' + k, v); } catch (e) {} } } };

  /* notifications discrètes */
  window.isaToast = msg => {
    const box = $('.toasts'); if (!box) return;
    const t = document.createElement('div'); t.className = 'toast'; t.textContent = msg; box.append(t);
    setTimeout(() => { t.classList.add('out'); setTimeout(() => t.remove(), 400); }, 4200);
  };

  /* inscription à la lettre (démonstration : aucun envoi réel) */
  const subscribe = (email, from) => {
    const list = JSON.parse(store.get('newsletter') || '[]'); if (!list.includes(email)) list.push(email); store.set('newsletter', JSON.stringify(list)); store.set('nl_done', '1');
    window.isaToast(T('Merci ! Vous êtes inscrit(e) à la lettre d’ISA Group.', 'Thank you! You are subscribed to the ISA Group newsletter.') + (from === 'demo' ? '' : ''));
  };
  document.addEventListener('submit', e => {
    const f = e.target.closest('[data-nl]'); if (!f) return;
    e.preventDefault(); const inp = $('input', f); subscribe(inp.value.trim()); inp.value = '';
    const m = f.closest('.modal-bg'); if (m) closeModal();
  });

  /* fenêtres modales */
  const bg = $('.modal-bg');
  let lastFocus = null;
  const closeModal = () => { bg.hidden = true; bg.innerHTML = ''; document.body.style.overflow = ''; lastFocus && lastFocus.focus && lastFocus.focus(); };
  const openModal = html => { lastFocus = document.activeElement; bg.innerHTML = '<div class="modal" role="dialog" aria-modal="true"><button class="close" aria-label="' + T('Fermer', 'Close') + '">✕</button>' + html + '</div>'; bg.hidden = false; document.body.style.overflow = 'hidden'; $('.close', bg).focus(); };
  bg.addEventListener('click', e => { if (e.target === bg || e.target.closest('.close') || e.target.closest('[data-close]')) closeModal(); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && !bg.hidden) closeModal(); });
  const art = c => '<div class="top" style="background:' + c + '"><svg viewBox="0 0 800 160" preserveAspectRatio="xMidYMid slice"><path d="M0 110 C160 60 300 130 460 96 S700 60 800 100 V160 H0Z" fill="#fff" opacity=".18"/><path d="M0 130 C200 100 360 150 560 124 S740 110 800 128 V160 H0Z" fill="#000" opacity=".2"/><circle cx="660" cy="46" r="26" fill="#fff" opacity=".3"/></svg></div>';

  /* 1. accueil par profil de visiteur */
  const welcome = () => {
    if (store.get('welcome') || ($('.chat') && !$('.chat').hidden)) return; store.set('welcome', '1');
    const R = ROOT, L = [['🏛️', T('Bailleur / partenaire', 'Donor / partner'), 'a-propos.html'], ['🌾', T('Producteur / agriculteur', 'Producer / farmer'), 'filiales.html#profarm'], ['🎓', T('Jeune / étudiant', 'Young person / student'), 'filiales.html#isa-academy'], ['💼', T('Candidat(e)', 'Job seeker'), 'opportunites.html']];
    openModal(art('linear-gradient(120deg,#2fa84f,#0f8a7a)') + '<div class="in"><span class="eyebrow">' + T('Bienvenue', 'Welcome') + '</span><h2>' + T('Que cherchez-vous ?', 'What are you looking for?') + '</h2><p>' + T('Dites-nous qui vous êtes : nous vous menons droit à la bonne page.', 'Tell us who you are: we take you straight to the right page.') + '</p><div class="who">' + L.map(x => '<a href="' + x[2] + '"><span>' + x[0] + '</span>' + x[1] + '</a>').join('') + '</div><button class="later" data-close>' + T('J’explore seul(e)', 'I’ll browse on my own') + '</button></div>');
  };

  /* 2. rappel lettre d'information (temps, défilement ou intention de sortie) */
  let nlShown = false;
  const nlPop = () => {
    if (nlShown || store.get('nl_done') || store.get('nl_seen') || !bg.hidden) return; nlShown = true; store.set('nl_seen', '1');
    openModal(art('linear-gradient(120deg,#7a49c9,#1f4fb4)') + '<div class="in"><span class="eyebrow" style="color:var(--purple)">' + T("Lettre d'information", 'Newsletter') + '</span><h2>' + T('Restez au cœur de l’action', 'Stay at the heart of the action') + '</h2><p>' + T("Appels, recrutements, projets et événements d'ISA Group, une fois par mois.", 'ISA Group calls, jobs, projects and events, once a month.') + '</p><form class="nl" data-nl><input type="email" required placeholder="' + T('Votre e-mail', 'Your e-mail') + '" aria-label="E-mail"><button type="submit">' + T("S'abonner", 'Subscribe') + '</button></form><button class="later" data-close>' + T('Plus tard', 'Maybe later') + '</button></div>');
  };
  const scrollWatch = () => { if (scrollY / (document.documentElement.scrollHeight - innerHeight) > .6) { nlPop(); removeEventListener('scroll', scrollWatch); } };
  addEventListener('scroll', scrollWatch, { passive: true });
  document.addEventListener('mouseout', e => { if (e.clientY < 0 && !e.relatedTarget) setTimeout(nlPop, 200); });
  setTimeout(nlPop, 45000);

  /* orchestration : un seul pop-up à la fois, jamais à la première seconde */
  if (!/mentions|404/.test(location.pathname)) setTimeout(welcome, 6500);

  /* cookies */
  const ck = $('.cookie'); if (ck && !store.get('cookie')) { setTimeout(() => ck.hidden = false, 1800); $('button', ck).addEventListener('click', () => { store.set('cookie', '1'); ck.hidden = true; }); }

  /* parallaxe des collines */
  const hl = $$('.hills .hl'), hero = $('.hero');
  if (hl.length && hero && !matchMedia('(prefers-reduced-motion: reduce)').matches) hero.addEventListener('mousemove', e => {
    const x = (e.clientX / innerWidth - .5), y = (e.clientY / innerHeight - .5);
    hl.forEach(g => g.style.transform = 'translate(' + (x * -g.dataset.d * 1.2) + 'px,' + (y * -g.dataset.d * .5) + 'px)');
  });

  /* filtres opportunités */
  const of = $$('#ofil button');
  of.forEach(b => b.addEventListener('click', () => { of.forEach(x => x.classList.remove('on')); b.classList.add('on'); $$('.opp').forEach(o => o.classList.toggle('hide', b.dataset.f !== 'all' && o.dataset.k !== b.dataset.f)); }));

  /* contact : présélection de la filiale (?d=AKARO) */
  const d = new URLSearchParams(location.search).get('d');
  if (d) { const r = $$('input[name=dest]').find(x => x.value.toLowerCase() === d.toLowerCase()); if (r) { r.checked = true; r.dispatchEvent(new Event('change', { bubbles: true })); } }

  /* fermeture du menu mobile au clic */
  $$('nav.menu a').forEach(a => a.addEventListener('click', () => $('nav.menu').classList.remove('open')));
})();
