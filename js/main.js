/* SODI — "Shard Shift" motion system
   Pins are created before plain triggers (see notes in README). */
(function () {
  'use strict';

  var html = document.documentElement;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var S = window.SODI || { lang: 'en', t: {} };
  var RTL = S.lang === 'ar';
  var DIR = RTL ? -1 : 1;
  var reduced = html.classList.contains('reduced');
  var fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  var rand = function (a, b) { return a + Math.random() * (b - a); };
  var pick = function (arr) { return arr[(Math.random() * arr.length) | 0]; };

  // Language switch works with or without GSAP.
  var langBtn = $('[data-lang-toggle]');

  if (!window.gsap || !window.ScrollTrigger) {
    html.classList.add('reduced');
    html.classList.remove('curtain-in');
    try { sessionStorage.removeItem('sodi-curtain'); } catch (e) {}
    if (langBtn) langBtn.addEventListener('click', switchLang);
    basics();
    return;
  }

  var gsap = window.gsap;
  var ScrollTrigger = window.ScrollTrigger;
  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.config({ ignoreMobileResize: true });

  /* ---------------------------------------------------------
     Palettes (taken from the faceted can artwork)
     --------------------------------------------------------- */
  var PAL = {
    cola:   { fill: ['#1f3dff', '#2240ff', '#1c39f2', '#2645ff'], fg: '#ffffff' },
    zero:   { fill: ['#12142e', '#151833', '#101229', '#181c3b'], fg: '#ffffff' },
    lemon:  { fill: ['#8edb2b', '#93de31', '#89d726', '#97e137'], fg: '#0d0d14' },
    orange: { fill: ['#ff6b12', '#ff711b', '#fa660c', '#ff7722'], fg: '#0d0d14' }
  };
  var FLAVS = ['cola', 'zero', 'lemon', 'orange'];

  /* Faceted triangle mesh, like the can graphics. */
  function shardMesh(svg, palette, cols, rows, w, h, spikes) {
    var ns = 'http://www.w3.org/2000/svg';
    var g = document.createElementNS(ns, 'g');
    var pts = [];
    for (var y = 0; y <= rows; y++) {
      pts[y] = [];
      for (var x = 0; x <= cols; x++) {
        var edgeX = x === 0 || x === cols, edgeY = y === 0 || y === rows;
        pts[y][x] = [
          (x / cols) * w + (edgeX ? 0 : rand(-0.36, 0.36) * (w / cols)),
          (y / rows) * h + (edgeY ? 0 : rand(-0.36, 0.36) * (h / rows))
        ];
      }
    }
    for (var r = 0; r < rows; r++) {
      for (var c = 0; c < cols; c++) {
        var a = pts[r][c], b = pts[r][c + 1], d = pts[r + 1][c], e = pts[r + 1][c + 1];
        var tris = Math.random() > 0.5 ? [[a, b, e], [a, e, d]] : [[a, b, d], [b, e, d]];
        tris.forEach(function (tri) {
          var p = document.createElementNS(ns, 'polygon');
          p.setAttribute('points', tri.map(function (q) { return q[0].toFixed(1) + ',' + q[1].toFixed(1); }).join(' '));
          p.setAttribute('fill', pick(palette));
          // slight overlap hides hairline seams between triangles
          p.setAttribute('stroke', p.getAttribute('fill'));
          p.setAttribute('stroke-width', w > 200 ? '1.2' : '0.12');
          g.appendChild(p);
        });
      }
    }
    // Long spikes radiating from the middle, like the can artwork's burst.
    if (spikes) {
      var ns2 = 'http://www.w3.org/2000/svg', big = Math.max(w, h);
      var tones = [palette[palette.length - 1], palette[palette.length - 2], palette[3], palette[0]];
      for (var k = 0; k < spikes; k++) {
        var ang = (k / spikes) * Math.PI * 2 + rand(-0.25, 0.25);
        var cx = w * rand(0.4, 0.6), cy = h * rand(0.4, 0.6);
        var len = big * rand(0.35, 0.75), half = big * rand(0.025, 0.06);
        var tip = [cx + Math.cos(ang) * len, cy + Math.sin(ang) * len];
        var b1 = [cx + Math.cos(ang + Math.PI / 2) * half, cy + Math.sin(ang + Math.PI / 2) * half];
        var b2 = [cx - Math.cos(ang + Math.PI / 2) * half, cy - Math.sin(ang + Math.PI / 2) * half];
        var sp = document.createElementNS(ns2, 'polygon');
        sp.setAttribute('points', [b1, tip, b2].map(function (q) { return q[0].toFixed(1) + ',' + q[1].toFixed(1); }).join(' '));
        sp.setAttribute('fill', tones[k % tones.length]);
        sp.setAttribute('opacity', '0.9');
        g.appendChild(sp);
      }
    }
    svg.appendChild(g);
    return g;
  }

  /* ---------------------------------------------------------
     Smooth scroll
     --------------------------------------------------------- */
  var lenis = null;
  if (!reduced && window.Lenis) {
    lenis = new window.Lenis({ lerp: 0.09, smoothWheel: true, prevent: function (n) { return !!(n.closest && n.closest('[data-lenis-prevent], .menu')); } });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(function (time) { lenis.raf(time * 1000); });
    gsap.ticker.lagSmoothing(0);
  }
  function scrollToTarget(target) {
    if (lenis) lenis.scrollTo(target, { offset: 0, duration: 1.3 });
    else if (typeof target === 'number') window.scrollTo({ top: target, behavior: reduced ? 'auto' : 'smooth' });
    else target.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
  }
  $$('a[href^="#"]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      var id = a.getAttribute('href');
      var el = id === '#top' ? document.body : $(id);
      if (!el) return;
      e.preventDefault();
      closeMenu();
      scrollToTarget(id === '#top' ? 0 : el);
    });
  });

  basics();
  curtainOut();

  if (reduced) {
    // Static but complete: build the hero shard art once and stop.
    $$('[data-count]').forEach(function (el) { el.textContent = el.dataset.count; });
    return;
  }

  /* =========================================================
     1. HERO — four cans fan in, gentle depth on the mouse
     ========================================================= */
  var topCans = $$('.top__can');
  var colaCan = $('.top__can--cola');
  var fanCans = topCans.filter(function (c) { return c !== colaCan; });

  // "SODA" letters rise one by one (the word keeps its real text for screen readers).
  var soda = $('.top__soda');
  soda.setAttribute('aria-label', soda.textContent);
  if (!RTL) {
    soda.innerHTML = soda.textContent.split('').map(function (ch) { return '<span class="ch" aria-hidden="true">' + ch + '</span>'; }).join('');
  }
  var sodaParts = RTL ? [soda] : $$('.ch', soda);

  // Fan start: every can sits stacked behind the cola can.
  var colaBox = colaCan.getBoundingClientRect();
  var rot = function (el) { return parseFloat(getComputedStyle(el).rotate) || 0; };
  fanCans.forEach(function (c) {
    var b = c.getBoundingClientRect();
    gsap.set(c, { x: (colaBox.left + colaBox.width / 2) - (b.left + b.width / 2), rotation: rot(colaCan) - rot(c), opacity: 0 });
  });

  gsap.timeline({ delay: html.classList.contains('curtain-in') ? 0.5 : 0.1 })
    .from('.top__eyebrow', { y: 20, opacity: 0, duration: 0.6, ease: 'power3.out' }, 0)
    .from(sodaParts, { yPercent: 80, opacity: 0, duration: 0.7, ease: 'back.out(1.8)', stagger: 0.06 }, 0.05)
    .from('.top__is', { scale: 0, rotation: -200, duration: 0.7, ease: 'back.out(2.2)' }, 0.4)
    .from('.top__wordmark', { scale: 1.5, skewX: -20, opacity: 0, duration: 0.45, ease: 'power4.in' }, 0.55)
    .to(sodaParts, { y: -6, duration: 0.08, yoyo: true, repeat: 1, ease: 'power1.out' }, 1.0)
    // Cola can drops in and lands with a squash...
    .from(colaCan, { yPercent: -130, rotation: -18, duration: 0.7, ease: 'power3.in' }, 0.3)
    .to(colaCan, { scaleY: 0.9, scaleX: 1.06, transformOrigin: '50% 100%', duration: 0.08, ease: 'power1.out' }, 1.0)
    .to(colaCan, { scaleY: 1, scaleX: 1, duration: 0.6, ease: 'elastic.out(1, 0.4)' }, 1.08)
    // ...then the rest fan out from behind it like a hand of cards.
    .to(fanCans, { x: 0, rotation: 0, opacity: 1, duration: 0.9, ease: 'back.out(1.5)', stagger: 0.08 }, 1.02)
    .from('.top__foot > *', { y: 30, opacity: 0, duration: 0.7, ease: 'power3.out', stagger: 0.08 }, 0.8)
    // Then a gentle, out-of-step sway.
    .add(function () {
      topCans.forEach(function (c, k) {
        gsap.to(c, { rotation: k % 2 ? 1.6 : -1.6, duration: 2.4 + k * 0.35, ease: 'sine.inOut', yoyo: true, repeat: -1 });
      });
    }, 2.1);
  // Each can sits at its own depth: no shared perspective, so nothing grows or drifts off the edge.
  var depth = [0.35, 0.6, 0.8, 1];
  var canMoves = topCans.map(function (c) { return gsap.quickTo(c, 'x', { duration: 0.9, ease: 'power3' }); });
  if (fine) {
    $('.top').addEventListener('pointermove', function (e) {
      var nx = e.clientX / window.innerWidth - 0.5;
      canMoves.forEach(function (mv, k) { mv(nx * 18 * depth[k]); });
    });
    $('.top').addEventListener('pointerleave', function () { canMoves.forEach(function (mv) { mv(0); }); });
    topCans.forEach(function (c) {
      c.addEventListener('pointerenter', function () { gsap.to(c, { y: -18, duration: 0.4, ease: 'back.out(2)' }); });
      c.addEventListener('pointerleave', function () { gsap.to(c, { y: 0, duration: 0.5, ease: 'power3.out' }); });
    });
  }
  // On scroll the fan opens slightly as the hero leaves.
  gsap.timeline({ scrollTrigger: { trigger: '.top', start: 'top top', end: 'bottom top', scrub: 0.6 } })
    .fromTo(topCans, { yPercent: 0 }, { yPercent: function (k) { return -6 - k * 4; }, ease: 'none' }, 0)
    .fromTo('.top__head', { y: 0 }, { y: 60, ease: 'none' }, 0);
  /* =========================================================
     3. TAPES — speed follows scroll velocity
     ========================================================= */
  var tapes = $$('.tape__track').map(function (track, k) {
    var dir = (k === 0 ? -1 : 1) * DIR;
    var tw = gsap.fromTo(track, { xPercent: dir < 0 ? 0 : -25 }, { xPercent: dir < 0 ? -25 : 0, duration: 26 + k * 6, ease: 'none', repeat: -1 });
    return tw;
  });
  var boost = { v: 1 };
  ScrollTrigger.create({
    trigger: '.tapes', start: 'top bottom', end: 'bottom top',
    onUpdate: function (self) {
      var v = Math.min(3, 1 + Math.abs(self.getVelocity()) / 700);
      gsap.to(boost, { v: v, duration: 0.2, overwrite: true, onUpdate: function () { tapes.forEach(function (t) { t.timeScale(boost.v); }); } });
      gsap.to(boost, { v: 1, duration: 1.2, delay: 0.25, ease: 'power2.out', onUpdate: function () { tapes.forEach(function (t) { t.timeScale(boost.v); }); } });
    }
  });
  // CSS already rotates the tapes; these add to it.
  gsap.fromTo('.tape--a', { rotation: 0 }, { rotation: -2.5, ease: 'none', scrollTrigger: { trigger: '.tapes', start: 'top bottom', end: 'bottom top', scrub: true } });

  /* =========================================================
     4. STATEMENT — line rises, lime marker sweeps under "boldness"
     ========================================================= */
  function placeScribble() {}
  gsap.fromTo('.statement__lead', { y: 40, opacity: 0 }, { y: 0, opacity: 1, duration: 0.9, ease: 'power3.out', scrollTrigger: { trigger: '.statement', start: 'top 75%' } });
  gsap.fromTo('.statement__lead mark', { '--m': 0 }, { '--m': 1, duration: 0.8, delay: 0.45, ease: 'power3.inOut', scrollTrigger: { trigger: '.statement', start: 'top 75%' } });
  gsap.fromTo('.statement__rest, .statement__facts li', { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: 0.7, ease: 'power3.out', stagger: 0.08, scrollTrigger: { trigger: '.statement__side', start: 'top 85%' } });
  /* =========================================================
     5. STORY — title rises, numbers count, panels slide up
     ========================================================= */
  gsap.fromTo('.era__title > span', { yPercent: 40, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.9, ease: 'power4.out', stagger: 0.1, scrollTrigger: { trigger: '.era__title', start: 'top 85%' } });
  gsap.fromTo('.era__copy > *', { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: 0.8, ease: 'power3.out', stagger: 0.08, scrollTrigger: { trigger: '.era__copy', start: 'top 88%' } });
  $$('[data-count]').forEach(function (b) { if (+b.dataset.count) b.textContent = '0'; });
  $$('.era__stats li').forEach(function (st, k) {
    gsap.fromTo(st, { y: 30, opacity: 0 }, {
      y: 0, opacity: 1, duration: 0.7, ease: 'power3.out', delay: k * 0.08,
      scrollTrigger: { trigger: '.era__stats', start: 'top 88%' },
      onComplete: function () {
        var b = $('b[data-count]', st);
        if (!b || !+b.dataset.count) return;
        var o = { v: 0 }, to = +b.dataset.count;
        gsap.to(o, { v: to, duration: 0.8, ease: 'power2.out', onUpdate: function () { b.textContent = Math.round(o.v); } });
      }
    });
  });
  gsap.fromTo('.era__pillar', { y: 70, opacity: 0 }, { y: 0, opacity: 1, duration: 0.9, ease: 'back.out(1.3)', stagger: 0.12, scrollTrigger: { trigger: '.era__pillars', start: 'top 88%' } });

  /* =========================================================
     6. FOUNDER — portrait wipes up over a slanted blue panel
     ========================================================= */
  var mkTrig = { trigger: '.maker', start: 'top 70%' };
  gsap.fromTo('.maker__shape', { xPercent: -25 * DIR, opacity: 0 }, { xPercent: 0, opacity: 1, duration: 1, ease: 'expo.out', scrollTrigger: mkTrig });
  gsap.fromTo('.maker__photo img', { clipPath: 'inset(100% 0% 0% 0% round 20px)' }, { clipPath: 'inset(0% 0% 0% 0% round 20px)', duration: 1.1, ease: 'power4.inOut', delay: 0.15, scrollTrigger: mkTrig });
  gsap.fromTo('.maker__badge', { scale: 0, rotation: -12 }, { scale: 1, rotation: 0, duration: 0.6, ease: 'back.out(2.4)', delay: 0.8, scrollTrigger: mkTrig });
  gsap.fromTo('.maker__text > *', { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: 0.8, ease: 'power3.out', stagger: 0.08, scrollTrigger: { trigger: '.maker__text', start: 'top 80%' } });
  gsap.fromTo('.maker__bio mark', { '--m': 0 }, { '--m': 1, duration: 0.8, delay: 0.6, ease: 'power3.inOut', scrollTrigger: { trigger: '.maker__text', start: 'top 80%' } });
  gsap.fromTo('.maker__traits li', { scale: 0.6, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.5, ease: 'back.out(2.2)', stagger: 0.1, delay: 0.5, scrollTrigger: { trigger: '.maker__text', start: 'top 80%' } });
  if (fine) {
    var mk = $('.maker');
    var shX = gsap.quickTo('.maker__shape', 'x', { duration: 1, ease: 'power3' });
    var phX = gsap.quickTo('.maker__photo img', 'x', { duration: 1, ease: 'power3' });
    mk.addEventListener('pointermove', function (e) { var nx = e.clientX / window.innerWidth - 0.5; shX(-nx * 26); phX(nx * 10); });
    mk.addEventListener('pointerleave', function () { shX(0); phX(0); });
  }
  /* =========================================================
     7. FLAVOUR WALL — one panel per flavour; the open one shows
        the can and bottle large. Hover, focus, tap or let it cycle.
     ========================================================= */
  var fws = $$('.fw');
  var fwOpen = 0, fwHover = false, fwIn = false, fwLast = 0;
  function openFw(i) {
    if (i === fwOpen) return;
    fws[fwOpen].classList.remove('is-open');
    fwOpen = i;
    fws[i].classList.add('is-open');
    gsap.fromTo($$('.fw__can, .fw__bottle', fws[i]), { yPercent: 12, rotation: function (k) { return k ? -8 : 8; } }, { yPercent: 0, rotation: 0, duration: 0.9, ease: 'back.out(1.6)', stagger: 0.06, overwrite: 'auto' });
    gsap.fromTo($('.fw__info', fws[i]).children, { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6, ease: 'power3.out', stagger: 0.06, delay: 0.25, overwrite: 'auto' });
  }
  var wide = window.matchMedia('(min-width: 961px)');
  fws.forEach(function (p, i) {
    p.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse' && wide.matches) { fwLast = Date.now(); openFw(i); } });
    p.addEventListener('focus', function () { fwLast = Date.now(); openFw(i); });
    p.addEventListener('click', function () { fwLast = Date.now(); openFw(i); });
    // the open panel's products follow the mouse a little
    var cx = gsap.quickTo($('.fw__products', p), 'x', { duration: 0.8, ease: 'power3' });
    var cy = gsap.quickTo($('.fw__products', p), 'y', { duration: 0.8, ease: 'power3' });
    p.addEventListener('pointermove', function (e) {
      if (!p.classList.contains('is-open')) return;
      var r = p.getBoundingClientRect();
      cx(((e.clientX - r.left) / r.width - 0.5) * 24); cy(((e.clientY - r.top) / r.height - 0.5) * 16);
    });
    p.addEventListener('pointerleave', function () { cx(0); cy(0); });
  });
  var row = $('.flavwall__row');
  row.addEventListener('pointerenter', function () { fwHover = true; });
  row.addEventListener('pointerleave', function () { fwHover = false; });
  if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { fwIn = es[0].isIntersecting; }, { threshold: 0.3 }).observe(row);
  setInterval(function () {
    if (wide.matches && fwIn && !fwHover && !document.hidden && Date.now() - fwLast > 5000) openFw((fwOpen + 1) % fws.length);
  }, 3400);
  gsap.fromTo('.flavwall__head > *', { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: 0.8, ease: 'power3.out', stagger: 0.08, scrollTrigger: { trigger: '.flavwall', start: 'top 70%' } });
  gsap.fromTo(fws, { y: 90, opacity: 0 }, { y: 0, opacity: 1, duration: 1, ease: 'back.out(1.2)', stagger: 0.1, scrollTrigger: { trigger: row, start: 'top 85%' } });
  /* =========================================================
     8. CONTACT + FOOTER
     ========================================================= */
  var reachTrig = { trigger: '.reach', start: 'top 65%' };
  gsap.fromTo('.reach__title > span', { yPercent: 60, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.9, ease: 'power4.out', stagger: 0.12, scrollTrigger: reachTrig });
  gsap.fromTo('.reach__card .form', { y: 50, opacity: 0 }, { y: 0, opacity: 1, duration: 0.9, ease: 'power3.out', delay: 0.15, scrollTrigger: reachTrig });
  // The can pops up from behind the card, then wiggles when the visitor goes for "Send".
  gsap.fromTo('.reach__can', { yPercent: 60, rotation: 0 }, { yPercent: 0, rotation: 14, duration: 0.9, ease: 'back.out(1.8)', delay: 0.6, scrollTrigger: reachTrig });
  var sendBtn = $('.form__send');
  if (sendBtn) {
    sendBtn.addEventListener('pointerenter', function () { gsap.to('.reach__can', { keyframes: [{ rotation: 6, duration: 0.12 }, { rotation: 20, duration: 0.15 }, { rotation: 10, duration: 0.15 }, { rotation: 14, duration: 0.2 }], overwrite: 'auto' }); });
  }
  gsap.fromTo('.ftr__inner > *', { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: 0.8, ease: 'power3.out', stagger: 0.08, scrollTrigger: { trigger: '.ftr', start: 'top 90%' } });

  /* =========================================================
     9. Header: hide on scroll down, highlight current section
     ========================================================= */
  var hdr = $('.hdr');
  ScrollTrigger.create({
    start: 0, end: 'max',
    onUpdate: function (self) {
      var y = self.scroll();
      hdr.classList.toggle('is-hidden', self.direction === 1 && y > window.innerHeight * 0.6 && !menuIsOpen());
      hdr.classList.toggle('is-compact', y > 80);
      hdr.style.setProperty('--p', self.progress.toFixed(4));
    }
  });
  ['flavours', 'story', 'archive', 'contact'].forEach(function (id) {
    var sec = document.getElementById(id);
    ScrollTrigger.create({
      trigger: sec, start: 'top 50%', end: 'bottom 50%',
      onToggle: function (self) {
        $$('.hdr__nav a').forEach(function (a) { a.classList.toggle('is-current', self.isActive && a.getAttribute('href') === '#' + id); });
      }
    });
  });

  /* =========================================================
     10. Cursor + magnetic buttons
     ========================================================= */
  if (fine) {
    $$('[data-magnetic]').forEach(function (btn) {
      var mx = gsap.quickTo(btn, 'x', { duration: 0.4, ease: 'power3' });
      var my = gsap.quickTo(btn, 'y', { duration: 0.4, ease: 'power3' });
      btn.addEventListener('pointermove', function (e) {
        var r = btn.getBoundingClientRect();
        mx((e.clientX - r.left - r.width / 2) * 0.3); my((e.clientY - r.top - r.height / 2) * 0.35);
      });
      btn.addEventListener('pointerleave', function () { mx(0); my(0); });
    });
  }

  /* Refresh once fonts and images have settled. */
  window.addEventListener('load', function () { ScrollTrigger.refresh(); placeScribble(); });
  if (document.fonts) document.fonts.ready.then(function () { ScrollTrigger.refresh(); placeScribble(); });
  window.addEventListener('resize', placeScribble);

  /* =========================================================
     Helpers
     ========================================================= */
  function dragTilt(el, rx, ry) {
    var sx = 0, sy = 0, on = false;
    el.addEventListener('pointerdown', function (e) { on = true; sx = e.clientX; sy = e.clientY; });
    el.addEventListener('pointermove', function (e) {
      if (!on) return;
      rx(gsap.utils.clamp(-35, 35, (e.clientX - sx) * 0.4));
      ry(gsap.utils.clamp(-25, 25, -(e.clientY - sy) * 0.3));
    });
    var end = function () { on = false; rx(0); ry(0); };
    el.addEventListener('pointerup', end);
    el.addEventListener('pointercancel', end);
  }

  function burst(x, y, flav, shards) {
    var cols = flav && PAL[flav] ? PAL[flav].fill : ['#8edb2b', '#ff6b12', '#1f3dff', '#ffffff'];
    for (var k = 0; k < 14; k++) {
      var d = document.createElement('span');
      d.className = 'fizz-burst' + (shards ? ' is-shard' : '');
      var s = rand(8, 20);
      d.style.cssText = 'left:' + x + 'px;top:' + y + 'px;width:' + s + 'px;height:' + s + 'px;background:' + pick(cols) + (shards ? ';rotate:' + rand(0, 360).toFixed(0) + 'deg' : '');
      document.body.appendChild(d);
      var a = rand(0, Math.PI * 2), dist = rand(50, 140);
      gsap.fromTo(d, { x: 0, y: 0, scale: 0.3, opacity: 1 }, {
        x: Math.cos(a) * dist, y: Math.sin(a) * dist - 40, scale: 1, opacity: 0, duration: rand(0.6, 1), ease: 'power2.out',
        onComplete: (function (n) { return function () { n.remove(); }; })(d)
      });
    }
  }
  window.SODI_burst = burst;

  /* ---------------------------------------------------------
     Things that must work even without GSAP
     --------------------------------------------------------- */
  function basics() {
    menuSetup();
    navBlobSetup();
    setupLineup();
    formSetup();
    if (langBtn && !langBtn.dataset.bound) { langBtn.dataset.bound = '1'; langBtn.addEventListener('click', switchLang); }
    // Tap ripple for touch.
    document.addEventListener('pointerdown', function (e) {
      if (e.pointerType === 'mouse' || reduced) return;
      if (!e.target.closest('a, button, .toss')) return;
      var r = document.createElement('span');
      r.className = 'ripple';
      r.style.left = e.clientX + 'px'; r.style.top = e.clientY + 'px';
      document.body.appendChild(r);
      r.animate([{ transform: 'scale(.2)', opacity: .9 }, { transform: 'scale(1)', opacity: 0 }], { duration: 600, easing: 'cubic-bezier(.16,1,.3,1)' }).onfinish = function () { r.remove(); };
    });
  }

  /* Line-up: products stand on a curved ring; the front one sits on a glowing pedestal.
     Arrows, keys, drag/swipe, click a side product, or let it turn on its own. */
  function setupLineup() {
    var sec = $('.lineup');
    if (!sec || sec.dataset.bound) return;
    sec.dataset.bound = '1';
    var hasGsap = !!window.gsap;
    var anim = hasGsap && !html.classList.contains('reduced');
    var F = ['cola', 'zero', 'lemon', 'orange'];
    var C = { cola: ['#1f3dff', '#ffffff'], zero: ['#12142e', '#ffffff'], lemon: ['#8edb2b', '#0d0d14'], orange: ['#ff6b12', '#0d0d14'] };
    var ring = $('.lineup__ring', sec), flavs = $$('.flav', sec), count = $('.lineup__count b', sec);
    var t = (window.SODI && window.SODI.t) || {};
    var PROD = [];               // 8 products: can + bottle per flavour
    F.forEach(function (f) { PROD.push({ f: f, k: 'can' }); PROD.push({ f: f, k: 'pet' }); });
    var N = PROD.length * 2;     // ring of 16 slots (each product twice) so the arc looks full
    var STEP = (Math.PI * 2) / N;
    var items = [];
    for (var n = 0; n < N; n++) {
      var p = PROD[n % PROD.length];
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'lineup__item lineup__item--' + p.k;
      b.dataset.slot = n;
      var nm = $('.flav[data-flav="' + p.f + '"] .flav__name', sec).textContent;
      var fm = $('.flav[data-flav="' + p.f + '"] [data-fmt="' + p.k + '"]', sec).textContent;
      b.setAttribute('aria-label', nm + ' — ' + fm);
      b.innerHTML = '<img src="img/' + (p.k === 'can' ? 'can-' : 'bottle-') + p.f + '.webp" alt="" draggable="false" loading="lazy">';
      ring.appendChild(b);
      items.push(b);
    }
    var START = 3;               // Sodi Cola Zero bottle, dark background
    var state = { pos: START }, shown = -1, timer = null, lastTouch = 0, inView = false;
    var R = 600, LIFT = 60, NARROW = false;

    function measure() {
      var w = ring.clientWidth, h = ring.clientHeight;
      NARROW = w < 700;
      R = NARROW ? w * 0.9 : Math.min(w * 0.44, 640);
      LIFT = h * 0.2;
    }
    function layout() {
      for (var i = 0; i < N; i++) {
        var a = (i - state.pos) * STEP;
        a = Math.atan2(Math.sin(a), Math.cos(a));            // wrap to -π..π
        var c = Math.cos(a), s = Math.sin(a);
        var depth = (c + 1) / 2;
        var sc = NARROW ? 0.4 + 0.6 * Math.pow(depth, 16) : 0.48 + 0.52 * Math.pow(depth, 7);
        var x = s * R * (RTL ? -1 : 1), y = -(1 - c) * LIFT;
        var op = Math.max(0, Math.min(1, (c + 0.35) / 0.45));
        var el = items[i];
        el.style.transform = 'translate(-50%, 0) translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px) scale(' + sc.toFixed(3) + ')';
        el.style.zIndex = Math.round(depth * 100);
        el.style.opacity = op.toFixed(2);
        el.style.visibility = op < 0.02 ? 'hidden' : 'visible';
        el.tabIndex = -1;
      }
      var act = ((Math.round(state.pos) % N) + N) % N;
      items[act].tabIndex = 0;
      if (act % PROD.length !== shown) setActive(act % PROD.length);
    }
    function setActive(pi) {
      var prev = shown; shown = pi;
      var p = PROD[pi], fi = F.indexOf(p.f);
      count.textContent = '0' + (pi + 1);
      items.forEach(function (el, k) { el.classList.toggle('is-front', k % PROD.length === pi); });
      var bg = C[p.f][0], fg = C[p.f][1];
      if (anim && prev >= 0) gsap.to(sec, { backgroundColor: bg, color: fg, duration: 0.6, ease: 'power2.out', overwrite: 'auto' });
      else { sec.style.backgroundColor = bg; sec.style.color = fg; }
      flavs.forEach(function (fl, k) {
        $$('[data-fmt]', fl).forEach(function (li) { li.classList.toggle('is-on', li.dataset.fmt === p.k); });
      });
      var prevF = prev < 0 ? -1 : F.indexOf(PROD[prev].f);
      if (prevF === fi) return;                        // same flavour, only the format changed
      flavs.forEach(function (fl, k) { if (k !== fi) fl.hidden = true; });
      flavs[fi].hidden = false;
      if (anim && prev >= 0) gsap.fromTo(flavs[fi].children, { yPercent: 40, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.55, ease: 'power3.out', stagger: 0.06, overwrite: 'auto' });
    }
    function go(target) {
      // shortest way round to the slot nearest the target product
      var cur = state.pos, best = target, d = Infinity;
      for (var k = -2; k <= 2; k++) {
        var cand = target + k * N;
        if (Math.abs(cand - cur) < d) { d = Math.abs(cand - cur); best = cand; }
      }
      if (anim) gsap.to(state, { pos: best, duration: 0.9, ease: 'power3.inOut', overwrite: true, onUpdate: layout });
      else { state.pos = best; layout(); }
    }
    function stepBy(n) { go(Math.round(state.pos) + n); }
    function user(fn) { return function (e) { lastTouch = Date.now(); fn(e); }; }

    measure(); layout();
    window.addEventListener('resize', function () { measure(); layout(); });

    $$('.lineup__arrow', sec).forEach(function (btn) {
      btn.setAttribute('aria-label', +btn.dataset.step < 0 ? (t.prev || 'Previous') : (t.next || 'Next'));
      btn.addEventListener('click', user(function () { stepBy(+btn.dataset.step); }));
    });
    items.forEach(function (el, k) {
      el.addEventListener('click', user(function () { if (!dragMoved) go(k); }));
    });
    sec.addEventListener('keydown', function (e) {
      var dir = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
      if (!dir) return;
      if (RTL) dir = -dir;
      lastTouch = Date.now(); e.preventDefault(); stepBy(dir);
      var act = ((Math.round(state.pos) % N) + N) % N; items[act].focus({ preventScroll: true });
    });

    // Drag / swipe the ring.
    var dragging = false, dragMoved = false, sx = 0, sy = 0, startPos = 0;
    ring.addEventListener('pointerdown', function (e) {
      dragging = true; dragMoved = false; sx = e.clientX; sy = e.clientY; startPos = state.pos;
      if (anim) gsap.killTweensOf(state);
    });
    window.addEventListener('pointermove', function (e) {
      if (!dragging) return;
      var dx = e.clientX - sx;
      if (!dragMoved && Math.abs(dx) < 8) return;
      if (!dragMoved && Math.abs(e.clientY - sy) > Math.abs(dx)) { dragging = false; return; }
      dragMoved = true; lastTouch = Date.now();
      state.pos = startPos - (dx * (RTL ? -1 : 1)) / Math.max(90, R * 0.38);
      layout();
    });
    window.addEventListener('pointerup', function () {
      if (!dragging) return;
      dragging = false;
      if (dragMoved) go(Math.round(state.pos));
      setTimeout(function () { dragMoved = false; }, 0);
    });

    // Turns on its own while on screen; pauses while dragging and for a few seconds after any interaction.
    if (anim) {
      if ('IntersectionObserver' in window) {
        new IntersectionObserver(function (es) {
          var now = es[0].isIntersecting;
          if (now && !inView) lastTouch = Math.max(lastTouch, Date.now() - 2000); // hold the current product ~4s on arrival
          inView = now;
        }, { threshold: 0.25 }).observe(sec);
      } else inView = true;
      timer = setInterval(function () {
        if (inView && !dragging && !document.hidden && Date.now() - lastTouch > 6000) stepBy(1);
      }, 3200);
    }
    if (anim) {
      gsap.fromTo(ring, { y: 80, opacity: 0 }, { y: 0, opacity: 1, duration: 1, ease: 'back.out(1.2)', scrollTrigger: { trigger: sec, start: 'top 70%' } });
      gsap.fromTo('.lineup__copy', { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: 0.8, ease: 'power3.out', scrollTrigger: { trigger: sec, start: 'top 70%' } });
    }
  }
  function menuIsOpen() { var m = $('#menu'); return !!m && !m.hidden; }

  function navBlobSetup() {
    var nav = $('.hdr__nav'), blob = $('.hdr__blob');
    if (!nav || !blob || !window.gsap) return;
    var links = $$('a', nav), hovering = null;
    function moveTo(a) {
      links.forEach(function (l) { l.classList.toggle('is-lit', l === a); });
      if (!a) { gsap.to(blob, { opacity: 0, duration: 0.25 }); return; }
      var nr = nav.getBoundingClientRect(), r = a.getBoundingClientRect();
      var fast = html.classList.contains('reduced');
      gsap.to(blob, { x: r.left - nr.left, width: r.width, opacity: 1, duration: fast ? 0 : 0.45, ease: 'back.out(1.4)' });
    }
    function rest() { moveTo($('a.is-current', nav)); }
    links.forEach(function (a) {
      a.addEventListener('pointerenter', function () { hovering = a; moveTo(a); });
      a.addEventListener('focus', function () { hovering = a; moveTo(a); });
      a.addEventListener('blur', function () { hovering = null; rest(); });
    });
    nav.addEventListener('pointerleave', function () { hovering = null; rest(); });
    new MutationObserver(function () { if (!hovering) rest(); }).observe(nav, { subtree: true, attributes: true, attributeFilter: ['class'] });
    window.addEventListener('resize', function () { if (!hovering) rest(); });
  }

  function menuSetup() {
    var burger = $('.burger'), menu = $('#menu');
    if (!burger || burger.dataset.bound) return;
    burger.dataset.bound = '1';
    burger.addEventListener('click', function () {
      burger.getAttribute('aria-expanded') === 'true' ? closeMenu() : openMenu();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closeMenu();
      if (e.key === 'Tab' && !menu.hidden) {
        var f = [burger].concat($$('a', menu));
        var i = f.indexOf(document.activeElement);
        if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); }
        else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); }
      }
    });
    $$('a', menu).forEach(function (a) { a.addEventListener('click', closeMenu); });
  }
  function openMenu() {
    var burger = $('.burger'), menu = $('#menu');
    menu.hidden = false;
    burger.setAttribute('aria-expanded', 'true');
    burger.setAttribute('aria-label', S.lang === 'ar' ? 'إغلاق القائمة' : 'Close menu');
    if (lenis) lenis.stop();
    if (window.gsap && !reduced) {
      var br = burger.getBoundingClientRect(), at = Math.round(br.left + br.width / 2) + 'px ' + Math.round(br.top + br.height / 2) + 'px';
      gsap.fromTo(menu, { clipPath: 'circle(0% at ' + at + ')' }, { clipPath: 'circle(150% at ' + at + ')', duration: 0.7, ease: 'power3.inOut' });
      gsap.fromTo($$('nav a', menu), { yPercent: 100, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.6, ease: 'back.out(1.6)', stagger: 0.07, delay: 0.25 });
      gsap.fromTo($$('.menu__cans img', menu), { yPercent: 80 }, { yPercent: 0, duration: 0.8, ease: 'back.out(1.4)', stagger: 0.07, delay: 0.35 });
    }
    $('nav a', menu).focus();
  }
  function closeMenu() {
    var burger = $('.burger'), menu = $('#menu');
    if (!menu || menu.hidden) return;
    burger.setAttribute('aria-expanded', 'false');
    burger.setAttribute('aria-label', S.lang === 'ar' ? 'فتح القائمة' : 'Open menu');
    if (lenis) lenis.start();
    if (window.gsap && !reduced) {
      var br2 = burger.getBoundingClientRect(), at2 = Math.round(br2.left + br2.width / 2) + 'px ' + Math.round(br2.top + br2.height / 2) + 'px';
      gsap.to(menu, { clipPath: 'circle(0% at ' + at2 + ')', duration: 0.5, ease: 'power3.in', onComplete: function () { menu.hidden = true; } });
    } else menu.hidden = true;
  }

  function formSetup() {
    var form = $('.form');
    if (!form || form.dataset.bound) return;
    form.dataset.bound = '1';
    var err = $('.form__error', form);
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var ok = true;
      $$('input, textarea', form).forEach(function (f) {
        var bad = !f.value.trim() || (f.type === 'email' && !/^\S+@\S+\.\S+$/.test(f.value));
        f.closest('.field').classList.toggle('is-bad', bad);
        f.setAttribute('aria-invalid', bad ? 'true' : 'false');
        if (bad) ok = false;
      });
      err.hidden = ok;
      if (!ok) {
        if (window.gsap && !reduced) gsap.fromTo(form, { x: -10 }, { x: 0, duration: 0.5, ease: 'elastic.out(1, 0.3)' });
        return;
      }
      var btn = $('.form__send', form), r = btn.getBoundingClientRect();
      if (window.SODI_burst) window.SODI_burst(r.left + r.width / 2, r.top + r.height / 2);
      var d = new FormData(form);
      var body = d.get('message') + '\n\n— ' + d.get('name') + ' (' + d.get('email') + ')';
      var openMail = function () {
        location.href = 'mailto:management@sodicola.com?subject=' + encodeURIComponent('Hello Sodi — ' + d.get('name')) + '&body=' + encodeURIComponent(body);
      };
      var showDone = function () {
        form.classList.add('is-sent');
        if (!$('.form__done', form)) {
          var p = document.createElement('p');
          p.className = 'form__done'; p.setAttribute('role', 'status');
          p.textContent = S.t['c.sentDone'] || 'Cracked open. Check your mail app.';
          form.appendChild(p);
        }
      };
      if (!window.gsap || reduced) { showDone(); openMail(); return; }
      // The form shatters into shards, flips to the "sent" state, then the shards fly off.
      var svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      svg.setAttribute('class', 'form__shards'); svg.setAttribute('viewBox', '0 0 100 100'); svg.setAttribute('preserveAspectRatio', 'none');
      form.appendChild(svg);
      var mesh = shardMesh(svg, ['#0d0d14', '#1f3dff', '#8edb2b', '#ff6b12', '#14162e'], 6, 5, 100, 100);
      gsap.timeline({ onComplete: function () { svg.remove(); openMail(); } })
        .fromTo(mesh.children, { scale: 0, rotation: function () { return rand(-90, 90); } }, { scale: 1.05, rotation: 0, duration: 0.4, ease: 'back.out(1.4)', stagger: { each: 0.008, from: 'random' } })
        .add(showDone)
        .to(mesh.children, { scale: 0, x: function () { return rand(-40, 40); }, y: function () { return rand(-40, 20); }, rotation: function () { return rand(-180, 180); }, duration: 0.6, ease: 'power3.in', stagger: { each: 0.006, from: 'random' } }, '+=0.1');
    });
  }

  function switchLang() {
    var next = S.lang === 'ar' ? 'en' : 'ar';
    // Language lives in the hash (#ar / #en): it survives hosts that drop query strings.
    var go = function () { location.hash = next; location.reload(); };
    try { sessionStorage.setItem('sodi-curtain', '1'); } catch (e) {}
    var c = $('.curtain');
    if (!window.gsap || html.classList.contains('reduced')) { go(); return; }
    var svg = $('.curtain__shards');
    svg.innerHTML = '';
    var g = shardMesh(svg, pick([PAL.cola, PAL.lemon, PAL.orange]).fill, 8, 6, 100, 100);
    gsap.set(c, { visibility: 'visible', background: 'transparent' });
    gsap.timeline({ onComplete: go })
      .fromTo(g.children, { scale: 0, rotation: function () { return rand(-90, 90); } }, { scale: 1.02, rotation: 0, duration: 0.5, ease: 'back.out(1.4)', stagger: { each: 0.004, from: 'random' } })
      .fromTo('.curtain__logo', { scale: 0.4, opacity: 0, rotation: -12 }, { scale: 1, opacity: 1, rotation: 0, duration: 0.35, ease: 'back.out(2)' }, '-=0.2');
  }

  function curtainOut() {
    if (!html.classList.contains('curtain-in')) return;
    try { sessionStorage.removeItem('sodi-curtain'); } catch (e) {}
    var c = $('.curtain'), svg = $('.curtain__shards');
    var g = shardMesh(svg, PAL.cola.fill, 8, 6, 100, 100);
    gsap.set(c, { visibility: 'visible', background: 'transparent', animation: 'none' });
    gsap.set('.curtain__logo', { opacity: 1 });
    gsap.timeline({ delay: 0.15, onComplete: function () { html.classList.remove('curtain-in'); gsap.set(c, { visibility: 'hidden' }); svg.innerHTML = ''; } })
      .to('.curtain__logo', { scale: 0.4, opacity: 0, duration: 0.3, ease: 'back.in(2)' })
      .to(g.children, { scale: 0, rotation: function () { return rand(-90, 90); }, duration: 0.5, ease: 'back.in(1.4)', stagger: { each: 0.004, from: 'random' } }, '-=0.1');
  }
})();
