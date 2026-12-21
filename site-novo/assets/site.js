var ASSET_BASE = (document.currentScript && document.currentScript.src) ? document.currentScript.src.replace(/site\.js.*$/, '') : '/assets/';
/* Autz DS1 · Petróleo profundo · JS puro (sem dependências) */
(() => {
  const RM = window.matchMedia('(prefers-reduced-motion: reduce)');
  const FINE = window.matchMedia('(pointer: fine)');
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const easeOut = t => 1 - Math.pow(1 - t, 3);
  const easeInOut = t => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

  /* ---------- Entrada da página ---------- */
  requestAnimationFrame(() => document.documentElement.classList.add('is-loaded'));

  /* ---------- Header: estado de rolagem ---------- */
  const header = $('.site-header');
  const onScroll = () => header && header.classList.toggle('is-scrolled', window.scrollY > 24);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- Mega menu ---------- */
  const megaBtn = $('#mega-btn');
  const mega = $('#mega');
  if (megaBtn && mega) {
    let closeT;
    const setMega = open => {
      megaBtn.setAttribute('aria-expanded', String(open));
      mega.classList.toggle('is-open', open);
      if (open) header.classList.add('is-scrolled'); else onScroll();
    };
    megaBtn.addEventListener('click', () => setMega(megaBtn.getAttribute('aria-expanded') !== 'true'));
    if (FINE.matches) {
      const open = () => { clearTimeout(closeT); setMega(true); };
      const close = () => { closeT = setTimeout(() => setMega(false), 180); };
      megaBtn.addEventListener('mouseenter', open);
      megaBtn.addEventListener('mouseleave', close);
      mega.addEventListener('mouseenter', open);
      mega.addEventListener('mouseleave', close);
    }
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && megaBtn.getAttribute('aria-expanded') === 'true') { setMega(false); megaBtn.focus(); }
    });
    document.addEventListener('click', e => { if (!mega.contains(e.target) && e.target !== megaBtn && !megaBtn.contains(e.target)) setMega(false); });
  }

  /* ---------- Menu de celular ---------- */
  const burger = $('#burger');
  const mm = $('#mobile-menu');
  if (burger && mm) {
    const closeBtn = $('#mm-close');
    const focusables = () => $$('a, button, [tabindex]:not([tabindex="-1"])', mm).filter(el => !el.closest('.mm-sub:not(.is-open)'));
    const setMenu = open => {
      burger.setAttribute('aria-expanded', String(open));
      mm.classList.toggle('is-open', open);
      mm.setAttribute('aria-hidden', String(!open));
      document.body.classList.toggle('menu-open', open);
      if (open) setTimeout(() => (closeBtn || focusables()[0]).focus(), 60);
      else burger.focus();
    };
    burger.addEventListener('click', () => setMenu(true));
    closeBtn && closeBtn.addEventListener('click', () => setMenu(false));
    $$('a', mm).forEach(a => a.addEventListener('click', () => setMenu(false)));
    mm.addEventListener('keydown', e => {
      if (e.key === 'Escape') { setMenu(false); return; }
      if (e.key === 'Tab') { // prende o foco dentro do menu
        const f = focusables(); if (!f.length) return;
        const first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
    $$('.mm-item[aria-controls]', mm).forEach(btn => btn.addEventListener('click', () => {
      const open = btn.getAttribute('aria-expanded') !== 'true';
      btn.setAttribute('aria-expanded', String(open));
      document.getElementById(btn.getAttribute('aria-controls')).classList.toggle('is-open', open);
    }));
    window.addEventListener('resize', () => { if (window.innerWidth >= 1100 && mm.classList.contains('is-open')) setMenu(false); });
  }

  /* ---------- Reveal na rolagem ---------- */
  const io = new IntersectionObserver(entries => {
    entries.forEach(en => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
  }, { rootMargin: '0px 0px -10% 0px', threshold: 0.12 });
  $$('.reveal, [data-in]').forEach(el => io.observe(el));

  /* ---------- Count-up ---------- */
  const fmt = (v, dec) => v.toLocaleString('pt-BR', { minimumFractionDigits: dec, maximumFractionDigits: dec });
  const countIO = new IntersectionObserver(entries => {
    entries.forEach(en => {
      if (!en.isIntersecting) return;
      countIO.unobserve(en.target);
      runCount(en.target);
    });
  }, { threshold: 0.5 });
  function runCount(el) {
    const to = parseFloat(el.dataset.to), dec = parseInt(el.dataset.dec || '0', 10);
    if (RM.matches) { el.textContent = fmt(to, dec); return; }
    const dur = 1600, t0 = performance.now();
    const tick = now => {
      const p = clamp((now - t0) / dur, 0, 1);
      el.textContent = fmt(to * easeOut(p), dec);
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }
  $$('[data-count]').forEach(el => countIO.observe(el));

  /* ---------- Linha do método (preenche na rolagem) ---------- */
  const method = $('.method');
  if (method) {
    const steps = $$('.step', method);
    const update = () => {
      const r = method.getBoundingClientRect();
      const vh = window.innerHeight;
      // começa quando o topo chega a 75% da tela e termina quando o fim chega a 45%
      const p = clamp((vh * 0.75 - r.top) / (r.height + vh * 0.3), 0, 1);
      method.style.setProperty('--p', p.toFixed(3));
      steps.forEach((s, i) => s.classList.toggle('on', p >= (i / steps.length) + 0.02 || p >= 0.999));
    };
    let ticking = false;
    window.addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(() => { update(); ticking = false; }); } }, { passive: true });
    window.addEventListener('resize', update);
    update();
  }

  /* ---------- Demo de barra de rolagem ---------- */
  const sp = $('#demo-scroll');
  if (sp) {
    const upd = () => {
      const h = document.documentElement.scrollHeight - window.innerHeight;
      sp.style.setProperty('--sp', (window.scrollY / h).toFixed(3));
    };
    window.addEventListener('scroll', upd, { passive: true }); upd();
  }

  /* ---------- FAQ ---------- */
  $$('.faq-q[aria-expanded="false"]').forEach(q => { document.getElementById(q.getAttribute('aria-controls')).inert = true; });
  $$('.faq-q').forEach(q => q.addEventListener('click', () => {
    const open = q.getAttribute('aria-expanded') !== 'true';
    q.setAttribute('aria-expanded', String(open));
    const a = document.getElementById(q.getAttribute('aria-controls'));
    a.inert = !open;
  }));

  /* ---------- Carrossel ---------- */
  $$('[data-carousel]').forEach(root => {
    const track = $('.track', root), prev = $('[data-prev]', root), next = $('[data-next]', root), bar = $('.track-progress i', root);
    const step = () => { const c = track.children[0]; return c ? c.getBoundingClientRect().width + parseFloat(getComputedStyle(track).columnGap || 16) : 300; };
    prev.addEventListener('click', () => track.scrollBy({ left: -step(), behavior: RM.matches ? 'auto' : 'smooth' }));
    next.addEventListener('click', () => track.scrollBy({ left: step(), behavior: RM.matches ? 'auto' : 'smooth' }));
    const upd = () => {
      const max = track.scrollWidth - track.clientWidth;
      prev.disabled = track.scrollLeft <= 2; next.disabled = track.scrollLeft >= max - 2;
      const vis = track.clientWidth / track.scrollWidth;
      bar.style.width = (vis * 100) + '%';
      bar.style.transform = `translateX(${max > 0 ? (track.scrollLeft / max) * ((1 - vis) / vis) * 100 : 0}%)`;
    };
    track.addEventListener('scroll', upd, { passive: true }); window.addEventListener('resize', upd); upd();
  });

  /* ---------- Formulário ---------- */
  // Com data-endpoint: envia em JSON. Sem data-endpoint: não envia nada, avisa e oferece o WhatsApp.
  const form = $('#form-contato');
  if (form) {
    const rules = {
      nome: i => i.value.trim().length >= 2 || 'Conte pra gente o seu nome.',
      email: i => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(i.value) || 'Use um e-mail válido, de preferência o corporativo.',
      empresa: i => i.value.trim().length >= 2 || 'Qual é a empresa?',
      whats: i => i.value.replace(/\D/g, '').length >= 10 || 'Informe DDD e número.',
      aceite: i => i.checked || 'Precisamos do seu aceite para entrar em contato.',
    };
    const check = input => {
      const f = input.closest('.field'), res = rules[input.name](input), ok = res === true;
      f.classList.toggle('is-error', !ok); f.classList.toggle('is-ok', ok && input.type !== 'checkbox');
      $('.msg span', f).textContent = ok ? '' : res;
      input.setAttribute('aria-invalid', String(!ok));
      return ok;
    };
    const campos = $$('input[name]', form).filter(i => rules[i.name]);
    campos.forEach(i => i.addEventListener(i.type === 'checkbox' ? 'change' : 'blur', () => { if (i.type === 'checkbox' || i.value) check(i); }));
    const wa = form.elements.whats;
    wa.addEventListener('input', () => { // máscara (16) 99999-9999
      const d = wa.value.replace(/\D/g, '').slice(0, 11);
      wa.value = d.length > 6 ? `(${d.slice(0, 2)}) ${d.slice(2, d.length - 4)}-${d.slice(-4)}` : d.length > 2 ? `(${d.slice(0, 2)}) ${d.slice(2)}` : d;
    });
    const mostra = (alvo, texto) => {
      $$('.form-ok, .form-aviso', form).forEach(x => x.classList.toggle('show', x === alvo));
      if (texto) $('p', alvo).textContent = texto;
      alvo.focus();
    };
    const paraWhats = () => {
      const setor = $('input[name="setor"]:checked', form).dataset.nome;
      const t = `Olá, sou ${form.elements.nome.value.trim()}, da ${form.elements.empresa.value.trim()}. Quero falar com um consultor. Setor: ${setor}. ${form.elements.mensagem.value.trim()}`.trim();
      $('.form-aviso a', form).href = form.dataset.whatsapp + '?text=' + encodeURIComponent(t);
    };
    form.addEventListener('submit', async e => {
      e.preventDefault();
      if (!campos.map(check).every(Boolean)) { $('[aria-invalid="true"]', form).focus(); return; }
      paraWhats();
      const ok = $('.form-ok', form), aviso = $('.form-aviso', form), url = form.dataset.endpoint;
      if (!url) { mostra(aviso); return; }
      const btn = $('button[type="submit"]', form); btn.classList.add('is-loading'); btn.disabled = true;
      try {
        const corpo = { ...Object.fromEntries(new FormData(form)), aceite: true, pagina: location.pathname, origem: location.search, referencia: document.referrer };
        const r = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(corpo) });
        if (!r.ok) throw new Error(r.status);
        form.reset(); $$('.is-ok', form).forEach(x => x.classList.remove('is-ok')); mostra(ok);
      } catch { mostra(aviso, 'Não conseguimos enviar agora. Tente de novo ou continue pelo WhatsApp.'); }
      finally { btn.classList.remove('is-loading'); btn.disabled = false; }
    });
  }

  /* ---------- Replays de movimento ---------- */
  $$('.replay').forEach(b => b.addEventListener('click', () => {
    const card = b.closest('.m-card'); card.classList.remove('play'); void card.offsetWidth; card.classList.add('play');
    const c = $('[data-demo-count]', card); if (c) runCount(c);
  }));
  const playIO = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('play'); const c = $('[data-demo-count]', e.target); c && runCount(c); playIO.unobserve(e.target); } }), { threshold: 0.4 });
  $$('.m-card').forEach(c => playIO.observe(c));

  /* ---------- Valores tipográficos ao vivo ---------- */
  const liveType = () => {
    $$('[data-live]').forEach(el => {
      const target = document.querySelector(el.dataset.live);
      if (target) el.textContent = 'agora ' + Math.round(parseFloat(getComputedStyle(target).fontSize)) + 'px';
    });
    const vw = $('#vw-now'); if (vw) vw.textContent = window.innerWidth + ' px de largura agora';
  };
  window.addEventListener('resize', liveType); liveType();

  /* ---------- Botão magnético (só desktop) ---------- */
  if (FINE.matches && !RM.matches) {
    $$('[data-magnetic]').forEach(btn => {
      btn.addEventListener('pointermove', e => {
        const r = btn.getBoundingClientRect();
        const x = (e.clientX - r.left - r.width / 2) * 0.18, y = (e.clientY - r.top - r.height / 2) * 0.28;
        btn.style.transform = `translate(${x}px, ${y}px)`;
      });
      btn.addEventListener('pointerleave', () => { btn.style.transform = ''; });
    });
  }

  /* =========================================================
     HERO: ilhas que se ligam ao núcleo (canvas 2D)
     ========================================================= */
  const ICONS = {
    crm: 'M16 19v-1.5a3.5 3.5 0 0 0-3.5-3.5h-5A3.5 3.5 0 0 0 4 17.5V19M10 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM20 19v-1.5a3.5 3.5 0 0 0-2.5-3.35M15.5 5.15a3 3 0 0 1 0 5.7',
    whats: 'M4 20l1.3-3.9A8 8 0 1 1 8 18.8L4 20zM9 9.5c0 3 2.5 5.5 5.5 5.5l1-1.5-2-1-1 .8a4 4 0 0 1-1.8-1.8l.8-1-1-2L9 9.5z',
    erp: 'M12 3l8 4.5v9L12 21l-8-4.5v-9L12 3zM4 7.5l8 4.5 8-4.5M12 12v9',
    mail: 'M3 6h18v12H3zM3 7l9 6 9-6',
    ia: 'M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3zM19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8L19 15z',
    sheet: 'M4 4h16v16H4zM4 10h16M4 15h16M10 4v16',
  };
  const ISLANDS = [
    { k: 'crm', label: 'CRM', a: -150 },
    { k: 'whats', label: 'WhatsApp', a: -90 },
    { k: 'erp', label: 'ERP', a: -30 },
    { k: 'ia', label: 'IA', a: 30 },
    { k: 'mail', label: 'E-mail', a: 90 },
    { k: 'sheet', label: 'Planilha', a: 150 },
  ];

  function network(canvas, opts) {
    const ctx = canvas.getContext('2d');
    const host = canvas.parentElement;
    let w = 0, h = 0, dpr = 1, mobile = false, raf = 0, running = false, t0 = performance.now();
    let mouse = { x: 0, y: 0, tx: 0, ty: 0, on: false };
    let dots = [];
    const paths = {};
    Object.keys(ICONS).forEach(k => { paths[k] = new Path2D(ICONS[k]); });
    const islands = ISLANDS.map((d, i) => ({ ...d, i, phase: Math.random() * Math.PI * 2, speed: 0.5 + Math.random() * 0.4, pulses: [], p: 0 }));

    function layout() {
      const r = host.getBoundingClientRect();
      w = Math.max(1, r.width); h = Math.max(1, r.height);
      mobile = w < 1100 || opts.compact;
      dpr = Math.min(window.devicePixelRatio || 1, mobile ? 1.5 : 2);
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = opts.compact ? 26 : mobile ? 22 : 56;
      dots = Array.from({ length: n }, () => ({ x: Math.random() * w, y: Math.random() * h, vx: (Math.random() - 0.5) * 0.12, vy: (Math.random() - 0.5) * 0.12, r: Math.random() * 1.2 + 0.4 }));
    }
    function core() {
      if (opts.compact) return { x: w * 0.5, y: h * 0.5 };
      return mobile ? { x: w * 0.5, y: h * 0.5 } : { x: w * 0.75, y: h * 0.5 };
    }
    function radius() {
      if (mobile) return { rx: Math.min(w * 0.36, 210), ry: Math.min(h * 0.32, 150) };
      return { rx: Math.min(w * 0.17, 270), ry: Math.min(h * 0.3, 250) };
    }
    const logo = new Image(); logo.onload = () => { if (RM.matches) frame(performance.now() + 99999); }; logo.src = ASSET_BASE + 'autz-logo-branco.png';
    function dot(x, y, r) { ctx.fillStyle = '#E9FF4A'; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); ctx.lineWidth = 1.5; ctx.strokeStyle = '#00272C'; ctx.stroke(); }
    function rr(x, y, ww, hh, r) { ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x, y, ww, hh, r) : ctx.rect(x, y, ww, hh); }

    function frame(now) {
      const t = (now - t0) / 1000;
      const still = RM.matches;
      ctx.clearRect(0, 0, w, h);
      mouse.x += (mouse.tx - mouse.x) * 0.06; mouse.y += (mouse.ty - mouse.y) * 0.06;
      const c = core(); const { rx, ry } = radius();
      const mx = mouse.on ? (mouse.x - w / 2) / w : 0, my = mouse.on ? (mouse.y - h / 2) / h : 0;

      // partículas de fundo (mapa de rede)
      ctx.lineWidth = 1;
      for (let i = 0; i < dots.length; i++) {
        const d = dots[i];
        if (!still) { d.x += d.vx; d.y += d.vy; if (d.x < 0 || d.x > w) d.vx *= -1; if (d.y < 0 || d.y > h) d.vy *= -1; }
        const px = d.x - mx * 14, py = d.y - my * 14;
        ctx.fillStyle = 'rgba(0,39,44,0.22)';
        ctx.beginPath(); ctx.arc(px, py, d.r, 0, Math.PI * 2); ctx.fill();
        for (let j = i + 1; j < dots.length; j++) {
          const e = dots[j]; const dx = d.x - e.x, dy = d.y - e.y; const dist = dx * dx + dy * dy;
          if (dist < 12000) { ctx.strokeStyle = `rgba(0,39,44,${0.07 * (1 - dist / 12000)})`; ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(e.x - mx * 14, e.y - my * 14); ctx.stroke(); }
        }
      }

      // órbitas do núcleo
      const cx = c.x + mx * 10, cy = c.y + my * 10;
      const allP = islands.reduce((s, isl) => s + isl.p, 0) / islands.length;
      ctx.strokeStyle = 'rgba(0,39,44,0.12)'; ctx.setLineDash([2, 6]);
      ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(cx, cy, rx * 0.55, ry * 0.55, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.setLineDash([]);

      // ilhas + ligações
      const nodeS = mobile ? 44 : 58;
      islands.forEach(isl => {
        const start = 0.9 + isl.i * 0.28, dur = 1.0;
        isl.p = still ? 1 : easeInOut(clamp((t - start) / dur, 0, 1));
        const ang = (isl.a * Math.PI) / 180;
        const bob = still ? 0 : Math.sin(t * isl.speed + isl.phase) * 6;
        const loose = 1 + (1 - isl.p) * 0.16; // solta antes de ligar, assenta ao ligar
        let x = cx + Math.cos(ang) * rx * loose + mx * 26 * (0.6 + isl.i * 0.1);
        let y = cy + Math.sin(ang) * ry * loose + bob + my * 22 * (0.6 + isl.i * 0.1);
        if (mouse.on && !still) { // leve repulsão do cursor
          const dx = x - mouse.x, dy = y - mouse.y, dd = Math.hypot(dx, dy) || 1;
          if (dd < 140) { const f = (1 - dd / 140) * 18; x += (dx / dd) * f; y += (dy / dd) * f; }
        }
        // linha base tracejada
        ctx.strokeStyle = 'rgba(0,39,44,0.18)'; ctx.setLineDash([3, 5]); ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(cx, cy); ctx.stroke(); ctx.setLineDash([]);
        // ligação petróleo crescendo
        if (isl.p > 0) {
          const ex = x + (cx - x) * isl.p, ey = y + (cy - y) * isl.p;
          ctx.strokeStyle = 'rgba(0,39,44,0.85)'; ctx.lineWidth = 1.6;
          ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(ex, ey); ctx.stroke();
          if (isl.p < 1) dot(ex, ey, 4);
        }
        // pulsos de dado (lime) viajando até o núcleo
        if (isl.p >= 1 && !still) {
          if (Math.random() < (mobile ? 0.006 : 0.012)) isl.pulses.push(0);
          isl.pulses = isl.pulses.filter(q => q < 1);
          isl.pulses.forEach((q, k) => {
            const qq = easeInOut(q);
            dot(x + (cx - x) * qq, y + (cy - y) * qq, 3.4);
            isl.pulses[k] = q + 0.012;
          });
        }
        // corpo da ilha (cartão branco)
        const s = nodeS, hs = s / 2;
        if (!mobile) { ctx.shadowColor = 'rgba(0,39,44,0.14)'; ctx.shadowBlur = 18; ctx.shadowOffsetY = 6; }
        ctx.fillStyle = '#ffffff'; rr(x - hs, y - hs, s, s, 14); ctx.fill();
        ctx.shadowColor = 'transparent'; ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
        ctx.lineWidth = 1.2; ctx.strokeStyle = isl.p >= 1 ? 'rgba(0,39,44,0.7)' : 'rgba(0,39,44,0.16)';
        rr(x - hs, y - hs, s, s, 14); ctx.stroke();
        ctx.save();
        const sc = (s * 0.44) / 24; ctx.translate(x - 12 * sc, y - 12 * sc); ctx.scale(sc, sc);
        ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.lineWidth = 1.7;
        ctx.strokeStyle = isl.p >= 1 ? '#00272C' : '#7a9fa8';
        ctx.stroke(paths[isl.k]);
        ctx.restore();
        if (isl.p >= 1) dot(x + hs - 2, y - hs + 2, 4.5); // selo "conectado"
        ctx.fillStyle = '#4a7078';
        ctx.font = `500 ${mobile ? 11 : 12}px Poppins, sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
        // rótulo do lado de fora (longe do núcleo), para a ligação nunca cruzar o texto
        const above = Math.sin(ang) < -0.7;
        ctx.fillText(isl.label, x, above ? y - hs - (mobile ? 8 : 10) : y + hs + (mobile ? 15 : 19));
      });

      // núcleo Autz (petróleo, logo branca com ponto lime)
      const pulse = still ? 0 : (Math.sin(t * 2) + 1) / 2;
      const R = mobile ? 34 : 48;
      if (allP > 0.99) {
        const g = ctx.createRadialGradient(cx, cy, R * 0.8, cx, cy, R * (2.4 + pulse * 0.5));
        g.addColorStop(0, 'rgba(233,255,74,0.55)'); g.addColorStop(1, 'rgba(233,255,74,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, R * 3.2, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = '#00272C'; ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#00272C'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(cx, cy, R + 7, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * allP); ctx.stroke();
      if (logo.complete && logo.naturalWidth) {
        const lw = R * 1.3, lh = lw * (logo.naturalHeight / logo.naturalWidth);
        ctx.drawImage(logo, cx - lw / 2, cy - lh / 2, lw, lh);
      }

      if (running && !still) raf = requestAnimationFrame(frame);
    }
    function start() { if (running) return; running = true; raf = requestAnimationFrame(frame); }
    function stop() { running = false; cancelAnimationFrame(raf); }
    layout();
    if (RM.matches) frame(performance.now() + 99999);
    const vis = new IntersectionObserver(es => es.forEach(e => (e.isIntersecting && !RM.matches ? start() : stop())));
    vis.observe(host);
    document.addEventListener('visibilitychange', () => (document.hidden ? stop() : (!RM.matches && start())));
    let rT; window.addEventListener('resize', () => { clearTimeout(rT); rT = setTimeout(() => { layout(); if (RM.matches) frame(performance.now() + 99999); }, 120); });
    if (FINE.matches && opts.mouse) {
      const zone = opts.mouseZone || host;
      zone.addEventListener('pointermove', e => { const r = canvas.getBoundingClientRect(); mouse.tx = e.clientX - r.left; mouse.ty = e.clientY - r.top; if (!mouse.on) { mouse.x = mouse.tx; mouse.y = mouse.ty; } mouse.on = true; });
      zone.addEventListener('pointerleave', () => { mouse.on = false; });
    }
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => RM.matches && frame(performance.now() + 99999));
    return { replay() { t0 = performance.now(); islands.forEach(i => (i.pulses = [])); if (RM.matches) frame(performance.now() + 99999); } };
  }

  const heroCanvas = $('#hero-canvas');
  if (heroCanvas) {
    const net = network(heroCanvas, { mouse: true, mouseZone: $('.hero') });
    const rp = $('#hero-replay'); rp && rp.addEventListener('click', () => net.replay());
  }

  /* Fundo "rede leve" (versão compacta para seções) */
  $$('[data-net-lite]').forEach(cv => {
    const ctx = cv.getContext('2d'); const host = cv.parentElement; let w, h, pts, raf, on = false;
    const size = () => { const r = host.getBoundingClientRect(); w = r.width; h = r.height; const d = Math.min(devicePixelRatio || 1, 1.5); cv.width = w * d; cv.height = h * d; ctx.setTransform(d, 0, 0, d, 0, 0); pts = Array.from({ length: Math.round(w * h / 9000) }, () => ({ x: Math.random() * w, y: Math.random() * h, vx: (Math.random() - .5) * .25, vy: (Math.random() - .5) * .25 })); };
    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      pts.forEach((p, i) => {
        if (!RM.matches) { p.x += p.vx; p.y += p.vy; if (p.x < 0 || p.x > w) p.vx *= -1; if (p.y < 0 || p.y > h) p.vy *= -1; }
        for (let j = i + 1; j < pts.length; j++) { const q = pts[j]; const d = Math.hypot(p.x - q.x, p.y - q.y); if (d < 90) { ctx.strokeStyle = i % 7 === 0 ? `rgba(0,39,44,${.5 * (1 - d / 90)})` : `rgba(0,39,44,${.14 * (1 - d / 90)})`; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke(); } }
        ctx.fillStyle = i % 7 === 0 ? '#E9FF4A' : 'rgba(0,39,44,.35)'; ctx.beginPath(); ctx.arc(p.x, p.y, i % 7 === 0 ? 3.5 : 1.4, 0, 7); ctx.fill(); if (i % 7 === 0) { ctx.strokeStyle = '#00272C'; ctx.lineWidth = 1.2; ctx.stroke(); ctx.lineWidth = 1; }
      });
      if (on && !RM.matches) raf = requestAnimationFrame(draw);
    };
    size(); draw();
    new IntersectionObserver(es => es.forEach(e => { on = e.isIntersecting; cancelAnimationFrame(raf); if (on) draw(); })).observe(host);
    window.addEventListener('resize', () => { size(); draw(); });
  });
})();
