/* Autz DS2: interações em JS puro. */
(function () {
  "use strict";
  var doc = document.documentElement;
  var mqReduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  var reduced = function () { return mqReduce.matches || doc.classList.contains("rm"); };
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* Entrada do hero */
  requestAnimationFrame(function () {
    requestAnimationFrame(function () { document.body.classList.add("is-ready"); });
  });

  /* Navbar: estado sólido na rolagem */
  var nav = $(".nav");
  var onScroll = function () { nav.classList.toggle("is-scrolled", window.scrollY > 24); };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* Mega menu */
  var megaBtn = $("#mega-btn");
  var mega = $("#mega");
  var hoverTimer;
  function setMega(open) {
    megaBtn.setAttribute("aria-expanded", String(open));
    mega.classList.toggle("is-open", open);
  }
  var hoverOpenedAt = 0;
  megaBtn.addEventListener("click", function () {
    var isOpen = megaBtn.getAttribute("aria-expanded") === "true";
    if (isOpen && Date.now() - hoverOpenedAt < 500) return; /* acabou de abrir pelo hover: o clique confirma */
    setMega(!isOpen);
  });
  var fine = window.matchMedia("(hover: hover) and (pointer: fine)");
  [megaBtn, mega].forEach(function (el) {
    el.addEventListener("mouseenter", function () { if (fine.matches) { clearTimeout(hoverTimer); if (megaBtn.getAttribute("aria-expanded") !== "true") hoverOpenedAt = Date.now(); setMega(true); } });
    el.addEventListener("mouseleave", function () { if (fine.matches) { hoverTimer = setTimeout(function () { setMega(false); }, 180); } });
  });
  document.addEventListener("click", function (e) {
    if (!mega.contains(e.target) && !megaBtn.contains(e.target)) setMega(false);
  });

  /* Menu do celular */
  var menuBtn = $("#menu-btn");
  var mm = $("#mobile-menu");
  function setMenu(open) {
    menuBtn.setAttribute("aria-expanded", String(open));
    menuBtn.setAttribute("aria-label", open ? "Fechar menu" : "Abrir menu");
    mm.classList.toggle("is-open", open);
    mm.toggleAttribute("inert", !open);
    document.body.classList.toggle("menu-open", open);
    if (open) { var f = mm.querySelector("a, button"); if (f) setTimeout(function () { f.focus(); }, 60); }
  }
  mm.setAttribute("inert", "");
  menuBtn.addEventListener("click", function () { setMenu(menuBtn.getAttribute("aria-expanded") !== "true"); });
  $$("a", mm).forEach(function (a) { a.addEventListener("click", function () { setMenu(false); }); });
  $$(".mm-acc", mm).forEach(function (b) {
    b.addEventListener("click", function () {
      var open = b.getAttribute("aria-expanded") !== "true";
      b.setAttribute("aria-expanded", String(open));
      var p = document.getElementById(b.getAttribute("aria-controls"));
      p.classList.toggle("is-open", open);
      p.toggleAttribute("inert", !open);
    });
  });
  window.matchMedia("(min-width: 1024px)").addEventListener("change", function (e) { if (e.matches) setMenu(false); });

  /* Esc fecha menus */
  document.addEventListener("keydown", function (e) {
    if (e.key !== "Escape") return;
    if (mm.classList.contains("is-open")) { setMenu(false); menuBtn.focus(); }
    if (mega.classList.contains("is-open")) { setMega(false); megaBtn.focus(); }
  });

  /* Seletor de idioma (demonstração) */
  $$(".lang").forEach(function (g) {
    $$("a", g).forEach(function (a) {
      a.addEventListener("click", function (e) {
        e.preventDefault();
        var code = a.textContent.trim();
        $$(".lang a").forEach(function (x) { x.setAttribute("aria-current", String(x.textContent.trim() === code)); });
      });
    });
  });

  /* Revelação na rolagem */
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (en.isIntersecting) { en.target.classList.add("is-in"); io.unobserve(en.target); }
    });
  }, { rootMargin: "0px 0px -8% 0px", threshold: 0.12 });
  $$("[data-reveal]").forEach(function (el) { io.observe(el); });
  $$(".mock").forEach(function (el) { io.observe(el); });

  /* Count-up */
  var fmt = function (v, dec) { return v.toLocaleString("pt-BR", { minimumFractionDigits: dec, maximumFractionDigits: dec }); };
  function countUp(el) {
    var to = parseFloat(el.dataset.to), dec = parseInt(el.dataset.dec || "0", 10);
    var pre = el.dataset.prefix || "", suf = el.dataset.suffix || "";
    var out = el.querySelector(".v");
    if (reduced()) { out.textContent = pre + fmt(to, dec) + suf; return; }
    var dur = 1600, t0 = null;
    function step(t) {
      if (!t0) t0 = t;
      var p = Math.min(1, (t - t0) / dur);
      var e = 1 - Math.pow(1 - p, 4); /* easeOutQuart */
      out.textContent = pre + fmt(to * e, dec) + suf;
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  var cio = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) { if (en.isIntersecting) { countUp(en.target); cio.unobserve(en.target); } });
  }, { threshold: 0.5 });
  $$("[data-count]").forEach(function (el) { cio.observe(el); });

  /* Linha do método: preenche com a rolagem */
  var method = $("#method");
  var steps = $$(".m-step", method);
  var ticking = false;
  function updateMethod() {
    ticking = false;
    var r = method.getBoundingClientRect();
    var vh = window.innerHeight;
    var start = vh * 0.8, end = vh * 0.35;
    var p = (start - r.top) / (r.height + start - end);
    p = Math.max(0, Math.min(1, p * 1.15));
    method.style.setProperty("--p", p.toFixed(3));
    steps.forEach(function (s, i) { s.classList.toggle("is-done", p >= i / (steps.length - 1) - 0.02 || p >= 0.999); });
  }
  window.addEventListener("scroll", function () { if (!ticking) { ticking = true; requestAnimationFrame(updateMethod); } }, { passive: true });
  window.addEventListener("resize", updateMethod);
  updateMethod();

  /* FAQ */
  $$(".faq-item").forEach(function (item) {
    var q = $(".faq-q", item), a = $(".faq-a", item);
    if (!item.classList.contains("is-open")) a.setAttribute("inert", "");
    q.addEventListener("click", function () {
      var open = q.getAttribute("aria-expanded") !== "true";
      q.setAttribute("aria-expanded", String(open));
      item.classList.toggle("is-open", open);
      a.toggleAttribute("inert", !open);
    });
  });

  /* Carrossel de insights */
  $$("[data-carousel]").forEach(function (wrap) {
    var track = $(".carousel", wrap);
    var prev = $("[data-prev]", wrap), next = $("[data-next]", wrap);
    var dots = $$(".car-dots i", wrap);
    var cards = $$(".ins", track);
    function stepW() { return cards[0].getBoundingClientRect().width + 16; }
    function update() {
      var max = track.scrollWidth - track.clientWidth - 2;
      prev.disabled = track.scrollLeft <= 2;
      next.disabled = track.scrollLeft >= max;
      var idx = Math.round(track.scrollLeft / stepW());
      if (track.scrollLeft >= max) idx = cards.length - 1;
      dots.forEach(function (d, i) { d.classList.toggle("on", i === idx); });
    }
    prev.addEventListener("click", function () { track.scrollBy({ left: -stepW(), behavior: reduced() ? "auto" : "smooth" }); });
    next.addEventListener("click", function () { track.scrollBy({ left: stepW(), behavior: reduced() ? "auto" : "smooth" }); });
    track.addEventListener("scroll", function () { requestAnimationFrame(update); }, { passive: true });
    window.addEventListener("resize", update);
    update();
  });

  /* Formulário (demonstração, sem envio) */
  var form = $("#demo-form");
  if (form) {
    var rules = {
      nome: function (v) { return v.trim().length >= 2 || "Informe seu nome."; },
      email: function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) || "Use um e-mail válido, ex.: nome@empresa.com.br"; },
      whats: function (v) { return v.replace(/\D/g, "").length >= 10 || "Informe DDD e número."; },
      setor: function (v) { return !!v || "Escolha um setor."; }
    };
    function check(input) {
      var rule = rules[input.name]; if (!rule) return true;
      var res = rule(input.value), field = input.closest(".field"), hint = $(".hint", field);
      if (!hint.dataset.base) hint.dataset.base = hint.textContent;
      var ok = res === true;
      field.classList.toggle("is-error", !ok);
      field.classList.toggle("is-ok", ok && input.tagName === "INPUT");
      input.setAttribute("aria-invalid", String(!ok));
      hint.textContent = ok ? hint.dataset.base : res;
      return ok;
    }
    $$("input, select", form).forEach(function (i) {
      i.addEventListener("blur", function () { if (i.value) check(i); });
      i.addEventListener("input", function () { if (i.closest(".field") && i.closest(".field").classList.contains("is-error")) check(i); });
    });
    var whats = form.querySelector("[name=whats]");
    whats.addEventListener("input", function () {
      var d = whats.value.replace(/\D/g, "").slice(0, 11);
      var o = d;
      if (d.length > 2) o = "(" + d.slice(0, 2) + ") " + d.slice(2);
      if (d.length > 7) o = "(" + d.slice(0, 2) + ") " + d.slice(2, d.length - 4) + "-" + d.slice(-4);
      whats.value = o;
    });
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var all = $$("input[name], select[name]", form).map(check).every(Boolean);
      if (!all) { var bad = $(".is-error input, .is-error select", form); if (bad) bad.focus(); return; }
      var btn = $("button[type=submit]", form);
      btn.classList.add("is-loading");
      setTimeout(function () { btn.classList.remove("is-loading"); $(".form-ok", form).classList.add("show"); }, 1100);
    });
  }

  /* Tipografia: tamanho real agora */
  function typeLive() {
    $$("[data-live]").forEach(function (el) {
      var s = $(el.dataset.live);
      if (!s) return;
      var cs = getComputedStyle(s);
      el.textContent = "agora: " + Math.round(parseFloat(cs.fontSize)) + "px / " + (parseFloat(cs.lineHeight) / parseFloat(cs.fontSize)).toFixed(2);
    });
    var w = window.innerWidth;
    $$(".bp-scale div").forEach(function (d) {
      var min = parseInt(d.dataset.min, 10), max = parseInt(d.dataset.max || "99999", 10);
      d.classList.toggle("now", w >= min && w <= max);
    });
    var vw = $("#vw-now"); if (vw) vw.textContent = w + "px";
  }
  window.addEventListener("resize", typeLive);
  typeLive();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(typeLive);

  /* Vitrine de movimento: replay */
  $$("[data-replay]").forEach(function (b) {
    b.addEventListener("click", function () {
      var t = document.getElementById(b.dataset.replay);
      if (t.classList.contains("curve-group")) {
        $$(".curve-track", t).forEach(function (tr) {
          tr.classList.remove("go");
          void tr.offsetWidth;
          tr.classList.add("go");
        });
      } else {
        t.classList.remove("play"); void t.offsetWidth; t.classList.add("play");
      }
    });
  });
  var mio = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (!en.isIntersecting) return;
      var t = en.target;
      if (t.classList.contains("curve-group")) $$(".curve-track", t).forEach(function (tr) { tr.classList.add("go"); });
      else t.classList.add("play");
      mio.unobserve(t);
    });
  }, { threshold: 0.4 });
  $$(".curve-group, .enter-demo").forEach(function (el) { mio.observe(el); });

  /* Simular movimento reduzido */
  var rm = $("#rm-sim");
  if (rm) rm.addEventListener("change", function () { doc.classList.toggle("rm", rm.checked); });
})();
