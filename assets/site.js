/* ---- Idioma: textos de la interfaz en inglés en /en/ ---- */
var __EN = /^en/i.test(document.documentElement.lang || '');
var LOC = __EN ? 'en-GB' : 'es-ES';
function T(s) { return (__EN && T.d[s]) || s; }
T.d = {"Ampliar": "Zoom", "Ver caso": "View case", "Copiar": "Copy", "Arrastra": "Drag", "Cambiar a modo claro": "Switch to light mode", "Cambiar a modo oscuro": "Switch to dark mode", "Abrir menú": "Open menu", "Cerrar menú": "Close menu", "Imagen ampliada": "Enlarged image", "Abrir la carpeta": "Open the folder", "Cerrar la carpeta": "Close the folder", "Elige un caso, o baja para verlos uno a uno ↓": "Pick a case, or scroll down to see them one by one ↓", "Pulsa la carpeta para ver los casos, o baja para verlos uno a uno ↓": "Click the folder to see the cases, or scroll down to see them one by one ↓", "Pausar todas": "Pause all", "Lanzar todas": "Launch all", "Pausar": "Pause", "Lanzar": "Launch", "En antena": "Live", "En pausa": "Paused", "Cerrar": "Close", "Detalles": "Details", "Abrir": "Open", "Ver": "View", "Todas": "All", " la campaña ": " the campaign ", "✓ Email copiado: ": "✓ Email copied: "};

/* Carlos Osuna · Portfolio — JS compartido (sin dependencias) */
(function () {
  'use strict';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var root = document.documentElement;

  /* ---- Año automático ---- */
  $$('[data-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); });

  /* ---- Tema claro / oscuro ---- */
  var themeBtn = $('#themeBtn');
  function syncTheme() {
    var dark = root.dataset.theme === 'dark';
    if (themeBtn) themeBtn.setAttribute('aria-label', dark ? T('Cambiar a modo claro') : T('Cambiar a modo oscuro'));
    var m = $('meta[name="theme-color"]'); if (m) m.setAttribute('content', dark ? '#121210' : '#F7F6EF');
  }
  syncTheme();
  if (themeBtn) themeBtn.addEventListener('click', function () {
    var next = root.dataset.theme === 'dark' ? 'light' : 'dark';
    root.dataset.theme = next;
    try { localStorage.setItem('co-theme', next); } catch (e) {}
    syncTheme();
  });

  /* ---- Menú móvil ---- */
  var menuBtn = $('#menuBtn'), navLinks = $('#navLinks');
  function closeMenu() { if (!navLinks) return; navLinks.classList.remove('open'); menuBtn.setAttribute('aria-expanded', 'false'); menuBtn.setAttribute('aria-label', T('Abrir menú')); }
  if (menuBtn && navLinks) {
    menuBtn.addEventListener('click', function () {
      var open = navLinks.classList.toggle('open');
      menuBtn.setAttribute('aria-expanded', open);
      menuBtn.setAttribute('aria-label', open ? T('Cerrar menú') : T('Abrir menú'));
    });
    $$('a', navLinks).forEach(function (a) { a.addEventListener('click', closeMenu); });
  }

  /* ---- Scroll: progreso, header, volver arriba, parallax, timeline ---- */
  var progress = $('#progress'), header = $('#header'), toTop = $('#toTop'), heroImg = $('#heroImg');
  var tl = $('#timeline'), tlFill = $('#tlFill'), ticking = false;
  /* Las medidas se leen solo cuando cambia el tamaño (ResizeObserver), así el scroll no fuerza recálculos de layout */
  var docH = 0, tlTop = 0, tlH = 0;
  function measure() {
    docH = document.documentElement.scrollHeight - innerHeight;
    if (tl) { var r = tl.getBoundingClientRect(); tlTop = r.top + window.scrollY; tlH = r.height; }
  }
  function onScroll() {
    if (dirty) { measure(); dirty = false; }
    var y = window.scrollY;
    if (progress) progress.style.transform = 'scaleX(' + (docH > 0 ? Math.min(y / docH, 1) : 0) + ')';
    if (header) header.classList.toggle('scrolled', y > 8);
    if (toTop) toTop.classList.toggle('show', y > innerHeight * 1.2);
    if (tl && tlFill && tlH) {
      var p = Math.min(Math.max((innerHeight * 0.65 - (tlTop - y)) / tlH, 0), 1);
      tlFill.style.height = (p * (tlH - 12)) + 'px';
    }
    ticking = false;
  }
  var dirty = true;
  if ('ResizeObserver' in window) new ResizeObserver(function () { dirty = true; }).observe(document.body);
  window.addEventListener('resize', function () { dirty = true; }, { passive: true });
  window.addEventListener('scroll', function () { if (!ticking) { requestAnimationFrame(onScroll); ticking = true; } }, { passive: true });
  if (toTop) toTop.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }); });

  /* ---- Enlace activo del menú según la sección visible (solo en la home) ---- */
  var links = $$('.nav-links a.lnk[href^="#"]');
  if (links.length && 'IntersectionObserver' in window) {
    var secObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) links.forEach(function (l) { l.classList.toggle('active', l.getAttribute('href') === '#' + en.target.id); });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    $$('main section[id], #contacto').forEach(function (el) { secObs.observe(el); });
  }

  /* ---- Contadores ---- */
  function fmt(v, dec) { return v.toLocaleString(LOC, { minimumFractionDigits: dec, maximumFractionDigits: dec, useGrouping: 'always' }).replace(/^(\d)(\d{3})$/, '$1' + (__EN ? ',' : '.') + '$2'); }
  function count(el) {
    if (el.dataset.done) return; el.dataset.done = 1;
    var end = parseFloat(el.dataset.count), dec = parseInt(el.dataset.dec || 0, 10);
    if (reduce) { el.textContent = fmt(end, dec); return; }
    var t0 = null, dur = 1400;
    (function step(t) {
      if (!t0) t0 = t;
      var k = Math.min((t - t0) / dur, 1), e = 1 - Math.pow(1 - k, 3);
      el.textContent = fmt(end * e, dec);
      if (k < 1) requestAnimationFrame(step);
    })(performance.now());
  }

  /* ---- Apariciones al hacer scroll + disparadores ---- */
  function activate(el) {
    el.classList.add('in');
    $$('[data-count]', el).forEach(count);
    if (el.matches('[data-count]')) count(el);
    $$('.split, .splitbar', el).concat(el.matches('.split, .splitbar') ? [el] : []).forEach(function (b) { b.classList.add('on'); });
    var phases = $$('.phase', el);
    phases.forEach(function (p, i) { setTimeout(function () { p.classList.add('on'); }, reduce ? 0 : 350 + i * 380); });
    if (el.classList.contains('job')) el.classList.add('on');
  }
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { activate(en.target); io.unobserve(en.target); } });
    }, { threshold: 0.15 });
    $$('.reveal').forEach(function (el) { io.observe(el); });
  } else { $$('.reveal').forEach(activate); }

  /* ---- Filtro de proyectos (home) ---- */
  var cards = $$('#projects .card'), filters = $$('.filter');
  filters.forEach(function (btn) {
    var f = btn.dataset.filter;
    if (f !== 'all') {
      var n = cards.filter(function (c) { return c.dataset.cat.split(' ').indexOf(f) > -1; }).length;
      btn.insertAdjacentHTML('beforeend', '<span class="n">' + n + '</span>');
    }
    btn.addEventListener('click', function () {
      filters.forEach(function (b) { b.setAttribute('aria-pressed', b === btn); });
      cards.forEach(function (c) {
        var show = f === 'all' || c.dataset.cat.split(' ').indexOf(f) > -1;
        c.classList.toggle('is-hidden', !show);
        if (show) {
          activate(c);
          if (!reduce && c.animate && !document.startViewTransition) c.animate([{ opacity: 0, transform: 'translateY(16px)' }, { opacity: 1, transform: 'none' }], { duration: 450, easing: 'cubic-bezier(.2,.7,.2,1)' });
        }
      });
      $$('#projects [data-wide]').forEach(function (c) { c.classList.toggle('wide', f === 'all'); });
    });
  });

  /* ---- Palabra rotatoria (máquina de escribir) ---- */
  var rot = $('#rotWord');
  if (rot && !reduce) {
    var words = (rot.dataset.words || rot.textContent).split('|'), wi = 0;
    rot.textContent = words[0];
    (function cycle() {
      var w = words[wi], i = w.length;
      function del() { if (i > 0) { rot.textContent = w.slice(0, --i); setTimeout(del, 45); } else { wi = (wi + 1) % words.length; typ(0); } }
      function typ(j) { var nw = words[wi]; if (j <= nw.length) { rot.textContent = nw.slice(0, j); setTimeout(function () { typ(j + 1); }, 85); } else setTimeout(cycle, 1900); }
      setTimeout(del, 1900);
    })();
  } else if (rot) { rot.textContent = (rot.dataset.words || rot.textContent).split('|')[0]; }

  /* ---- Anuncio de búsqueda simulado ---- */
  var serp = $('#serp'), serpQ = $('#serpQ');
  if (serp && serpQ) {
    var query = serpQ.dataset.q || '';
    var run = function () {
      if (reduce) { serpQ.textContent = query; serp.classList.add('shown'); return; }
      var k = 0;
      (function t() { if (k <= query.length) { serpQ.textContent = query.slice(0, k++); setTimeout(t, 55); } else setTimeout(function () { serp.classList.add('shown'); }, 250); })();
    };
    if ('IntersectionObserver' in window) {
      var so = new IntersectionObserver(function (en) { if (en[0].isIntersecting || en[0].boundingClientRect.bottom < 0) { so.disconnect(); run(); } }, { threshold: 0.15 });
      so.observe(serp);
    } else run();
  }

  /* ---- Copiar email + aviso ---- */
  var toast = $('#toast'), tt;
  function showToast(msg) { if (!toast) return; toast.textContent = msg; toast.classList.add('show'); clearTimeout(tt); tt = setTimeout(function () { toast.classList.remove('show'); }, 2200); }
  $$('[data-copy]').forEach(function (b) {
    b.addEventListener('click', function () {
      var v = b.dataset.copy;
      if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(v).then(function () { showToast(T('✓ Email copiado: ') + v); }, function () { location.href = 'mailto:' + v; });
      else location.href = 'mailto:' + v;
    });
  });

  /* ---- CV: si el PDF aún no está subido, el botón lleva a LinkedIn ---- */
  var cvLinks = $$('[data-cv]');
  if (cvLinks.length && location.protocol.indexOf('http') === 0 && window.fetch) {
    fetch(cvLinks[0].getAttribute('href'), { method: 'HEAD' }).then(function (r) {
      if (!r.ok) cvLinks.forEach(function (a) {
        a.removeAttribute('download');
        a.setAttribute('href', 'https://www.linkedin.com/in/carlos-osuna-274a30227/');
        a.setAttribute('target', '_blank'); a.setAttribute('rel', 'noopener');
        var lbl = a.querySelector('[data-cv-label]'); if (lbl) lbl.textContent = lbl.dataset.cvLabel;
        var ic = a.querySelector('svg'); if (ic) ic.outerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17L17 7M8 7h9v9"/></svg>';
      });
    }).catch(function () {});
  }

  /* ---- Galería ampliada: se abre desde la miniatura, fundido entre diapositivas, contador y gesto ---- */
  var groups = $$('[data-lightbox]');
  if (groups.length) {
    var dlg = document.createElement('dialog');
    dlg.className = 'lb';
    dlg.setAttribute('aria-label', T('Imagen ampliada'));
    dlg.innerHTML = '<img alt=""><p><span class="lb-count" aria-live="polite"></span><span class="lb-cap"></span></p>' +
      '<button class="lb-btn lb-close" type="button" aria-label="Cerrar">✕</button>' +
      '<button class="lb-btn lb-prev" type="button" aria-label="Anterior">←</button>' +
      '<button class="lb-btn lb-next" type="button" aria-label="Siguiente">→</button>';
    document.body.appendChild(dlg);
    var img = $('img', dlg), cnt = $('.lb-count', dlg), cap = $('.lb-cap', dlg), list = [], idx = 0;
    var vt = function (fn) { if (reduce || !document.startViewTransition) { fn(); return Promise.resolve(); } return document.startViewTransition(fn).finished; };
    var thumb = function () { return list[idx] && $('img', list[idx]); };
    function fill(i) {
      idx = (i + list.length) % list.length;
      var b = list[idx], im = $('img', b);
      img.src = b.dataset.full || im.currentSrc || im.src; img.alt = im.alt;
      var fc = b.closest('figure') && $('figcaption', b.closest('figure'));
      cnt.textContent = (idx + 1) + ' / ' + list.length;
      cap.textContent = fc ? fc.textContent.replace(/\s+/g, ' ').trim() : im.alt;
    }
    function go(i) {
      if (reduce) { fill(i); return; }
      dlg.classList.add('swap');
      setTimeout(function () { fill(i); var done = function () { dlg.classList.remove('swap'); }; if (img.complete) requestAnimationFrame(done); else img.onload = done; }, 180);
    }
    function open(btns, i) {
      list = btns; fill(i);
      var t = thumb(); if (t) t.style.viewTransitionName = 'lb-img';
      vt(function () { if (t) t.style.viewTransitionName = ''; img.style.viewTransitionName = 'lb-img'; if (dlg.showModal) dlg.showModal(); else dlg.setAttribute('open', ''); })
        .then(function () { img.style.viewTransitionName = ''; });
    }
    function close() {
      if (!dlg.open) return;
      var t = thumb();
      img.style.viewTransitionName = 'lb-img';
      vt(function () { img.style.viewTransitionName = ''; dlg.close(); if (t) t.style.viewTransitionName = 'lb-img'; })
        .then(function () { if (t) t.style.viewTransitionName = ''; });
    }
    groups.forEach(function (g) {
      var btns = $$('button[data-full]', g);
      btns.forEach(function (b, i) { b.addEventListener('click', function () { open(btns, i); }); });
    });
    $('.lb-close', dlg).addEventListener('click', close);
    $('.lb-prev', dlg).addEventListener('click', function () { go(idx - 1); });
    $('.lb-next', dlg).addEventListener('click', function () { go(idx + 1); });
    dlg.addEventListener('click', function (e) { if (e.target === dlg) close(); });
    dlg.addEventListener('cancel', function (e) { e.preventDefault(); close(); });
    var sx = null;
    dlg.addEventListener('pointerdown', function (e) { sx = e.clientX; });
    dlg.addEventListener('pointerup', function (e) { if (sx === null) return; var dx = e.clientX - sx; sx = null; if (Math.abs(dx) > 50) go(idx + (dx < 0 ? 1 : -1)); });
    document.addEventListener('keydown', function (e) {
      if (!dlg.open) return;
      if (e.key === 'ArrowLeft') go(idx - 1);
      if (e.key === 'ArrowRight') go(idx + 1);
    });
  }

  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeMenu(); });
})();

/* Burbuja ESIC: abrir / cerrar el aviso */
(function () {
  var fab = document.getElementById('esicFab'); if (!fab) return;
  var seenKey = 'esic-aviso:' + location.pathname;
  var pop = document.getElementById('esicPop'), btn = fab.querySelector('.esic-btn'), tip = fab.querySelector('.esic-tip'), close = fab.querySelector('.esic-pop__close'), dot = fab.querySelector('.esic-btn__dot');
  function set(open, quiet) {
    pop.hidden = !open; btn.setAttribute('aria-expanded', open);
    if (tip) { tip.hidden = open; if (!open) tip.classList.add('gone'); }
    if (open) { if (dot) dot.remove(); dot = null; if (!quiet) close.focus(); } else { try { sessionStorage.setItem(seenKey, '1'); } catch (e) {} }
  }
  btn.addEventListener('click', function () { set(pop.hidden); });
  /* Al entrar en cada caso, el aviso se abre solo unos segundos (una vez por visita) */
  var seen = false; try { seen = sessionStorage.getItem(seenKey) === '1'; } catch (e) {}
  if (false) { /* aviso ESIC: solo al pulsar, no tapa el caso */
    setTimeout(function () {
      if (!pop.hidden) return;
      set(true, true);
      var hold = false;
      fab.addEventListener('pointerenter', function () { hold = true; });
      fab.addEventListener('focusin', function () { hold = true; });
      setTimeout(function () { if (!hold && !pop.hidden) set(false); }, 6500);
    }, 1100);
  }

  if (tip) tip.addEventListener('click', function () { set(true); });
  close.addEventListener('click', function () { set(false); btn.focus(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !pop.hidden) { set(false); btn.focus(); } });
  document.addEventListener('click', function (e) { if (!pop.hidden && !fab.contains(e.target)) set(false); });

  /* La etiqueta se recoge a los pocos segundos o al hacer scroll; el botón sigue siempre visible */
  if (tip) {
    var fold = function () { if (pop.hidden) tip.classList.add('gone'); };
    var tt = setTimeout(fold, 6000);
    window.addEventListener('scroll', function () { if (window.scrollY > 240) { clearTimeout(tt); fold(); } }, { passive: true });
    btn.addEventListener('mouseenter', function () { tip.classList.remove('gone'); });
    fab.addEventListener('mouseleave', function () { if (pop.hidden) tip.classList.add('gone'); });
  }
})();

/* ---- Movimiento v5: carpeta, tarjetas, titulares, transiciones y galería ---- */
(function () {
  'use strict';
  var root = document.documentElement; root.classList.add('js');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = window.matchMedia('(hover: hover) and (pointer: fine)');
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* Carpeta: abrir en dos tiempos (subir y abrir en abanico), cerrar rápido */
  var stage = document.getElementById('folderStage'), fbtn = document.getElementById('folderBtn'), hint = document.getElementById('folderHint');
  if (stage && fbtn) {
    var papers = $$('.paper', stage), label = fbtn.querySelector('.folder-label'), timer;
    var isOpen = function () { return stage.classList.contains('open') || stage.classList.contains('opening'); };
    var setOpen = function (open) {
      clearTimeout(timer);
      fbtn.setAttribute('aria-expanded', open ? 'true' : 'false');
      label.textContent = open ? T('Cerrar la carpeta') : T('Abrir la carpeta');
      if (hint) hint.textContent = open ? T('Elige un caso, o baja para verlos uno a uno ↓') : T('Pulsa la carpeta para ver los casos, o baja para verlos uno a uno ↓');
      papers.forEach(function (p) { if (open) p.removeAttribute('tabindex'); else p.setAttribute('tabindex', '-1'); p.style.removeProperty('--push'); });
      if (!open) { stage.classList.remove('open', 'opening'); return; }
      if (reduce) { stage.classList.add('open'); return; }
      stage.classList.remove('open'); stage.classList.add('opening');
      timer = setTimeout(function () { stage.classList.remove('opening'); stage.classList.add('open'); }, 130 + 75 * (papers.length - 1) + 1250 + 40);
    };
    setOpen(false);
    fbtn.addEventListener('click', function () { setOpen(!isOpen()); });
    var opened = false;
    var openOnce = function () { if (!opened) { opened = true; setTimeout(function () { setOpen(true); }, reduce ? 0 : 300); } };
    if ('IntersectionObserver' in window) {
      var fo = new IntersectionObserver(function (en) { if (en[0].isIntersecting) { fo.disconnect(); openOnce(); } }, { threshold: 0.55 });
      fo.observe(stage);
    } else setOpen(true);
    $$('a[href="#proyectos"]').forEach(function (a) { a.addEventListener('click', function () { setTimeout(openOnce, reduce ? 0 : 450); }); });
    if (!reduce) {
      /* Movimiento magnético: las hojas siguen un poco al cursor, cada una con su profundidad */
      stage.addEventListener('pointermove', function (e) {
        if (!fine.matches || !stage.classList.contains('open')) return;
        var r = stage.getBoundingClientRect(), mx = (e.clientX - r.left) / r.width - 0.5, my = (e.clientY - r.top) / r.height - 0.5;
        papers.forEach(function (p, i) { var d = 4 + (i % 3) * 2; p.style.setProperty('--mgx', (mx * d) + 'px'); p.style.setProperty('--mgy', (my * d) + 'px'); });
      });
      stage.addEventListener('pointerleave', function () { papers.forEach(function (p) { p.style.removeProperty('--mgx'); p.style.removeProperty('--mgy'); }); });
      /* Al pasar por una hoja, las vecinas se apartan */
      papers.forEach(function (p, i) {
        p.addEventListener('pointerenter', function () {
          if (!fine.matches || !stage.classList.contains('open')) return;
          papers.forEach(function (q, j) { if (j !== i) q.style.setProperty('--push', (j < i ? -1 : 1) * (Math.abs(j - i) === 1 ? 16 : 7) + 'px'); });
        });
        p.addEventListener('pointerleave', function () { papers.forEach(function (q) { q.style.removeProperty('--push'); }); });
      });
    }
  }

  /* Relieve 3D contenido en tarjetas (brillo solo en las oscuras) */
  if (!reduce) $$('#projects .card, .case-nav a').forEach(function (el) {
    el.classList.add('tilt-on');
    el.addEventListener('pointermove', function (e) {
      if (!fine.matches) return;
      var r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      el.classList.add('tilting');
      el.style.setProperty('--ry', ((x - 0.5) * 4) + 'deg'); el.style.setProperty('--rx', ((0.5 - y) * 3.5) + 'deg');
      el.style.setProperty('--mx', (x * 100) + '%'); el.style.setProperty('--my', (y * 100) + '%');
    });
    el.addEventListener('pointerleave', function () { el.classList.remove('tilting'); el.style.setProperty('--rx', '0deg'); el.style.setProperty('--ry', '0deg'); });
  });

  /* Botones magnéticos */
  if (!reduce) $$('.hero .cta-row .btn, .case-cta .btn, .c-link.primary').forEach(function (b) {
    b.classList.add('mag');
    b.addEventListener('pointermove', function (e) {
      if (!fine.matches) return;
      var r = b.getBoundingClientRect();
      b.classList.add('mag-live');
      b.style.setProperty('--tx', ((e.clientX - (r.left + r.width / 2)) * 0.2) + 'px');
      b.style.setProperty('--ty', ((e.clientY - (r.top + r.height / 2)) * 0.28) + 'px');
    });
    b.addEventListener('pointerleave', function () { b.classList.remove('mag-live'); b.style.setProperty('--tx', '0px'); b.style.setProperty('--ty', '0px'); });
  });

  /* Titular de cada caso: entra palabra a palabra desde detrás de una máscara */
  var h = document.querySelector('.case-hero h1');
  if (h && !reduce) {
    h.setAttribute('aria-label', h.textContent.replace(/\s+/g, ' ').trim());
    var i = 0;
    var walk = function (node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (n) {
        if (n.nodeType === 3) {
          var frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(function (part) {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
            var w = document.createElement('span'); w.className = 'w'; w.setAttribute('aria-hidden', 'true');
            var wi = document.createElement('span'); wi.className = 'wi'; wi.style.setProperty('--i', i++); wi.textContent = part;
            w.appendChild(wi); frag.appendChild(w);
          });
          n.parentNode.replaceChild(frag, n);
        } else if (n.nodeType === 1) walk(n);
      });
    };
    walk(h); h.classList.add('split-h');
  }

  /* Apariciones al hacer scroll: escalonado automático dentro de cada grupo */
  var groups = new Map();
  $$('.reveal').forEach(function (el) {
    var p = el.parentElement, n = groups.get(p) || 0;
    el.style.transitionDelay = Math.min(n, 5) * 70 + 'ms'; groups.set(p, n + 1);
  });

  /* Filtros: las tarjetas se deslizan a su sitio */
  var pcards = $$('#projects .card');
  pcards.forEach(function (c, k) { c.style.viewTransitionName = 'pcard-' + (k + 1); });
  $$('.filter').forEach(function (btn) {
    btn.addEventListener('click', function (e) {
      if (reduce || !document.startViewTransition || btn.dataset.vt === '1') return;
      e.stopImmediatePropagation();
      btn.dataset.vt = '1';
      document.startViewTransition(function () { btn.click(); }).finished.then(function () { btn.dataset.vt = ''; }, function () { btn.dataset.vt = ''; });
    }, true);
  });

  /* Paso de la home a un caso: la portada pulsada se convierte en la cabecera del caso */
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href$=".html"]'); if (!a || reduce) return;
    var cp = a.closest('.camp'); var src = (a.closest('.paper') && a.closest('.paper').querySelector('.paper-img')) || (a.closest('.card') && a.closest('.card').querySelector('.media')) || (cp && (cp.classList.contains('open') ? cp.querySelector('.camp-det-img') : cp.querySelector('.camp-img'))) || (a.closest('.pl-row') && a.closest('.pl-row').querySelector('.pl-peek img'));
    if (!src) return;
    $$('[data-vt-cover]').forEach(function (n) { n.style.viewTransitionName = ''; n.removeAttribute('data-vt-cover'); });
    src.style.viewTransitionName = 'case-cover'; src.setAttribute('data-vt-cover', '');
  }, true);
  window.addEventListener('pageshow', function () { $$('[data-vt-cover]').forEach(function (n) { n.style.viewTransitionName = ''; n.removeAttribute('data-vt-cover'); }); });
})();

/* ---- v6 · Panel de campañas: lanzar cada caso y ver su resultado ---- */
(function () {
  'use strict';
  var panel = document.getElementById('campaigns'); if (!panel) return;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var rows = Array.prototype.slice.call(panel.querySelectorAll('.camp'));
  var all = document.getElementById('campAll'), nOn = document.getElementById('campOn');
  var fmt = function (v, d) { return v.toLocaleString(LOC, { minimumFractionDigits: d, maximumFractionDigits: d, useGrouping: 'always' }); };
  var count = function (b) {
    var v = parseFloat(b.dataset.v), d = +b.dataset.dec, suf = b.dataset.suf || '', pre = b.dataset.pre || '';
    if (reduce) { b.textContent = pre + fmt(v, d) + suf; return; }
    var t0 = performance.now(), dur = 1200;
    (function step(t) { var k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3); b.textContent = pre + fmt(v * e, d) + suf; if (k < 1) requestAnimationFrame(step); })(t0);
  };
  var sync = function () {
    var n = rows.filter(function (r) { return r.classList.contains('on'); }).length;
    nOn.textContent = n; panel.classList.toggle('has-on', n > 0);
    all.textContent = n === rows.length ? T('Pausar todas') : T('Lanzar todas');
  };
  var set = function (r, on) {
    if (r.classList.contains('on') === on) return;
    r.classList.toggle('on', on);
    var sw = r.querySelector('.camp-sw'), name = r.querySelector('.camp-name b').textContent;
    sw.setAttribute('aria-pressed', on ? 'true' : 'false');
    sw.querySelector('.sr-only').textContent = (on ? T('Pausar') : T('Lanzar')) + T(' la campaña ') + name;
    r.querySelector('.camp-st span').textContent = on ? T('En antena') : T('En pausa');
    if (on) count(r.querySelector('.camp-kpi b'));
    sync();
  };
  rows.forEach(function (r) { r.querySelector('.camp-sw').addEventListener('click', function () { set(r, !r.classList.contains('on')); }); });
  var cascade = function (on) { rows.forEach(function (r, i) { setTimeout(function () { set(r, on); }, reduce ? 0 : i * 180); }); };
  all.addEventListener('click', function () { cascade(rows.some(function (r) { return !r.classList.contains('on'); })); });
  /* Al llegar al panel por primera vez, las campañas se lanzan solas en cascada */
  var launched = false, launch = function () { if (!launched) { launched = true; setTimeout(function () { cascade(true); }, reduce ? 0 : 1100); } };
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (en) { if (en[0].isIntersecting) { io.disconnect(); launch(); } }, { threshold: 0.35 });
    io.observe(panel);
  } else launch();
})();


/* ---- v7 · Detalles del panel, filtros, embudo del método y cursor ---- */
(function () {
  'use strict';
  var $$ = function (q, r) { return Array.prototype.slice.call((r || document).querySelectorAll(q)); };
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Detalles desplegables de cada campaña */
  var toggle = function (li, open) {
    var btn = li.querySelector('.camp-more'), det = li.querySelector('.camp-det');
    if (!btn || !det) return;
    if (open === undefined) open = !li.classList.contains('open');
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    btn.querySelector('.t').textContent = open ? T('Cerrar') : T('Detalles');
    if (open) {
      det.hidden = false;
      requestAnimationFrame(function () { requestAnimationFrame(function () { li.classList.add('open'); }); });
    } else {
      li.classList.remove('open');
      setTimeout(function () { if (!li.classList.contains('open')) det.hidden = true; }, reduce ? 0 : 560);
    }
  };
  $$('.camp').forEach(function (li) {
    var b = li.querySelector('.camp-more'); if (b) b.addEventListener('click', function () { toggle(li); });
  });

  /* Filtros dentro de la barra del panel */
  var fl = $$('.cfilter'), rows = $$('.camp');
  fl.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var f = btn.dataset.filter;
      var run = function () {
        fl.forEach(function (b) { b.setAttribute('aria-pressed', b === btn ? 'true' : 'false'); });
        rows.forEach(function (r) { r.classList.toggle('is-out', f !== 'all' && r.dataset.cat.split(' ').indexOf(f) < 0); });
      };
      if (!reduce && document.startViewTransition) {
        rows.forEach(function (r, k) { r.style.viewTransitionName = 'camp-' + k; });
        document.startViewTransition(run).finished.then(function () { rows.forEach(function (r) { r.style.viewTransitionName = ''; }); });
      } else run();
    });
  });

  /* Enlaces «Lo verás en»: llevan a la campaña, la abren y la lanzan */
  $$('[data-camp]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      var li = document.getElementById('camp-' + a.dataset.camp); if (!li) return;
      e.preventDefault();
      fl.forEach(function (b) { if (b.dataset.filter === 'all' && b.getAttribute('aria-pressed') !== 'true') b.click(); });
      li.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' });
      setTimeout(function () {
        if (!li.classList.contains('on')) li.querySelector('.camp-sw').click();
        if (!li.classList.contains('open')) toggle(li, true);
        li.querySelector('.camp-more').focus({ preventScroll: true });
      }, reduce ? 0 : 500);
    });
  });

  /* Embudo del método: los pasos se iluminan en orden */
  var funnel = document.getElementById('funnel');
  if (funnel) {
    var steps = $$('.step', funnel), fill = funnel.querySelector('.mfunnel-fill');
    var light = function () {
      steps.forEach(function (st, k) {
        setTimeout(function () { st.classList.add('lit'); if (fill) fill.style.setProperty('--p', k / (steps.length - 1)); }, reduce ? 0 : 250 + k * 420);
      });
    };
    if (reduce || !('IntersectionObserver' in window)) light();
    else {
      var fio = new IntersectionObserver(function (en) { if (en[0].isIntersecting) { fio.disconnect(); light(); } }, { threshold: 0.4 });
      fio.observe(funnel);
    }
  }

  /* Cursor propio: una C, con un anillo que reacciona a lo que tocas */
  var fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (fine && !reduce) {
    document.documentElement.classList.add('c-cursor');
    var ring = document.createElement('div'); ring.className = 'cur-ring'; ring.setAttribute('aria-hidden', 'true');
    ring.innerHTML = '<span></span>'; document.body.appendChild(ring);
    var lab = ring.firstChild, x = -100, y = -100, rx = -100, ry = -100, raf = 0;
    var loop = function () {
      rx += (x - rx) * 0.2; ry += (y - ry) * 0.2;
      ring.style.transform = 'translate(' + rx.toFixed(1) + 'px,' + ry.toFixed(1) + 'px)';
      raf = (Math.abs(x - rx) + Math.abs(y - ry) > 0.3) ? requestAnimationFrame(loop) : 0;
    };
    var labelFor = function (t) {
      if (t.closest('.camp-sw')) return t.closest('.camp').classList.contains('on') ? T('Pausar') : T('Lanzar');
      if (t.closest('.camp-more')) return t.closest('.camp').classList.contains('open') ? T('Cerrar') : T('Abrir');
      if (t.closest('.shot, .zoom')) return T('Ampliar');
      if (t.closest('.camp-img, .camp-det-img, .camp-name a, .case-nav a, .sitelinks a, .nf-cases a, .pl-row a')) return T('Ver caso');
      if (t.closest('[data-copy]')) return T('Copiar');
      if (t.closest('.sem input[type=range]')) return T('Arrastra');
      if (t.closest('.media')) return T('Ver');
      if (t.closest('#campAll')) return T('Todas');
      return '';
    };
    document.addEventListener('pointermove', function (e) {
      if (e.pointerType !== 'mouse') return;
      x = e.clientX; y = e.clientY; ring.classList.add('on');
      var t = e.target, l = t && t.closest ? labelFor(t) : '';
      lab.textContent = l; ring.classList.toggle('big', !!l); ring.classList.toggle('wide', l.length > 6);
      ring.classList.toggle('dark', !!(t.closest && t.closest('.stats, .camp-bar, .contact, footer, .card.dark, .inv')));
      if (!raf) raf = requestAnimationFrame(loop);
    }, { passive: true });
    document.addEventListener('pointerleave', function () { ring.classList.remove('on'); });
    window.addEventListener('blur', function () { ring.classList.remove('on'); });
  }
})();

/* ---- v10 · Portadas que llegan, móvil de CIERZO y «hola» arrastrable ---- */
(function () {
  'use strict';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Las portadas del panel llegan desde los bordes antes de lanzarse */
  var panel = document.getElementById('campaigns');
  if (panel && !reduce && 'IntersectionObserver' in window && Element.prototype.animate) {
    var imgs = Array.prototype.slice.call(panel.querySelectorAll('.camp-img'));
    imgs.forEach(function (im) { im.style.opacity = '0'; });
    var pio = new IntersectionObserver(function (en) {
      if (!en[0].isIntersecting) return; pio.disconnect();
      var vw = window.innerWidth;
      imgs.forEach(function (im, i) {
        var r = im.getBoundingClientRect(), fromLeft = i % 2 === 0;
        var dx = fromLeft ? -(r.left + r.width + 40) : (vw - r.left + 40), dy = (i % 3 - 1) * 60, rot = fromLeft ? -18 : 18;
        im.animate([{ transform: 'translate(' + dx + 'px,' + dy + 'px) rotate(' + rot + 'deg) scale(1.3)', opacity: 0 },
                    { transform: 'translate(0,0) rotate(' + (rot / -6) + 'deg) scale(1.05)', opacity: 1, offset: .82 },
                    { transform: 'none', opacity: 1 }],
                   { duration: 900, delay: i * 90, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' })
          .finished.then(function () { im.style.opacity = ''; });
        setTimeout(function () { im.style.opacity = ''; }, i * 90 + 30);
      });
    }, { threshold: 0.2 });
    pio.observe(panel);
  }

  /* El móvil de CIERZO pasa sus pantallas solo */
  Array.prototype.forEach.call(document.querySelectorAll('[data-cycle]'), function (ph) {
    var pics = ph.querySelectorAll('picture'); if (pics.length < 2) return;
    pics[0].classList.add('on'); var k = 0, timer = 0;
    var step = function () { pics[k].classList.remove('on'); k = (k + 1) % pics.length; pics[k].classList.add('on'); };
    if (reduce) return;
    var cio = new IntersectionObserver(function (en) {
      if (en[0].isIntersecting) { if (!timer) timer = setInterval(step, 2200); }
      else { clearInterval(timer); timer = 0; }
    });
    cio.observe(ph);
  });

  /* «hola.»: cada letra se puede arrastrar y vuelve a su sitio con un rebote */
  var bw = document.querySelector('.contact .big-word');
  if (bw && !reduce && window.matchMedia('(pointer: fine)').matches) {
    var txt = bw.textContent; bw.textContent = '';
    txt.split('').forEach(function (ch) { var s = document.createElement('span'); s.className = 'hl-l'; s.textContent = ch; bw.appendChild(s); });
    Array.prototype.forEach.call(bw.querySelectorAll('.hl-l'), function (l) {
      var sx = 0, sy = 0, dx = 0, dy = 0, on = false;
      l.addEventListener('pointerdown', function (e) { on = true; sx = e.clientX - dx; sy = e.clientY - dy; l.setPointerCapture(e.pointerId); l.classList.add('drag'); l.getAnimations().forEach(function (a) { a.cancel(); }); });
      l.addEventListener('pointermove', function (e) { if (!on) return; dx = e.clientX - sx; dy = e.clientY - sy; l.style.transform = 'translate(' + dx + 'px,' + dy + 'px) rotate(' + (dx / 18) + 'deg)'; });
      var up = function () {
        if (!on) return; on = false; l.classList.remove('drag');
        var from = l.style.transform; l.style.transform = '';
        l.animate([{ transform: from }, { transform: 'none' }], { duration: 900, easing: 'linear(0, 0.25 9%, 0.87 22%, 1.1 30%, 1.04 40%, 0.98 52%, 1.005 70%, 1)' });
        dx = dy = 0;
      };
      l.addEventListener('pointerup', up); l.addEventListener('pointercancel', up);
    });
  }
})();

/* ---- v11 · El fondo toma el color de la marca y el móvil de CIERZO avanza con el scroll ---- */
(function () {
  'use strict';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var body = document.body;

  /* Fondo con el color de la marca: se activa al dejar atrás la cabecera del caso y se quita al llegar al contacto */
  if (body.hasAttribute('data-brand')) {
    var hero = document.querySelector('.case-hero'), contact = document.querySelector('#contacto, .contact, .case-contact');
    var tk = false;
    var tint = function () {
      tk = false;
      var mid = window.innerHeight * 0.6;
      var past = hero ? hero.getBoundingClientRect().bottom < mid : window.scrollY > 300;
      var atEnd = contact ? contact.getBoundingClientRect().top < mid : false;
      body.classList.toggle('tinted', past && !atEnd);
    };
    window.addEventListener('scroll', function () { if (!tk) { tk = true; requestAnimationFrame(tint); } }, { passive: true });
    window.addEventListener('resize', tint); tint();
  }

  /* Pantallas de la app que avanzan según bajas */
  var ph = document.querySelector('[data-scrub]');
  if (ph) {
    var pics = ph.querySelectorAll('picture'), n = pics.length, cur = -1;
    var track = ph.closest('.scrub-track'), fig = ph.closest('.sc');
    var cnt = fig && fig.querySelector('.sc-count b'), bar = fig && fig.querySelector('.sc-prog');
    var show = function (k) {
      if (k === cur) return;
      if (cur >= 0) pics[cur].classList.remove('on');
      pics[k].classList.add('on'); cur = k;
      if (cnt) cnt.textContent = k + 1;
    };
    show(0);
    if (!reduce && track) {
      var ticking = false;
      var upd = function () {
        ticking = false;
        var r = track.getBoundingClientRect(), span = r.height - window.innerHeight;
        var p = span > 0 ? Math.min(1, Math.max(0, -r.top / span)) : 0;
        show(Math.min(n - 1, Math.floor(p * n)));
        if (bar) bar.style.setProperty('--p', p.toFixed(3));
      };
      window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(upd); } }, { passive: true });
      window.addEventListener('resize', upd); upd();
    }
  }
})();

/* v13c · visor de simuladores del TFM (escala el prototipo de 1440×900 al ancho disponible) */
(function () {
  var box = document.querySelector('[data-sim]'); if (!box) return;
  var stage = box.querySelector('.sim-stage'), frame = box.querySelector('iframe'),
      url = box.querySelector('.sim-url'), open = box.querySelector('.sim-open'),
      tabs = Array.prototype.slice.call(box.querySelectorAll('.sim-tab'));
  function fit() { var w = stage.clientWidth || 1; stage.style.setProperty('--sc', Math.min(1, w / 1440).toFixed(4)); }
  fit(); window.addEventListener('resize', fit);
  if ('ResizeObserver' in window) new ResizeObserver(fit).observe(stage);
  function sel(i, focus) {
    tabs.forEach(function (t, k) { t.setAttribute('aria-selected', k === i ? 'true' : 'false'); t.tabIndex = k === i ? 0 : -1; });
    var t = tabs[i]; frame.src = t.getAttribute('data-src'); frame.title = 'Simulador: ' + t.getAttribute('data-title');
    stage.setAttribute('aria-labelledby', t.id); url.textContent = t.getAttribute('data-title'); open.href = t.getAttribute('data-src');
    if (focus) t.focus();
  }
  tabs.forEach(function (t, i) {
    t.tabIndex = i === 0 ? 0 : -1;
    t.addEventListener('click', function () { sel(i); });
    t.addEventListener('keydown', function (e) {
      var k = e.key, n = tabs.length;
      if (k === 'ArrowRight' || k === 'ArrowLeft') { e.preventDefault(); sel((i + (k === 'ArrowRight' ? 1 : n - 1)) % n, true); }
      if (k === 'Home') { e.preventDefault(); sel(0, true); } if (k === 'End') { e.preventDefault(); sel(n - 1, true); }
    });
  });
})();

/* ---- Contacto desplegable en cabecera ---- */
(function(){
  var header=document.querySelector('header.site'); if(!header) return;
  var cta=header.querySelector('.nav-cta');
  if(!cta){var links=header.querySelectorAll('a');for(var i=0;i<links.length;i++){if(/contacto|hablemos|contact|talk/i.test(links[i].textContent)){cta=links[i];break;}}}
  if(!cta||cta.dataset.contactMenu) return; cta.dataset.contactMenu='1';
  var en=/^en/i.test(document.documentElement.lang||'');
  var mail=document.querySelector('a[href^="mailto:"]');
  var tel=document.querySelector('a[href^="tel:"]');
  var li=document.querySelector('a[href*="linkedin.com"]');
  var email=mail?mail.getAttribute('href').replace('mailto:','').split('?')[0]:'carlosubu@gmail.com';
  var phoneHref=tel?tel.getAttribute('href'):'tel:+34640612904';
  var phone=tel?tel.textContent.trim():'+34 640 61 29 04';
  var liHref=li?li.getAttribute('href'):'https://www.linkedin.com/in/carlos-osuna-ubu/';
  var wrap=document.createElement('span'); wrap.className='contact-menu-wrap';
  cta.parentNode.insertBefore(wrap,cta);
  var btn=document.createElement('button'); btn.type='button';
  btn.className=(cta.className||'')+' contact-menu-btn';
  btn.textContent=cta.textContent.trim()+' \u25BE';
  btn.setAttribute('aria-haspopup','true'); btn.setAttribute('aria-expanded','false'); btn.setAttribute('aria-controls','contactMenu');
  var menu=document.createElement('div'); menu.className='contact-menu'; menu.id='contactMenu'; menu.setAttribute('role','menu');
  menu.setAttribute('aria-label',en?'Contact options':'Formas de contacto');
  function item(href,label,sub,external){
    var a=document.createElement('a'); a.href=href; a.setAttribute('role','menuitem');
    if(external){a.target='_blank';a.rel='noopener';}
    var s=document.createElement('span'); s.textContent=label;
    var sm=document.createElement('small'); sm.textContent=sub; s.appendChild(sm);
    var ar=document.createElement('span'); ar.textContent=external?'\u2197':'\u2192'; ar.setAttribute('aria-hidden','true');
    a.appendChild(s); a.appendChild(ar); menu.appendChild(a); return a;
  }
  item('mailto:'+email,en?'Write an email':'Escribir un email',email,false);
  item(phoneHref,en?'Call':'Llamar',phone,false);
  item(liHref,'LinkedIn','linkedin.com/in/carlos-osuna-ubu',true);
  var copy=document.createElement('button'); copy.type='button'; copy.setAttribute('role','menuitem');
  var cs=document.createElement('span'); cs.textContent=en?'Copy email':'Copiar email';
  var csm=document.createElement('small'); csm.textContent=email; cs.appendChild(csm);
  copy.appendChild(cs); menu.appendChild(copy);
  copy.addEventListener('click',function(){
    function done(){csm.textContent=en?'Copied!':'\u00A1Copiado!';setTimeout(function(){csm.textContent=email;},2000);}
    if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(email).then(done).catch(done);}
    else{var t=document.createElement('textarea');t.value=email;document.body.appendChild(t);t.select();try{document.execCommand('copy');}catch(e){}t.remove();done();}
  });
  wrap.appendChild(btn); wrap.appendChild(menu); cta.remove(); var tools=header.querySelector('.nav-tools'); if(tools) tools.insertBefore(wrap,tools.firstChild);
  function open(){menu.classList.add('open');btn.setAttribute('aria-expanded','true');}
  function close(){menu.classList.remove('open');btn.setAttribute('aria-expanded','false');}
  function isOpen(){return menu.classList.contains('open');}
  btn.addEventListener('click',function(e){e.stopPropagation();isOpen()?close():open();});
  btn.addEventListener('keydown',function(e){if(e.key==='ArrowDown'){e.preventDefault();open();var f=menu.querySelector('a,button');if(f)f.focus();}});
  document.addEventListener('click',function(e){if(isOpen()&&!wrap.contains(e.target))close();});
  document.addEventListener('keydown',function(e){if(e.key==='Escape'&&isOpen()){close();btn.focus();}});
  menu.addEventListener('keydown',function(e){
    var items=Array.prototype.slice.call(menu.querySelectorAll('a,button'));var idx=items.indexOf(document.activeElement);
    if(e.key==='ArrowDown'){e.preventDefault();(items[idx+1]||items[0]).focus();}
    if(e.key==='ArrowUp'){e.preventDefault();(items[idx-1]||items[items.length-1]).focus();}
  });
})();

/* ---- v8 · Auditoría UX: galería plegada, flotantes y timeline ---- */
(function () {
  'use strict';
  var en = (document.documentElement.lang || 'es').slice(0, 2) === 'en';
  /* Galería: muestra 6 diapositivas y un botón para ver el resto */
  Array.prototype.forEach.call(document.querySelectorAll('.gallery[data-lightbox]'), function (g) {
    var n = g.querySelectorAll('.shot').length; if (n <= 8) return;
    g.classList.add('is-collapsed');
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'btn btn-ghost gallery-more';
    b.textContent = en ? 'See all ' + n + ' slides' : 'Ver las ' + n + ' diapositivas';
    b.addEventListener('click', function () { g.classList.remove('is-collapsed'); b.remove(); var f = g.querySelectorAll('.shot button')[6]; if (f) f.focus(); });
    g.insertAdjacentElement('afterend', b);
  });
  /* Botones flotantes: se apartan al leer hacia abajo en móvil */
  var fab = document.getElementById('esicFab'), top = document.querySelector('.to-top');
  var mq = window.matchMedia('(max-width: 620px)'), lastY = window.scrollY, idle;
  var hide = function (h) { [fab, top].forEach(function (el) { if (el) el.classList.toggle('is-hidden', h); }); };
  /* Barra de progreso de la experiencia */
  var fill = document.getElementById('tlFill');
  window.addEventListener('scroll', function () {
    var y = window.scrollY;
    if (fill) fill.classList.toggle('on', parseFloat(fill.style.height) > 4);
    if (mq.matches && (fab || top)) {
      var pop = document.getElementById('esicPop');
      if (!(pop && !pop.hidden)) hide(y > lastY && y > 300);
      clearTimeout(idle); idle = setTimeout(function () { hide(false); }, 900);
    }
    lastY = y;
  }, { passive: true });
})();

/* ---- v9 · Simulador de campaña SEM ---- */
(function () {
  'use strict';
  var sim = document.getElementById('sim'); if (!sim) return;
  var en = (document.documentElement.lang || 'es').slice(0, 2) === 'en', loc = en ? 'en-GB' : 'es-ES';
  var $ = function (id) { return document.getElementById(id); };
  var keys = ['budget', 'cpc', 'ctr', 'cr', 'aov'], inp = {};
  keys.forEach(function (k) { inp[k] = $('sim-' + k); });
  var nf = function (v, d) { return v.toLocaleString(loc, { minimumFractionDigits: d || 0, maximumFractionDigits: d || 0, useGrouping: 'always' }); };
  var eur = function (v, d) { return en ? '€' + nf(v, d) : nf(v, d) + ' €'; };
  var fmtIn = function (k, v) {
    if (k === 'budget') return eur(v); if (k === 'aov') return eur(v);
    if (k === 'cpc') return eur(v, 2);
    return nf(v, 1) + (en ? '%' : ' %');
  };
  var prev = {};
  var put = function (id, txt) {
    var el = $(id); if (!el || el.textContent === txt) return;
    el.textContent = txt;
    if (prev[id] !== undefined) { el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump'); }
    prev[id] = txt;
  };
  var width = function (v, max) { return max > 1 && v > 0 ? Math.max(3, Math.log10(v) / Math.log10(max) * 100) : 0; };
  var verdict = function (r, cpa) {
    if (r >= 4) return en ? 'Very profitable: every €1 invested brings back ' + eur(r, 2) + '. Time to scale, watching that CPC does not shoot up.' : 'Muy rentable: por cada 1 € invertido vuelven ' + eur(r, 2) + '. Toca escalar, vigilando que el CPC no se dispare.';
    if (r >= 2) return en ? 'Profitable: every €1 brings back ' + eur(r, 2) + '. Better landing pages or higher order value would push it further.' : 'Rentable: por cada 1 € vuelven ' + eur(r, 2) + '. Mejorar la landing o subir el ticket la llevaría más lejos.';
    if (r >= 1) return en ? 'It pays for itself, but barely: once product costs are included it may lose money. I would optimise CPC and conversion before scaling.' : 'Se paga sola, pero justa: con el coste del producto puede perder dinero. Optimizaría CPC y conversión antes de escalar.';
    return en ? 'Losing money: each sale costs ' + eur(cpa) + ' to win. Cut CPC with negative keywords and improve the landing before spending more.' : 'Pierde dinero: cada venta cuesta ' + eur(cpa) + ' conseguirla. Bajaría el CPC con negativas y mejoraría la landing antes de invertir más.';
  };
  var calc = function () {
    var v = {}; keys.forEach(function (k) {
      var el = inp[k]; v[k] = parseFloat(el.value);
      el.style.setProperty('--fill', ((v[k] - el.min) / (el.max - el.min) * 100) + '%');
      $('sim-' + k + '-v').textContent = fmtIn(k, v[k]);
    });
    var clicks = v.budget / v.cpc, imp = clicks / (v.ctr / 100), conv = clicks * v.cr / 100, rev = conv * v.aov;
    var roas = rev / v.budget, cpa = conv > 0 ? v.budget / conv : 0;
    put('sim-o-clicks', nf(clicks)); put('sim-o-conv', nf(conv)); put('sim-o-rev', eur(rev)); put('sim-o-cpa', eur(cpa));
    put('sim-o-roas', nf(roas, 2) + 'x');
    $('sim-o-imp').textContent = nf(imp); $('sim-o-clk2').textContent = nf(clicks); $('sim-o-cnv2').textContent = nf(conv);
    $('sim-f-imp').style.width = '100%'; $('sim-f-clk').style.width = width(clicks, imp) + '%'; $('sim-f-cnv').style.width = width(conv, imp) + '%';
    $('sim-o-bar').style.width = Math.min(100, roas * 10) + '%';
    sim.querySelector('.sem-roas').classList.toggle('low', roas < 1);
    $('sim-o-verdict').textContent = verdict(roas, cpa);
    var lr = $('sem-live-roas'), lc = $('sem-live-conv'); if (lr) { lr.textContent = nf(roas, 2) + 'x'; lc.textContent = nf(conv); }
  };
  var pres = Array.prototype.slice.call(sim.querySelectorAll('.sem-pre'));
  keys.forEach(function (k) { inp[k].addEventListener('input', function () { pres.forEach(function (b) { b.setAttribute('aria-pressed', 'false'); }); calc(); }); });
  pres.forEach(function (b) {
    b.addEventListener('click', function () {
      var p = b.dataset.p.split(',');
      keys.forEach(function (k, i) { inp[k].value = p[i]; });
      pres.forEach(function (o) { o.setAttribute('aria-pressed', o === b ? 'true' : 'false'); });
      calc();
    });
  });
  calc();
})();

/* ---- v12 · Proyectos en lista editorial: filtros, portada que sigue al cursor y KPI ---- */
(function () {
  'use strict';
  var box = document.getElementById('casos'); if (!box) return;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fmt = function (v, d) { return v.toLocaleString(LOC, { minimumFractionDigits: d, maximumFractionDigits: d, useGrouping: 'always' }); };
  var count = function (b) {
    if (reduce || b.dataset.busy) return;
    var v = +b.dataset.v, d = +b.dataset.dec, s = b.dataset.suf || '', pre = b.dataset.pre || '', t0 = performance.now(); b.dataset.busy = '1';
    (function st(t) { var k = Math.min(1, (t - t0) / 900), e = 1 - Math.pow(1 - k, 3); b.textContent = pre + fmt(v * e, d) + s; if (k < 1) requestAnimationFrame(st); else delete b.dataset.busy; })(t0);
  };
  Array.prototype.forEach.call(box.querySelectorAll('.pl-row a'), function (a) {
    var peek = a.querySelector('.pl-peek'), meta = a.querySelector('.pl-meta'), kpi = a.querySelector('.pl-kpi');
    a.addEventListener('mouseenter', function () { if (kpi) count(kpi); });
    a.addEventListener('focus', function () { if (kpi) count(kpi); });
    /* La portada vive en el hueco entre el nombre y el resultado: nunca los tapa */
    var brand = a.querySelector('.pl-brand');
    var place = function (cx) {
      if (window.innerWidth <= 640) return;
      var rg = document.createRange(); rg.selectNodeContents(brand);
      var r = a.getBoundingClientRect(), b = rg.getBoundingClientRect(), m = meta.getBoundingClientRect();
      var start = b.right - r.left + 28, end = m.left - r.left - 28, room = end - start;
      var w = Math.max(0, Math.min(300, room));
      a.classList.toggle('no-peek', w < 140);
      peek.style.setProperty('--w', w + 'px');
      var x = cx == null ? start + (room - w) / 2 : Math.max(start, Math.min(end - w, cx - r.left - w / 2));
      peek.style.setProperty('--x', x + 'px');
      peek.style.setProperty('--r', cx == null ? '-4deg' : ((((cx - r.left) / r.width) - .5) * 10).toFixed(1) + 'deg');
    };
    a.addEventListener('mouseenter', function (e) { place(e.clientX); });
    a.addEventListener('mousemove', function (e) { place(e.clientX); });
    a.addEventListener('focus', function () { place(null); });
  });
  var fs = Array.prototype.slice.call(box.querySelectorAll('.pl-f'));
  fs.forEach(function (b) {
    b.addEventListener('click', function () {
      fs.forEach(function (o) { o.setAttribute('aria-pressed', o === b ? 'true' : 'false'); });
      var f = b.dataset.f;
      Array.prototype.forEach.call(box.querySelectorAll('.pl-row'), function (row) { row.classList.toggle('is-out', f !== 'all' && row.dataset.f.split(' ').indexOf(f) < 0); });
    });
  });
})();

/* ---- v13 · PlayStation: votación simulada Peter vs Miles ---- */
(function () {
  'use strict';
  var box = document.querySelector('[data-vote]'); if (!box) return;
  var res = box.nextElementSibling, va = res.querySelector('.va'), vb = res.querySelector('.vb'), note = res.querySelector('.vote-note');
  var base = { a: 1243, b: 1186 };
  Array.prototype.forEach.call(box.querySelectorAll('.side'), function (btn) {
    btn.addEventListener('click', function () {
      var k = btn.dataset.k, v = { a: base.a + (k === 'a' ? 1 : 0), b: base.b + (k === 'b' ? 1 : 0) };
      var pa = Math.round(v.a / (v.a + v.b) * 100), pb = 100 - pa;
      Array.prototype.forEach.call(box.querySelectorAll('.side'), function (o) { o.setAttribute('aria-pressed', o === btn ? 'true' : 'false'); });
      box.classList.add('voted'); res.hidden = false;
      var u = __EN ? '%' : ' %'; va.firstChild.textContent = pa + u; vb.firstChild.textContent = pb + u;
      requestAnimationFrame(function () { va.style.flexBasis = pa + '%'; vb.style.flexBasis = pb + '%'; });
      note.textContent = note.dataset.note;
    });
  });
})();

/* ---- v14 · Cómo trabajo: pestañas que avanzan solas hasta que el usuario elige ---- */
(function () {
  'use strict';
  var box = document.getElementById('metodo-x'); if (!box) return;
  var data; try { data = JSON.parse(document.getElementById('mt-data').textContent); } catch (e) { return; }
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var tabs = Array.prototype.slice.call(box.querySelectorAll('.mt-tab')), panel = box.querySelector('.mt-panel'), body = box.querySelector('.mt-body');
  var steps = Array.prototype.slice.call(box.querySelectorAll('.mt-funnel li'));
  var q = function (s) { return panel.querySelector(s); };
  var chips = function (arr) { return arr.map(function (x) { var s = document.createElement('span'); s.textContent = x; return s; }); };
  var cur = 0, auto = !reduce, timer = 0, DUR = 6000;
  var fill = function (el, nodes) { el.textContent = ''; nodes.forEach(function (n) { el.appendChild(n); }); };
  var show = function (i, focus) {
    cur = i; var d = data[i];
    tabs.forEach(function (t, k) { var on = k === i; t.setAttribute('aria-selected', on ? 'true' : 'false'); t.tabIndex = on ? 0 : -1; });
    if (focus) tabs[i].focus();
    panel.setAttribute('aria-labelledby', tabs[i].id);
    steps.forEach(function (s, k) { s.classList.toggle('on', k === i); s.classList.toggle('done', k < i); });
    q('.mt-pn').textContent = d.n; q('.mt-pt').textContent = d.t; q('.mt-q').textContent = d.q;
    fill(q('.mt-do'), d.do.map(function (x) { var li = document.createElement('li'); li.textContent = x; return li; }));
    fill(q('.mt-deliv'), chips(d.deliv)); fill(q('.mt-kpi'), chips(d.kpi));
    var ex = q('.mt-ex'); ex.href = d.case + '.html'; q('.mt-cn').textContent = d.cname; q('.mt-ext').textContent = d.cex;
    body.classList.remove('swap'); void body.offsetWidth; body.classList.add('swap');
    /* reinicia la barra de la pestaña */
    var bar = tabs[i].querySelector('.mt-bar'); bar.style.animation = 'none'; void bar.offsetWidth; bar.style.animation = '';
    schedule();
  };
  var schedule = function () { clearTimeout(timer); if (auto && inView) timer = setTimeout(function () { show((cur + 1) % data.length); }, DUR); };
  var stop = function () { auto = false; clearTimeout(timer); box.classList.add('paused'); };
  tabs.forEach(function (t, k) {
    t.addEventListener('click', function () { stop(); show(k); });
    t.addEventListener('keydown', function (e) {
      var n = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0;
      if (n) { e.preventDefault(); stop(); show((k + n + data.length) % data.length, true); }
    });
  });
  steps.forEach(function (s, k) { s.addEventListener('click', function () { stop(); show(k); }); });
  box.addEventListener('mouseenter', function () { clearTimeout(timer); });
  box.addEventListener('mouseleave', schedule);
  var inView = false;
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (en) { inView = en[0].isIntersecting; if (inView) schedule(); else clearTimeout(timer); }, { threshold: 0.4 }).observe(box);
  }
  if (reduce) box.classList.add('paused');
  show(0);
})();

/* ---- v15 · Cómo trabajo: la fase visible marca el embudo ---- */
(function () {
  'use strict';
  var box = document.getElementById('metodo-v2'); if (!box) return;
  var steps = Array.prototype.slice.call(box.querySelectorAll('.mx-step'));
  var marks = Array.prototype.slice.call(box.querySelectorAll('.mx-funnel a, .mx-prog a'));
  var set = function (i) {
    steps.forEach(function (s, k) { s.classList.toggle('on', k === i); });
    marks.forEach(function (m) { var k = +m.dataset.i; m.classList.toggle('on', k === i); m.classList.toggle('done', k < i); if (k === i) m.setAttribute('aria-current', 'step'); else m.removeAttribute('aria-current'); });
  };
  set(0);
  if ('IntersectionObserver' in window) {
    var vis = {};
    var io = new IntersectionObserver(function (en) {
      en.forEach(function (e) { vis[e.target.dataset.i] = e.intersectionRatio; });
      var best = -1, bi = 0; Object.keys(vis).forEach(function (k) { if (vis[k] > best) { best = vis[k]; bi = +k; } });
      if (best > 0) set(bi);
    }, { rootMargin: '-35% 0px -35% 0px', threshold: [0, .25, .5, .75, 1] });
    steps.forEach(function (s) { io.observe(s); });
  } else { steps.forEach(function (s) { s.classList.add('on'); }); }
})();
