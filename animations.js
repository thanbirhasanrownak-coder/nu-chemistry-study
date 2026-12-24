/* animations.js — premium motion layer for NU Chemistry Study (v19)
   Animated science diagrams (Daniell cell electron/ion flow, titration drops,
   reagent-mixing bubbles/precipitate, pH particles, molecule/crystal glow)
   + UI micro-animations. Canvas overlays sit on top of the existing diagram
   canvases (pointer-events:none) so no existing drawing code changes.
   Performance: one shared rAF loop, pauses when tab hidden or overlay
   off-screen; fully static under prefers-reduced-motion. */
(function () {
  'use strict';
  var REDUCED = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var scenes = []; /* {cv, ctx, kind, w, h, visible, seed} */
  var raf = 0, running = false;

  function wrapCanvas(cv) {
    if (cv.dataset.animWrapped) return null;
    cv.dataset.animWrapped = '1';
    var wrap = document.createElement('div');
    wrap.className = 'anim-wrap';
    cv.parentNode.insertBefore(wrap, cv);
    wrap.appendChild(cv);
    var ov = document.createElement('canvas');
    ov.className = 'anim-overlay';
    ov.setAttribute('aria-hidden', 'true');
    wrap.appendChild(ov);
    return ov;
  }

  var KINDS = {
    simCellCanvas: 'cell',
    simPhCanvas: 'ph',
    simGasCanvas: 'gas',
    simMolCanvas: 'orbit',
    simVseprCanvas: 'orbit',
    simCrystalCanvas: 'orbit',
    labTitCanvas: 'titcurve'
  };

  function scan() {
    Object.keys(KINDS).forEach(function (id) {
      var cv = document.getElementById(id);
      if (!cv || cv.dataset.animWrapped) return;
      var ov = wrapCanvas(cv);
      if (!ov) return;
      var sc = { base: cv, cv: ov, ctx: ov.getContext('2d'), kind: KINDS[id], visible: true, seed: Math.random() * 1000 };
      scenes.push(sc);
      if (window.IntersectionObserver) {
        new IntersectionObserver(function (en) { sc.visible = en[0].isIntersecting; kick(); }, { threshold: 0.05 }).observe(ov);
      }
    });
    enhanceDOM();
    kick();
  }

  /* ---------- helpers ---------- */
  function size(sc) {
    var r = sc.base.getBoundingClientRect();
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var w = Math.max(50, Math.round(r.width)), h = Math.max(50, Math.round(r.height));
    if (sc.cv.width !== w * dpr || sc.cv.height !== h * dpr) {
      sc.cv.width = w * dpr; sc.cv.height = h * dpr;
    }
    sc.w = w; sc.h = h; sc.dpr = dpr;
    /* design units: base canvas internal coordinate system */
    sc.dw = sc.base.width || 720; sc.dh = sc.base.height || 400;
    sc.sx = w / sc.dw; sc.sy = h / sc.dh;
  }
  function X(sc, v) { return v * sc.sx; }
  function Y(sc, v) { return v * sc.sy; }
  function dot(ctx, x, y, r, fill, glow) {
    if (glow) { ctx.save(); ctx.shadowColor = fill; ctx.shadowBlur = r * 3.2; }
    ctx.fillStyle = fill; ctx.beginPath(); ctx.arc(x, y, r, 0, 6.2832); ctx.fill();
    if (glow) ctx.restore();
  }
  /* point at distance d along a polyline (design coords) */
  function along(pts, d) {
    var total = 0, i, seg;
    for (i = 1; i < pts.length; i++) total += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    d = ((d % total) + total) % total;
    for (i = 1; i < pts.length; i++) {
      seg = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
      if (d <= seg) {
        var f = seg ? d / seg : 0;
        return [pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * f,
                pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * f];
      }
      d -= seg;
    }
    return pts[pts.length - 1];
  }
  function pathLen(pts) {
    var t = 0;
    for (var i = 1; i < pts.length; i++) t += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    return t;
  }

  /* ---------- scenes ---------- */
  function drawCell(sc, t) {
    var ctx = sc.ctx;
    /* electron flow: Zn (180,120) up, across top wire, down to Cu (540,120).
       Hop over the voltmeter circle (centre 360,62 r50) with an arc. */
    var wire = [[180, 118], [180, 62], [306, 62]];
    var wire2 = [[414, 62], [540, 62], [540, 118]];
    var arcLen = Math.PI * 54;
    var total = pathLen(wire) + arcLen + pathLen(wire2);
    var speed = 130; /* design px / s */
    for (var i = 0; i < 9; i++) {
      var d = (t * speed + i * total / 9) % total;
      var p;
      if (d < pathLen(wire)) p = along(wire, d);
      else if (d < pathLen(wire) + arcLen) {
        var a = Math.PI + (d - pathLen(wire)) / arcLen * Math.PI;
        p = [360 + Math.cos(a) * 54, 62 + Math.sin(a) * 54];
      } else p = along(wire2, d - pathLen(wire) - arcLen);
      var pulse = 0.75 + 0.25 * Math.sin(t * 6 + i);
      dot(ctx, X(sc, p[0]), Y(sc, p[1]), Math.max(2.2, 4.6 * sc.sx) * pulse, '#dc2626', true);
      ctx.fillStyle = '#fff';
      ctx.font = '700 ' + Math.max(7, 9 * sc.sx) + 'px sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('−', X(sc, p[0]), Y(sc, p[1]));
    }
    /* salt-bridge ions: K+ left->right (to cathode), NO3- right->left */
    var bridge = [[242, 285], [242, 150], [478, 150], [478, 285]];
    var bl = pathLen(bridge);
    for (var k = 0; k < 5; k++) {
      var dk = (t * 55 + k * bl / 5) % bl;
      var pk = along(bridge, dk);
      dot(ctx, X(sc, pk[0]), Y(sc, pk[1]), Math.max(2.4, 5.5 * sc.sx), '#f59e0b', true);
      var dn = (t * 55 + k * bl / 5 + bl / 10) % bl;
      var pn = along(bridge.slice().reverse(), dn);
      dot(ctx, X(sc, pn[0]), Y(sc, pn[1]), Math.max(2.4, 5.5 * sc.sx), '#38bdf8', true);
    }
    /* ion drift / bubbles inside both solutions */
    [[105, 255], [465, 255]].forEach(function (box, bi) {
      for (var b = 0; b < 14; b++) {
        var bx = box[0] + ((b * 37 + bi * 53) % 140) + Math.sin(t * 1.4 + b * 2.1) * 5;
        var rise = ((t * (14 + (b % 4) * 5) + b * 23) % 95);
        var by = 345 - rise;
        ctx.globalAlpha = 0.25 + 0.45 * (rise / 95);
        dot(ctx, X(sc, bx), Y(sc, by), Math.max(1.4, (2 + (b % 3)) * sc.sx), bi ? '#93c5fd' : '#7dd3fc', false);
      }
      ctx.globalAlpha = 1;
    });
    /* electrode glow + voltmeter pulse ring */
    var g = 0.5 + 0.5 * Math.sin(t * 2.6);
    [[180, '#94a3b8'], [540, '#f59e0b']].forEach(function (e) {
      var grad = ctx.createRadialGradient(X(sc, e[0]), Y(sc, 210), 4, X(sc, e[0]), Y(sc, 210), X(sc, 52));
      grad.addColorStop(0, e[1] + '55'); grad.addColorStop(1, e[1] + '00');
      ctx.globalAlpha = 0.35 + 0.4 * g;
      ctx.fillStyle = grad;
      ctx.fillRect(X(sc, e[0] - 52), Y(sc, 120), X(sc, 104), Y(sc, 220));
      ctx.globalAlpha = 1;
    });
    ctx.strokeStyle = 'rgba(217,119,6,' + (0.55 - 0.4 * g) + ')';
    ctx.lineWidth = Math.max(1.5, 3 * sc.sx);
    ctx.beginPath(); ctx.arc(X(sc, 360), Y(sc, 62), X(sc, 52 + g * 9), 0, 6.2832); ctx.stroke();
  }

  function drawPh(sc, t) {
    var ctx = sc.ctx;
    /* floating H+ (red) and OH- (blue) particles drifting over the plot */
    for (var i = 0; i < 26; i++) {
      var fx = ((i * 173 + sc.seed) % 620) + 60 + Math.sin(t * 0.9 + i * 1.7) * 14;
      var fy = ((i * 97) % 300) + 45 + Math.cos(t * 0.7 + i * 2.3) * 12;
      var acid = i % 2 === 0;
      ctx.globalAlpha = 0.5 + 0.3 * Math.sin(t * 2 + i);
      dot(ctx, X(sc, fx), Y(sc, fy), Math.max(3, 7 * sc.sx), acid ? '#fca5a5' : '#93c5fd', true);
      ctx.globalAlpha = 0.95;
      ctx.fillStyle = acid ? '#7f1d1d' : '#1e3a8a';
      ctx.font = '700 ' + Math.max(6, 8.5 * sc.sx) + 'px sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(acid ? 'H⁺' : 'OH⁻', X(sc, fx), Y(sc, fy));
    }
    ctx.globalAlpha = 1;
  }

  function drawGas(sc, t) {
    var ctx = sc.ctx;
    /* soft motion shimmer: expanding pressure waves from centre */
    for (var i = 0; i < 3; i++) {
      var f = ((t * 0.35 + i / 3) % 1);
      ctx.strokeStyle = 'rgba(124,58,237,' + (0.28 * (1 - f)) + ')';
      ctx.lineWidth = Math.max(1.2, 2.5 * sc.sx);
      ctx.beginPath();
      ctx.ellipse(sc.w / 2, sc.h / 2, sc.w * 0.46 * f + 10, sc.h * 0.44 * f + 8, 0, 0, 6.2832);
      ctx.stroke();
    }
  }

  function drawOrbit(sc, t) {
    var ctx = sc.ctx;
    /* gentle orbiting sparkles around the molecule/crystal */
    var cx = sc.w / 2, cy = sc.h / 2;
    for (var i = 0; i < 10; i++) {
      var a = t * 0.55 + i * 0.628;
      var rx = sc.w * 0.40, ry = sc.h * 0.38;
      var x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry;
      var tw = 0.4 + 0.6 * Math.abs(Math.sin(t * 2.2 + i * 1.3));
      ctx.globalAlpha = tw;
      dot(ctx, x, y, 2.6 * tw + 1, i % 2 ? '#c084fc' : '#f472b6', true);
    }
    ctx.globalAlpha = 1;
  }

  function drawTitCurve(sc, t) {
    var ctx = sc.ctx;
    /* light sweep across the pH curve plot + rising sparkle drops */
    var f = (t * 0.14) % 1.3 - 0.15;
    var gx = sc.w * f;
    var grad = ctx.createLinearGradient(gx - 60, 0, gx + 60, 0);
    grad.addColorStop(0, 'rgba(56,189,248,0)');
    grad.addColorStop(0.5, 'rgba(56,189,248,0.14)');
    grad.addColorStop(1, 'rgba(56,189,248,0)');
    ctx.fillStyle = grad; ctx.fillRect(gx - 60, 0, 120, sc.h);
    for (var i = 0; i < 8; i++) {
      var dx = sc.w * (0.15 + (i * 0.11) % 0.75);
      var dy = sc.h - ((t * 26 + i * 47) % (sc.h * 0.8));
      ctx.globalAlpha = 0.35 + 0.3 * Math.sin(t * 3 + i);
      dot(ctx, dx, dy, 2.4, '#38bdf8', true);
    }
    ctx.globalAlpha = 1;
  }

  var DRAW = { cell: drawCell, ph: drawPh, gas: drawGas, orbit: drawOrbit, titcurve: drawTitCurve };

  function frame(now) {
    raf = 0;
    var t = now / 1000;
    var anyVisible = false;
    scenes = scenes.filter(function (sc) { return document.contains(sc.cv); });
    scenes.forEach(function (sc) {
      if (!sc.visible || document.hidden) return;
      anyVisible = true;
      size(sc);
      sc.ctx.setTransform(sc.dpr, 0, 0, sc.dpr, 0, 0);
      sc.ctx.clearRect(0, 0, sc.w, sc.h);
      DRAW[sc.kind](sc, REDUCED ? 1.2 : t);
    });
    if (!REDUCED && anyVisible && !document.hidden) raf = requestAnimationFrame(frame);
    else running = false;
  }
  function kick() {
    if (REDUCED) { if (!raf) raf = requestAnimationFrame(frame); return; }
    if (!raf) { running = true; raf = requestAnimationFrame(frame); }
  }
  document.addEventListener('visibilitychange', kick);
  window.addEventListener('resize', kick);

  /* ---------- DOM enhancements ---------- */
  var enhanced = new WeakSet();
  function enhanceDOM() {
    /* reagent mixing: animated bubbles + settling precipitate in result tube */
    document.querySelectorAll('.lab-tubes .lab-tube-col:last-child svg').forEach(function (svg) {
      if (enhanced.has(svg)) return; enhanced.add(svg);
      var NS = 'http://www.w3.org/2000/svg';
      for (var i = 0; i < 9; i++) {
        var c = document.createElementNS(NS, 'circle');
        c.setAttribute('cx', 26 + (i * 5.3) % 42);
        c.setAttribute('cy', 138);
        c.setAttribute('r', 2 + (i % 3));
        c.setAttribute('fill', 'rgba(255,255,255,.85)');
        c.setAttribute('class', 'anim-bubble');
        c.style.animationDelay = (i * 0.37) + 's';
        svg.appendChild(c);
      }
      for (var j = 0; j < 12; j++) {
        var p = document.createElementNS(NS, 'circle');
        p.setAttribute('cx', 24 + (j * 4.1) % 46);
        p.setAttribute('cy', 92 + (j % 4) * 8);
        p.setAttribute('r', 1.8);
        p.setAttribute('fill', 'rgba(76,29,149,.55)');
        p.setAttribute('class', 'anim-settle');
        p.style.animationDelay = (j * 0.22) + 's';
        svg.appendChild(p);
      }
    });
    /* streak flame flicker */
    document.querySelectorAll('*').forEach(function (el) {
      if (el.children.length === 0 && el.textContent && el.textContent.indexOf('🔥') >= 0 && !enhanced.has(el)) {
        enhanced.add(el); el.classList.add('anim-flame');
      }
    });
    /* staggered entrance for cards not yet revealed */
    var cards = document.querySelectorAll('.course-card,.sim-card,.lab-card,.tool-card,.feat-card,.card');
    cards.forEach(function (c, i) {
      if (enhanced.has(c)) return; enhanced.add(c);
      c.classList.add('anim-rise');
      c.style.animationDelay = Math.min(i % 12, 11) * 45 + 'ms';
    });
  }

  /* pour tilt when mixing */
  document.addEventListener('click', function (e) {
    var btn = e.target.closest && e.target.closest('button');
    if (!btn) return;
    if (/মেশান/.test(btn.textContent)) {
      document.querySelectorAll('.lab-tubes .lab-tube-col svg').forEach(function (svg, i) {
        if (i < 2) { svg.classList.remove('anim-pour'); void svg.offsetWidth; svg.classList.add('anim-pour'); }
      });
    }
    /* button ripple */
    if (!REDUCED && btn.classList && (btn.className.match(/btn|tab|chip/))) {
      var r = btn.getBoundingClientRect();
      var rip = document.createElement('span');
      rip.className = 'anim-ripple';
      var d = Math.max(r.width, r.height) * 2;
      rip.style.width = rip.style.height = d + 'px';
      rip.style.left = (e.clientX - r.left - d / 2) + 'px';
      rip.style.top = (e.clientY - r.top - d / 2) + 'px';
      if (getComputedStyle(btn).position === 'static') btn.style.position = 'relative';
      btn.style.overflow = 'hidden';
      btn.appendChild(rip);
      setTimeout(function () { rip.remove(); }, 650);
    }
  }, true);

  var mo = new MutationObserver(function () { scan(); });
  function start() {
    scan();
    mo.observe(document.getElementById('app') || document.body, { childList: true, subtree: true });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
