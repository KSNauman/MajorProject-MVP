/* EduVision system UI runtime — shared by every app. Load in <head>, after ev-system.css.
   Theme (Day/Night, shared across all local apps through a cookie), fixed background,
   Lexux snowflakes + smooth scroll, the showcase cursor, Alien label rolls and entrances,
   and the no-copy / no-drag lock. */
(function () {
  'use strict';
  var root = document.documentElement;
  if (root.classList.contains('ev-ready')) return;
  root.classList.add('ev', 'ev-ready');

  /* ---------- theme ---------- */
  var KEY = 'ev-theme';
  function readTheme() {
    var m = document.cookie.match(/(?:^|;\s*)ev-theme=(light|dark)/);
    if (m) return m[1];
    try { var s = localStorage.getItem(KEY); if (s === 'light' || s === 'dark') return s; } catch (e) {}
    return matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  function applyTheme(t) {
    root.dataset.theme = t;
    var b = document.getElementById('ev-theme-btn');
    if (b) {
      var next = t === 'dark' ? 'Day mode' : 'Night mode';
      b.setAttribute('aria-label', 'Switch to ' + next.toLowerCase());
      b.parentNode.querySelector('.ev-tip-text').textContent = next;
    }
  }

  /* ---------- snow on / off (remembered across apps like the theme) ---------- */
  function readSnow() { return !/(?:^|;\s*)ev-snow=off/.test(document.cookie); }
  function applySnow(on) {
    root.classList.toggle('ev-snow-off', !on);
    var b = document.getElementById('ev-snow-btn');
    if (b) {
      b.setAttribute('aria-pressed', String(on));
      b.setAttribute('aria-label', on ? 'Turn snow off' : 'Turn snow on');
      b.parentNode.querySelector('.ev-tip-text').textContent = on ? 'Snow off' : 'Snow on';
    }
  }
  function setSnow(on) {
    document.cookie = 'ev-snow=' + (on ? 'on' : 'off') + '; Path=/; Max-Age=31536000; SameSite=Lax';
    applySnow(on);
  }
  applySnow(readSnow());
  function setTheme(t) {
    // a cookie is shared by every port on the same host, so all EduVision apps follow one switch
    document.cookie = KEY + '=' + t + '; Path=/; Max-Age=31536000; SameSite=Lax';
    try { localStorage.setItem(KEY, t); } catch (e) {}
    applyTheme(t);
  }
  applyTheme(readTheme());
  ['focus', 'pageshow'].forEach(function (ev) { addEventListener(ev, function () { applyTheme(readTheme()); applySnow(readSnow()); }); });
  window.evSetTheme = setTheme;

  var fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  var EDIT = 'input, textarea, select, [contenteditable="true"]';
  var inReact = function (el) { return !!(el && el.closest && el.closest('#root')); };

  function mount() {
    var body = document.body;

    /* fixed background (day + night renders of one artwork) */
    var bg = document.createElement('div');
    bg.className = 'ev-bg'; bg.setAttribute('aria-hidden', 'true');
    bg.innerHTML = '<i class="ev-day"></i><i class="ev-night"></i>';
    body.prepend(bg);

    /* snowflakes — 12, alternating · and ❅, exactly like lexuxcr.com */
    var snow = document.createElement('div');
    snow.className = 'ev-snowflakes'; snow.setAttribute('aria-hidden', 'true');
    var h = '';
    for (var i = 0; i < 12; i++) h += '<div class="ev-snowflake"><span class="ev-inner">' + (i % 2 ? '❅' : '·') + '</span></div>';
    snow.innerHTML = h;
    body.appendChild(snow);

    /* SVG filters used by the supplied components (dexter-st play button, Danishrehman786 aurora) */
    var defs = document.createElement('div');
    defs.setAttribute('aria-hidden', 'true');
    defs.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden';
    defs.innerHTML =
      '<svg width="0" height="0"><filter id="ev-bump"><feTurbulence result="noise" numOctaves="4" baseFrequency="0.678" type="fractalNoise"></feTurbulence><feSpecularLighting result="specular" lighting-color="#fffffa" specularExponent="15" specularConstant="0.7" surfaceScale="0.22" in="noise"><fePointLight z="210" y="-50" x="40"></fePointLight></feSpecularLighting><feComposite result="noise2" operator="in" in="specular" in2="SourceGraphic"></feComposite><feBlend mode="difference" in2="noise2" in="SourceGraphic" result="out"></feBlend><feBlend mode="overlay" in2="out" in="SourceGraphic"></feBlend></filter>' +
      '<filter id="ev-linen"><feTurbulence type="fractalNoise" baseFrequency="0.9 0.03" numOctaves="2" seed="8" result="verticalNoise"></feTurbulence><feTurbulence type="fractalNoise" baseFrequency="0.03 0.9" numOctaves="2" seed="12" result="horizontalNoise"></feTurbulence><feBlend in="verticalNoise" in2="horizontalNoise" mode="multiply" result="woven"></feBlend><feComponentTransfer in="woven" result="threadContrast"><feFuncR type="gamma" amplitude="1.3" exponent="2.4"></feFuncR><feFuncG type="gamma" amplitude="1.3" exponent="2.4"></feFuncG><feFuncB type="gamma" amplitude="1.3" exponent="2.4"></feFuncB></feComponentTransfer><feGaussianBlur in="threadContrast" stdDeviation="0.22" result="softThreads"></feGaussianBlur><feComposite in="softThreads" in2="SourceGraphic" operator="in" result="textureMask"></feComposite><feBlend in="SourceGraphic" in2="textureMask" mode="color-burn"></feBlend></filter>' +
      '<filter id="ev-night-sky-filter"><feTurbulence result="noise" numOctaves="3" baseFrequency="0.015" type="fractalNoise"></feTurbulence><feColorMatrix result="blueFog" values="0 0 0 0 0 0 0 0 0 0 0 0 0.8 0 0.2 0 0 0 1 0" type="matrix" in="noise"></feColorMatrix><feBlend mode="lighten" in2="blueFog" in="SourceGraphic"></feBlend></filter></svg>';
    body.appendChild(defs);

    /* top-bar controls: sun/moon theme toggle + snow toggle.
       Round icon buttons with the wilsondesouza rising fill and a dovatgabriel tooltip. */
    var SUN = '<svg class="ev-ico-sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.2M12 19.3v2.2M4.6 4.6l1.6 1.6M17.8 17.8l1.6 1.6M2.5 12h2.2M19.3 12h2.2M4.6 19.4l1.6-1.6M17.8 6.2l1.6-1.6"/></svg>';
    var MOON = '<svg class="ev-ico-moon" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M20.2 14.6A8.5 8.5 0 0 1 9.4 3.8a.6.6 0 0 0-.8-.7A9.5 9.5 0 1 0 20.9 15.4a.6.6 0 0 0-.7-.8Z"/></svg>';
    var FLAKE = '<svg class="ev-ico-flake" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" aria-hidden="true"><path d="M12 2v20M3.3 7l17.4 10M3.3 17 20.7 7M9.5 3.5 12 6l2.5-2.5M9.5 20.5 12 18l2.5 2.5M3.6 10.3l3.4-1 -1-3.4M20.4 13.7l-3.4 1 1 3.4M6 17.4l1-3.4-3.4-1M18 6.6l-1 3.4 3.4 1"/><path class="ev-ico-slash" d="M4 4l16 16"/></svg>';
    var ctl = document.createElement('div');
    ctl.className = 'ev-controls';
    ctl.innerHTML =
      '<div class="ev-tip ev-tip-below"><button type="button" class="ev-ctl" id="ev-theme-btn"><span class="ev-ctl-fill"></span>' + SUN + MOON + '</button><div class="ev-tip-text"></div></div>' +
      '<div class="ev-tip ev-tip-below"><button type="button" class="ev-ctl" id="ev-snow-btn"><span class="ev-ctl-fill"></span>' + FLAKE + '</button><div class="ev-tip-text"></div></div>';
    body.appendChild(ctl);
    ctl.querySelector('#ev-theme-btn').addEventListener('click', function () { setTheme(root.dataset.theme === 'dark' ? 'light' : 'dark'); });
    ctl.querySelector('#ev-snow-btn').addEventListener('click', function () { setSnow(root.classList.contains('ev-snow-off')); });
    applyTheme(root.dataset.theme); applySnow(readSnow());

    // sit inside the page's top bar when it has one; otherwise float at the top right
    var BAR = '.portal-header, .game-navbar, .fixer-navbar, .navbar, .header';
    var placing = 0;
    function place() {
      placing = 0;
      var slot = document.getElementById('ev-header-slot'), target = slot;
      if (!target) {
        var bars = [].slice.call(document.querySelectorAll(BAR)).filter(function (b) { return !inReact(b); });
        if (bars[0]) target = bars[0].querySelector('.nav-controls, .nav-actions') || bars[0];
      }
      if (target) { if (ctl.parentNode !== target) target.appendChild(ctl); ctl.classList.remove('is-floating'); }
      else { if (ctl.parentNode !== document.body) document.body.appendChild(ctl); ctl.classList.add('is-floating'); }
    }
    place();
    new MutationObserver(function () { if (!placing) placing = requestAnimationFrame(place); }).observe(body, { childList: true, subtree: true });

    installCursor();
    installScroll();
    installMotion();
  }

  /* ---------- cursor: the EduVision showcase dot ---------- */
  function installCursor() {
    if (!fine) return;
    var cur = document.createElement('div');
    cur.className = 'ev-cursor'; cur.setAttribute('aria-hidden', 'true');
    cur.innerHTML = '<span>Play</span>';
    document.body.appendChild(cur);
    var label = cur.firstChild, mx = 0, my = 0, cx = 0, cy = 0, moved = false, raf = 0, drawing = false;
    root.classList.add('has-cursor');
    function state() {
      var el = document.elementFromPoint(mx, my);
      if (!el) return;
      var media = el.closest('[data-cursor="media"], video');
      drawing = !media && el.tagName === 'CANVAS';
      var link = !media && !drawing && el.closest('a, button, label, select, summary, [role="button"], [onclick], [draggable="true"], .activity-card, .entry-card, .class-button, .avatar-card, .character-card, .filter-chip');
      cur.classList.toggle('is-media', !!media);
      cur.classList.toggle('is-link', !!link);
      cur.classList.toggle('is-draw', drawing);
      if (media) {
        var v = media.tagName === 'VIDEO' ? media : media.querySelector('video');
        label.textContent = v && !v.paused ? 'Pause' : 'Play';
      }
    }
    function tick() {
      // over a drawing canvas the dot sits exactly under the pointer so colouring stays accurate
      var k = drawing ? 1 : 0.25;
      cx += (mx - cx) * k; cy += (my - cy) * k;
      cur.style.transform = 'translate3d(' + cx + 'px,' + cy + 'px,0)';
      raf = Math.abs(mx - cx) + Math.abs(my - cy) > 0.3 ? requestAnimationFrame(tick) : 0;
    }
    addEventListener('pointermove', function (e) {
      if (e.pointerType && e.pointerType !== 'mouse') return;
      mx = e.clientX; my = e.clientY;
      if (!moved) { moved = true; cx = mx; cy = my; cur.classList.add('on'); }
      state();
      if (!raf) raf = requestAnimationFrame(tick);
    }, { passive: true });
    root.addEventListener('mouseleave', function () { cur.classList.remove('on'); });
    root.addEventListener('mouseenter', function () { if (moved) cur.classList.add('on'); });
    ['play', 'pause'].forEach(function (ev) { document.addEventListener(ev, function () { if (moved) state(); }, true); });
  }

  /* ---------- smooth scroll (Lexux feel; Lenis keeps pop-ups and fixed bars intact) ---------- */
  function installScroll() {
    // let any inner scroll area (modals, lists, tables) scroll natively
    addEventListener('wheel', function (e) {
      for (var el = e.target; el && el !== document.body && el.nodeType === 1; el = el.parentElement) {
        if (el.hasAttribute('data-lenis-prevent')) return;
        var cs = getComputedStyle(el);
        if ((/(auto|scroll)/.test(cs.overflowY) && el.scrollHeight > el.clientHeight + 1) ||
            (/(auto|scroll)/.test(cs.overflowX) && el.scrollWidth > el.clientWidth + 1 && Math.abs(e.deltaX) > Math.abs(e.deltaY))) {
          el.setAttribute('data-lenis-prevent', ''); return;
        }
      }
    }, { capture: true, passive: true });
    function start() {
      if (!window.Lenis || window.evLenis) return;
      var lenis = new window.Lenis({ lerp: 0.06, wheelMultiplier: 1, smoothWheel: true });
      window.evLenis = lenis;
      (function raf(t) { lenis.raf(t); requestAnimationFrame(raf); })(performance.now());
    }
    if (window.Lenis) return start();
    var s = document.createElement('script');
    s.src = 'https://unpkg.com/lenis@1.1.13/dist/lenis.min.js';
    s.onload = start;
    document.head.appendChild(s);
  }

  /* ---------- Alien motion: rising headings, sliding cards, rolling labels ---------- */
  var HEAD = '.title-main, .page-title, .activity-hero h1, .welcome-hero h1, .welcome-hero h2, .section-title, .modal-title, main h1, .container > h1, .dashboard-container > h1, .dashboard-container > h2';
  var CARD = '.entry-card, .activity-card, .stat-card, .character-card, .panel, .avatar-card, .class-button, .welcome-hero, .score-card, .video-container, .ev-cc1, .list-item';
  var ROLL = '.btn, .btn-fun, .btn-massive, .btn-large, .btn-draw, .btn-fix, .filter-chip, .tab-button, .modal-actions button';

  function installMotion() {
    var io = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) {
      var batch = 0;
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        io.unobserve(e.target);
        var el = e.target, cls = el.matches(HEAD) ? 'ev-rise' : 'ev-up';
        // Alien-style stagger, capped so a full screen is in place within about half a second
        el.style.setProperty('--d', (Math.min(batch++, 6) * 0.07) + 's');
        el.classList.add(cls);
        el.addEventListener('animationend', function done(ev) {
          if (ev.target !== el) return;
          el.classList.remove(cls); el.style.removeProperty('--d');
          el.removeEventListener('animationend', done);
        });
      });
    }, { rootMargin: '0px 0px -6% 0px' }) : null;

    function rollify(btn) {
      if (inReact(btn) || btn.querySelector('.ev-roll') || btn.dataset.evNoroll !== undefined) return;
      for (var n = btn.firstChild; n; n = n.nextSibling) {
        if (n.nodeType !== 3) continue;
        var t = n.nodeValue.trim();
        if (!t || !/[A-Za-z0-9]/.test(t)) continue;
        var lead = n.nodeValue.match(/^\s*/)[0], tail = n.nodeValue.match(/\s*$/)[0];
        var wrap = document.createElement('span');
        wrap.className = 'ev-roll'; wrap.setAttribute('data-t', t);
        var inner = document.createElement('span'); inner.textContent = t; wrap.appendChild(inner);
        var frag = document.createDocumentFragment();
        if (lead) frag.appendChild(document.createTextNode(lead));
        frag.appendChild(wrap);
        if (tail) frag.appendChild(document.createTextNode(tail));
        btn.replaceChild(frag, n);
        return; // one label per control
      }
    }
    function scan(node) {
      if (!(node instanceof Element)) return;
      var list = [node].concat([].slice.call(node.querySelectorAll('*')));
      list.forEach(function (el) {
        if (io && !el.dataset.evSeen && (el.matches(HEAD) || el.matches(CARD)) && !el.closest('.ev-dock')) {
          el.dataset.evSeen = '1'; io.observe(el);
        }
        if (el.matches(ROLL)) rollify(el);
      });
    }
    scan(document.body);
    new MutationObserver(function (recs) {
      recs.forEach(function (r) {
        r.addedNodes.forEach(scan);
        // a script replaced a button's label: give it its roll again
        var t = r.target.nodeType === 1 ? r.target : r.target.parentElement;
        var b = t && t.closest && t.closest(ROLL);
        if (b && !b.querySelector('.ev-roll')) rollify(b);
      });
    }).observe(document.body, { childList: true, subtree: true, characterData: true });
  }

  /* ---------- no copying, no dragging things off the page ---------- */
  function editable(t) { return t && t.closest && t.closest(EDIT); }
  document.addEventListener('copy', function (e) { if (!editable(e.target)) e.preventDefault(); });
  document.addEventListener('cut', function (e) { if (!editable(e.target)) e.preventDefault(); });
  document.addEventListener('selectstart', function (e) { if (!editable(e.target)) e.preventDefault(); });
  document.addEventListener('dragstart', function (e) {
    // game pieces that children drag (draggable="true") keep working
    var t = e.target.nodeType === 1 ? e.target : e.target.parentElement;
    if (!(t && t.closest('[draggable="true"]')) && !editable(t)) e.preventDefault();
  });
  document.addEventListener('contextmenu', function (e) {
    if (e.target.closest && e.target.closest('img, video, canvas, picture, svg, .ev-bg')) e.preventDefault();
  });

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount, { once: true });
  else mount();
})();
