/* Autz DS3: JS puro (sem dependências). IntersectionObserver + rAF. */
(function () {
  'use strict';
  var d = document, html = d.documentElement;
  var mqReduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  var finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  function reduced() { return mqReduce.matches || html.classList.contains('rm'); }
  function $(s, c) { return (c || d).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || d).querySelectorAll(s)); }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }

  /* ---------- Ícones (traço 1,5, grade 24) ---------- */
  var SV = 'viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"';
  var IC = {
    arr: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    left: '<path d="M19 12H5M11 6l-6 6 6 6"/>',
    right: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    /* Marketing: megafone com ondas */
    mkt: '<path d="M3.5 10v4a1 1 0 0 0 1 1H7l5.5 4.5v-15L7 9H4.5a1 1 0 0 0-1 1z"/><path d="M16 9a4 4 0 0 1 0 6"/><path d="M18.8 6.2a8 8 0 0 1 0 11.6"/>',
    /* Vendas: funil com seta de avanço */
    vendas: '<path d="M3.5 4.5h17l-6.5 7.5v6l-4 2v-8z"/><path d="M17 15.5l2.5-2.5 2 2"/>',
    /* Tecnologia: ilhas conectadas a um núcleo */
    tec: '<circle cx="12" cy="12" r="2.6"/><circle cx="4.5" cy="5" r="1.8"/><circle cx="19.5" cy="5" r="1.8"/><circle cx="12" cy="20.5" r="1.8"/><path d="M5.9 6.3l4.1 3.9M18.1 6.3L14 10.2M12 14.6v4.1"/>'
  };
  function svg(name, cls) { return '<svg class="' + (cls || '') + '" ' + SV + ' aria-hidden="true">' + IC[name] + '</svg>'; }
  $$('[data-i]').forEach(function (el) { var n = el.getAttribute('data-i'); el.outerHTML = svg(n, n === 'arr' || n === 'right' || n === 'left' ? 'arr' : ''); });

  /* ---------- Botões: texto que rola ---------- */
  $$('.btn .lbl').forEach(function (l) {
    var t = l.textContent;
    l.className = 'roll';
    l.innerHTML = '<span>' + t + '</span><span aria-hidden="true">' + t + '</span>';
  });

  /* ---------- Dados dos setores ---------- */
  var SETORES = [
    { k: 'mkt', n: '01', t: 'Marketing', f: 'Cliente pronto para comprar', e: ['Captação', 'Segmentação', 'Automação e e-mail', 'Nutrição'] },
    { k: 'vendas', n: '02', t: 'Vendas', f: 'Funil que não esquece negócio', e: ['CRM e cadência', 'Atendimento e WhatsApp', 'Agentes de IA no atendimento', 'Gestão do time'] },
    { k: 'tec', n: '03', t: 'Tecnologia', f: 'IA, dados e sistemas conversando', e: ['IA para Negócios', 'Integrações com ERP', 'Dados e dashboards'] }
  ];
  var sBox = $('[data-setores]');
  if (sBox) sBox.innerHTML = SETORES.map(function (s, i) {
    return '<a class="setor fade-up" style="--i:' + i + '" href="#"><div class="top"><span class="ico">' + svg(s.k) + '</span><span class="n">' + s.n + ' / 03</span></div>' +
      '<h3 class="t-h2">' + s.t + '</h3><p class="frase">' + s.f + '</p><ul>' + s.e.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul>' +
      '<span class="go" aria-hidden="true">' + svg('arr') + '</span></a>';
  }).join('');
  $$('[data-mega]').forEach(function (m) {
    m.innerHTML = SETORES.map(function (s) {
      return '<div class="mega-col"><h3><span class="ic">' + svg(s.k) + '</span>' + s.t + '</h3><p>' + s.f + '</p><ul>' +
        s.e.map(function (x) { return '<li><a href="#">' + x + '</a></li>'; }).join('') + '</ul></div>';
    }).join('') + '<div class="mega-cta"><b>Não sabe por onde começar?</b><p>Em 30 minutos você sai com um raio-x da operação e as três primeiras ações.</p><a class="btn btn-sm" href="#contato"><span class="roll"><span>Diagnosticar minha operação</span><span aria-hidden="true">Diagnosticar minha operação</span></span></a></div>';
  });
  var ms = $('[data-msol]');
  if (ms) ms.innerHTML = SETORES.map(function (s) { return '<b>' + s.t + '</b>' + s.e.map(function (x) { return '<a href="#">' + x + '</a>'; }).join(''); }).join('');

  /* ---------- Marquee ---------- */
  $$('[data-marquee]').forEach(function (t) {
    var items = t.getAttribute('data-marquee').split('|');
    var one = items.map(function (x) { return '<span>' + x + '</span>'; }).join('');
    var hid = items.map(function (x) { return '<span aria-hidden="true">' + x + '</span>'; }).join('');
    t.innerHTML = one + hid;
  });

  /* ---------- Tipografia ---------- */
  var TYPE = [
    ['Hero', 't-hero', '800 · -0,055 em · 0,92', [40, 74, 128], 'Inteligência,'],
    ['Display', 't-display', '800 · -0,055 em · 0,88', [57, 100, 170], 'Sem ilhas.'],
    ['H1', 't-h1', '800 · -0,045 em · 0,96', [40, 61, 88], 'Diagnóstico antes de proposta.'],
    ['H2', 't-h2', '700 · -0,035 em · 1,02', [32, 45, 64], 'Três setores. Uma operação.'],
    ['H3', 't-h3', '700 · -0,025 em · 1,1', [24, 31, 40], 'Sua empresa já tem as ferramentas. A gente faz elas venderem juntas.'],
    ['H4', 't-h4', '600 · -0,015 em · 1,22', [20, 23, 28], 'Onde a sua operação está perdendo vendas?'],
    ['H5', 't-h5', '600 · -0,005 em · 1,35', [17, 19, 20], 'Funil que não esquece negócio'],
    ['H6 / rótulo', 't-h6', '600 · +0,14 em · caixa alta · 1,4', [13, 13, 13], 'Consultoria de Marketing, Vendas e Tecnologia'],
    ['Introdução', 't-intro', '400 · 1,55', [18, 20, 22], 'Conectamos marketing, vendas e tecnologia, com estratégia, dados e inteligência artificial, para transformar o que a sua empresa já tem em uma operação comercial previsível.'],
    ['Corpo', 't-body', '400 · 1,65 · máx. 70 caracteres', [16, 17, 18], 'O marketing atrai o cliente num sistema. O vendedor negocia no WhatsApp. O pedido nasce no ERP. A diretoria pede o número numa planilha.'],
    ['Legenda', 't-cap', '500 · 1,5', [13, 13, 13], 'Dados Autz, 2026. Números de exemplo, a validar.']
  ];
  var tBox = $('[data-type]');
  if (tBox) tBox.innerHTML = TYPE.map(function (r) {
    return '<div class="type-row"><div class="meta"><b>' + r[0] + '</b><span class="spec">.' + r[1] + ' · ' + r[2] + '</span>' +
      '<table class="type-tbl"><tr><th>360</th><th>768</th><th>1440</th></tr><tr><td>' + r[3][0] + ' px</td><td>' + r[3][1] + ' px</td><td>' + r[3][2] + ' px</td></tr></table>' +
      '<span class="now" data-now="' + r[1] + '"></span></div><div class="sample ' + r[1] + '">' + r[4] + '</div></div>';
  }).join('');
  function updNow() {
    $$('[data-now]').forEach(function (n) {
      var s = n.parentNode.parentNode.querySelector('.sample');
      n.textContent = 'nesta tela: ' + Math.round(parseFloat(getComputedStyle(s).fontSize)) + ' px';
    });
  }

  /* ---------- Cores ---------- */
  var COLORS = [
    ['Fundos e superfícies', [
      ['Branco', '#ffffff', 'Fundo principal'], ['Cinza claro', '#F4F6F6', 'Fundo alternado, cards'], ['Petróleo', '#00272C', 'Faixa IA, CTA final'],
      ['Petróleo profundo', '#001e23', 'Rodapé'], ['Superfície escura', '#00323A', 'Cards no escuro'], ['Superfície elevada', '#003D47', 'Hover e bolhas no escuro']]],
    ['Texto', [
      ['Texto principal', '#00272C', 'Títulos e corpo no claro'], ['Texto secundário', '#4a7078', 'Apoio no claro'], ['Texto no escuro', '#ffffff', 'Títulos e corpo no escuro'], ['Secundário no escuro', '#7a9fa8', 'Apoio no escuro']]],
    ['Marca e destaque', [
      ['Lime', '#E9FF4A', 'Botão principal, ponto, linha'], ['Lime hover', '#D2E132', 'Pressionado / variação']]],
    ['Estados', [
      ['Erro', '#E8593C', 'Borda e ícone'], ['Sucesso', '#4ade80', 'Fundo suave e ícone'], ['Aviso', '#fbbf24', 'Fundo suave e ícone']]]
  ];
  function lum(h) { h = h.replace('#', ''); var c = [0, 2, 4].map(function (i) { var v = parseInt(h.substr(i, 2), 16) / 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }); return .2126 * c[0] + .7152 * c[1] + .0722 * c[2]; }
  function ratio(a, b) { var x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); }
  var cBox = $('[data-colors]');
  if (cBox) cBox.innerHTML = COLORS.map(function (g) {
    return '<div class="sw-group"><h3 class="t-h4">' + g[0] + '</h3><div class="sw-grid">' + g[1].map(function (c) {
      var fg = lum(c[1]) > .4 ? '#00272C' : '#fff';
      return '<button class="sw" type="button" data-hex="' + c[1] + '"><span class="chip" style="background:' + c[1] + ';color:' + fg + '">' + c[1].toUpperCase() + '</span><span class="info"><b>' + c[0] + '</b><code>' + c[1].toUpperCase() + '</code>' + c[2] + '</span></button>';
    }).join('') + '</div></div>';
  }).join('');
  var PAIRS = [['#00272C', '#ffffff', 'Título no branco'], ['#4a7078', '#ffffff', 'Apoio no branco'], ['#00272C', '#E9FF4A', 'Botão principal'], ['#4a7078', '#F4F6F6', 'Apoio no cinza'],
    ['#ffffff', '#00272C', 'Texto no petróleo'], ['#7a9fa8', '#00272C', 'Apoio no petróleo'], ['#E9FF4A', '#00272C', 'Destaque no petróleo'], ['#E9FF4A', '#ffffff', 'Proibido: lime como texto no claro']];
  var pBox = $('[data-pairs]');
  if (pBox) pBox.innerHTML = PAIRS.map(function (p) {
    var r = ratio(p[0], p[1]), ok = r >= 4.5 ? 'AA' : (r >= 3 ? 'AA grande' : 'reprovado');
    var bad = r < 3;
    return '<div class="pair" style="background:' + p[1] + ';color:' + p[0] + (bad ? ';outline:2px dashed #E8593C;outline-offset:-6px' : '') + '"><span class="t-h4">Aa ' + r.toFixed(1) + ':1</span><span style="font-size:13px;' + (bad ? 'color:#a8391f' : '') + '">' + p[2] + ' · ' + ok + '</span></div>';
  }).join('');
  $$('.sw').forEach(function (b) {
    b.addEventListener('click', function () {
      var hex = b.getAttribute('data-hex').toUpperCase();
      if (navigator.clipboard) navigator.clipboard.writeText(hex).catch(function () {});
      b.classList.add('copied'); setTimeout(function () { b.classList.remove('copied'); }, 1400);
    });
  });

  /* ---------- Insights ---------- */
  function cover(i) {
    var P = '#00272C', L = '#E9FF4A', G = 'rgba(0,39,44,.18)';
    var c = [
      '<rect width="400" height="300" fill="#F4F6F6"/>' + [[70, 80], [150, 210], [250, 70], [330, 190], [200, 140]].map(function (p, j) { return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="' + (j === 4 ? 26 : 14) + '" fill="' + (j === 4 ? L : '#fff') + '" stroke="' + P + '"/>'; }).join('') + '<path d="M84 86L176 132M164 204L190 164M236 80L210 120M318 186L224 148" stroke="' + P + '" stroke-dasharray="4 6"/>',
      '<rect width="400" height="300" fill="' + P + '"/><circle cx="300" cy="90" r="120" fill="none" stroke="rgba(122,159,168,.3)"/><circle cx="300" cy="90" r="70" fill="none" stroke="rgba(122,159,168,.3)"/><circle cx="300" cy="90" r="22" fill="' + L + '"/><path d="M40 240h180M40 210h120" stroke="#fff" stroke-width="2"/>',
      '<rect width="400" height="300" fill="#fff"/>' + [0, 1, 2, 3].map(function (j) { return '<rect x="' + (60 + j * 40) + '" y="' + (80 + j * 24) + '" width="210" height="40" rx="20" fill="' + (j === 3 ? L : '#F4F6F6') + '" stroke="' + P + '"/>'; }).join(''),
      '<rect width="400" height="300" fill="#F4F6F6"/><rect x="50" y="60" width="120" height="180" rx="10" fill="#fff" stroke="' + P + '"/><rect x="230" y="60" width="120" height="180" rx="10" fill="#fff" stroke="' + P + '"/><path d="M170 130h60M170 170h60" stroke="' + P + '" stroke-width="2"/><circle cx="200" cy="130" r="7" fill="' + L + '" stroke="' + P + '"/><circle cx="200" cy="170" r="7" fill="' + L + '" stroke="' + P + '"/>',
      '<rect width="400" height="300" fill="#fff"/><path d="M50 240h300" stroke="' + G + '"/>' + [60, 110, 90, 150, 130, 190].map(function (h, j) { return '<rect x="' + (64 + j * 48) + '" y="' + (240 - h) + '" width="28" height="' + h + '" fill="' + (j === 5 ? L : '#F4F6F6') + '" stroke="' + P + '"/>'; }).join('') + '<path d="M78 170L126 130L174 150L222 90L270 110L318 50" stroke="' + P + '" stroke-width="2" fill="none"/>'
    ];
    return '<svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' + c[i] + '</svg>';
  }
  var INS = [
    ['Artigo', 'Cada ferramenta sozinha é uma ilha: o custo invisível da operação desconectada', 'Onde o cliente se perde entre marketing, vendas e financeiro, e como medir isso.', '02 dez 2026'],
    ['IA para Negócios', 'IA na operação comercial: por onde começar sem desperdiçar licença', 'Três usos que pagam a conta no primeiro mês e o que evitar.', '28 nov 2026', true],
    ['Vendas', 'WhatsApp com fila, histórico e dono: o atendimento que vira venda', 'Do número pessoal do vendedor para um canal que a empresa enxerga.', '19 nov 2026'],
    ['Tecnologia', 'CRM e ERP na mesma língua: quando o pedido volta para o comercial', 'Integração que devolve cancelamento, pedido e faturamento para quem vende.', '11 nov 2026'],
    ['Dados', 'O painel que a diretoria abre toda segunda', 'Menos indicadores, mais decisão: como montar o dashboard que vira rotina.', '04 nov 2026']
  ];
  var iBox = $('[data-insights]');
  if (iBox) iBox.innerHTML = INS.map(function (x, i) {
    return '<a class="ins" href="#"><div class="cover">' + cover(i) + (x[4] ? '<span class="badge">Novo</span>' : '') + '</div><span class="cat">' + x[0] + '</span><h3><span>' + x[1] + '</span></h3><p>' + x[2] + '</p><time>' + x[3] + '</time></a>';
  }).join('');

  /* ---------- Ícones (seção 04) ---------- */
  var icBox = $('[data-icons]');
  if (icBox) icBox.innerHTML = SETORES.map(function (s) {
    return '<div class="icard"><div class="row-wrap" style="justify-content:space-between"><b class="t-h4">' + s.t + '</b><code class="spec">i-' + s.k + '</code></div>' +
      '<div class="sizes draw"><span style="width:24px">' + svg(s.k) + '</span><span style="width:32px">' + svg(s.k) + '</span><span style="width:48px">' + svg(s.k) + '</span>' +
      '<span class="ondark" style="width:48px">' + svg(s.k) + '</span><span class="onlime" style="width:56px">' + svg(s.k) + '</span></div>' +
      '<p class="muted" style="font-size:14px;margin:0">' + ({ mkt: 'Megafone com ondas: alcance e relacionamento.', vendas: 'Funil com seta de avanço: o negócio que anda.', tec: 'Ilhas ligadas a um núcleo: sistemas conversando.' })[s.k] + '</p></div>';
  }).join('');

  /* ---------- Tokens de movimento ---------- */
  var EASE = [
    ['--e-out', 'cubic-bezier(.16, 1, .3, 1)', 'Entradas, revelações, hover que pousa', '600 a 1100 ms'],
    ['--e-inout', 'cubic-bezier(.65, 0, .35, 1)', 'Preenchimentos, troca de estado, menu', '600 a 1200 ms'],
    ['--e-snap', 'cubic-bezier(.2, .8, .2, 1)', 'Microinterações: cor, borda, sublinhado', '160 a 280 ms'],
    ['--e-back', 'cubic-bezier(.34, 1.56, .64, 1)', 'Mola: badges, ícones, nós da linha', '600 a 700 ms']
  ];
  var eBox = $('[data-ease]');
  if (eBox) eBox.innerHTML = '<thead><tr><th>Curva</th><th>Valor</th><th>Uso</th><th>Duração</th><th>Ao vivo</th></tr></thead><tbody>' + EASE.map(function (e) {
    return '<tr><td><code>' + e[0] + '</code></td><td><code>' + e[1] + '</code></td><td>' + e[2] + '</td><td>' + e[3] + '</td><td><div class="ease-demo"><i style="--ef:' + e[1] + '"></i></div></td></tr>';
  }).join('') + '<tr><td><code>--d-fast</code></td><td><code>160ms</code></td><td>cor, borda</td><td></td><td></td></tr><tr><td><code>--d-base</code></td><td><code>280ms</code></td><td>hover, abrir mega menu</td><td></td><td></td></tr><tr><td><code>--d-slow</code></td><td><code>600ms</code></td><td>cards, acordeão</td><td></td><td></td></tr><tr><td><code>--d-reveal</code></td><td><code>1000ms</code></td><td>máscara e blur de entrada</td><td></td><td></td></tr></tbody>';

  /* ---------- Espaço ---------- */
  var spBox = $('[data-space]');
  if (spBox) spBox.innerHTML = [4, 8, 12, 16, 24, 32, 48, 64, 96, 128, 160].map(function (v, i) {
    return '<div><span class="spec">s-' + (i + 1) + ' · ' + v + '</span><i style="width:' + v * 2 + 'px"></i></div>';
  }).join('');

  /* ---------- Curvas de nível ---------- */
  var topo = $('[data-topo]');
  if (topo) {
    var out = '';
    [[120, 120], [290, 190]].forEach(function (c, k) {
      for (var r = 1; r <= 7; r++) {
        var pts = [], R = r * (k ? 18 : 22);
        for (var a = 0; a <= 360; a += 15) {
          var rad = a * Math.PI / 180, w = R * (1 + .12 * Math.sin(rad * 3 + r) + .06 * Math.cos(rad * 5 + k));
          pts.push((c[0] + Math.cos(rad) * w).toFixed(1) + ',' + (c[1] + Math.sin(rad) * w * .8).toFixed(1));
        }
        out += '<polyline points="' + pts.join(' ') + '"' + (r === 1 ? ' fill="#E9FF4A" stroke="#00272C"' : '') + '/>';
      }
    });
    topo.innerHTML = out;
  }

  /* ---------- Canvas: ilhas conectadas ---------- */
  function Islands(cv, opts) {
    var ctx = cv.getContext('2d'), W = 0, H = 0, dpr = 1, pts = [], run = false, last = 0, t0 = performance.now(), visible = true;
    var dark = opts.dark, labels = opts.labels;
    var col = dark ? { dot: 'rgba(122,159,168,.55)', line: 'rgba(122,159,168,', isl: '#00323A', islS: 'rgba(122,159,168,.5)', txt: '#ffffff', br: '#E9FF4A' }
                   : { dot: 'rgba(0,39,44,.35)', line: 'rgba(0,39,44,', isl: '#ffffff', islS: 'rgba(0,39,44,.35)', txt: '#00272C', br: '#00272C' };
    var ISL = ['CRM', 'WhatsApp', 'ERP', 'E-mail', 'IA', 'Planilha'];
    function size() {
      var r = cv.getBoundingClientRect(); dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = r.width; H = r.height; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var n = W < 768 ? opts.nMobile || 28 : opts.n || 70; pts = [];
      for (var i = 0; i < n; i++) pts.push({ x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - .5) * .25, vy: (Math.random() - .5) * .25 });
    }
    /* desktop: aglomerado à direita do título; celular/tablet: faixa leve embaixo, entre a credencial e o marquee */
    function core() { return W >= 1024 ? { x: W * .8, y: H * .34 } : { x: W * .5, y: H - (opts.bottom || 150) }; }
    function islands() {
      var c = core(), big = W >= 1024, R = big ? Math.min(W * .14, 200) : Math.min(W * .34, 150), ry = big ? 1 : .32;
      return ISL.map(function (l, i) { var a = -Math.PI / 2 + i * Math.PI * 2 / ISL.length + .3; return { l: l, x: c.x + Math.cos(a) * R * 1.25, y: c.y + Math.sin(a) * R * ry }; });
    }
    function eio(x) { return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; }
    function draw(now) {
      var t = (now - t0) / 1000; ctx.clearRect(0, 0, W, H);
      var i, j, p, q, dx, dy, dd, max = W < 768 ? 90 : 130;
      for (i = 0; i < pts.length; i++) {
        p = pts[i]; if (!reduced()) { p.x += p.vx; p.y += p.vy; }
        if (p.x < 0 || p.x > W) p.vx *= -1; if (p.y < 0 || p.y > H) p.vy *= -1;
      }
      for (i = 0; i < pts.length; i++) for (j = i + 1; j < pts.length; j++) {
        p = pts[i]; q = pts[j]; dx = p.x - q.x; dy = p.y - q.y; dd = Math.sqrt(dx * dx + dy * dy);
        if (dd < max) { ctx.strokeStyle = col.line + (.16 * (1 - dd / max)).toFixed(3) + ')'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke(); }
      }
      ctx.fillStyle = col.dot;
      for (i = 0; i < pts.length; i++) { ctx.beginPath(); ctx.arc(pts[i].x, pts[i].y, 1.6, 0, 6.283); ctx.fill(); }
      if (labels) {
        var c = core(), isl = islands(), showL = W >= 1024;
        isl.forEach(function (s, k) {
          var st = reduced() ? 1 : clamp((t - 1.2 - k * .35) / 1.1, 0, 1), e = eio(st);
          if (e > 0) {
            ctx.strokeStyle = '#E9FF4A'; ctx.lineWidth = dark ? 2 : 4; ctx.globalAlpha = dark ? 1 : .9;
            if (!dark) { ctx.strokeStyle = '#00272C'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(s.x, s.y); ctx.lineTo(s.x + (c.x - s.x) * e, s.y + (c.y - s.y) * e); ctx.stroke(); ctx.strokeStyle = '#E9FF4A'; ctx.lineWidth = 2; }
            ctx.beginPath(); ctx.moveTo(s.x, s.y); ctx.lineTo(s.x + (c.x - s.x) * e, s.y + (c.y - s.y) * e); ctx.stroke(); ctx.globalAlpha = 1;
            if (st === 1 && !reduced()) { /* pulso viajando */
              var ph = ((t * .45 + k * .17) % 1), pe = eio(ph);
              ctx.fillStyle = col.br; ctx.beginPath(); ctx.arc(s.x + (c.x - s.x) * pe, s.y + (c.y - s.y) * pe, 3, 0, 6.283); ctx.fill();
            }
          }
          var fl = reduced() ? 0 : Math.sin(t * .8 + k) * 3;
          ctx.fillStyle = col.isl; ctx.strokeStyle = col.islS; ctx.lineWidth = 1;
          if (showL) {
            ctx.font = '600 13px Poppins, sans-serif'; var tw = ctx.measureText(s.l).width + 28;
            ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(s.x - tw / 2, s.y - 17 + fl, tw, 34, 17); else ctx.rect(s.x - tw / 2, s.y - 17 + fl, tw, 34); ctx.fill(); ctx.stroke();
            ctx.fillStyle = col.txt; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(s.l, s.x, s.y + 1 + fl);
          } else { ctx.beginPath(); ctx.arc(s.x, s.y + fl, 6, 0, 6.283); ctx.fill(); ctx.stroke(); }
        });
        var pr = reduced() ? 0 : (Math.sin(t * 2) + 1) / 2;
        ctx.fillStyle = 'rgba(233,255,74,' + (.25 * (1 - pr)).toFixed(3) + ')'; ctx.beginPath(); ctx.arc(c.x, c.y, 16 + pr * 18, 0, 6.283); ctx.fill();
        ctx.fillStyle = '#E9FF4A'; ctx.strokeStyle = '#00272C'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(c.x, c.y, 15, 0, 6.283); ctx.fill(); if (!dark) ctx.stroke();
      }
    }
    function loop(now) {
      if (!run) return;
      var fps = W < 768 ? 30 : 60;
      if (now - last >= 1000 / fps - 2) { last = now; draw(now); }
      if (reduced()) { run = false; return; }
      requestAnimationFrame(loop);
    }
    function start() { if (run || !visible) return; run = true; requestAnimationFrame(loop); }
    size(); draw(performance.now());
    new IntersectionObserver(function (es) { visible = es[0].isIntersecting; if (visible) start(); else run = false; }).observe(cv);
    window.addEventListener('resize', function () { size(); draw(performance.now()); });
    return { redraw: function () { draw(performance.now()); start(); } };
  }
  var canvases = [];
  var hc = $('#heroCanvas'); if (hc) canvases.push(Islands(hc, { labels: true, dark: false, n: 70, nMobile: 28, bottom: 132 }));
  var bc = $('#bandCanvas'); if (bc) canvases.push(Islands(bc, { labels: false, dark: true, n: 50, nMobile: 22 }));
  $$('canvas[data-bg="islands"]').forEach(function (c) { canvases.push(Islands(c, { labels: c.getAttribute('data-theme') === 'light', dark: c.getAttribute('data-theme') !== 'light', n: 40, nMobile: 22, bottom: 0 })); });

  /* ---------- Revelações (IntersectionObserver) ---------- */
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
  }, { threshold: .15, rootMargin: '0px 0px -8% 0px' });
  $$('.ln').forEach(function (l) { var h = l.parentNode; if (!h.__o) { h.__o = 1; io.observe(h); } });
  $$('.fade-up').forEach(function (el) { io.observe(el); });

  /* Nó e ponte da linha lime em cada cabeçalho de seção */
  var ioHead = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) e.target.classList.add('on'); }); }, { threshold: .6 });
  $$('.sec-head').forEach(function (h) { ioHead.observe(h); });
  function placeBridges() {
    $$('.sec-head').forEach(function (h) {
      var sec = h.closest('.sec'), rail = sec && sec.querySelector('.rail'); if (!rail) return;
      var rx = rail.getBoundingClientRect().left + 1, hx = h.getBoundingClientRect().left;
      var br = h.querySelector('.bridge'), nd = h.querySelector('.node'), w = Math.max(0, hx - rx);
      br.style.left = (rx - hx) + 'px'; br.style.width = w + 'px';
      nd.style.left = (rx - hx - 6) + 'px';
    });
  }

  /* Contadores */
  function countUp(el) {
    var to = parseFloat(el.getAttribute('data-count')), from = parseFloat(el.getAttribute('data-from') || 0), dec = +(el.getAttribute('data-dec') || 0);
    var pre = el.getAttribute('data-prefix') || '', suf = el.getAttribute('data-suffix') || '';
    function fmt(v) { return pre + v.toLocaleString('pt-BR', { minimumFractionDigits: dec, maximumFractionDigits: dec }) + suf; }
    if (reduced()) { el.textContent = fmt(to); return; }
    var t0 = performance.now(), D = 1800;
    (function f(now) { var k = clamp((now - t0) / D, 0, 1), e = k === 1 ? 1 : 1 - Math.pow(2, -10 * k); el.textContent = fmt(from + (to - from) * e); if (k < 1) requestAnimationFrame(f); })(t0);
  }
  var ioNum = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { countUp(e.target); ioNum.unobserve(e.target); } }); }, { threshold: .4 });
  $$('[data-count]').forEach(function (n) { ioNum.observe(n); });

  /* Mensagem digitando (faixa IA) */
  $$('[data-type-msg]').forEach(function (el) {
    var txt = el.getAttribute('data-type-msg');
    var o = new IntersectionObserver(function (es) {
      if (!es[0].isIntersecting) return; o.disconnect();
      if (reduced()) { el.textContent = txt; return; }
      var i = 0; el.classList.add('typing');
      (function step() { el.textContent = txt.slice(0, ++i); if (i < txt.length) setTimeout(step, 18 + Math.random() * 30); else el.classList.remove('typing'); })();
    }, { threshold: .6 });
    o.observe(el);
  });

  /* ---------- Rolagem: navbar, trilho, método, manifesto ---------- */
  var nav = $('#nav'), lastY = window.scrollY, secs = $$('.sec'), met = $('#metodoLine'), etapas = $$('.etapa'), scrub = $('[data-scrub]'), sWords = [];
  if (scrub) { scrub.innerHTML = scrub.textContent.split(' ').map(function (w) { return '<span>' + w + '</span>'; }).join(' '); sWords = $$('span', scrub); }
  var ticking = false;
  function onScroll() {
    ticking = false;
    var y = window.scrollY, vh = window.innerHeight, ref = vh * .62;
    nav.classList.toggle('scrolled', y > 40);
    if (!$('#mega').classList.contains('open')) nav.classList.toggle('hide', y > lastY && y > 400);
    lastY = y;
    secs.forEach(function (s) {
      var f = s.__fill || (s.__fill = s.querySelector('.rail-fill')); if (!f) return;
      var r = s.getBoundingClientRect(), p = reduced() ? 1 : clamp((ref - r.top) / r.height, 0, 1);
      f.style.setProperty('--p', p.toFixed(4));
    });
    if (met) {
      var r = met.getBoundingClientRect(), p = reduced() ? 1 : clamp((vh * .75 - r.top) / (r.height + vh * .25), 0, 1);
      met.style.setProperty('--mp', p.toFixed(4));
      etapas.forEach(function (e, i) { e.classList.toggle('on', p >= (window.innerWidth >= 1024 ? i / 5 + .02 : i / 5)); });
    }
    if (scrub) {
      var rr = scrub.getBoundingClientRect(), sp = reduced() ? 1 : clamp((vh * .85 - rr.top) / (rr.height + vh * .35), 0, 1), n = Math.round(sp * sWords.length);
      sWords.forEach(function (w, i) { w.classList.toggle('on', i < n); });
    }
  }
  window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });

  /* ---------- Mega menu ---------- */
  var megaBtn = $('#megaBtn'), mega = $('#mega'), hoverT;
  function setMega(open) { mega.classList.toggle('open', open); megaBtn.setAttribute('aria-expanded', open ? 'true' : 'false'); if (open) nav.classList.remove('hide'); }
  megaBtn.addEventListener('click', function () { setMega(!mega.classList.contains('open')); });
  if (finePointer) {
    [megaBtn, mega].forEach(function (el) {
      el.addEventListener('mouseenter', function () { clearTimeout(hoverT); setMega(true); });
      el.addEventListener('mouseleave', function () { hoverT = setTimeout(function () { setMega(false); }, 220); });
    });
  }
  d.addEventListener('click', function (e) { if (mega.classList.contains('open') && !mega.contains(e.target) && !megaBtn.contains(e.target) && !e.target.closest('[data-open-mega]')) setMega(false); });
  $$('[data-open-mega]').forEach(function (b) { b.addEventListener('click', function () { if (window.innerWidth < 1024) { openM(true); var sb = $('#mSolBtn'); if (sb.getAttribute('aria-expanded') !== 'true') sb.click(); return; } window.scrollTo({ top: 0, behavior: reduced() ? 'auto' : 'smooth' }); setTimeout(function () { setMega(true); megaBtn.focus(); }, 400); }); });

  /* ---------- Menu de celular ---------- */
  var burger = $('#burger'), mnav = $('#mnav');
  function openM(open) {
    mnav.classList.toggle('open', open); mnav.setAttribute('aria-hidden', open ? 'false' : 'true');
    burger.setAttribute('aria-expanded', open ? 'true' : 'false'); burger.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
    d.body.classList.toggle('locked', open);
    if (open) { nav.classList.remove('hide'); setTimeout(function () { var f = mnav.querySelector('a,button'); if (f) f.focus(); }, 350); }
  }
  burger.addEventListener('click', function () { openM(burger.getAttribute('aria-expanded') !== 'true'); });
  $$('[data-open-mnav]').forEach(function (b) { b.addEventListener('click', function () { openM(true); }); });
  $$('a', mnav).forEach(function (a) { a.addEventListener('click', function () { openM(false); }); });
  var mSolBtn = $('#mSolBtn');
  mSolBtn.addEventListener('click', function () { var o = mSolBtn.getAttribute('aria-expanded') !== 'true'; mSolBtn.setAttribute('aria-expanded', o); $('#mSol').classList.toggle('open', o); mSolBtn.lastElementChild.textContent = o ? '−' : '+'; });
  d.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      if (mnav.classList.contains('open')) { openM(false); burger.focus(); }
      if (mega.classList.contains('open')) { setMega(false); megaBtn.focus(); }
    }
    if (e.key === 'Tab' && mnav.classList.contains('open')) { /* prende o foco: menu + botão de fechar */
      var f = [burger].concat($$('a,button', mnav).filter(function (x) { return x.offsetParent !== null; })), i = f.indexOf(d.activeElement);
      if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); }
    }
  });

  /* ---------- Carrossel ---------- */
  var car = $('#carousel'), prog = $('#carProg');
  if (car) {
    var step = function () { var c = car.querySelector('.ins'); return c ? c.getBoundingClientRect().width + 16 : 300; };
    var upd = function () { var max = car.scrollWidth - car.clientWidth; prog.style.setProperty('--cp', (clamp(car.clientWidth / car.scrollWidth + (max ? car.scrollLeft / max : 0) * (1 - car.clientWidth / car.scrollWidth), .05, 1)).toFixed(3));
      var pv = $('[data-car="prev"]'), nx = $('[data-car="next"]'); pv.disabled = car.scrollLeft < 4; nx.disabled = car.scrollLeft > max - 4; };
    $$('[data-car]').forEach(function (b) { b.addEventListener('click', function () { car.scrollBy({ left: (b.getAttribute('data-car') === 'next' ? 1 : -1) * step(), behavior: reduced() ? 'auto' : 'smooth' }); }); });
    car.addEventListener('scroll', function () { requestAnimationFrame(upd); }, { passive: true });
    car.addEventListener('keydown', function (e) { if (e.key === 'ArrowRight') { car.scrollBy({ left: step(), behavior: 'smooth' }); e.preventDefault(); } if (e.key === 'ArrowLeft') { car.scrollBy({ left: -step(), behavior: 'smooth' }); e.preventDefault(); } });
    var down = false, sx = 0, sl = 0, moved = 0;
    car.addEventListener('pointerdown', function (e) { if (e.pointerType !== 'mouse') return; down = true; moved = 0; sx = e.clientX; sl = car.scrollLeft; });
    window.addEventListener('pointermove', function (e) { if (!down) return; var dx = e.clientX - sx; moved = Math.abs(dx); if (moved > 4) car.classList.add('drag'); car.scrollLeft = sl - dx; });
    window.addEventListener('pointerup', function () { if (!down) return; down = false; car.classList.remove('drag'); });
    upd(); window.addEventListener('resize', upd);
  }

  /* ---------- FAQ ---------- */
  $$('[data-faq] .faq-q').forEach(function (q, i) {
    var item = q.parentNode, a = item.querySelector('.faq-a'); a.id = 'faq-a-' + i; q.setAttribute('aria-controls', a.id);
    q.addEventListener('click', function () {
      var open = q.getAttribute('aria-expanded') !== 'true';
      $$('[data-faq] .faq-item').forEach(function (it) { it.classList.remove('open'); it.querySelector('.faq-q').setAttribute('aria-expanded', 'false'); });
      if (open) { item.classList.add('open'); q.setAttribute('aria-expanded', 'true'); }
    });
  });

  /* ---------- Formulário (demo, não envia nada) ---------- */
  var form = $('#demoForm');
  if (form) {
    var rules = {
      'f-nome': function (v) { return v.trim().length >= 2 ? '' : 'Como podemos te chamar?'; },
      'f-email': function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? '' : 'Confira o e-mail: ex. voce@empresa.com.br'; }
    };
    function check(id) {
      var el = $('#' + id), f = el.closest('.field'), h = f.querySelector('.hint'), m = rules[id](el.value);
      f.classList.toggle('err', !!m); f.classList.toggle('ok', !m); h.textContent = m || 'Tudo certo.'; el.setAttribute('aria-invalid', m ? 'true' : 'false'); return !m;
    }
    Object.keys(rules).forEach(function (id) { $('#' + id).addEventListener('blur', function () { if (this.value) check(id); }); });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var ok = Object.keys(rules).map(check).every(Boolean), ck = $('#f-ok'); ck.parentNode.classList.toggle('err', !ck.checked); ok = ok && ck.checked;
      if (!ok) { var first = form.querySelector('[aria-invalid="true"]') || ck; first.focus(); return; }
      var b = form.querySelector('button[type="submit"]'); b.classList.add('is-loading');
      setTimeout(function () { b.classList.remove('is-loading'); $('#formMsg').classList.add('show'); }, 1200);
    });
  }

  /* ---------- Movimento: demos ---------- */
  function play(m) { m.classList.remove('play'); void m.offsetWidth; m.classList.add('play');
    var mk = m.querySelector('.a-mask .ln'); if (mk) { mk.classList.remove('in'); void mk.offsetWidth; requestAnimationFrame(function () { mk.classList.add('in'); }); } }
  var ioMot = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { play(e.target); ioMot.unobserve(e.target); } }); }, { threshold: .5 });
  $$('.mot').forEach(function (m) { ioMot.observe(m); var b = m.querySelector('.replay'); if (b) b.addEventListener('click', function () { play(m); }); });

  /* Botões magnéticos (só ponteiro fino) */
  if (finePointer) $$('.magnet').forEach(function (b) {
    b.addEventListener('pointermove', function (e) { if (reduced()) return; var r = b.getBoundingClientRect(); b.style.transform = 'translate(' + clamp((e.clientX - r.left - r.width / 2) * .12, -6, 6) + 'px,' + clamp((e.clientY - r.top - r.height / 2) * .2, -6, 6) + 'px)'; });
    b.addEventListener('pointerleave', function () { b.style.transform = ''; });
  });
  /* Spot do fundo pontilhado */
  var bl = $('#bgLight');
  if (bl && finePointer) bl.addEventListener('pointermove', function (e) { var r = bl.getBoundingClientRect(); bl.style.setProperty('--mx', (e.clientX - r.left) + 'px'); bl.style.setProperty('--my', (e.clientY - r.top) + 'px'); });

  /* Breakpoint atual */
  function updBp() { var w = window.innerWidth, cur = null; $$('[data-bp] > div').forEach(function (b) { b.classList.remove('cur'); if (w >= +b.getAttribute('data-min')) cur = b; }); if (cur) cur.classList.add('cur'); }

  /* Movimento reduzido simulado */
  var rmT = $('#rmToggle');
  if (rmT) { rmT.checked = mqReduce.matches; rmT.addEventListener('change', function () { html.classList.toggle('rm', rmT.checked); onScroll(); canvases.forEach(function (c) { c.redraw(); }); }); }

  function onResize() { placeBridges(); updNow(); updBp(); onScroll(); }
  window.addEventListener('resize', onResize);
  if (d.fonts && d.fonts.ready) d.fonts.ready.then(onResize);
  onResize();
})();
