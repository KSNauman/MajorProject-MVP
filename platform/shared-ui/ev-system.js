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
  var CARD = '.entry-card, .activity-card, .stat-card, .character-card, .panel, .avatar-card, .class-button, .welcome-hero, .score-card, .video-container, .ev-cc1';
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

  /* ---------- activity scenes: a small looping animation that shows what each activity is ---------- */
  var INK = '#1F1A3A', SUN = '#FFC93C', CORAL = '#FF6B6B', SKY = '#3EC1F3', GRASS = '#4CD07D', GRAPE = '#9B6BFF', ORANGE = '#FF9248';
  // one cartoon figure, feet at (x, y); parts carry classes so a scene can animate them
  function fig(x, y, shirt, extra, s) {
    s = s || 1;
    return '<g class="sc-fig ' + (extra || '') + '" transform="translate(' + x + ' ' + y + ') scale(' + s + ')">' +
      '<g class="sc-body">' +
      '<path d="M-5 -8 L-10 10 M5 -8 L10 10" stroke="' + INK + '" stroke-width="4" stroke-linecap="round" fill="none"/>' +
      '<path class="sc-arm-l" d="M-9 -26 L-18 -14" stroke="' + INK + '" stroke-width="4" stroke-linecap="round" fill="none"/>' +
      '<path class="sc-arm-r" d="M9 -26 L18 -14" stroke="' + INK + '" stroke-width="4" stroke-linecap="round" fill="none"/>' +
      '<rect class="sc-shirt" x="-10" y="-31" width="20" height="24" rx="8" fill="' + shirt + '" stroke="' + INK + '" stroke-width="3"/>' +
      '<circle class="sc-head" cx="0" cy="-42" r="10" fill="#FFE2C6" stroke="' + INK + '" stroke-width="3"/>' +
      '<circle cx="-3.5" cy="-43" r="1.6" fill="' + INK + '"/><circle cx="3.5" cy="-43" r="1.6" fill="' + INK + '"/>' +
      '<path d="M-3.5 -38.5 Q0 -35.5 3.5 -38.5" stroke="' + INK + '" stroke-width="1.8" fill="none" stroke-linecap="round"/>' +
      '</g></g>';
  }
  function bubble(x, y, n, cls, d) {
    return '<g class="' + cls + '" style="animation-delay:' + d + 's"><circle cx="' + x + '" cy="' + y + '" r="12" fill="#fff" stroke="' + INK + '" stroke-width="3"/>' +
      '<text x="' + x + '" y="' + (y + 5) + '" text-anchor="middle" font-family="Fredoka,Nunito,sans-serif" font-weight="700" font-size="15" fill="' + INK + '">' + n + '</text></g>';
  }
  var SCENES = {
    // count: friends pop in one by one, each with its number
    'objects-counting': function () {
      return [60, 120, 180].map(function (x, i) {
        return '<g class="sc-pop" style="animation-delay:' + (i * 0.6) + 's">' + fig(x, 118, [CORAL, SKY, GRASS][i]) + '</g>' + bubble(x, 22, i + 1, 'sc-pop', i * 0.6 + 0.15);
      }).join('');
    },
    // match: a grey friend walks into the coral slot and takes its colour
    'color-matcher': function () {
      return '<rect x="150" y="50" width="62" height="78" rx="14" fill="#fff" stroke="' + CORAL + '" stroke-width="4" stroke-dasharray="8 6"/>' +
        '<circle cx="181" cy="40" r="8" fill="' + CORAL + '" stroke="' + INK + '" stroke-width="3"/>' +
        '<rect x="30" y="20" width="44" height="14" rx="7" fill="' + SKY + '" stroke="' + INK + '" stroke-width="2.5" opacity=".9"/>' +
        '<g class="sc-walk">' + fig(52, 118, '#C9C5D6', 'sc-tint') + '</g>';
    },
    // spot: a magnifying glass checks each friend and finds the right one
    'shape-spotter': function () {
      return [40, 95, 150, 205].map(function (x, i) { return fig(x, 120, [SKY, GRASS, CORAL, ORANGE][i], i === 2 ? 'sc-found' : '', 0.85); }).join('') +
        '<circle class="sc-ring" cx="150" cy="88" r="30" fill="none" stroke="' + SUN + '" stroke-width="5"/>' +
        '<g class="sc-lens"><circle cx="0" cy="0" r="17" fill="rgba(255,255,255,.35)" stroke="' + INK + '" stroke-width="4"/><path d="M12 12 L26 26" stroke="' + INK + '" stroke-width="6" stroke-linecap="round"/></g>';
    },
    // jigsaw: four pieces snap into the board, then the friend appears and waves
    'puzzle-builder': function () {
      var c = [SUN, SKY, CORAL, GRASS], p = '';
      [[70, 18], [120, 18], [70, 68], [120, 68]].forEach(function (q, i) {
        p += '<rect class="sc-piece sc-piece-' + i + '" x="' + q[0] + '" y="' + q[1] + '" width="50" height="50" rx="8" fill="' + c[i] + '" stroke="' + INK + '" stroke-width="3" style="animation-delay:' + (i * 0.35) + 's"/>';
      });
      return '<rect x="66" y="14" width="108" height="108" rx="12" fill="#fff" stroke="' + INK + '" stroke-width="3" stroke-dasharray="6 5"/>' + p +
        '<g class="sc-reveal">' + fig(120, 112, '#fff', 'sc-wave') + '</g>';
    },
    // train: numbered cars roll in, in order, then the train puffs along
    'number-sequencing': function () {
      var cars = '';
      [1, 2, 3].forEach(function (n, i) {
        var x = 92 + i * 44;
        cars += '<g class="sc-car" style="animation-delay:' + (i * 0.5) + 's"><rect x="' + x + '" y="72" width="38" height="30" rx="6" fill="' + [SKY, GRASS, CORAL][i] + '" stroke="' + INK + '" stroke-width="3"/>' +
          '<text x="' + (x + 19) + '" y="93" text-anchor="middle" font-family="Fredoka,Nunito,sans-serif" font-weight="700" font-size="16" fill="' + INK + '">' + n + '</text>' +
          '<circle cx="' + (x + 9) + '" cy="106" r="5" fill="' + INK + '"/><circle cx="' + (x + 29) + '" cy="106" r="5" fill="' + INK + '"/></g>';
      });
      return '<path d="M10 113 H230" stroke="' + INK + '" stroke-width="3" stroke-dasharray="10 6"/>' +
        '<g class="sc-train"><rect x="30" y="64" width="56" height="38" rx="8" fill="' + SUN + '" stroke="' + INK + '" stroke-width="3"/>' +
        '<rect x="62" y="46" width="22" height="20" rx="4" fill="' + SUN + '" stroke="' + INK + '" stroke-width="3"/><rect x="38" y="52" width="10" height="14" rx="2" fill="' + INK + '"/>' +
        '<circle cx="44" cy="106" r="6" fill="' + INK + '"/><circle cx="72" cy="106" r="6" fill="' + INK + '"/>' +
        '<circle class="sc-puff" cx="43" cy="40" r="7" fill="#fff" stroke="' + INK + '" stroke-width="2.5"/>' +
        '<circle class="sc-puff sc-puff-2" cx="43" cy="40" r="5" fill="#fff" stroke="' + INK + '" stroke-width="2.5"/>' + cars + '</g>';
    },
    // colour & animate: paint drops onto the friend, then the friend waves
    'color-filling': function () {
      return [CORAL, SUN, GRAPE].map(function (c, i) { return '<circle cx="34" cy="' + (36 + i * 30) + '" r="11" fill="' + c + '" stroke="' + INK + '" stroke-width="3"/>'; }).join('') +
        '<g class="sc-brush"><path d="M0 0 L22 -22" stroke="' + INK + '" stroke-width="5" stroke-linecap="round"/><path d="M-6 6 L2 -2" stroke="' + GRAPE + '" stroke-width="9" stroke-linecap="round"/></g>' +
        fig(150, 120, '#fff', 'sc-paint sc-wave', 1.35);
    },
    // story: a film strip of scenes slides past
    'story-studio': function () {
      var f = '', holes = '';
      for (var i = 0; i < 6; i++) {
        var x = 10 + i * 76;
        f += '<rect x="' + x + '" y="34" width="66" height="62" rx="6" fill="' + [SKY, SUN, CORAL, SKY, SUN, CORAL][i] + '" stroke="' + INK + '" stroke-width="3"/>' + fig(x + 33, 92, '#fff', i % 3 === 1 ? 'sc-wave' : '', 0.62);
      }
      for (var j = 0; j < 28; j++) holes += '<rect x="' + (6 + j * 17) + '" y="20" width="9" height="7" rx="2" fill="#fff"/><rect x="' + (6 + j * 17) + '" y="104" width="9" height="7" rx="2" fill="#fff"/>';
      return '<g class="sc-strip"><rect x="0" y="14" width="480" height="104" fill="' + INK + '"/>' + holes + f + '</g>';
    },
    // fixer: a wrong joint is dragged back into place
    'fixer': function () {
      return fig(110, 120, SKY, 'sc-fix', 1.35) +
        '<g class="sc-joints"><circle cx="110" cy="77" r="4" fill="' + GRASS + '" stroke="' + INK + '" stroke-width="2"/><circle cx="96" cy="85" r="4" fill="' + GRASS + '" stroke="' + INK + '" stroke-width="2"/></g>' +
        '<circle class="sc-joint-fix" cx="134" cy="101" r="5" fill="' + CORAL + '" stroke="' + INK + '" stroke-width="2"/>' +
        '<g class="sc-hand"><path d="M0 0 L0 18 L5 13 L9 22 L13 20 L9 12 L16 12 Z" fill="#fff" stroke="' + INK + '" stroke-width="2.5" stroke-linejoin="round"/></g>';
    }
  };
  /* class tiles: three classroom scenes that rotate across the class picker */
  // friends waving under party bunting
  SCENES['class-0'] = function () {
    var flags = '';
    for (var i = 0; i < 9; i++) {
      var x = 12 + i * 26, y = 18 + Math.sin(i / 8 * Math.PI) * 10;
      flags += '<path class="sc-flag" style="animation-delay:' + (i * 0.12) + 's" d="M' + x + ' ' + y + ' L' + (x + 18) + ' ' + y + ' L' + (x + 9) + ' ' + (y + 18) + ' Z" fill="' + [CORAL, SKY, GRASS, GRAPE, ORANGE][i % 5] + '" stroke="' + INK + '" stroke-width="2.5" stroke-linejoin="round"/>';
    }
    return '<path d="M4 16 Q120 42 236 16" stroke="' + INK + '" stroke-width="2.5" fill="none"/>' + flags +
      [70, 120, 170].map(function (x, i) { return '<g class="sc-bob" style="animation-delay:' + (i * 0.25) + 's">' + fig(x, 126, [CORAL, GRAPE, SKY][i], 'sc-wave', 0.95) + '</g>'; }).join('');
  };
  // friends in front of the class blackboard
  SCENES['class-1'] = function () {
    return '<rect x="56" y="12" width="128" height="62" rx="8" fill="#2F5D50" stroke="' + INK + '" stroke-width="3"/>' +
      '<text x="120" y="52" text-anchor="middle" font-family="Fredoka,Nunito,sans-serif" font-weight="600" font-size="24" fill="#fff" class="sc-chalk">A B C</text>' +
      '<path class="sc-chalk-line" d="M78 62 H162" stroke="#fff" stroke-width="2.5" stroke-linecap="round" stroke-dasharray="84" />' +
      [62, 120, 178].map(function (x, i) { return '<g class="sc-bob" style="animation-delay:' + (i * 0.3) + 's">' + fig(x, 128, [SUN, CORAL, GRASS][i], i === 1 ? 'sc-wave' : '', 0.8) + '</g>'; }).join('');
  };
  // friends jumping with balloons
  SCENES['class-2'] = function () {
    return [64, 120, 176].map(function (x, i) {
      var c = [GRAPE, SUN, SKY][i];
      return '<g class="sc-jump" style="animation-delay:' + (i * 0.35) + 's">' +
        '<path d="M' + (x + 15) + ' 94 Q' + (x + 24) + ' 66 ' + (x + 22) + ' 46" stroke="' + INK + '" stroke-width="2" fill="none"/>' +
        '<ellipse cx="' + (x + 22) + '" cy="32" rx="13" ry="16" fill="' + c + '" stroke="' + INK + '" stroke-width="3"/>' +
        fig(x, 126, [CORAL, GRASS, ORANGE][i], '', 0.85) + '</g>';
    }).join('');
  };
  window.evScene = function (id) {
    var make = SCENES[id];
    if (!make) return '';
    return '<svg class="ev-scene sc-' + id + '" viewBox="0 0 240 140" role="img" aria-hidden="true">' + make() + '</svg>';
  };
  // static pages mark a spot with data-ev-scene="activity-id"
  function fillScenes(node) {
    if (!(node instanceof Element)) return;
    [].slice.call(node.matches('[data-ev-scene]') ? [node] : node.querySelectorAll('[data-ev-scene]')).forEach(function (el) {
      if (!el.firstElementChild) el.innerHTML = window.evScene(el.getAttribute('data-ev-scene'));
    });
  }
  document.addEventListener('DOMContentLoaded', function () {
    fillScenes(document.body);
    new MutationObserver(function (r) { r.forEach(function (x) { x.addedNodes.forEach(fillScenes); }); }).observe(document.body, { childList: true, subtree: true });
  });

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
