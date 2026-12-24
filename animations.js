/* animations.js — teaching motion layer for NU Chemistry Study (v20)
   Every animated diagram explains itself: labeled particles, direction
   arrows, legend, play/pause, speed control and step-by-step Bengali
   captions with a spotlight on the active part.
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
    /* Inline transparent: generic canvas background rules must never
       paint this overlay opaque over the base diagram. */
    ov.style.background = 'transparent';
    ov.style.border = 'none';
    ov.style.boxShadow = 'none';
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
    labTitCanvas: 'titcurve',
    'per-3d': 'atom'
  };

  function scan() {
    Object.keys(KINDS).forEach(function (id) {
      var cv = document.getElementById(id);
      if (!cv || cv.dataset.animWrapped) return;
      var ov = wrapCanvas(cv);
      if (!ov) return;
      var sc = { base: cv, cv: ov, ctx: ov.getContext('2d'), kind: KINDS[id], id: id, visible: true, seed: Math.random() * 1000, playing: !REDUCED, speed: 0.55, t: 1.2, step: -1 };
      scenes.push(sc);
      buildTeachPanel(sc);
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
    /* Align overlay exactly over the base canvas (base may be centred /
       max-width capped, e.g. molecule viewer, inside a full-width wrap). */
    sc.cv.style.left = sc.base.offsetLeft + 'px';
    sc.cv.style.top = sc.base.offsetTop + 'px';
    sc.cv.style.width = r.width + 'px';
    sc.cv.style.height = r.height + 'px';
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
  function chip(ctx, x, y, text, bg, fg, scale) {
    ctx.save();
    ctx.font = '800 ' + Math.max(10, 13 * (scale || 1)) + 'px sans-serif';
    var w = ctx.measureText(text).width + 14, h = Math.max(18, 22 * (scale || 1));
    ctx.fillStyle = bg;
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(x - w / 2, y - h / 2, w, h, h / 2); else ctx.rect(x - w / 2, y - h / 2, w, h);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.lineWidth = 1.6; ctx.stroke();
    ctx.fillStyle = fg; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(text, x, y + 0.5);
    ctx.restore();
  }
  function arrow(ctx, x1, y1, x2, y2, color, wdt) {
    var a = Math.atan2(y2 - y1, x2 - x1), hl = 11;
    ctx.save(); ctx.strokeStyle = color; ctx.fillStyle = color;
    ctx.lineWidth = wdt || 3.4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x2, y2);
    ctx.lineTo(x2 - hl * Math.cos(a - 0.42), y2 - hl * Math.sin(a - 0.42));
    ctx.lineTo(x2 - hl * Math.cos(a + 0.42), y2 - hl * Math.sin(a + 0.42));
    ctx.closePath(); ctx.fill(); ctx.restore();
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
    /* electron flow along wire: Zn(170,148)->up->voltmeter arc->Cu(550,148) */
    var wire = [[170, 146], [170, 80], [300, 80]];
    var wire2 = [[420, 80], [550, 80], [550, 146]];
    var arcLen = Math.PI * 60;
    var total = pathLen(wire) + arcLen + pathLen(wire2);
    var speed = 78;
    function ePos(d) {
      if (d < pathLen(wire)) return along(wire, d);
      if (d < pathLen(wire) + arcLen) {
        var a = Math.PI + (d - pathLen(wire)) / arcLen * Math.PI;
        return [360 + Math.cos(a) * 60, 80 + Math.sin(a) * 60];
      }
      return along(wire2, d - pathLen(wire) - arcLen);
    }
    for (var i = 0; i < 7; i++) {
      var d = (t * speed + i * total / 7) % total;
      for (var tr = 1; tr <= 3; tr++) {
        var pp = ePos(d - tr * 16 < 0 ? d - tr * 16 + total : d - tr * 16);
        ctx.globalAlpha = 0.35 - tr * 0.09;
        dot(ctx, X(sc, pp[0]), Y(sc, pp[1]), Math.max(3, 6 * sc.sx), '#f87171', false);
        ctx.globalAlpha = 1;
      }
      var p = ePos(d);
      var pulse = 0.85 + 0.15 * Math.sin(t * 6 + i);
      dot(ctx, X(sc, p[0]), Y(sc, p[1]), Math.max(9, 13 * sc.sx) * pulse, '#dc2626', true);
      ctx.fillStyle = '#fff';
      ctx.font = '800 ' + Math.max(9, 12 * sc.sx) + 'px sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('e⁻', X(sc, p[0]), Y(sc, p[1]));
    }
    /* salt-bridge ions: pink K+ -> cathode (right/down), blue NO3- -> anode (left/down) */
    var bridge = [[258, 318], [258, 196], [462, 196], [462, 318]];
    var bl = pathLen(bridge);
    for (var k = 0; k < 4; k++) {
      var pk = along(bridge, (t * 36 + k * bl / 4) % bl);
      chip(ctx, X(sc, pk[0]), Y(sc, pk[1]), 'K⁺', '#ec4899', '#ffffff', sc.sx);
      var pn = along(bridge.slice().reverse(), (t * 36 + k * bl / 4 + bl / 8) % bl);
      chip(ctx, X(sc, pn[0]), Y(sc, pn[1]), 'NO₃⁻', '#0284c7', '#ffffff', sc.sx);
    }
    /* bubbles in both beakers */
    [[95, 170], [475, 550]].forEach(function (box, bi) {
      for (var b = 0; b < 14; b++) {
        var bx = box[0] + ((b * 37 + bi * 53) % 150) + Math.sin(t * 1.4 + b * 2.1) * 5;
        var rise = ((t * (14 + (b % 4) * 5) + b * 23) % 100);
        ctx.globalAlpha = 0.25 + 0.5 * (rise / 100);
        dot(ctx, X(sc, bx), Y(sc, 392 - rise), Math.max(1.6, (2 + (b % 3)) * sc.sx), bi ? '#93c5fd' : '#bae6fd', false);
      }
      ctx.globalAlpha = 1;
    });
    /* voltmeter pulse ring */
    var g = 0.5 + 0.5 * Math.sin(t * 2.6);
    ctx.strokeStyle = 'rgba(217,119,6,' + (0.55 - 0.4 * g) + ')';
    ctx.lineWidth = Math.max(1.5, 3 * sc.sx);
    ctx.beginPath(); ctx.arc(X(sc, 360), Y(sc, 80), X(sc, 59 + g * 9), 0, 6.2832); ctx.stroke();
  }

  function drawPh(sc, t) {
    var ctx = sc.ctx;
    /* floating H+ (red) and OH- (blue) particles drifting over the plot */
    for (var i = 0; i < 18; i++) {
      var fx = ((i * 173 + sc.seed) % 620) + 60 + Math.sin(t * 0.9 + i * 1.7) * 14;
      var fy = ((i * 97) % 300) + 45 + Math.cos(t * 0.7 + i * 2.3) * 12;
      var acid = i % 2 === 0;
      ctx.globalAlpha = 0.5 + 0.3 * Math.sin(t * 2 + i);
      dot(ctx, X(sc, fx), Y(sc, fy), Math.max(10, 15 * sc.sx), acid ? '#ef4444' : '#2563eb', true);
      ctx.globalAlpha = 0.95;
      ctx.fillStyle = '#ffffff';
      ctx.font = '800 ' + Math.max(9, 12 * sc.sx) + 'px sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(acid ? 'H⁺' : 'OH⁻', X(sc, fx), Y(sc, fy));
    }
    ctx.globalAlpha = 1;
    chip(ctx, X(sc, 150), Y(sc, 26), '🔴 H⁺ = অম্লের আয়ন', '#b91c1c', '#fff', sc.sx);
    chip(ctx, X(sc, 470), Y(sc, 26), '🔵 OH⁻ = ক্ষারের আয়ন', '#1d4ed8', '#fff', sc.sx);
    var wEl = document.getElementById('simPhWater'), bEl = document.getElementById('simPhBuffer');
    if (wEl && bEl) chip(ctx, X(sc, 360), Y(sc, 398), 'পানির pH ' + wEl.textContent + ' · বাফারের pH ' + bEl.textContent, '#4c1d95', '#fff', sc.sx);
  }

  function drawGas(sc, t) {
    var ctx = sc.ctx;
    for (var gi = 0; gi < 14; gi++) {
      var gx2 = ((gi * 149 + sc.seed) % 600) + 60 + Math.sin(t * (1.1 + gi % 3 * 0.4) + gi * 2.2) * 26;
      var gy2 = ((gi * 83) % 210) + 50 + Math.cos(t * (0.9 + gi % 4 * 0.3) + gi * 1.6) * 20;
      dot(ctx, X(sc, gx2), Y(sc, gy2), Math.max(7, 10 * sc.sx), '#7c3aed', true);
      ctx.fillStyle = '#fff'; ctx.font = '800 ' + Math.max(8, 10 * sc.sx) + 'px sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('গ্যাস', X(sc, gx2), Y(sc, gy2));
    }
    arrow(ctx, X(sc, 90), Y(sc, 292), X(sc, 190), Y(sc, 292), '#db2777', Math.max(2.6, 4 * sc.sx));
    chip(ctx, X(sc, 140), Y(sc, 268), 'পিস্টন ↔ আয়তন V', '#9d174d', '#fff', sc.sx);
    var rEl = document.getElementById('simGasResult');
    if (rEl && rEl.textContent.trim() !== '—')
      chip(ctx, X(sc, 500), Y(sc, 292), 'PV = nRT → ' + rEl.textContent.trim(), '#4c1d95', '#fff', sc.sx);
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
      dot(ctx, x, y, 4.2 * tw + 1.6, i % 2 ? '#a855f7' : '#ec4899', true);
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
    chip(ctx, sc.w * 0.5, 24, 'NaOH যোগ বাড়লে pH বাড়ে ↗', '#0369a1', '#fff', Math.max(0.8, sc.sx));
    for (var i = 0; i < 8; i++) {
      var dx = sc.w * (0.15 + (i * 0.11) % 0.75);
      var dy = sc.h - ((t * 26 + i * 47) % (sc.h * 0.8));
      ctx.globalAlpha = 0.35 + 0.3 * Math.sin(t * 3 + i);
      dot(ctx, dx, dy, 2.4, '#38bdf8', true);
    }
    ctx.globalAlpha = 1;
  }

  function drawAtom(sc, t) {
    drawOrbit(sc, t);
    var ctx = sc.ctx;
    chip(ctx, sc.w / 2, 24, 'মাঝখানে নিউক্লিয়াস · চারপাশে e⁻ ঘুরছে', '#4c1d95', '#fff', Math.max(0.8, sc.sx));
    chip(ctx, sc.w / 2, sc.h - 20, '↔ টেনে ঘোরান', '#1d4ed8', '#fff', Math.max(0.8, sc.sx));
  }
  var DRAW = { cell: drawCell, ph: drawPh, gas: drawGas, orbit: drawOrbit, atom: drawAtom, titcurve: drawTitCurve };

  var lastNow = 0;
  function frame(now) {
    raf = 0;
    var dt = lastNow ? Math.min(0.05, (now - lastNow) / 1000) : 0.016;
    lastNow = now;
    var anyVisible = false;
    scenes = scenes.filter(function (sc) { return document.contains(sc.cv); });
    scenes.forEach(function (sc) {
      if (!sc.visible || document.hidden) return;
      anyVisible = true;
      if (sc.playing && !REDUCED) sc.t += dt * sc.speed;
      if (sc.autoStep && sc.playing && TEACH[sc.id]) {
        sc.stepT = (sc.stepT || 0) + dt;
        if (sc.stepT > 3.6) {
          sc.stepT = 0;
          sc.step = (sc.step + 1) % TEACH[sc.id].steps.length;
          var capEl = document.querySelector('.teach-cell .teach-caption');
          if (capEl) { capEl.hidden = false; capEl.innerHTML = '<b>' + TEACH[sc.id].steps[sc.step].c + '</b>'; }
        }
      }
      size(sc);
      sc.ctx.setTransform(sc.dpr, 0, 0, sc.dpr, 0, 0);
      sc.ctx.clearRect(0, 0, sc.w, sc.h);
      DRAW[sc.kind](sc, sc.t);
      if (sc.step >= 0) drawSpotlight(sc);
    });
    if (anyVisible && !document.hidden) raf = requestAnimationFrame(frame);
    else { running = false; lastNow = 0; }
  }
  function drawSpotlight(sc) {
    var cfg = TEACH[sc.id]; if (!cfg || !cfg.steps[sc.step]) return;
    var f = cfg.steps[sc.step].focus; if (!f) return;
    var ctx = sc.ctx, x = f[0] * sc.w, y = f[1] * sc.h, w = f[2] * sc.w, h = f[3] * sc.h;
    ctx.save();
    ctx.fillStyle = 'rgba(15,8,45,.58)';
    ctx.beginPath();
    ctx.rect(0, 0, sc.w, sc.h);
    if (ctx.roundRect) ctx.roundRect(x, y, w, h, 16); else ctx.rect(x, y, w, h);
    ctx.fill('evenodd');
    ctx.strokeStyle = '#f472b6'; ctx.lineWidth = 3.5;
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(x, y, w, h, 16); else ctx.rect(x, y, w, h);
    ctx.stroke();
    ctx.restore();
  }
  function kick() {
    if (REDUCED) { if (!raf) raf = requestAnimationFrame(frame); return; }
    if (!raf) { running = true; raf = requestAnimationFrame(frame); }
  }
  document.addEventListener('visibilitychange', kick);
  window.addEventListener('resize', kick);

  /* ---------- teaching panels: legend + controls + step captions ---------- */
  var TEACH = {
    simCellCanvas: { title: 'ড্যানিয়েল কোষ — কী ঘটছে?', legend: [['#dc2626','e⁻ লাল ইলেকট্রন — তার দিয়ে অ্যানোড থেকে ক্যাথোডে যায়'],['#ec4899','K⁺ গোলাপি — লবণ সেতু দিয়ে ক্যাথোডের দিকে যায়'],['#0284c7','NO₃⁻ নীল — লবণ সেতু দিয়ে অ্যানোডের দিকে যায়'],['#94a3b8','Zn ধূসর পাত ক্ষয়ে যায় · Cu কমলা পাতে তামা জমে']],
      steps: [
        { c: 'ধাপ ১ · Zn অ্যানোডে জারণ: Zn → Zn²⁺ + 2e⁻। Zn দণ্ড ক্ষয়ে ভর কমে।', f: [0.02,0.26,0.42,0.70] },
        { c: 'ধাপ ২ · মুক্ত e⁻ বাইরের তার দিয়ে Zn থেকে Cu-এর দিকে ছোটে — এটাই বিদ্যুৎ প্রবাহ। ভোল্টমিটার বিভব দেখায় (≈১.১০ V)।', f: [0.08,0.0,0.84,0.30] },
        { c: 'ধাপ ৩ · Cu ক্যাথোডে বিজারণ: Cu²⁺ + 2e⁻ → Cu। দণ্ডে তামা জমে ভর বাড়ে।', f: [0.56,0.26,0.42,0.70] },
        { c: 'ধাপ ৪ · লবণ সেতু আধান ঠিক রাখে: K⁺ যায় ক্যাথোডে, NO₃⁻ যায় অ্যানোডে। না হলে বিক্রিয়া থেমে যেত।', f: [0.30,0.30,0.40,0.42] } ] },
    simPhCanvas: { title: 'pH ও বাফার — কী ঘটছে?', legend: [['#ef4444','H⁺ অম্লের আয়ন'],['#2563eb','OH⁻ ক্ষারের আয়ন'],['#4c1d95','নিচে পানি বনাম বাফারের pH']],
      steps: [
        { c: 'ধাপ ১ · লাল H⁺ বাড়লে দ্রবণ অম্লীয় হয়, pH কমে। নীল OH⁻ বাড়লে ক্ষারীয় হয়, pH বাড়ে।', f: [0.03,0.03,0.94,0.55] },
        { c: 'ধাপ ২ · পানিতে অম্ল যোগ করলেই H⁺ হু হু করে বাড়ে — তাই পানির pH লাফিয়ে বদলায় (লাল বক্ররেখা)।', f: [0.05,0.35,0.9,0.6] },
        { c: 'ধাপ ৩ · বাফারে CH₃COO⁻ যোগ করা H⁺ শুষে নেয়, তাই বাফারের pH প্রায় বদলায় না (নীল বক্ররেখা প্রায় সমতল)।', f: [0.05,0.35,0.9,0.6] },
        { c: 'ধাপ ৪ · স্লাইডার বাড়িয়ে দেখুন: বেশি অম্ল দিলে বাফারের ধারণক্ষমতা শেষ হয়ে pH হঠাৎ বদলে যায়।', f: [0.4,0.3,0.58,0.65] } ] },
    simGasCanvas: { title: 'গ্যাসের কণা — কী ঘটছে?', legend: [['#7c3aed','গ্যাসের কণা (সবসময় ছোটাছুটি করে)'],['#db2777','পিস্টন = আয়তন V বদলায়']],
      steps: [
        { c: 'ধাপ ১ · বেগুনি গ্যাসের কণাগুলো দেয়ালে ধাক্কা খায় — এই ধাক্কাই চাপ P।', f: [0.03,0.03,0.94,0.7] },
        { c: 'ধাপ ২ · পিস্টন চেপে আয়তন V কমালে কণা ঘন হয়, ধাক্কা বাড়ে, চাপ P বাড়ে (বয়েলের সূত্র)।', f: [0.03,0.55,0.55,0.42] },
        { c: 'ধাপ ৩ · তাপমাত্রা T বাড়ালে কণা দ্রুত ছোটে, জোরে ধাক্কা দেয় — চাপ বা আয়তন বাড়ে।', f: [0.03,0.03,0.94,0.7] },
        { c: 'ধাপ ৪ · সব মিলিয়ে PV = nRT। স্লাইডার বদলে দেখুন কোন মানটা হিসাব হয়ে বেরোয়।', f: [0.45,0.7,0.53,0.28] } ] },
    simMolCanvas: { title: 'অণুর আকৃতি — কী দেখছেন?', legend: [['#a855f7','পরমাণু (গায়ে প্রতীক লেখা)'],['#64748b','রেখা = রাসায়নিক বন্ধন']],
      steps: [
        { c: 'ধাপ ১ · বড় গোলকগুলো পরমাণু, গায়ে প্রতীক (H, O, C…) লেখা। মাঝেরটি কেন্দ্রীয় পরমাণু।', f: [0.2,0.12,0.6,0.72] },
        { c: 'ধাপ ২ · পরমাণু জোড়া রেখাগুলো বন্ধন। বন্ধনের মাঝের কোণই বন্ধন-কোণ (নিচে মান দেওয়া)।', f: [0.2,0.12,0.6,0.72] },
        { c: 'ধাপ ৩ · ছবিটা আঙুল/মাউস দিয়ে টেনে ঘোরান — ত্রিমাত্রিক আকৃতিটা সব দিক থেকে দেখুন।', f: [0.05,0.05,0.9,0.85] } ] },
    simVseprCanvas: { title: 'VSEPR আকৃতি — কেন এমন?', legend: [['#a855f7','কেন্দ্রীয় পরমাণু'],['#f59e0b','একাকী জোড় (lone pair) ঠেলে দেয়']],
      steps: [
        { c: 'ধাপ ১ · কেন্দ্রীয় পরমাণুর চারপাশের বন্ধন জোড়গুলো পরস্পরকে ঠেলে যত দূরে পারে সরে যায়।', f: [0.2,0.12,0.6,0.72] },
        { c: 'ধাপ ২ · একাকী জোড় (lone pair) বন্ধনের চেয়েও জোরে ঠেলে, তাই কোণ ছোট হয়ে যায় (যেমন পানিতে ১০৪.৫°)।', f: [0.2,0.12,0.6,0.72] },
        { c: 'ধাপ ৩ · বন্ধন ও একাকী জোড়ের সংখ্যা বদলে আকৃতি আর কোণ কীভাবে বদলায় দেখুন। টেনে ঘোরানোও যায়।', f: [0.05,0.05,0.9,0.85] } ] },
    simCrystalCanvas: { title: 'স্ফটিক গঠন — কী দেখছেন?', legend: [['#2563eb','এক ধরনের আয়ন/পরমাণু'],['#dc2626','অন্য ধরনের আয়ন/পরমাণু']],
      steps: [
        { c: 'ধাপ ১ · গোলকগুলো আয়ন/পরমাণু, সাজানো আছে নির্দিষ্ট জ্যামিতিক ছকে — এটাই স্ফটিক জালি।', f: [0.15,0.08,0.7,0.8] },
        { c: 'ধাপ ২ · প্রতিটি আয়নের চারপাশে বিপরীত আধানের আয়ন — এই আকর্ষণেই স্ফটিক শক্ত হয়।', f: [0.15,0.08,0.7,0.8] },
        { c: 'ধাপ ৩ · টেনে ঘোরান, আর অন্য স্ফটিক বেছে দেখুন সাজানোর ধরন কীভাবে আলাদা।', f: [0.05,0.05,0.9,0.88] } ] },
    'per-3d': { title: 'পরমাণুর গঠন', legend: [['#db2777','নিউক্লিয়াস (প্রোটন+নিউট্রন)'],['#2563eb','e⁻ ইলেকট্রন (কক্ষপথে ঘোরে)']],
      steps: [
        { c: 'ধাপ ১ · মাঝখানের বড় গোলক নিউক্লিয়াস — ভেতরে প্রোটন আর নিউট্রন।', f: [0.3,0.3,0.4,0.4] },
        { c: 'ধাপ ২ · চারপাশের বলয়গুলো খোলস, ছোট গোলকগুলো ইলেকট্রন (e⁻) ঘুরছে।', f: [0.05,0.05,0.9,0.9] },
        { c: 'ধাপ ৩ · টেনে ঘোরান; খোলসে ইলেকট্রনের সংখ্যাই মৌলের ধর্ম ঠিক করে।', f: [0.05,0.05,0.9,0.9] } ] },
    labTitCanvas: { title: 'টাইট্রেশন বক্ররেখা — কী বোঝায়?', legend: [['#0369a1','NaOH যোগ বাড়লে pH বাড়ে'],['#db2777','খাড়া অংশ = এন্ডপয়েন্টের কাছাকাছি']],
      steps: [
        { c: 'ধাপ ১ · বুরেট থেকে NaOH ফোঁটা ফোঁটা পড়ে ফ্লাস্কের HCl-কে প্রশমিত করে।', f: [0.03,0.05,0.5,0.9] },
        { c: 'ধাপ ২ · শুরুতে pH ধীরে বাড়ে, কারণ ফ্লাস্কে তখনো প্রচুর HCl বাকি।', f: [0.05,0.45,0.45,0.5] },
        { c: 'ধাপ ৩ · সমতুল্য বিন্দুর কাছে এক ফোঁটাতেই pH লাফ দেয় — বক্ররেখার খাড়া অংশ। এখানেই নির্দেশকের রঙ বদলায় (এন্ডপয়েন্ট)।', f: [0.38,0.08,0.34,0.85] },
        { c: 'ধাপ ৪ · এরপর অতিরিক্ত NaOH-এ pH আবার ধীরে বাড়ে। এন্ডপয়েন্টের আয়তন দিয়েই HCl-এর ঘনমাত্রা হিসাব হয়।', f: [0.6,0.05,0.38,0.6] } ] }
  };
  var LAB_TEACH = {
    titration: { title: 'টাইট্রেশন — ধাপে ধাপে', legend: [['#0284c7','NaOH ফোঁটা (বুরেট থেকে)'],['#db2777','রঙ বদল = এন্ডপয়েন্ট']],
      steps: ['ধাপ ১ · ফ্লাস্কে HCl + নির্দেশক। বুরেটে NaOH — ফোঁটা ফোঁটা করে যোগ করুন।',
              'ধাপ ২ · NaOH + HCl → NaCl + H₂O: প্রতিটি ফোঁটা কিছু HCl প্রশমিত করে, pH ধীরে বাড়ে।',
              'ধাপ ৩ · সব HCl শেষ হলেই এক ফোঁটায় নির্দেশকের রঙ স্থায়ীভাবে বদলে যায় — এটাই এন্ডপয়েন্ট। থামুন!',
              'ধাপ ৪ · বুরেটের পাঠ (যোগ করা NaOH-এর আয়তন) দিয়ে HCl-এর ঘনমাত্রা হিসাব করুন।'] },
    mixing: { title: 'বিকারক মেশানো — কী দেখবেন?', legend: [['#38bdf8','বুদবুদ = গ্যাস বেরোচ্ছে'],['#7c3aed','নিচে জমা কণা = অধঃক্ষেপ']],
      steps: ['ধাপ ১ · দুটি বিকারক বেছে "মেশান" চাপুন — টিউব ঢেলে মেশানো হবে।',
              'ধাপ ২ · বুদবুদ উঠলে বুঝুন গ্যাস (যেমন CO₂) তৈরি হচ্ছে।',
              'ধাপ ৩ · নিচে কণা জমলে সেটা অধঃক্ষেপ — অদ্রবণীয় নতুন যৌগ। রঙ বদলও বিক্রিয়ার প্রমাণ।',
              'ধাপ ৪ · নিচের পর্যবেক্ষণ আর সমীকরণ মিলিয়ে দেখুন কোন আয়নগুলো বিক্রিয়া করল।'] }
  };
  function teachPanelHTML(cfg) {
    return '<div class="teach-head">🎬 ' + cfg.title + '</div>' +
      '<div class="teach-legend">' + cfg.legend.map(function (l) {
        return '<span class="teach-chip"><span class="teach-dot" style="background:' + l[0] + '"></span>' + l[1] + '</span>';
      }).join('') + '</div>' +
      '<div class="teach-controls">' +
      '<button type="button" class="teach-btn teach-play">⏸ থামান</button>' +
      '<span class="teach-speed" role="group" aria-label="গতি">' +
      '<button type="button" class="teach-btn teach-sp" data-sp="0.3">🐢 ধীরে</button>' +
      '<button type="button" class="teach-btn teach-sp teach-on" data-sp="0.55">স্বাভাবিক</button>' +
      '<button type="button" class="teach-btn teach-sp" data-sp="1.1">🐇 দ্রুত</button></span>' +
      '<button type="button" class="teach-btn teach-steps">👣 ধাপে ধাপে বুঝুন</button></div>' +
      '<div class="teach-caption" hidden></div>';
  }
  function wireTeachPanel(panel, sc) {
    var cfg = TEACH[sc.id];
    var playBtn = panel.querySelector('.teach-play');
    var cap = panel.querySelector('.teach-caption');
    function syncPlay() { if (!playBtn) return; playBtn.textContent = sc.id === 'simCellCanvas'
      ? (sc.playing ? '⏸ অ্যানিমেশন থামাও' : '▶ অ্যানিমেশন চালাও')
      : (sc.playing ? '⏸ থামান' : '▶ চালান'); }
    syncPlay();
    if (playBtn) playBtn.addEventListener('click', function () { sc.playing = !sc.playing; syncPlay(); kick(); });
    panel.querySelectorAll('.teach-sp').forEach(function (b) {
      b.addEventListener('click', function () {
        sc.speed = parseFloat(b.dataset.sp);
        panel.querySelectorAll('.teach-sp').forEach(function (x) { x.classList.toggle('teach-on', x === b); });
        kick();
      });
    });
    var stepsBtn = panel.querySelector('.teach-steps'); if (stepsBtn) stepsBtn.addEventListener('click', function () {
      sc.step = (sc.step + 1) % (cfg.steps.length + 1);
      if (sc.step >= cfg.steps.length) sc.step = -1;
      if (sc.step < 0) { cap.hidden = true; this.textContent = '👣 ধাপে ধাপে বুঝুন'; }
      else {
        cap.hidden = false;
        cap.innerHTML = '<b>' + cfg.steps[sc.step].c + '</b><div class="teach-next">' +
          (sc.step === cfg.steps.length - 1 ? 'শেষ ধাপ — আবার চাপলে পুরো ছবি ফিরবে।' : 'পরের ধাপ দেখতে আবার চাপুন →') + '</div>';
        this.textContent = '👣 পরের ধাপ (' + (sc.step + 2 > cfg.steps.length ? cfg.steps.length : sc.step + 2) + '/' + cfg.steps.length + ')';
        sc.playing = true; syncPlay();
      }
      kick();
    });
  }
  function buildTeachPanel(sc) {
    var cfg = TEACH[sc.id]; if (!cfg) return;
    var wrap = sc.cv.parentNode;
    if (!wrap || wrap.nextSibling && wrap.nextSibling.classList && wrap.nextSibling.classList.contains('teach-panel')) return;
    var panel = document.createElement('div');
    panel.className = 'teach-panel' + (sc.id === 'simCellCanvas' ? ' teach-cell' : '');
    panel.innerHTML = teachPanelHTML(cfg);
    if (sc.id === 'simCellCanvas') {
      /* personal-site layout: controls row above diagram, legend below */
      var controls = panel.querySelector('.teach-controls');
      var bar = document.createElement('div');
      bar.className = 'teach-controls teach-topbar';
      panel.insertBefore(bar, panel.firstChild);
      bar.appendChild(panel.querySelector('.teach-play'));
      var auto = document.createElement('button');
      auto.type = 'button'; auto.className = 'teach-btn teach-auto teach-on';
      auto.textContent = '✓ নিজে নিজে ধাপ দেখাচ্ছে';
      bar.appendChild(auto);
      var spLabel = document.createElement('span');
      spLabel.className = 'teach-speed-label'; spLabel.textContent = 'গতি:';
      bar.appendChild(spLabel);
      bar.appendChild(panel.querySelector('.teach-speed'));
      sc.autoStep = !REDUCED;
      auto.addEventListener('click', function () {
        sc.autoStep = !sc.autoStep;
        auto.classList.toggle('teach-on', sc.autoStep);
        auto.textContent = (sc.autoStep ? '✓ ' : '') + 'নিজে নিজে ধাপ দেখাচ্ছে';
        if (!sc.autoStep) { sc.step = -1; var cap = panel.querySelector('.teach-caption'); if (cap) cap.hidden = true; }
        kick();
      });
      wrap.parentNode.insertBefore(panel, wrap.nextSibling);
      var top = document.createElement('div');
      top.className = 'teach-panel teach-cell-top';
      top.appendChild(bar);
      wrap.parentNode.insertBefore(top, wrap);
    } else {
      wrap.parentNode.insertBefore(panel, wrap.nextSibling);
    }
    wireTeachPanel(sc.id === 'simCellCanvas' ? wrap.parentNode : panel, sc);
    if (sc.id === 'simCellCanvas') {
      var pb = document.querySelector('.teach-cell-top .teach-play');
      if (pb) pb.textContent = sc.playing ? '⏸ অ্যানিমেশন থামাও' : '▶ অ্যানিমেশন চালাও';
    }
  }
  /* Lab diagrams (SVG): caption panel with step-through, no canvas scene */
  function buildLabTeach(el, key) {
    if (!el || el.dataset.teachDone) return;
    el.dataset.teachDone = '1';
    var cfg = LAB_TEACH[key];
    var panel = document.createElement('div');
    panel.className = 'teach-panel';
    panel.innerHTML = teachPanelHTML(cfg);
    el.parentNode.insertBefore(panel, el.nextSibling);
    var cap = panel.querySelector('.teach-caption'), idx = -1;
    var playBtn = panel.querySelector('.teach-play');
    playBtn.textContent = '💧 ফোঁটা/বুদবুদ দেখুন';
    playBtn.addEventListener('click', function () {
      el.scrollIntoView({ behavior: REDUCED ? 'auto' : 'smooth', block: 'center' });
      el.classList.remove('teach-pulse'); void el.offsetWidth; el.classList.add('teach-pulse');
    });
    panel.querySelectorAll('.teach-sp').forEach(function (b) { b.style.display = 'none'; });
    var stepsBtn = panel.querySelector('.teach-steps'); if (stepsBtn) stepsBtn.addEventListener('click', function () {
      idx = (idx + 1) % (cfg.steps.length + 1);
      if (idx >= cfg.steps.length) idx = -1;
      if (idx < 0) { cap.hidden = true; this.textContent = '👣 ধাপে ধাপে বুঝুন'; }
      else {
        cap.hidden = false;
        cap.innerHTML = '<b>' + cfg.steps[idx] + '</b><div class="teach-next">' +
          (idx === cfg.steps.length - 1 ? 'শেষ ধাপ — আবার চাপলে বন্ধ হবে।' : 'পরের ধাপ দেখতে আবার চাপুন →') + '</div>';
        this.textContent = '👣 পরের ধাপ';
      }
    });
  }

  /* ---------- DOM enhancements ---------- */
  var enhanced = new WeakSet();
  function enhanceDOM() {
    /* reagent mixing: animated bubbles + settling precipitate in result tube */
    document.querySelectorAll('.lab-tubes .lab-tube-col:last-child svg').forEach(function (svg) {
      if (enhanced.has(svg)) return; enhanced.add(svg);
      var NS = 'http://www.w3.org/2000/svg';
      for (var i = 0; i < 7; i++) {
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
    buildLabTeach(document.querySelector('.lab-tit-stage'), 'titration');
    buildLabTeach(document.querySelector('.lab-tubes'), 'mixing');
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
