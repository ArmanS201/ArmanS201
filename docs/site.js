// Motion layer: elements rise and fade in as they enter the viewport, with a short stagger
// inside each group. Content stays visible without JavaScript; Reduce Motion turns it all off.
document.documentElement.classList.add('js');

// Entrance animations play once per page and per session; a reload plays them again.
// Decided here, before the first paint, so the page never shows in place and then jumps
// back to its starting state: while "preload" is set, the content waits hidden.
var ANIM_KEY = 'seen:' + location.pathname, ANIMATE = true;
(function () {
  var seen = false;
  try {
    var nav = performance.getEntriesByType('navigation')[0];
    seen = sessionStorage.getItem(ANIM_KEY) === '1' && !(nav && nav.type === 'reload');
  } catch (e) {}
  ANIMATE = !seen && !window.matchMedia('(prefers-reduced-motion: reduce)').matches && ('IntersectionObserver' in window);
  if (ANIMATE) {
    document.documentElement.classList.add('preload');
    // Safety net: never leave the page hidden if something below fails.
    setTimeout(function () { document.documentElement.classList.remove('preload'); }, 2500);
  }
})();

// Visit counter (see SPEC-compteur.md in the armans11.ch project). A visit is an arrival from outside:
// a real page load (not a reload, not back/forward) whose referrer is not this site. Nothing is stored
// on the visitor. The server's Referrer-Policy is same-origin, so a click between pages of the site
// carries this site as referrer and is not counted. Failures are ignored: the page never waits for it.
var VISITE = null;
function compterVisite() {
  try {
    if (VISITE) return VISITE;
    // A page the browser loads ahead of time (prerender) only counts once it is really shown.
    if (document.prerendering) {
      document.addEventListener('prerenderingchange', compterVisite, { once: true });
      return null;
    }
    var nav = performance.getEntriesByType('navigation')[0];
    if (!nav || nav.type !== 'navigate' || !window.fetch) return null;
    if (document.referrer) {
      try { if (new URL(document.referrer).origin === location.origin) return null; } catch (e) {}
    }
    VISITE = fetch('/api/visite', { method: 'POST', keepalive: true, credentials: 'omit' }).catch(function () {});
    return VISITE;
  } catch (e) { return null; }
}

// Language: follow the device language on first visit; a click on EN or FR is remembered and wins.
// Each page declares its other version with <link rel="alternate" hreflang> placed before this script.
(function () {
  try {
    var here = document.documentElement.lang;
    var want = localStorage.getItem('lang');
    if (!want) {
      var prefs = navigator.languages || [navigator.language];
      for (var i = 0; i < prefs.length; i++) {
        if (/^fr/i.test(prefs[i])) { want = 'fr'; break; }
        if (/^en/i.test(prefs[i])) { want = 'en'; break; }
      }
    }
    if (want && want !== here) {
      var alt = document.querySelector('link[rel="alternate"][hreflang="' + want + '"]');
      if (alt) {
        // Leaving for the other language: show nothing of this page on the way out.
        document.documentElement.style.visibility = 'hidden';
        // Count the arrival here: the page we leave for will see this site as its referrer.
        compterVisite();
        location.replace(alt.href + location.hash);
        return;
      }
    }
  } catch (e) {}
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a.lang');
    if (a) try { localStorage.setItem('lang', a.getAttribute('hreflang')); } catch (_) {}
  });
})();
compterVisite();

// Home page footer: "N visits since <date>". Hidden until the number arrives; stays hidden if the counter is down.
document.addEventListener('DOMContentLoaded', function () {
  var ligne = document.querySelector('.visites');
  if (!ligne || !window.fetch) return;
  var fr = document.documentElement.lang === 'fr';
  Promise.resolve(VISITE).then(function () {
    return fetch('/api/visites', { credentials: 'omit', cache: 'no-store' });
  }).then(function (r) { return r.ok ? r.json() : null; }).then(function (d) {
    if (!d || typeof d.visites !== 'number' || !/^\d{4}-\d{2}-\d{2}$/.test(d.depuis)) return;
    var p = d.depuis.split('-'), jour = new Date(+p[0], +p[1] - 1, +p[2]);
    var date = jour.toLocaleDateString(fr ? 'fr-FR' : 'en-US', { day: 'numeric', month: 'long', year: 'numeric' });
    if (fr && jour.getDate() === 1) date = date.replace(/^1 /, '1er ');
    var n = d.visites.toLocaleString(fr ? 'fr-FR' : 'en-US');
    ligne.textContent = fr
      ? n + (d.visites < 2 ? ' visite' : ' visites') + ' depuis le ' + date + ' \u00b7 comptage anonyme, sans cookie ni adresse IP enregistr\u00e9e'
      : n + (d.visites === 1 ? ' visit' : ' visits') + ' since ' + date + ' \u00b7 anonymous count, no cookies, no IP address recorded';
    ligne.hidden = false;
  }).catch(function () {});
});

document.addEventListener('DOMContentLoaded', function () {
  try { sessionStorage.setItem(ANIM_KEY, '1'); } catch (e) {}
  var calm = !ANIMATE;
  var groups = [
    '.hero > *', '.page-head > *', '.numbers > .number', '.projects > .project', '.rules > div',
    '.proof > li', '.steps > li', '.shots > figure', '.ladder > li', '.giant-grid > .giant', '.band .wide > div > :not(.preuve)',
    '.preuve > *', '.news .head', '.news li', '.method h2', '.prose > p'
  ];
  var singles = 'section > h2, section > h3, section > p, section > ol, section > ul.plain, figure.diagram, .idea, details.deeper, .table';
  var items = [];

  groups.forEach(function (sel) {
    var seen = new Map();
    document.querySelectorAll(sel).forEach(function (el) {
      var i = seen.get(el.parentNode) || 0;
      seen.set(el.parentNode, i + 1);
      el.style.setProperty('--d', Math.min(i, 6) * 70 + 'ms');
      items.push(el);
    });
  });
  document.querySelectorAll(singles).forEach(function (el) {
    if (items.indexOf(el) < 0 && !el.closest('.ladder, .proof, .steps')) items.push(el);
  });

  if (calm || !('IntersectionObserver' in window)) return;

  // Large numbers arrive from a blur; the main title arrives word by word.
  items.forEach(function (el) { if (el.matches('.hero-stat, .giant, .band .big, .number')) el.classList.add('zoom'); });
  document.querySelectorAll('h1.split, .page-head h1').forEach(function (h) {
    var i = 0;
    // construit les mots un par un, en gardant les retours a la ligne <br>
    // (pas d'attribut style : la politique de securite du site les refuse)
    Array.prototype.slice.call(h.childNodes).forEach(function (n) {
      if (n.nodeType !== 3) return;
      var frag = document.createDocumentFragment();
      n.nodeValue.split(/(\s+)/).forEach(function (w) {
        if (!w) return;
        if (/^\s+$/.test(w)) { frag.appendChild(document.createTextNode(w)); return; }
        var sp = document.createElement('span');
        sp.className = 'word'; sp.textContent = w;
        sp.style.setProperty('--w', (120 + i++ * 90) + 'ms');
        frag.appendChild(sp);
      });
      h.replaceChild(frag, n);
    });
    var idx = items.indexOf(h); if (idx >= 0) items.splice(idx, 1);
    requestAnimationFrame(function () { requestAnimationFrame(function () { h.classList.add('words-in'); }); });
  });

  items.forEach(function (el) { el.classList.add('reveal'); });
  // Every element now holds its own starting state: the page can be shown.
  document.documentElement.classList.remove('preload');
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      var el = e.target;
      el.classList.add('in'); io.unobserve(el);
      // Once settled, drop the reveal classes so hover and state transitions run without delay.
      setTimeout(function () { el.classList.remove('reveal', 'in'); el.style.removeProperty('--d'); }, 900 + (parseInt(el.style.getPropertyValue('--d')) || 0));
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
  items.forEach(function (el) { io.observe(el); });

  // Numbers count up from zero the first time they come into view.
  function countUp(el) {
    if (el._running) return;
    if (!el._parts) {
      el._parts = [];
      var walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
      while (walker.nextNode()) {
        var node = walker.currentNode, text = node.nodeValue;
        // « sur 10 » / « in 10 » ne compte pas : seul le premier nombre part de zéro
        if (/\d/.test(text) && !(node.parentNode.closest && node.parentNode.closest('.keep'))) el._parts.push({ node: node, text: text });
      }
    }
    if (!el._parts.length) return;
    el._running = true;
    var start = performance.now(), dur = 1400;
    // English: 1,234.5 (comma groups thousands). French: 1234,5 (comma is the decimal mark).
    var fr = document.documentElement.lang === 'fr';
    var re = fr ? /\d+(?:,\d+)?/g : /\d[\d,]*(?:\.\d+)?/g;
    function fmt(m, k) {
      if (fr) {
        var d = (m.split(',')[1] || '').length;
        return (parseFloat(m.replace(',', '.')) * k).toFixed(d).replace('.', ',');
      }
      var dec = (m.split('.')[1] || '').length, v = parseFloat(m.replace(/,/g, '')) * k;
      var s = v.toFixed(dec);
      return /,/.test(m) ? Number(s).toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec }) : s;
    }
    (function step(now) {
      var t = Math.min(1, (now - start) / dur), k = t === 1 ? 1 : 1 - Math.pow(2, -10 * t);
      el._parts.forEach(function (p) {
        p.node.nodeValue = p.text.replace(re, function (m) { return fmt(m, k); });
      });
      if (t < 1) requestAnimationFrame(step); else el._running = false;
    })(start);
  }
  var counters = document.querySelectorAll('.number .n, .proof .big, .project .result b, .giant .n, .band .big, .hero-stat');

  // Bars grow from zero; diagrams draw shape by shape.
  function growBars(box) {
    box.querySelectorAll('.fill').forEach(function (f, i) {
      // largeur posee par un script (style) ou par une classe (feuille de style)
      var inl = f.style.width, w = inl || getComputedStyle(f).width; if (!w || w === '0px') return;
      f.style.transition = 'none'; f.style.width = '0';
      f.getBoundingClientRect();
      f.style.transition = ''; f.style.transitionDelay = i * 90 + 'ms';
      requestAnimationFrame(function () { f.style.width = w; });
      setTimeout(function () { f.style.transitionDelay = ''; if (!inl) f.style.width = ''; }, 1200 + i * 90);
    });
  }
  function draw(fig) {
    var svg = fig.querySelector('svg');
    if (svg) {
      var kids = Array.prototype.filter.call(svg.children, function (c) { return !/^(defs|title)$/i.test(c.tagName); });
      kids.forEach(function (c, i) {
        c.style.setProperty('--i', i * 45 + 'ms');
        if (c.matches('path.line') && c.getTotalLength) c.style.setProperty('--len', c.getTotalLength());
      });
      fig.classList.add('drawing');
      fig.classList.remove('pending');
    }
    growBars(fig);
  }
  var figs = document.querySelectorAll('figure.diagram');
  figs.forEach(function (f) { if (f.querySelector('svg')) f.classList.add('pending'); });

  var fx = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      fx.unobserve(e.target);
      if (e.target.matches('figure.diagram')) draw(e.target); else countUp(e.target);
    });
  }, { rootMargin: '0px 0px -12% 0px', threshold: 0.3 });
  counters.forEach(function (c) {
    fx.observe(c);
  });
  figs.forEach(function (f) { fx.observe(f); });

  // Smooth open and close for "go deeper" panels
  document.querySelectorAll('details.deeper').forEach(function (d) {
    var s = d.querySelector('summary'), body = d.querySelector(':scope > div');
    s.addEventListener('click', function (ev) {
      ev.preventDefault();
      if (d.open) {
        body.style.height = body.scrollHeight + 'px';
        requestAnimationFrame(function () { body.style.height = '0px'; body.style.opacity = '0'; });
        body.addEventListener('transitionend', function end() { d.open = false; body.style.cssText = ''; body.removeEventListener('transitionend', end); }, { once: true });
      } else {
        d.open = true;
        var h = body.scrollHeight;
        body.style.height = '0px'; body.style.opacity = '0';
        requestAnimationFrame(function () { body.style.height = h + 'px'; body.style.opacity = '1'; });
        body.addEventListener('transitionend', function end() { body.style.cssText = ''; body.removeEventListener('transitionend', end); }, { once: true });
      }
    });
  });
});
