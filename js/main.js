/* SODI motion system.
   One scroll scene: the 3D bottle (class .d3 on <html> makes its section tall).
   Everything else runs on time, hover, drag or tap, and pauses off screen.
   Without GSAP, WebGL or motion the page is a plain, complete layout. */
(function () {
  'use strict';

  var html = document.documentElement;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var S = window.SODI || { lang: 'en', t: {} }, t = S.t;
  var AR = S.lang === 'ar', DIR = AR ? -1 : 1;
  var relang = [], covered = false, peek = false;      // relang: things to rebuild when the language changes. covered: the page is hidden, so rest.
  var gsap = window.gsap, ST = window.ScrollTrigger;
  var reduced = html.classList.contains('reduced') || !gsap || !ST;
  if (reduced) html.classList.add('reduced');
  var fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  var small = function () { return innerWidth <= 860; };
  var rand = function (a, b) { return a + Math.random() * (b - a); };
  var pick = function (a) { return a[(Math.random() * a.length) | 0]; };
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
  var FL = ['cola', 'zero', 'orange', 'lemon'];

  /* Facet tones per drink, CI pages 21–22 */
  var TONES = {
    cola: [['#005eff', '#000091'], ['#001cc1', '#000091'], ['#1a55ff', '#001cc1'], ['#002bff', '#000091']],
    zero: [['#222c3b', '#121832'], ['#0000d4', '#000062'], ['#2b3648', '#222c3b'], ['#000062', '#0000d4']],
    orange: [['#ffb700', '#ff4b00'], ['#ed6300', '#ff4b00'], ['#ffc93a', '#fd7400'], ['#ff4b00', '#ed6300']],
    lemon: [['#b2ff00', '#008e00'], ['#00e800', '#008e00'], ['#00e800', '#00aa00'], ['#b2ff00', '#00aa00']]
  };

  /* ---------- Shards ---------- */
  $$('[data-shards]').forEach(function (box) {
    var tones = TONES[box.dataset.shards], n = +box.dataset.n, out = '';
    if (innerWidth < 700) n = Math.round(n * 0.6);
    for (var i = 0; i < n; i++) {
      // Even spread around the frame, thinner in the middle, like the label.
      var a = (i / n) * Math.PI * 2 + rand(-0.2, 0.2), r = rand(0.62, 1.1);
      var x = 50 + Math.cos(a) * 50 * r, y = 50 + Math.sin(a) * 50 * r;
      var w = rand(5, 13), c = pick(tones), m = rand(30, 62), k = rand(24, 46);
      out += '<b style="left:' + x.toFixed(1) + '%;top:' + y.toFixed(1) + '%;width:max(' + w.toFixed(1) + 'vw,' + (w * 7).toFixed(0) + 'px);aspect-ratio:1/1;margin:-4vw 0 0 -4vw;rotate:' + rand(0, 360).toFixed(0) + 'deg;--d:' + rand(4, 9).toFixed(1) + 's" data-x="' + Math.cos(a).toFixed(2) + '" data-y="' + Math.sin(a).toFixed(2) + '">' +
        '<svg viewBox="0 0 100 100"><path fill="' + c[0] + '" d="M50 0 L' + (50 - k).toFixed(0) + ' 78 L' + m.toFixed(0) + ' 92Z"/><path fill="' + c[1] + '" d="M50 0 L' + m.toFixed(0) + ' 92 L' + (50 + k * 0.7).toFixed(0) + ' 66Z"/></svg></b>';
    }
    box.innerHTML = out;
  });

  /* ---------- Bursts: one canvas. Two-tone shards, the CI's own graphic element ---------- */
  var fizz = (function () {
    var cv = $('.fizz'), cx = cv.getContext('2d'), P = [], W, H, on = false, last = 0;
    function size() { W = cv.width = innerWidth; H = cv.height = innerHeight; }
    size(); addEventListener('resize', size);
    function tick(now) {
      var dt = Math.min(0.04, (now - last) / 1000); last = now;
      cx.clearRect(0, 0, W, H);
      for (var i = P.length - 1; i >= 0; i--) {
        var p = P[i];
        p.l -= dt; p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.a += p.va * dt;
        if (p.l <= 0 || p.y > H + 60) { P.splice(i, 1); continue; }
        cx.globalAlpha = Math.min(1, p.l * 2.5) * p.o;
        cx.fillStyle = p.c;
        var r = p.r * 1.5;
        cx.save(); cx.translate(p.x, p.y); cx.rotate(p.a);
        cx.beginPath(); cx.moveTo(0, -r); cx.lineTo(-r * 0.42, r * 0.55); cx.lineTo(r * 0.1, r * 0.8); cx.fill();
        cx.beginPath(); cx.moveTo(0, -r); cx.lineTo(r * 0.1, r * 0.8); cx.lineTo(r * 0.38, r * 0.35); cx.fill();
        cx.globalAlpha *= 0.32; cx.fillStyle = '#00004d'; cx.fill(); cx.restore();
      }
      if (P.length) requestAnimationFrame(tick); else { on = false; cx.clearRect(0, 0, W, H); }
    }
    function start() { if (!on) { on = true; last = performance.now(); requestAnimationFrame(tick); } }
    return {
      burst: function (x, y, cols, n, power, ang, spread) {
        if (reduced) return;
        for (var i = 0; i < n && P.length < 900; i++) {
          var a = ang == null ? rand(0, 6.3) : ang + rand(-spread, spread), v = rand(0.15, 1) * power;
          P.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 1100, r: Math.pow(Math.random(), 2) * 13 + 2, l: rand(0.6, 1.9), c: pick(cols), a: rand(0, 6), va: rand(-8, 8), o: 1 });
        }
        start();
      },
      trail: function (x, y) {               // small shards shed by the mouse
        if (P.length > 60) return;
        P.push({ x: x, y: y, vx: rand(-40, 40), vy: rand(-50, 20), g: 160, r: rand(3, 7), l: rand(0.5, 0.9), c: pick(ICE), a: rand(0, 6), va: rand(-5, 5), o: 0.8 });
        start();
      }
    };
  })();
  var ICE = ['#fff', '#dcf0f7', '#9bcee5'];
  function mid(el) { var r = el.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }

  /* ---------- Smooth scroll and links ---------- */
  var lenis = null;
  if (!reduced) {
    html.classList.add('live');
    gsap.registerPlugin(ST);
    ST.config({ ignoreMobileResize: true });
    if (window.Lenis) {
      lenis = new window.Lenis({ lerp: 0.1 });
      lenis.on('scroll', ST.update);
      gsap.ticker.add(function (s) { lenis.raf(s * 1000); });
      gsap.ticker.lagSmoothing(0);
    }
  }
  function goTo(y, d) {
    if (lenis) lenis.scrollTo(y, { duration: d || 1.2, force: true });
    else scrollTo({ top: y, behavior: reduced ? 'auto' : 'smooth' });
  }
  var jump = 0;                                 // set while a menu link is taking the visitor somewhere
  ['wheel', 'touchstart'].forEach(function (n) { addEventListener(n, function () { clearTimeout(jump); jump = 0; }, { passive: true }); });
  function topOf(el) { return el.getBoundingClientRect().top + scrollY; }
  $$('a[href^="#"]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      var id = a.getAttribute('href').slice(1), el = document.getElementById(id);
      if (!el) return;
      e.preventDefault(); closeMenu();
      // Stop just under the bar, and keep the bar in view for the whole ride, so it never covers a heading
      var bar = $('.hdr'); clearTimeout(jump); jump = setTimeout(function () { jump = 0; }, 1700); bar.classList.remove('is-hidden');
      goTo(id === 'top' ? 0 : topOf(el) - bar.offsetHeight + 1);
      if (id === 'main') { el.tabIndex = -1; el.focus({ preventScroll: true }); }
    });
  });

  /* ---------- Menu ---------- */
  var burger = $('.burger'), menu = $('#menu');
  var bands = $$('.mn'), pics = $$('.mn__pic'), menuTl = null, menuOn = false;
  function menuReset() { if (menuTl) { menuTl.kill(); menuTl = null; } if (!reduced) gsap.set([bands, pics, menu], { clearProps: 'transform,opacity' }); }
  function closeMenu(now) {
    if (!menuOn && !(now && menuTl)) return;
    menuOn = false; burger.setAttribute('aria-expanded', 'false'); if (lenis) lenis.start();
    function end() { menu.hidden = true; html.classList.remove('menu-open'); menuReset(); }
    if (now || reduced) return end();
    menuReset();                                // the bands slide off the way they came
    menuTl = gsap.timeline({ onComplete: end }).to(bands, { xPercent: function (i) { return i % 2 ? 101 : -101; }, duration: 0.3, ease: 'power3.in', stagger: 0.025 }).to(menu, { yPercent: -100, duration: 0.24, ease: 'power2.in' }, 0.2);
  }
  burger.addEventListener('click', function () {
    if (menuOn) return closeMenu();
    if (switching) return;
    menuReset(); menuOn = true; menu.hidden = false; menu.scrollTop = 0; html.classList.add('menu-open'); burger.setAttribute('aria-expanded', 'true'); if (lenis) lenis.stop();
    if (reduced) return;
    menuTl = gsap.timeline().from(menu, { yPercent: -100, duration: 0.26, ease: 'power3.out' }, 0)
      .from(bands, { xPercent: function (i) { return i % 2 ? 101 : -101; }, duration: 0.46, ease: 'power4.out', stagger: 0.045 }, 0.04)
      .from(pics, { y: 90, opacity: 0, duration: 0.6, ease: 'back.out(1.8)', stagger: 0.05 }, 0.24);
  });
  addEventListener('pointerdown', function () { html.classList.add('by-touch'); }, true);
  addEventListener('keydown', function (e) { if (e.key === 'Tab') html.classList.remove('by-touch'); }, true);
  addEventListener('keydown', function (e) { if (e.key === 'Escape' && menuOn) { closeMenu(); burger.focus(); } });
  addEventListener('resize', function () { if (!small()) closeMenu(true); });

  /* ---------- Language: switched live, behind one spin of the bottle ---------- */
  var spinner = (function () {
    var cv = $('.spin canvas'), cx = cv.getContext('2d'), W = cv.width, H = cv.height, st = { rot: 0 }, prev = 0, strip = null, shade = null, TW = 1500;
    var FRONT = 0.371;                          // where the logo sits on the wrap-around label
    function prepare() {                        // shrink the label once, so every frame is cheap to draw
      if (strip) return; var im = new Image(); strip = document.createElement('canvas'); strip.width = TW + 8; strip.height = H; strip.ok = false;
      im.onload = function () { var c = strip.getContext('2d'); c.drawImage(im, 0, 0, TW, H); c.drawImage(im, 0, 0, im.naturalWidth * 8 / TW, im.naturalHeight, TW, 0, 8, H); strip.ok = true; };
      im.src = 'img/label-cola.webp';
      shade = cx.createLinearGradient(0, 0, W, 0); [[0, '0,0,50,.6'], [0.13, '0,0,50,.08'], [0.2, '255,255,255,.26'], [0.3, '255,255,255,0'], [0.78, '0,0,50,0'], [1, '0,0,50,.6']].forEach(function (g) { shade.addColorStop(g[0], 'rgba(' + g[1] + ')'); });
    }
    function draw() {
      if (!strip || !strip.ok) return;
      var speed = Math.abs(st.rot - prev), n = speed > 0.02 ? 3 : 1, x, k, u; prev = st.rot;
      cv.style.opacity = Math.min(1, speed * 60 + Math.abs(st.rot - Math.round(st.rot)) * 60);
      for (k = 0; k < n; k++) {                 // offset passes make motion blur
        cx.globalAlpha = 1 / (k + 1);
        for (x = 0; x < W; x += 4) { u = FRONT + Math.asin((x + 2) / W * 2 - 1) / 6.2832 + st.rot - (k / n) * speed; cx.drawImage(strip, (((u % 1) + 1) % 1) * TW, 0, 5, H, x, 0, 4.5, H); }
      }
      cx.globalAlpha = 1; cx.fillStyle = shade; cx.fillRect(0, 0, W, H);
    }
    return { st: st, draw: draw, prepare: prepare };
  })();
  /* The hero bottle itself does the trip. fly.k: 0 = where the tour has it, 1 = held up in the middle.
     fly.rot: whole turns. fly.sy: height on screen (2 = one screen up). fly.y: keeps the canvas where it was on the page. */
  var fly = { on: false, k: 0, rot: 0, sy: 0, rz: 0, y: 0 };
  function lend() {                             // move the hero's canvas into the curtain, exactly where it stands
    var top = stage.getBoundingClientRect().top, near = top > -stage.clientHeight * 0.6;
    gsap.killTweensOf(gl); B.drag.on = false;
    gsap.set(gl, { width: stage.clientWidth, height: stage.clientHeight, bottom: 'auto', y: near ? top : 0 });
    $('.curtain').classList.add('is-3d'); $('.curtain').insertBefore(gl, $('.curtain__w'));
    Object.assign(fly, { on: true, k: near ? 0 : 1, rot: 0, sy: near ? 0 : -2.3, rz: near ? 0 : -0.3 * DIR });
    if (!near && B.isOpen) B.close();           // the cap screws back on as it rises
    return near;
  }
  function giveBack() {
    fly.on = false; $('.curtain').classList.remove('is-3d');
    stage.insertBefore(gl, $('.stage__poster').nextSibling); gsap.set(gl, { clearProps: 'all' }); peek = true;
  }
  var langBtn = $('[data-lang-toggle]'), switching = false, hdrDone = null;

  // Change the words, then rebuild the pieces that depend on them, one small piece per frame.
  function applyLang(next, done) {
    // Keep the visitor at the same spot even though text lengths differ
    var secs = $$('main > section'), here = null;
    secs.forEach(function (x) { var r = x.getBoundingClientRect(); if (r.top <= innerHeight / 2 && r.bottom > innerHeight / 2) here = { el: x, f: -r.top / r.height }; });
    var steps = [function () { S.use(next); AR = next === 'ar'; DIR = AR ? -1 : 1; t = S.t; }].concat(relang, function () {
      if (ST) ST.refresh();
      if (here) { var y = topOf(here.el) + here.f * here.el.offsetHeight; if (lenis) lenis.scrollTo(y, { immediate: true, force: true }); else scrollTo(0, y); if (ST) ST.update(); }
      if (hdrDone) hdrDone();
      try { history.replaceState(null, '', '#' + next); } catch (e) {}
    });
    if (!done) { steps.forEach(function (f) { f(); }); return; }
    (function step() { steps.shift()(); if (steps.length) requestAnimationFrame(step); else done(); })();
  }
  if (!reduced) { ['pointerenter', 'focus', 'touchstart'].forEach(function (n) { langBtn.addEventListener(n, spinner.prepare, { passive: true }); }); setTimeout(spinner.prepare, 4000); }

  langBtn.addEventListener('click', function () {
    if (switching) return;
    var next = AR ? 'en' : 'ar';
    if (reduced) return applyLang(next);
    switching = true; closeMenu(true); if (lenis) lenis.stop();
    var three = !!B && html.classList.contains('d3-on'), near = three && lend(); if (!three) spinner.prepare();
    var tall = small(), d = tall ? 'y' : 'x', far = tall ? innerHeight * 0.32 : innerWidth * 0.4, b = tall && next === 'ar' ? 1 : -1;
    var w1 = '.curtain__w--1[data-l="' + next + '"]', w2 = '.curtain__w--2[data-l="' + next + '"]', wide = innerWidth + innerHeight * 1.02, in1 = { opacity: 0 }, in2 = { opacity: 0 }, home = { opacity: 1, duration: 0.42, ease: 'power3.out' }, ready = false;
    in1[d] = b * far; in2[d] = -b * far; home[d] = 0;
    gsap.ticker.lagSmoothing(160, 34);           // slow down rather than skip if a phone is busy
    gsap.set('.curtain', { visibility: 'visible' }); gsap.set([w1, w2], { visibility: 'visible' });
    gsap.set('.spin', { xPercent: -50, yPercent: -50, x: 0, scaleX: 1, scaleY: 1 });
    var tl = gsap.timeline({ onComplete: function () { if (three) giveBack(); gsap.set(['.curtain', '.curtain__bg', '.spin', '.curtain__w'], { clearProps: 'all' }); if (lenis) gsap.ticker.lagSmoothing(0); switching = covered = false; } });
    tl.fromTo('.curtain__bg', { x: -wide }, { x: 0, duration: 0.36, ease: 'power2.out' }, 0)
      .add(function () { covered = true; applyLang(next, function () { ready = true; if (tl.paused()) tl.play(); }); }, 0.37)
      .fromTo(w1, in1, Object.assign({}, home), 0.34).fromTo(w2, in2, Object.assign({}, home), 0.34)
      .add(function () { if (!ready) tl.pause(); }, 0.88)
      .add(function () { peek = true; }, 0.9)     // one fresh 3D frame, so the right picture is waiting
      .to([w1, w2], { opacity: 0, scale: 1.12, duration: 0.2, ease: 'power1.in' }, 0.96)
      .to('.curtain__bg', { x: wide, duration: 0.42, ease: 'power2.inOut' }, 1.0)
      .add(function () { if (lenis) lenis.start(); }, 1.1);
    if (near) {                                 // on the hero: picked up, held, set down in its new place
      tl.to(fly, { k: 1, duration: 0.5, ease: 'power2.inOut' }, 0).to(gl, { y: 0, duration: 0.5, ease: 'power2.inOut' }, 0)
        .to(fly, { keyframes: { sy: [0, 0.12, 0] }, duration: 0.62, ease: 'sine.inOut' }, 0)
        .to(fly, { rot: 1, duration: 0.84, ease: 'power2.out' }, 0.03)
        .to(fly, { rot: 2, duration: 0.6, ease: 'power2.inOut' }, 0.92)
        .to(fly, { keyframes: { sy: [0, 0.12, 0] }, duration: 0.6, ease: 'sine.inOut' }, 0.92)
        .to(fly, { k: 0, duration: 0.6, ease: 'power2.inOut' }, 0.92)
        .to(gl, { y: function () { return stage.getBoundingClientRect().top; }, duration: 0.6, ease: 'power2.inOut' }, 0.92);
    } else if (three) {                         // further down: the same bottle flies up through the page
      tl.to(fly, { sy: 0, rz: 0, duration: 0.5, ease: 'power3.out' }, 0.03).to(fly, { rot: 2, duration: 0.86, ease: 'power2.out' }, 0.03)
        .to(fly, { rot: 3, duration: 0.5, ease: 'power2.in' }, 0.92).to(fly, { sy: 2.4, rz: 0.2 * DIR, duration: 0.44, ease: 'power2.in' }, 0.94);
    } else {                                    // no 3D on this device: the photo of the bottle, as in its hero
      tl.fromTo('.spin', { y: innerHeight * 0.98, rotation: -16 }, { y: 0, rotation: 0, duration: 0.5, ease: 'power3.out' }, 0.03)
        .fromTo(spinner.st, { rot: -2.6 }, { rot: 0, duration: 0.86, ease: 'power2.out', onUpdate: spinner.draw }, 0.03)
        .fromTo(spinner.st, { rot: 0 }, { rot: 1.6, duration: 0.46, ease: 'power2.in', onUpdate: spinner.draw, immediateRender: false }, 0.92)
        .to('.spin', { y: -innerHeight * 1.02, rotation: 8, duration: 0.42, ease: 'power2.in' }, 0.94);
    }
  });

  /* ---------- Contact form (opens the visitor's own email app) ---------- */
  var form = $('.form');
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var ok = true;
    $$('input, textarea', form).forEach(function (f) {
      var bad = !f.value.trim() || (f.type === 'email' && !/^\S+@\S+\.\S+$/.test(f.value));
      f.closest('.field').classList.toggle('is-bad', bad);
      f.setAttribute('aria-invalid', bad);
      if (bad && ok) { ok = false; f.focus(); }
    });
    $('.form__error').hidden = ok;
    if (!ok) { if (!reduced) gsap.fromTo(form, { x: -12 }, { x: 0, duration: 0.5, ease: 'elastic.out(1, 0.3)' }); return; }
    var d = new FormData(form), c = mid($('.btn', form));
    fizz.burst(c[0], c[1], ['#002bff', '#005eff', '#9bcee5'], 60, 700);
    $('.form__note').textContent = t['con.opened'];
    location.href = 'mailto:management@sodicola.com?subject=' + encodeURIComponent(t['con.hello'] + d.get('name')) + '&body=' + encodeURIComponent(d.get('message') + '\n\n' + d.get('name') + '\n' + d.get('email'));
  });

  /* ---------- Sizes: tap to change flavour ---------- */
  function swapPack(img, b, quiet) {
    var k = img.dataset.i = (+img.dataset.i + 1) % 4, src = 'img/' + img.dataset.k + '-' + FL[k] + '.webp';
    if (reduced) { img.src = src; return; }
    var pre = new Image();
    pre.onload = function () {
      if (!quiet) { var c = mid(b); fizz.burst(c[0], c[1], TONES[FL[k]].map(function (x) { return x[0]; }), 40, 600); }
      gsap.timeline().to(img, { scaleY: 0.05, scaleX: 1.35, duration: 0.14, ease: 'power2.in' })
        .add(function () { img.src = src; })
        .to(img, { scaleY: 1, scaleX: 1, duration: 0.8, ease: 'elastic.out(1, 0.45)' });
    };
    pre.src = src;
  }
  var packs = $$('.siz__pack'), packTouch = 0;
  packs.forEach(function (b) { b.addEventListener('click', function () { packTouch = Date.now(); swapPack($('img', b), b); }); });

  /* ---------- Flavour shelf: one open at a time ---------- */
  var sh = $$('.sh'), shOpen = 0, shTouch = 0;
  function openShelf(i) {
    if (i === shOpen) return;
    shOpen = i;
    sh.forEach(function (p, k) { p.classList.toggle('is-open', k === i); $('.sh__hit', p).setAttribute('aria-expanded', k === i); });
    if (!reduced) gsap.fromTo($('img', sh[i]), { rotation: 24 * DIR, y: 90 }, { rotation: 6 * DIR, y: 0, duration: 1, ease: 'back.out(1.8)', overwrite: true });
    sh.forEach(function (p, k) { if (k !== i && !reduced) gsap.to($('img', p), { rotation: 0, duration: 0.5, overwrite: true }); });
  }
  sh.forEach(function (p, i) {
    var hit = $('.sh__hit', p);
    hit.addEventListener('click', function (e) {
      shTouch = Date.now(); openShelf(i);
      if (e.clientX) fizz.burst(e.clientX, e.clientY, TONES[FL[i]].map(function (x) { return x[0]; }).concat('#fff'), 46, 750);
    });
    hit.addEventListener('focus', function () { shTouch = Date.now(); });
    p.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') { shTouch = Date.now(); openShelf(i); } });
    p.addEventListener('pointermove', function () { shTouch = Date.now(); });
    if (!reduced) $('.sh__bub', p).innerHTML = Array.from({ length: 12 }, function () { var s = rand(8, 22); return '<i style="left:' + rand(2, 98).toFixed(0) + '%;width:' + s.toFixed(0) + 'px;height:' + s.toFixed(0) + 'px;animation-duration:' + rand(2.6, 6).toFixed(1) + 's;animation-delay:-' + rand(0, 6).toFixed(1) + 's"></i>'; }).join('');
  });

  /* ---------- Moods: pick a cube (works without motion too) ---------- */
  var casts = $$('.mood__cast button'), mood = 0, moodTouch = 0, onMood = null;
  // Slide the cubes with transforms only (no layout work): the active one gets a wider slot.
  function lineUp() {
    var g = small() ? 2.7 : 1.7, u = 4 / (3 + g);
    casts.forEach(function (b, i) { var c = (i + (i > mood ? g - 1 : 0) + (i === mood ? g / 2 : 0.5)) * u; b.style.setProperty('--x', ((c - i - 0.5) * 100 * DIR).toFixed(2) + '%'); });
  }
  lineUp(); relang.push(lineUp); addEventListener('resize', lineUp);
  function setMood(i) {
    if (i === mood) return;
    mood = i; $('.mood').dataset.m = i; lineUp();
    casts.forEach(function (b, k) { b.classList.toggle('is-on', k === i); b.setAttribute('aria-pressed', k === i); });
    $$('.mood__say').forEach(function (d, k) { d.classList.toggle('is-on', k === i); });
    if (onMood) onMood(i);
  }
  casts.forEach(function (b, i) { b.addEventListener('click', function (e) { moodTouch = Date.now(); if (i === mood && !reduced && e.clientX) fizz.burst(e.clientX, e.clientY, ['#fff', '#dcf0f7'], 40, 750); setMood(i); }); });

  /* The glass scene is drawn in photo pixels; fit it to the section.
     Wide screens: glass and queue on the right. Phones: centred, behind the packs. */
  (function () {
    var sec = $('.siz'), sc = $('.glass__scene');
    function fit() {
      var W = sec.clientWidth, H = sec.clientHeight, k = H / 1050, shift = 0, up = 0;
      if (small()) {
        // The highest jump (y 100) must stay below the text; the glass stands at 61% of the height.
        var side = W >= 600, text = side ? 24 : $('.siz__txt').offsetTop + $('.siz__txt').offsetHeight + 4;
        k = Math.min((H * 0.61 - text) / 850, W / 560); up = H * 0.39 - k * 176; shift = side ? 24 : (W - k * 480) / 2 - k * 165;
      }
      sc.style.setProperty('--s', k.toFixed(4)); sc.style.bottom = up.toFixed(1) + 'px';
      sc.style[AR ? 'right' : 'left'] = ''; sc.style[AR ? 'left' : 'right'] = shift.toFixed(1) + 'px';
    }
    fit(); relang.push(fit); if (document.fonts) document.fonts.ready.then(fit);
    if (window.ResizeObserver) new ResizeObserver(fit).observe(sec); else addEventListener('resize', fit);
  })();
  var SLOT = [[925, 236, -19], [1008, 296, -8], [1042, 404, 4], [1048, 510, 0], [1050, 616, 0], [1048, 722, 0], [1050, 828, 0]];   // the queue, front first
  if (reduced) SLOT.forEach(function (s, i) { var c = new Image(); c.src = 'img/ice-' + (i % 4 + 1) + '.svg'; c.alt = ''; c.className = 'glass__cube'; c.style.transform = 'translate(' + s[0] + 'px,' + s[1] + 'px) rotate(' + s[2] + 'deg)'; $('.glass__scene').append(c); });

  html.dataset.f = 'cola';
  if (reduced) return;

  /* =========================================================
     Motion from here on
     ========================================================= */
  function seen(el, margin) {                 // live "is it on screen" flag
    var s = { on: false };
    new IntersectionObserver(function (e) { s.on = e[e.length - 1].isIntersecting; if (s.on && s.first) { var f = s.first; s.first = null; f(); } }, { rootMargin: margin || '0px' }).observe(el);
    return s;
  }
  function split(el) {                        // letters in Latin, whole words in Arabic (it joins)
    if (AR) { var w = document.createElement('span'); w.className = 'ch'; w.textContent = el.textContent; el.textContent = ''; el.appendChild(w); return [w]; }
    var txt = el.textContent, out = []; el.textContent = '';
    var sr = document.createElement('span'); sr.className = 'sr'; sr.textContent = txt; el.appendChild(sr);
    txt.split(' ').forEach(function (w, i) {
      if (i) el.appendChild(document.createTextNode(' '));
      var wd = document.createElement('span'); wd.className = 'wd'; wd.setAttribute('aria-hidden', 'true'); el.appendChild(wd);
      w.split('').forEach(function (c) { var s = document.createElement('span'); s.className = 'ch'; s.textContent = c; wd.appendChild(s); out.push(s); });
    });
    return out;
  }

  /* ---------- Hero title: drops in, then keeps rippling ---------- */
  var letters = [], ripple = null;
  function heroLetters() {
    gsap.killTweensOf(letters); if (ripple) ripple.kill();
    letters = split($('.hero__title .ln')).concat(split($('.hero__title .ln--b')));
    ripple = gsap.to(letters, { keyframes: { y: [0, -20, 0] }, duration: 0.6, ease: 'sine.inOut', delay: 2.2, stagger: { each: 0.05, repeat: -1, repeatDelay: 2.8 } });
    if (fine) letters.forEach(function (l) { l.parentNode.style.pointerEvents = 'auto'; l.addEventListener('pointerenter', function () { gsap.fromTo(l, { rotation: rand(-30, 30), scale: 1.35 }, { rotation: 0, scale: 1, duration: 0.9, ease: 'elastic.out(1, 0.3)', overwrite: false }); }); });
  }
  heroLetters(); relang.push(heroLetters);
  gsap.from(letters, { yPercent: 130, rotation: 25, scale: 0.4, opacity: 0, duration: 0.7, ease: 'back.out(2)', stagger: 0.035 });

  /* ---------- The 3D bottle ---------- */
  var tour = $('.tour'), stage = $('.stage'), gl = $('.stage__gl'), copies = $$('.stage__copy'), capB = $$('.caps button');
  var bOpts = { dir: DIR }, B = null, step = 0, flavour = 'cola', tourSeen = seen(tour), stream = { on: 0 };
  var FACT = { cola: ['42', '11'], zero: ['0', '0'], orange: ['40', '9.8'], lemon: ['47', '12'] };

  // Camera stops. d = distance, ty = height looked at, ry = turn, sx = shift across the screen.
  function stops() {
    var m = small(), s = [
      { d: 19.6, ty: 1.2, ry: -0.2, rz: -0.13, sx: 0.46, sy: 0, crowd: 1, idle: 1 },
      { d: 9.4, ty: 3.75, ry: 0.4, rz: 0.1, sx: 0.42, sy: 0, crowd: 0, idle: 0.35 },
      { d: 5.6, ty: 1.85, ry: 1.1, rz: -0.06, sx: -0.42, sy: 0, crowd: 0, idle: 0.25 },
      { d: 6.6, ty: 0.25, ry: 0, rz: 0.05, sx: 0.46, sy: 0, crowd: 0, idle: 0.2 },
      { d: 4.6, ty: -0.28, ry: 0.5, rz: 0, sx: -0.47, sy: 0, crowd: 0, idle: 0.08 },
      { d: 5.2, ty: -0.12, ry: -2.86, rz: 0, sx: 0.46, sy: 0, crowd: 0, idle: 0.05 },
      { d: 19, ty: 0, ry: -6.6, rz: 1.95, sx: -0.32, sy: 0.08, crowd: 1, idle: 0.1, pour: 1 }
    ];
    if (m) {
      var d = [24, 13, 9.5, 11.5, 6.2, 9, 30], sy = [-0.4, 0.12, 0.28, 0.3, 0.3, 0.3, -0.05];
      s.forEach(function (p, i) { p.sx = i === 6 ? 0.25 : 0; p.d = d[i]; p.sy = sy[i]; });
    }
    s.forEach(function (p) { p.sx *= DIR; p.rz *= DIR; p.pour = p.pour || 0; if (AR && p.pour) p.ry = -p.ry; });
    return s;
  }
  function setStep(i) {
    if (i === step) return;
    step = i; clock = 0;
    copies.forEach(function (c) { c.classList.toggle('is-on', +c.dataset.step === i); });
  }
  var clock = 0;
  function runTour() {
    var P = stops(), prog = 0, shown = 0, slow = 0;
    addEventListener('resize', function () { P = stops(); B.resize(); });
    relang.push(function () { P = stops(); bOpts.dir = DIR; });
    ST.create({ trigger: tour, start: 'top top', end: 'bottom bottom', onUpdate: function (s) { prog = s.progress; }, onRefresh: function (s) { prog = s.progress; } });
    var ss = function (x) { x = clamp(x, 0, 1); return x * x * x * (x * (x * 6 - 15) + 10); };
    gsap.ticker.add(function (tm, ms) {
      if (document.hidden || (!fly.on && !peek && (!tourSeen.on || covered))) return;
      peek = false;
      var dt = Math.min(ms, 50) / 1000, last = P.length - 1;
      shown += (prog - shown) * Math.min(1, dt * 6);
      var x = shown * last, i = Math.min(last - 1, Math.floor(x)), k = ss((x - i - 0.2) / 0.6), a = P[i], b = P[i + 1], o = B.pose;
      for (var key in o) if (key in a) o[key] = a[key] + (b[key] - a[key]) * k;
      if (fly.on) {                             // on loan to the language switch
        var held = { d: small() ? 27 : 18.6, ty: 0.1, ry: Math.round(o.ry / 6.2832) * 6.2832, rz: 0, sx: 0, sy: 0, pour: 0, crowd: 0, idle: 0.25 };
        for (key in held) o[key] += (held[key] - o[key]) * fly.k;
        o.pour *= clamp(1 - fly.k * 4, 0, 1);       // stop pouring as soon as it is lifted, start again once it is back
        o.ry += fly.rot * 6.2832; o.sy += fly.sy; o.rz += fly.rz;
        B.frame(tm, dt); return;
      }
      setStep(Math.round(clamp(x, 0, last)));
      // The cap keeps opening and closing by itself in the first two scenes.
      clock += dt;
      if (step <= 1) {
        if (!B.isOpen && clock > (step ? 0.7 : 1.4)) { if (B.open()) clock = 0; }
        else if (B.isOpen && clock > 4.2) { if (B.close()) clock = -1.2; }
      } else if (!B.isOpen) B.open();
      B.frame(tm, dt);
      // Slow device? Render fewer pixels rather than dropping frames.
      slow = Math.max(0, slow + (ms > 30 ? 1 : -0.5)); if (slow > 40) { slow = 0; B.lighter(); }
      stream.on = B.pose.pour > 0.8 ? 1 : 0;
    });
  }
  function setFlavour(f) {
    if (f === flavour || !B) return;
    flavour = f; html.dataset.f = f;
    capB.forEach(function (b) { var on = b.dataset.f === f; b.classList.toggle('is-on', on); b.setAttribute('aria-pressed', on); });
    $('#s-kcal').textContent = FACT[f][0]; $('#s-sugar').textContent = FACT[f][1];
    B.setFlavour(f);
  }
  capB.forEach(function (b) { b.addEventListener('click', function () { setFlavour(b.dataset.f); }); });
  function lockup() {
    gsap.timeline().fromTo('.stage__pop img', { scale: 3, opacity: 0, rotation: -8 }, { scale: 1, opacity: 1, rotation: 0, duration: 0.28, ease: 'power4.in' })
      .add(function () { fizz.burst(innerWidth / 2, innerHeight / 2, ['#fff', '#dcf0f7', '#9bcee5'], 130, 1400); gsap.fromTo(stage, { x: -12 }, { x: 0, duration: 0.6, ease: 'elastic.out(1.6, 0.2)' }); })
      .to('.stage__pop img', { keyframes: { scale: [1, 1.08, 0.98, 1] }, duration: 0.45 })
      .to('.stage__pop img', { yPercent: -160, rotation: 10, opacity: 0, duration: 0.4, ease: 'power3.in' }, '+=0.9');
  }
  $('#open-it').addEventListener('click', function () {
    if (!B) return; clock = 0;
    if (B.isOpen) { B.close(); setTimeout(function () { clock = 0; B.open(lockup); }, 1250); } else B.open(lockup);
  });
  (function boot() {
    var ok = false;
    try { var c = document.createElement('canvas'); ok = !!c.getContext('webgl2'); } catch (e) {}
    if (!ok) { $('.caps').hidden = $('#open-it').hidden = true; return; }
    html.classList.add('d3');
    import('./bottle3d.js').then(function (m) {
      bOpts.dir = DIR; B = m.createBottle(gl, bOpts);
      return B.ready;
    }).then(function () {
      Object.assign(B.pose, stops()[0]);
      runTour(); html.classList.add('d3-on');
      gsap.fromTo(gl, { y: -innerHeight }, { y: 0, duration: 0.9, ease: 'bounce.out', clearProps: 'transform' });
      setTimeout(B.preload, 2500); ST.refresh();
    }).catch(function (e) {
      console.warn('3D bottle unavailable', e);
      html.classList.remove('d3', 'd3-on'); $('.caps').hidden = $('#open-it').hidden = true; ST.refresh();
    });
    // Drag to spin; vertical swipes still scroll.
    var sx = 0, lt = 0;
    gl.addEventListener('pointerdown', function (e) { if (!B) return; B.drag.on = true; sx = e.clientX; lt = performance.now(); gl.setPointerCapture(e.pointerId); });
    gl.addEventListener('pointermove', function (e) {
      if (!B) return;
      if (e.pointerType === 'mouse') { B.look.tx = e.clientX / innerWidth - 0.5; B.look.ty = e.clientY / innerHeight - 0.5; }
      if (!B.drag.on) return;
      var n = performance.now(), d = (e.clientX - sx) * 0.011; B.drag.r += d; B.drag.v = clamp(d / Math.max(0.008, (n - lt) / 1000), -16, 16); sx = e.clientX; lt = n;
    });
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function (n) { gl.addEventListener(n, function () { if (B) B.drag.on = false; }); });
  })();

  /* ---------- Sea: a small water simulation. Cubes float, the mouse makes waves ---------- */
  (function () {
    var sec = $('.sea'), cv = $('.sea__cv'), cx = cv.getContext('2d'), vis = seen(sec), W, H, n, h, v, GAP = 9, cubes = [], beads = [], REST = 0.3;
    var LIQ = { cola: ['#7a2c12', '#3d1208', '#1f0704'], zero: ['#5c2010', '#2c0d07', '#140403'], orange: ['#ffa938', '#e65c00', '#a83200'], lemon: ['#c8f07a', '#3a9a1c', '#1a640b'] };
    function size() { W = cv.width = sec.clientWidth; H = cv.height = sec.clientHeight; n = Math.ceil(W / GAP) + 2; h = new Float32Array(n); v = new Float32Array(n); }
    size(); addEventListener('resize', size);
    for (var i = 0; i < 60; i++) beads.push({ x: Math.random(), y: Math.random(), r: rand(1, 5), s: rand(0.05, 0.2) });
    function poke(x, f, r) { var c = x / GAP; for (var i = Math.max(1, c - r | 0); i < Math.min(n - 1, c + r); i++) v[i] += f * Math.cos((i - c) / r * 1.57); }
    function at(x) { var c = clamp(x / GAP, 0, n - 2), i = c | 0, f = c - i; return h[i] * (1 - f) + h[i + 1] * f; }
    var DROP = { cola: '#b4541a', zero: '#944312', orange: '#ffb23e', lemon: '#dcfaa0' };
    var SRC = ['ice-real.webp', 'ice-1.svg', 'ice-3.svg', 'ice-4.svg', 'ice-2.svg'];
    // Drops of cola, drawn inside this canvas only
    var spl = [];
    function splash(x, y, n, pow) { for (var i = 0; i < n && spl.length < 160; i++) { var a = -Math.PI / 2 + rand(-0.75, 0.75), v = rand(0.2, 1) * pow; spl.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: Math.pow(Math.random(), 2) * 5 + 1.5 }); } }
    function drop(x, y) {
      var el;
      if (cubes.length >= 9) { var old = cubes.shift(); el = old.el; } else { el = new Image(); el.className = 'cube'; el.alt = ''; el.src = 'img/' + SRC[cubes.length % 5]; sec.insertBefore(el, $('.sea__txt')); }
      cubes.push({ el: el, x: x, y: y, vx: rand(-30, 30), vy: 0, a: rand(-60, 60), va: rand(-120, 120), wet: false, w: el.clientWidth || 100 });
    }
    vis.first = function () { [0.16, 0.5, 0.84].forEach(function (f, k) { setTimeout(function () { drop(f * W, -120 - k * 60); }, 250 + k * 420); }); };
    $('#drop').addEventListener('click', function (e) { e.stopPropagation(); drop(rand(0.08, 0.92) * W, -90); });
    var hit = $('.sea__hit');
    hit.addEventListener('click', function (e) { var r = sec.getBoundingClientRect(); drop(e.clientX - r.left, Math.min(e.clientY - r.top, H * 0.12)); });
    var lx = 0, land = null, churn = 0, sunk = false;      // land: where the pour meets the water
    hit.addEventListener('pointermove', function (e) { var r = sec.getBoundingClientRect(), x = e.clientX - r.left, d = clamp(Math.abs(x - lx), 0, 60); lx = x; poke(x, d * 0.85, 7); });
    gsap.ticker.add(function (tm, ms) {
      if (!vis.on || document.hidden || covered) return;
      var dt = Math.min(ms, 34) / 1000, base = H * REST, i, k, x;
var top = sec.getBoundingClientRect().top - stage.getBoundingClientRect().top;
      var px = stream.on && tourSeen.on && B ? B.streamAt(top + base + at(land == null ? W / 2 : land)) : null;
      if (px != null && px > 0 && px < W) { land = px; churn = Math.min(1, churn + dt * 5); poke(land + rand(-8, 8), rand(20, 90), 5); if (Math.random() < 0.6) splash(land, base + at(land), 2, 380); }
      else churn = Math.max(0, churn - dt * 1.6);
      var dip = top + base < stage.clientHeight - 6; if (dip !== sunk) { sunk = dip; stage.classList.toggle('is-sunk', dip); }   // the mini bottles duck out as the pool rises
      for (k = 0; k < 2; k++) {
        for (i = 1; i < n - 1; i++) v[i] += ((h[i - 1] + h[i + 1] - 2 * h[i]) * 620 - h[i] * 9) * dt / 2;
        for (i = 0; i < n; i++) { v[i] *= 0.992; h[i] = clamp(h[i] + v[i] * dt / 2, -80, 80); }
        h[0] = h[1]; h[n - 1] = h[n - 2];
      }
      var sw = function (x) { return base + at(x) + Math.sin(x * 0.007 + tm * 1.6) * 9 + Math.sin(x * 0.017 - tm * 2.2) * 4; };
      cx.clearRect(0, 0, W, H);
      var L = LIQ[flavour], g = cx.createLinearGradient(0, base - 20, 0, H); g.addColorStop(0, L[1]); g.addColorStop(1, L[2]);
      [[-14, L[0]], [0, g]].forEach(function (l, q) { cx.fillStyle = l[1]; cx.beginPath(); cx.moveTo(0, H); for (x = 0; x <= W + GAP; x += GAP) cx.lineTo(x, sw(x) + l[0] + (q ? 0 : Math.sin(x * 0.011 + tm) * 6)); cx.lineTo(W, H); cx.fill(); });
      cx.fillStyle = 'rgba(255,225,190,.4)';
      beads.forEach(function (b, i) { b.y -= b.s * dt; if (b.y < 0) { b.y = 1; b.x = Math.random(); } var y = base + 30 + b.y * (H - base); cx.beginPath(); cx.arc(b.x * W + Math.sin(tm * 2 + i) * 5, y, b.r, 0, 6.3); cx.fill(); });
      cx.fillStyle = 'rgba(255,244,230,.9)';
      for (x = 0; x < W; x += 19) { cx.beginPath(); cx.arc(x + x * 7 % 11, sw(x) - 2, 1.5 + x * 13 % 6, 0, 6.3); cx.fill(); }
      // Foam churning where the pour goes in
      if (churn > 0.01) for (i = 0; i < 34; i++) { var q = i * 2.4 + tm * (1.2 + i % 3), f = land + Math.sin(q) * (8 + i * 1.5) * churn, rr = (2 + i * 7 % 8) * churn; cx.fillStyle = i % 3 ? 'rgba(255,240,222,.95)' : L[0]; cx.beginPath(); cx.arc(f, sw(f) + Math.cos(q * 1.3) * 4 - (1 - i / 34) * 5, rr, 0, 6.3); cx.fill(); }
      cx.fillStyle = DROP[flavour];
      for (i = spl.length - 1; i >= 0; i--) { var d = spl[i]; d.vy += 1200 * dt; d.x += d.vx * dt; d.y += d.vy * dt; if (d.vy > 0 && d.y > sw(d.x)) { spl.splice(i, 1); continue; } cx.beginPath(); cx.arc(d.x, d.y, d.r, 0, 6.3); cx.fill(); }
      cubes.forEach(function (c) {
        var s = sw(c.x) - c.w * 0.12, d = c.y - s;
        if (d > 0) {
          if (!c.wet) { c.wet = true; poke(c.x, clamp(c.vy * 0.55, 60, 420), 9); splash(c.x, s, 26, clamp(c.vy, 200, 760)); }
          c.vy += (-d * 42 - c.vy * 3.4) * dt; c.va += (((sw(c.x + 24) - sw(c.x - 24)) * 0.9 - c.a) * 22 - c.va * 3) * dt; c.vx *= 1 - 0.6 * dt;
        } else c.vy += 1500 * dt;
        c.vx += (sw(c.x + 20) - sw(c.x - 20)) * 1.6 * dt;
        cubes.forEach(function (o) { if (o === c) return; var q = c.x - o.x; if (Math.abs(q) < c.w * 0.85 && Math.abs(c.y - o.y) < c.w) c.vx += (q >= 0 ? 1 : -1) * 260 * dt; });
        c.x += c.vx * dt; c.y += c.vy * dt; c.a += c.va * dt;
        if (c.x < c.w / 2) { c.x = c.w / 2; c.vx = Math.abs(c.vx); } if (c.x > W - c.w / 2) { c.x = W - c.w / 2; c.vx = -Math.abs(c.vx); }
        c.el.style.transform = 'translate(' + (c.x - c.w / 2) + 'px,' + (c.y - c.w / 2) + 'px) rotate(' + c.a + 'deg)';
      });
    });
  })();

  /* ---------- Autoplay: shelf and sizes ---------- */
  var shelfSeen = seen($('.shelf__row'), '-15% 0px'), sizSeen = seen($('.siz__row'), '-15% 0px'), pk = 0;
  gsap.set($('img', sh[0]), { rotation: 6 * DIR }); relang.push(function () { gsap.set($('img', sh[shOpen]), { rotation: 6 * DIR }); });
  setInterval(function () { if (shelfSeen.on && !document.hidden && Date.now() - shTouch > 4500) openShelf((shOpen + 1) % 4); }, 2800);
  setInterval(function () { if (sizSeen.on && !document.hidden && Date.now() - packTouch > 3500) { var b = packs[pk++ % 3]; swapPack($('img', b), b, true); } }, 1500);
  if (fine) packs.forEach(function (b) {
    b.addEventListener('pointerenter', function () { gsap.to($('img', b), { rotation: 7, y: -16, duration: 0.4, ease: 'back.out(3)' }); });
    b.addEventListener('pointerleave', function () { gsap.to($('img', b), { rotation: 0, y: 0, duration: 0.6, ease: 'bounce.out' }); });
  });

  /* ---------- Tapes: always running, faster while scrolling ---------- */
  var tapes = [];
  function runTapes() {
    tapes.forEach(function (x) { x.kill(); });
    tapes = $$('.tape__track').map(function (el, i) {
      var a = AR ? 25 : -25;
      return i ? gsap.fromTo(el, { xPercent: 0 }, { xPercent: a, duration: 24, ease: 'none', repeat: -1 }) : gsap.fromTo(el, { xPercent: a }, { xPercent: 0, duration: 30, ease: 'none', repeat: -1 });
    });
  }
  runTapes(); relang.push(runTapes);
  if (lenis) gsap.ticker.add(function () { var s = 1 + Math.min(8, Math.abs(lenis.velocity || 0) * 0.25); tapes.forEach(function (x) { x.timeScale(s); }); });

  /* ---------- Manifesto: a highlight runs through the words ---------- */
  (function () {
    var el = $('[data-words]'), spans = [];
    function cut() {
      spans = el.textContent.trim().split(/\s+/).map(function (w, i) { if (!i) el.textContent = ''; else el.appendChild(document.createTextNode(' ')); var s = document.createElement('span'); s.textContent = w; el.appendChild(s); return s; });
      i = 0;
    }
    cut(); relang.push(cut);
    var vis = seen(el), i = 0;
    setInterval(function () { if (!vis.on || document.hidden || covered) return; spans.forEach(function (s, k) { s.classList.toggle('lit', k <= i && k > i - 5); }); i = (i + 1) % (spans.length + 14); }, 170);
    $('.man__lock').addEventListener('click', function (e) { var c = mid(e.currentTarget); fizz.burst(c[0], c[1], ['#fff', '#002bff', '#005eff', '#fd7400', '#00aa00'], 130, 1200); gsap.fromTo('.man__lock img', { scale: 0.7 }, { scale: 1, duration: 1, ease: 'elastic.out(1.2, 0.3)' }); });
  })();

  /* ---------- Moods: autoplay and character animation ---------- */
  (function () {
    var sec = $('.mood'), vis = seen(sec, '-20% 0px'), wipe = $('.mood__wipe'), says = $$('.mood__say'), imgs = $$('.mood__cast img'), act = null, clear = null;
    var heads = []; function cutHeads() { heads.forEach(function (h) { gsap.killTweensOf(h); }); heads = says.map(function (s) { return split($('h2', s)); }); }
    cutHeads(); relang.push(cutHeads);
    var feet = function (i) { var r = casts[i].getBoundingClientRect(); return [r.left + r.width / 2, r.bottom - 26]; };
    var O = { transformOrigin: '50% 100%' };
    var ACT = [
      function (im) {                           // furious: stomps until the headline shakes
        return gsap.timeline({ repeat: -1, repeatDelay: 0.55 }).to(im, { y: -46, rotation: -7, duration: 0.22, ease: 'power2.out' }).to(im, { y: 0, rotation: 0, duration: 0.11, ease: 'power3.in' })
          .add(function () { var f = feet(0); fizz.burst(f[0], f[1], ['#fff', '#ffb700', '#ff4b00'], 16, 520, -Math.PI / 2, 1.3); gsap.fromTo(heads[0], { y: function () { return rand(-12, 4); }, rotation: function () { return rand(-5, 5); } }, { y: 0, rotation: 0, duration: 0.4, ease: 'elastic.out(1, 0.4)', overwrite: true }); })
          .to(im, { keyframes: { scaleY: [1, 0.86, 1.03, 1], scaleX: [1, 1.1, 0.98, 1] }, duration: 0.35 });
      },
      function (im) {                           // delighted: bounces and spins
        return gsap.timeline({ repeat: -1, repeatDelay: 0.15 }).to(im, { scaleY: 0.84, scaleX: 1.12, duration: 0.14 }).to(im, { y: -58, scaleY: 1.07, scaleX: 0.95, rotation: '+=12', duration: 0.3, ease: 'power2.out' }).to(im, { y: 0, rotation: 0, duration: 0.27, ease: 'power2.in' }).to(im, { scaleY: 0.86, scaleX: 1.1, duration: 0.07 }).to(im, { scaleY: 1, scaleX: 1, duration: 0.4, ease: 'elastic.out(1, 0.4)' });
      },
      function (im) {                           // nervous: trembles, then edges forward
        return gsap.timeline({ repeat: -1 }).to(im, { keyframes: { x: [0, -4, 4, -4, 4, -4, 4, 0] }, duration: 0.4, repeat: 2, ease: 'none' }).to(im, { x: 34 * DIR, rotation: 6 * DIR, duration: 0.5, ease: 'power2.out' }).to(im, { x: 0, rotation: 0, duration: 0.18, ease: 'power3.in' }, '+=0.25')
          .add(function () { var r = imgs[2].getBoundingClientRect(); fizz.burst(r.left + r.width / 2, r.top + r.height * 0.15, ICE, 7, 330, -Math.PI / 2, 1.1); });
      },
      function (im) {                           // unbothered: slow sway, casual backflip
        return gsap.timeline({ repeat: -1 }).to(im, { rotation: 6, duration: 0.7, ease: 'sine.inOut' }).to(im, { rotation: -6, duration: 1.1, ease: 'sine.inOut' }).to(im, { rotation: 0, duration: 0.5, ease: 'sine.inOut' })
          .set(im, { transformOrigin: '50% 50%' }).to(im, { y: -70, rotation: -180, duration: 0.32, ease: 'power2.out' }).to(im, { y: 0, rotation: -360, duration: 0.3, ease: 'power2.in' }).set(im, { rotation: 0, transformOrigin: '50% 100%' });
      }
    ];
    function perform(i) {
      if (act) act.kill();
      imgs.forEach(function (im, k) {
        gsap.killTweensOf(im);
        // Ease out of whatever pose it was in, then start the new one.
        gsap.set(im, { rotation: gsap.utils.wrap(-180, 180, +gsap.getProperty(im, 'rotation')) });
        gsap.to(im, { x: 0, y: 0, rotation: 0, scaleX: 1, scaleY: 1, duration: 0.22, ease: 'power2.out', onComplete: function () {
          gsap.set(im, O);
          if (k !== i) gsap.to(im, { y: -14, duration: 0.45, delay: k * 0.12, ease: 'sine.inOut', yoyo: true, repeat: -1 });
        } });
      });
      act = gsap.delayedCall(0.3, function () { act = ACT[i](imgs[i]); });
    }
    onMood = function (i) {
      var r = sec.getBoundingClientRect(), f = feet(i), at = (f[0] - r.left).toFixed(0) + 'px ' + (f[1] - r.top).toFixed(0) + 'px', to = getComputedStyle(sec).backgroundColor;
      // The new colour floods out from under the cube that steps forward.
      if (clear) clear.kill();
      var from = wipe.dataset.c || 'rgb(253, 116, 0)'; wipe.dataset.c = to;
      sec.style.backgroundColor = from;
      gsap.set(wipe, { visibility: 'visible', backgroundColor: to });
      clear = gsap.fromTo(wipe, { clipPath: 'circle(0% at ' + at + ')' }, { clipPath: 'circle(150% at ' + at + ')', duration: 0.42, ease: 'power2.inOut', onComplete: function () { sec.style.backgroundColor = ''; gsap.set(wipe, { visibility: 'hidden' }); } });
      gsap.fromTo(heads[i], { yPercent: 55, rotation: 8, opacity: 0, y: 0 }, { yPercent: 0, rotation: 0, opacity: 1, duration: 0.34, ease: 'back.out(1.5)', stagger: { amount: 0.12 }, delay: 0.08, overwrite: true });
      gsap.fromTo($('p', says[i]), { y: 14, opacity: 0 }, { y: 0, opacity: 1, duration: 0.3, ease: 'power2.out', delay: 0.16, overwrite: true });
      gsap.fromTo($$('.shards b', sec), { scale: 0.8 }, { scale: 1, duration: 0.42, ease: 'power2.out', overwrite: 'auto' });
      if (vis.on) fizz.burst(f[0], f[1], ICE, 12, 560, -Math.PI / 2, 1);
      perform(i);
    };
    perform(0);
    gsap.ticker.add(function () { if (act && act.paused() === vis.on) act.paused(!vis.on); });
    setInterval(function () { if (vis.on && !document.hidden && Date.now() - moodTouch > 6500) setMood((mood + 1) % 4); }, 4600);
  })();

  /* ---------- Glass: ice cubes queue, jump in, and the cola fizzes over ---------- */
  (function () {
    var fig = $('.glass'), sc = $('.glass__scene'), vis = seen(fig, '100px 0px'), CAST = [2, 3, 1, 4, 3, 2, 4, 1], next = 0;
    var RIM = 434, L = 654, R = 882, MIDX = 768, q = [], inside = [], busy = false, tapped = 0;
    function img(src, cls, w, h) { var i = new Image(); i.src = 'img/' + src; i.className = cls; i.alt = ''; if (w) { i.width = w; i.height = h; } return i; }
    function cube() { return img('ice-' + CAST[next++ % CAST.length] + '.svg', 'glass__cube'); }

    var splash = img('splash.webp', 'glass__splash', 510, 370);
    var tank = document.createElement('div'), cv = document.createElement('canvas'), cx = cv.getContext('2d');
    tank.className = 'glass__in'; cv.className = 'glass__cv'; cv.width = 540; cv.height = 900;
    vis.first = function () {
      splash.decode().then(function () {
        sc.append(splash, tank);
        SLOT.forEach(function (s) { var c = cube(); gsap.set(c, { x: s[0], y: s[1], rotation: s[2] }); sc.append(c); q.push(c); });
        sc.append(cv); gsap.ticker.add(draw); loop();
      }).catch(function () {});
    };

    /* Fizz inside the glass: bubbles, a foam head with a level, flying drops */
    var foam = { h: 16, t: 16 }, boil = { v: 0.25 }, bub = [], drops = [], cells = [];
    for (var i = 0; i < 150; i++) cells.push({ x: Math.random(), y: Math.pow(Math.random(), 0.8), r: rand(5, 15), p: rand(0, 6), s: rand(0.6, 1.8) });
    cells.sort(function (a, b) { return b.y - a.y; });
    function spray(x, n, pow) { for (var i = 0; i < n; i++) { var a = -Math.PI / 2 + rand(-0.75, 0.75), v = rand(0.3, 1) * pow; drops.push({ x: x + rand(-40, 40), y: RIM - 4, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: Math.pow(Math.random(), 2) * 9 + 2 }); } }
    function ball(x, y, r, a) { var g = cx.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r); g.addColorStop(0, '#ffe2b0'); g.addColorStop(0.35, '#c8661c'); g.addColorStop(1, '#4a1505'); cx.globalAlpha = a; cx.fillStyle = g; cx.beginPath(); cx.arc(x, y, r, 0, 6.3); cx.fill(); }
    function draw(tm, ms) {
      if (!vis.on || document.hidden || covered) return;
      var dt = Math.min(ms, 40) / 1000, i;
      foam.t += (16 - foam.t) * Math.min(1, dt * 0.75); foam.h += (foam.t - foam.h) * Math.min(1, dt * 7); boil.v += (0.25 - boil.v) * Math.min(1, dt * 0.7);
      cx.setTransform(1, 0, 0, 1, 0, 0); cx.clearRect(0, 0, 540, 900); cx.translate(-470, -60);
      // Bubbles race up the glass, faster when a cube has just landed
      if (bub.length < 130 && Math.random() < boil.v * 1.6) for (i = 0; i < 1 + boil.v * 5; i++) bub.push({ x: rand(L + 22, R - 22), y: rand(700, 850), r: rand(1.5, 6.5), v: rand(90, 260), p: rand(0, 6) });
      cx.lineWidth = 1.6;
      for (i = bub.length - 1; i >= 0; i--) {
        var b = bub[i]; b.y -= b.v * (0.6 + boil.v) * dt; if (b.y < RIM + 44) { bub.splice(i, 1); continue; }
        var bx = b.x + Math.sin(tm * 5 + b.p) * 3; cx.globalAlpha = Math.min(0.9, (860 - b.y) / 50);
        cx.strokeStyle = '#ffcf94'; cx.fillStyle = 'rgba(255,190,120,.22)'; cx.beginPath(); cx.arc(bx, b.y, b.r, 0, 6.3); cx.fill(); cx.stroke();
        cx.fillStyle = '#fff4df'; cx.beginPath(); cx.arc(bx - b.r * 0.3, b.y - b.r * 0.35, b.r * 0.25, 0, 6.3); cx.fill();
      }
      // Foam head: rounded bubbles packed between the surface and the current level; swells over the rim
      var bot = RIM + 46, topY = bot - 14 - foam.h, over = Math.max(0, RIM - topY);
      cells.forEach(function (c) {
        var w = (R - L) / 2 - 12 + over * 0.12, u = c.x * 2 - 1, dome = (1 - u * u) * foam.h * 0.28;
        var x = MIDX + u * w, y = bot - c.y * (bot - topY + dome) + Math.sin(tm * c.s * 2 + c.p) * 2, r = c.r * (0.75 + 0.25 * Math.sin(tm * c.s + c.p)) * (0.8 + Math.min(0.6, foam.h / 160));
        cx.globalAlpha = 0.95; cx.fillStyle = c.y > 0.55 ? '#fff3df' : c.y > 0.25 ? '#f1d3ab' : '#d79a5f'; cx.beginPath(); cx.arc(x, y, r, 0, 6.3); cx.fill();
        cx.globalAlpha = 0.5; cx.strokeStyle = '#b97a43'; cx.lineWidth = 1; cx.stroke();
        cx.globalAlpha = 0.9; cx.fillStyle = '#fff'; cx.beginPath(); cx.arc(x - r * 0.35, y - r * 0.38, r * 0.2, 0, 6.3); cx.fill();
      });
      // Front edge of the rim, over the foam while it stays inside
      if (over < 6) { cx.globalAlpha = 0.75; cx.strokeStyle = '#f4efe8'; cx.lineWidth = 2.4; cx.beginPath(); cx.ellipse(MIDX, RIM + 1, 117, 6, 0, 0.05, 3.09); cx.stroke(); }
      if (boil.v > 0.8 && Math.random() < 0.5) spray(rand(L + 40, R - 40), 1, 330);
      for (i = drops.length - 1; i >= 0; i--) { var d = drops[i]; d.vy += 1250 * dt; d.x += d.vx * dt; d.y += d.vy * dt; if (d.y > 940) { drops.splice(i, 1); continue; } ball(d.x, d.y, d.r, Math.min(1, (940 - d.y) / 60)); }
      cx.globalAlpha = 1;
    }

    function land(c, x) {
      foam.t = Math.min(128, foam.t + 88); boil.v = 1.5; spray(x, 26, 760);
      gsap.killTweensOf(splash);
      gsap.timeline().set(splash, { scaleX: Math.random() < 0.5 ? 1 : -0.85, x: x - MIDX })
        .fromTo(splash, { scaleY: 0.1, opacity: 1, y: 0 }, { scaleY: 1.04, duration: 0.2, ease: 'power3.out' })
        .to(splash, { scaleY: 0.96, duration: 0.14 }).to(splash, { scaleY: 0.25, y: 34, opacity: 0, duration: 0.36, ease: 'power2.in' });
      // Under the surface: tinted by the cola, then it pops back up and floats
      tank.append(c);
      gsap.set(c, { filter: 'brightness(.5) sepia(.8) saturate(3.2) hue-rotate(-22deg)', opacity: 0.55, scaleX: 1, scaleY: 1 });
      gsap.timeline().to(c, { y: 640, rotation: '+=70', duration: 0.42, ease: 'power2.out' })
        .to(c, { y: 402, rotation: rand(-14, 14), duration: 0.75, ease: 'back.out(2.2)' })
        .to(c, { filter: 'brightness(1) sepia(0) saturate(1) hue-rotate(0deg)', opacity: 1, duration: 0.25 }, 0.62)
        .to(c, { y: 413, rotation: '+=9', duration: 0.9, yoyo: true, repeat: -1, ease: 'sine.inOut' });
      inside.push(c);
      if (inside.length > 2) { var old = inside.shift(); gsap.killTweensOf(old); gsap.to(old, { y: 690, scale: 0.55, opacity: 0, filter: 'brightness(.5) sepia(.8) saturate(3.2) hue-rotate(-22deg)', duration: 1.1, ease: 'power1.in', onComplete: function () { old.remove(); } }); }
    }
    var side = 1;
    function jump() {
      if (busy) return; busy = true;
      var c = q.shift(), x = MIDX + side * 47; side = -side;
      inside.forEach(function (o) { gsap.to(o, { x: MIDX + side * 47 * (o === inside[inside.length - 1] ? 1 : -1), duration: 0.5 }); });
      gsap.timeline()
        .to(c, { scaleY: 0.78, scaleX: 1.14, duration: 0.2, ease: 'power2.out' })
        .to(c, { scaleY: 1.08, scaleX: 0.95, duration: 0.1 })
        .to(c, { x: x, duration: 0.74, ease: 'none' }, 0.24)
        .to(c, { y: 146, duration: 0.3, ease: 'power2.out' }, 0.24).to(c, { y: 432, duration: 0.44, ease: 'power2.in' }, 0.54)
        .to(c, { rotation: '-=341', duration: 0.74, ease: 'power1.inOut' }, 0.24)
        .add(function () { land(c, x); }, 0.98);
      // Everyone else shuffles up; a new cube runs in along the table and joins the bottom.
      var n = cube(); gsap.set(n, { x: 1400, y: 828 }); sc.insertBefore(n, cv); q.push(n);
      q.forEach(function (o, i) {
        var s = SLOT[i], last = i === q.length - 1, at = 0.45 + i * 0.07;
        gsap.to(o, { x: s[0], rotation: s[2], duration: last ? 0.5 : 0.32, delay: at, ease: last ? 'power2.out' : 'power1.inOut', overwrite: 'auto' });
        if (last) gsap.fromTo(o, { y: 828 }, { keyframes: { y: [828, 800, 828, 806, 828] }, duration: 0.5, delay: at });
        else gsap.to(o, { y: s[1], duration: 0.36, delay: at, ease: 'back.out(2.4)' });
        gsap.fromTo(o, { scaleY: 0.9, scaleX: 1.07 }, { scaleY: 1, scaleX: 1, duration: 0.5, delay: at + 0.3, ease: 'elastic.out(1, 0.4)', immediateRender: false });
      });
      gsap.delayedCall(1.75, function () { busy = false; if (tapped) { tapped--; jump(); } });
    }
    function loop() { gsap.delayedCall(2.7, function () { if (vis.on && !document.hidden) jump(); loop(); }); }
    gsap.delayedCall(0.6, function () { if (q.length) jump(); });
    fig.addEventListener('click', function () { if (!q.length) return; if (busy) tapped = Math.min(3, tapped + 1); else jump(); });
  })();

  /* ---------- Founder, contact, footer ---------- */
  gsap.timeline({ repeat: -1, repeatDelay: 1 }).to('.fnd__ice', { y: small() ? -26 : -60, rotation: 180, duration: 0.45, ease: 'power2.out' }).to('.fnd__ice', { y: 0, rotation: 360, duration: 0.4, ease: 'power2.in' }).to('.fnd__ice', { keyframes: { scaleY: [1, 0.82, 1.05, 1], scaleX: [1, 1.14, 0.97, 1] }, duration: 0.5 });
  var ct = []; function contactTitle() { gsap.killTweensOf(ct); ct = split($('#con-title')); gsap.to(ct, { keyframes: { y: [0, -16, 0] }, duration: 0.6, ease: 'sine.inOut', stagger: { each: 0.05, repeat: -1, repeatDelay: 2.6 } }); }
  contactTitle(); relang.push(contactTitle);
  gsap.timeline({ repeat: -1, repeatDelay: 0.9 }).to('.ftr__ice', { y: -42, rotation: -10, duration: 0.32, ease: 'power2.out' }).to('.ftr__ice', { y: 0, rotation: 0, duration: 0.3, ease: 'power2.in' }).to('.ftr__ice', { keyframes: { scaleY: [1, 0.84, 1.04, 1], scaleX: [1, 1.12, 0.98, 1] }, duration: 0.45, transformOrigin: '50% 100%' });
  $('.ftr__ice').addEventListener('click', function (e) { fizz.burst(e.clientX, e.clientY, ICE, 60, 800); });

  /* ---------- A little fizz follows the mouse ---------- */
  if (fine) { var mx = 0, my = 0; addEventListener('pointermove', function (e) { if (Math.abs(e.clientX - mx) + Math.abs(e.clientY - my) > 46) { mx = e.clientX; my = e.clientY; fizz.trail(mx, my); } }, { passive: true }); }

  /* ---------- Header ---------- */
  var hdr = $('.hdr');
  function hdrSolid() { hdr.classList.toggle('is-solid', scrollY > innerHeight * 0.4); }   // never see-through on top of a heading
  hdrDone = hdrSolid;
  ST.create({ start: 0, end: 'max', onUpdate: function (s) {
    if (switching) return;                      // the language switch jumps around; it sets the header itself at the end
    hdr.classList.toggle('is-hidden', !jump && s.direction === 1 && s.scroll() > innerHeight * 0.4 && !menuOn);
    hdrSolid();
    hdr.style.setProperty('--p', s.progress.toFixed(4));
  } });
  hdr.addEventListener('focusin', function () { hdr.classList.remove('is-hidden'); });
  ['flavours', 'attitude', 'sizes', 'founder', 'contact'].forEach(function (id) {
    var a = $('.hdr__nav a[href="#' + id + '"]');
    ST.create({ trigger: '#' + id, start: 'top 50%', end: 'bottom 50%', onToggle: function (s) { a.classList.toggle('is-current', s.isActive); } });
  });
  addEventListener('load', function () {
    ST.refresh();
    var el = location.hash.length > 3 && document.getElementById(location.hash.slice(1));
    if (el) { if (lenis) lenis.scrollTo(topOf(el), { immediate: true, force: true }); else scrollTo(0, topOf(el)); }
  });
  if (document.fonts) document.fonts.ready.then(function () { ST.refresh(); });
})();
