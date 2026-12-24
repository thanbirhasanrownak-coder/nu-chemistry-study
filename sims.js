/* NU Chemistry Study — ইন্টার‌অ্যাক্টিভ সিমুলেটর (sims.js)
   Pure client-side, no libraries. Uses globals from app.js: app, esc, md, setTab.
   All globals defined here are prefixed with "sim", except showSims(). */
'use strict';

var simState = {
  tab: 'ph',
  gasMode: 'boyle',
  gasRunning: true,
  molIdx: 0,
  molRot: { rx: -0.35, ry: 0.55 },
  vseprRot: { rx: -0.35, ry: 0.55 },
  crystal: 'nacl',
  crystalRot: { rx: -0.45, ry: 0.6 },
  gasSolve: 'P',
  gasVals: { P: 1, V: 24.5, n: 1, T: 298 }
};
var simGasRaf = 0;
var simGasParticles = [];
var simGasLast = 0;
var simDragHandlers = {};

function simEl(id) { return document.getElementById(id); }
function simEsc(s) {
  if (typeof esc === 'function') return esc(s);
  return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
  });
}
function simFmt(x, d) {
  if (!isFinite(x)) return '—';
  return Number(x).toFixed(d == null ? 2 : d);
}
function simClamp(x, lo, hi) { return Math.max(lo, Math.min(hi, x)); }
function simBn(n) { return String(n).replace(/[\u09E6-\u09EF]/g, function (d) { return String(d.charCodeAt(0)-0x09E6); }); }
/* Escaped text -> real subscripts in formulas (H2O, Ca(OH)2, unicode H\u2082O),
   superscripts for sp2/sp3 and charges. Digits after a letter or ')' only, so
   104.5\u00b0, 1.39 \u00c5 and Bengali digits are left alone. */
function simFormula(t) {
  return String(t)
    .replace(/([\u2080-\u2089]+)/g, function (m) {
      return '<sub>' + m.replace(/[\u2080-\u2089]/g, function (d) {
        return '0123456789'['\u2080\u2081\u2082\u2083\u2084\u2085\u2086\u2087\u2088\u2089'.indexOf(d)];
      }) + '</sub>';
    })
    .replace(/([\u2070\u00b9\u00b2\u00b3\u2074-\u2079\u207a\u207b]+)/g, function (m) {
      return '<sup>' + m.replace(/[\u2070\u00b9\u00b2\u00b3\u2074-\u2079\u207a\u207b]/g, function (d) {
        return '0123456789+-'['\u2070\u00b9\u00b2\u00b3\u2074\u2075\u2076\u2077\u2078\u2079\u207a\u207b'.indexOf(d)];
      }) + '</sup>';
    })
    .replace(/\bsp([0-9])/g, 'sp<sup>$1</sup>')
    .replace(/([A-Za-z\u0029])([0-9]+)/g, '$1<sub>$2</sub>');
}
function simStopGas() {
  if (simGasRaf) cancelAnimationFrame(simGasRaf);
  simGasRaf = 0;
  simGasLast = 0;
}

var simCss = '<style>' +
  '.sim-wrap{color:var(--text)}' +
  '.sim-wrap h2{margin:6px 0 4px;color:var(--heading);line-height:1.5}' +
  '.sim-sub{color:var(--accent-text);line-height:1.7;margin:0 0 14px}' +
  '.sim-tabs{display:flex;gap:8px;flex-wrap:wrap;margin:14px 0}' +
  '.sim-tab{background:var(--surface);color:var(--heading);border:2px solid var(--border);padding:10px 16px;font-size:.98rem}' +
  '.sim-tab.sim-active{background:linear-gradient(90deg,#2563eb,#7c3aed,#db2777);color:#fff;border-color:transparent}' +
  '.sim-card{background:var(--surface);border-radius:20px;padding:20px;margin:14px 0;box-shadow:0 10px 26px rgba(30,27,75,.1);line-height:1.75}' +
  '.sim-card h3{margin:0 0 10px;color:var(--heading);line-height:1.5}' +
  '.sim-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:14px}' +
  '.sim-grid2{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:12px;margin:12px 0}' +
  '.sim-control{background:var(--surface-soft);border:1px solid var(--border-soft);border-radius:14px;padding:12px 14px}' +
  '.sim-control label{display:block;font-weight:700;color:var(--heading);margin-bottom:6px;line-height:1.5}' +
  '.sim-control input[type=range]{width:100%;accent-color:var(--accent-text);min-height:32px}' +
  '.sim-control select,.sim-control input[type=text],.sim-control input[type=number]{width:100%;padding:10px 12px;border:2px solid var(--border);border-radius:12px;font-size:1rem;background:var(--surface-solid);color:var(--text)}' +
  '.sim-val{font-weight:700;color:var(--muted)}' +
  '.sim-out{background:var(--chip-bg);border-radius:14px;padding:12px 14px;text-align:center;display:flex;flex-direction:column;justify-content:center;gap:2px;box-sizing:border-box}' +
  /* pH stat cards: three equal columns, equal height, no uneven wrap */
  '.sim-ph-stats{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;margin:12px 0;align-items:stretch}' +
  '.sim-ph-stats .sim-big{font-size:clamp(1.25rem,3.4vw,1.6rem);overflow-wrap:break-word}' +
  '.sim-ph-start{font-size:clamp(1rem,2.6vw,1.22rem);line-height:1.55}' +
  '.sim-out small{display:block;color:var(--accent-text);font-weight:700;line-height:1.5}' +
  '.sim-big{font-size:1.55rem;font-weight:800;color:var(--heading);line-height:1.35}' +
  '.sim-canvas{display:block;width:100%;height:auto;background:var(--canvas-bg);border:1px solid var(--border-soft);border-radius:16px;margin:12px 0;box-sizing:border-box}' +
  /* molecule/VSEPR viewers: capped width, centred, not a huge empty canvas */
  '.sim-mol-canvas{max-width:700px;margin:12px auto;background:var(--canvas-bg)}' +
  '.sim-drag{touch-action:none;cursor:grab}' +
  '.sim-drag:active{cursor:grabbing}' +
  '.sim-note{background:var(--warn-bg);border:1px solid var(--warn-border);color:var(--warn-text);border-radius:14px;padding:12px 16px;line-height:1.85;margin:12px 0}' +
  '.sim-formula{background:var(--surface-soft);border-radius:12px;padding:10px 14px;font-weight:700;color:var(--heading);line-height:1.8;overflow-x:auto}' +
  '.sim-btns{display:flex;gap:8px;flex-wrap:wrap;margin:10px 0}' +
  '.sim-btns button{padding:9px 16px;font-size:.95rem}' +
  '.sim-btns button.sim-off{background:var(--surface);color:var(--heading);border:2px solid var(--border)}' +
  '.sim-facts{width:100%;border-collapse:collapse;margin:10px 0}' +
  '.sim-facts th,.sim-facts td{border:1px solid var(--border-soft);padding:9px 11px;text-align:left;vertical-align:top;line-height:1.7}' +
  '.sim-facts th{background:var(--chip-bg);color:var(--heading);width:34%}' +
  '.sim-hint{color:var(--muted);font-size:.92rem;font-weight:600}' +
  '@media(max-width:640px){.sim-ph-stats{grid-template-columns:minmax(0,1fr)}}' +
  '@media(max-width:560px){.sim-card{padding:16px}.sim-tab{padding:9px 12px;font-size:.92rem}.sim-big{font-size:1.3rem}}' +
  '</style>';

function showSims() { simRenderShell(true); }

function simRenderShell(scroll) {
  simStopGas();
  if (typeof setTab === 'function') setTab('sims');
  if (typeof app === 'undefined' || !app) return;
  var tabs = [
    ['ph', 'pH ও বাফার'],
    ['gas', 'গ্যাসের সূত্র'],
    ['cell', 'ড্যানিয়েল কোষ'],
    ['mol', 'অণু ল্যাব ও VSEPR'],
    ['crystal', 'স্ফটিক গঠন'],
    ['balance', 'সমীকরণ ব্যালান্সার']
  ];
  app.innerHTML = simCss +
    '<div class="sim-wrap"><h2>ইন্টার‌অ্যাক্টিভ সিমুলেটর</h2>' +
    '<p class="sim-sub">স্লাইডার নাড়ুন, গ্রাফ ও ছবি সঙ্গে সঙ্গে বদলাবে। অণু ও স্ফটিকের ছবি আঙুল বা মাউস দিয়ে টেনে ঘোরানো যায়।</p>' +
    '<div class="sim-tabs">' + tabs.map(function (t) {
      return '<button type="button" class="sim-tab' + (simState.tab === t[0] ? ' sim-active' : '') +
        '" onclick="simSetTab(\'' + t[0] + '\')">' + simEsc(t[1]) + '</button>';
    }).join('') + '</div><div id="simPanel"></div></div>';
  simRenderPanel();
  if (scroll) { try { window.scrollTo(0, 0); } catch (e) {} }
}

function simSetTab(name) {
  simState.tab = name;
  simRenderShell(false);
}

function simRenderPanel() {
  var panel = simEl('simPanel');
  if (!panel) return;
  simStopGas();
  if (simState.tab === 'gas') simRenderGas(panel);
  else if (simState.tab === 'cell') simRenderCell(panel);
  else if (simState.tab === 'mol') simRenderMol(panel);
  else if (simState.tab === 'crystal') simRenderCrystal(panel);
  else if (simState.tab === 'balance') simRenderBalance(panel);
  else simRenderPh(panel);
}

/* ---------- shared canvas helpers ---------- */
function simCtx(id) {
  var c = simEl(id);
  if (!c || !c.getContext) return null;
  return { c: c, ctx: c.getContext('2d'), w: c.width, h: c.height };
}
function simFont(size, bold) {
  return (bold ? '700 ' : '600 ') + size + 'px system-ui,"Noto Sans Bengali",sans-serif';
}
function simPal(){return window.canvasTheme?window.canvasTheme():{dark:false,bg:'#f8fafc',plot:'#fbfbff',ink:'#1e293b',muted:'#475569',grid:'#e2e8f0',gridSoft:'#eef2f7',axis:'#94a3b8',pale:'#eef2ff',pill:'rgba(255,255,255,.92)',pillInk:'#1e293b',red:'#dc2626',blue:'#2563eb',violet:'#7c3aed',amber:'#b45309'};}
function simBg(ctx,W,H){var p=simPal();ctx.fillStyle=p.bg;ctx.fillRect(0,0,W,H);return p;}
function simDrawAxes(ctx, x0, y0, x1, y1, xLabel, yLabel) {
  var _p=simPal(); ctx.strokeStyle = _p.axis; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x0, y1); ctx.lineTo(x1, y1); ctx.stroke();
  ctx.fillStyle = _p.ink; ctx.font = simFont(20, true);
  ctx.textAlign = 'center'; ctx.fillText(xLabel, (x0 + x1) / 2, Math.min(y1 + 52, (ctx.canvas ? ctx.canvas.height - 8 : y1 + 52)));
  ctx.save(); ctx.translate(24, (y0 + y1) / 2); ctx.rotate(-Math.PI / 2);
  ctx.fillText(yLabel, 0, 0); ctx.restore();
}

/* ================= 1. pH / buffer ================= */
var simPhKa = Math.pow(10, -4.76); /* acetic acid, pKa = 4.76 */

function simPhSolve(na, cl, totalAcetate) {
  /* Charge balance: [Na+] + [H+] = [Cl-] + [CH3COO-] + [OH-]
     solved by bisection on log10[H+]; smooth even past buffer capacity. */
  var lo = -14, hi = 0, i, mid, h, f;
  for (i = 0; i < 90; i++) {
    mid = (lo + hi) / 2; h = Math.pow(10, mid);
    f = na + h - cl - totalAcetate * simPhKa / (simPhKa + h) - 1e-14 / h;
    if (f > 0) hi = mid; else lo = mid;
  }
  return -(lo + hi) / 2;
}
function simPhValues(type, mmol, conc) {
  var x = mmol / 1000; /* mol/L added to 1.00 L */
  var water = type === 'acid' ? simPhSolve(0, x, 0) : simPhSolve(x, 0, 0);
  var buffer = type === 'acid'
    ? simPhSolve(conc, x, 2 * conc)          /* Na+ = conc from CH3COONa */
    : simPhSolve(conc + x, 0, 2 * conc);
  return { water: water, buffer: buffer };
}

function simRenderPh(panel) {
  panel.innerHTML =
    '<div class="sim-card"><h3>pH ও বাফার সিমুলেটর</h3>' +
    '<p>1.00 L বিশুদ্ধ পানি আর 1.00 L অ্যাসিটেট বাফারের (CH<sub>3</sub>COOH + CH<sub>3</sub>COONa, সমান ঘনমাত্রা) মধ্যে শক্তিশালী অম্ল HCl বা ক্ষার NaOH যোগ করলে pH কতটা বদলায়, তুলনা করুন।</p>' +
    '<div class="sim-grid">' +
    '<div class="sim-control"><label for="simPhType">কী যোগ করবেন?</label>' +
    '<select id="simPhType" onchange="simPhUpdate()"><option value="acid">শক্তিশালী অম্ল (HCl)</option>' +
    '<option value="base">শক্তিশালী ক্ষার (NaOH)</option></select></div>' +
    '<div class="sim-control"><label for="simPhAmount">যোগ করা পরিমাণ: <span class="sim-val" id="simPhAmountVal"></span></label>' +
    '<input type="range" id="simPhAmount" min="0" max="60" step="1" value="10" oninput="simPhUpdate()"></div>' +
    '<div class="sim-control"><label for="simPhConc">বাফারের প্রতিটি উপাদানের ঘনমাত্রা: <span class="sim-val" id="simPhConcVal"></span></label>' +
    '<input type="range" id="simPhConc" min="0.01" max="0.50" step="0.01" value="0.10" oninput="simPhUpdate()"></div>' +
    '</div>' +
    '<div class="sim-ph-stats">' +
    '<div class="sim-out"><small>পানির pH</small><div class="sim-big" id="simPhWater">—</div><small id="simPhWaterD"></small></div>' +
    '<div class="sim-out"><small>বাফারের pH</small><div class="sim-big" id="simPhBuffer">—</div><small id="simPhBufferD"></small></div>' +
    '<div class="sim-out"><small>শুরুর pH (কিছু যোগ না করলে)</small><div class="sim-big sim-ph-start">পানি 7.00<br>বাফার 4.76</div><small>pKa(CH<sub>3</sub>COOH) = 4.76</small></div>' +
    '</div>' +
    '<canvas class="sim-canvas" id="simPhCanvas" width="720" height="420"></canvas>' +
    '<div class="sim-note" id="simPhNote"></div>' +
    '<div class="sim-formula">বাফার সমীকরণ (Henderson–Hasselbalch): pH = pKa + log([CH<sub>3</sub>COO<sup>−</sup>] / [CH<sub>3</sub>COOH])</div>' +
    '<p><b>কেন বাফার pH ধরে রাখে?</b> অম্ল যোগ করলে CH<sub>3</sub>COO<sup>−</sup> + H<sup>+</sup> → CH<sub>3</sub>COOH হয়ে H<sup>+</sup> শোষিত হয়; ক্ষার যোগ করলে CH<sub>3</sub>COOH + OH<sup>−</sup> → CH<sub>3</sub>COO<sup>−</sup> + H<sub>2</sub>O হয়। দুই ক্ষেত্রেই অনুপাত [লবণ]/[অম্ল] সামান্যই বদলায়, তাই pH প্রায় স্থির থাকে। কিন্তু বাফারের ধারণক্ষমতা সীমিত: যোগ করা অম্ল/ক্ষার কোনো এক উপাদানকে শেষ করে ফেললে (গ্রাফে বাঁকটা দেখুন) pH হঠাৎ দ্রুত বদলাতে থাকে। ঘনমাত্রা বাড়ালে ধারণক্ষমতা বাড়ে — স্লাইডার দিয়ে যাচাই করুন।</p>' +
    '</div>';
  simPhUpdate();
}

function simPhUpdate() {
  var typeEl = simEl('simPhType'), amtEl = simEl('simPhAmount'), concEl = simEl('simPhConc');
  if (!typeEl || !amtEl || !concEl) return;
  var type = typeEl.value, mmol = parseFloat(amtEl.value) || 0, conc = parseFloat(concEl.value) || 0.1;
  simEl('simPhAmountVal').textContent = simBn(mmol) + ' mmol';
  simEl('simPhConcVal').textContent = simFmt(conc) + ' mol/L';
  var v = simPhValues(type, mmol, conc);
  var start = simPhValues(type, 0, conc);
  simEl('simPhWater').textContent = simFmt(v.water);
  simEl('simPhBuffer').textContent = simFmt(v.buffer);
  simEl('simPhWaterD').textContent = 'পরিবর্তন ΔpH = ' + simFmt(Math.abs(v.water - start.water));
  simEl('simPhBufferD').textContent = 'পরিবর্তন ΔpH = ' + simFmt(Math.abs(v.buffer - start.buffer));
  var used = mmol / 1000;
  simEl('simPhNote').innerHTML = mmol === 0
    ? 'এখনো কিছু যোগ করা হয়নি। স্লাইডার বাড়িয়ে দেখুন — পানির pH লাফিয়ে বদলাবে, বাফারের প্রায় বদলাবেই না।'
    : (used >= conc
      ? '<b>সতর্কতা:</b> যোগ করা ' + (type === 'acid' ? 'অম্ল' : 'ক্ষার') + ' বাফারের এক উপাদানকে প্রায় শেষ করে ফেলেছে (ধারণক্ষমতা ছাড়িয়ে গেছে), তাই এখন বাফারের pH-ও দ্রুত বদলাচ্ছে।'
      : 'মাত্র ' + simBn(mmol) + ' mmol ' + (type === 'acid' ? 'HCl' : 'NaOH') + '-এ পানির pH বদলেছে ' +
        simFmt(Math.abs(v.water - start.water)) + ' একক, অথচ বাফারের বদলেছে মাত্র ' +
        simFmt(Math.abs(v.buffer - start.buffer)) + ' একক — এটাই বাফার ক্রিয়া।');
  simPhDraw(type, mmol, conc, v);
}

function simPhDraw(type, mmol, conc, v) {
  var s = simCtx('simPhCanvas'); if (!s) return;
  /* Match the backing store to the displayed size so the curve stays crisp
     and the axes/labels are never clipped or stretched. */
  var cssW = s.c.clientWidth || 720;
  var targetW = Math.round(Math.min(1080, Math.max(360, cssW)) * (window.devicePixelRatio || 1));
  if (Math.abs(s.c.width - targetW) > 4) {
    s.c.width = targetW;
    s.c.height = Math.round(targetW * 0.58);
    s = simCtx('simPhCanvas'); if (!s) return;
  }
  var ctx = s.ctx, W = s.w, H = s.h;
  var u = W / 720; /* design-unit scale */
  var x0 = 84 * u, x1 = W - 34 * u, y0 = 40 * u, y1 = H - 84 * u;
  function px(m) { return x0 + (m / 60) * (x1 - x0); }
  function py(ph) { return y1 - (simClamp(ph, 0, 14) / 14) * (y1 - y0); }
  var P = simBg(ctx, W, H);
  ctx.fillStyle = P.plot; ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
  ctx.font = simFont(Math.max(13, 17 * u)); ctx.textBaseline = 'middle';
  for (var ph = 0; ph <= 14; ph += 2) {
    ctx.strokeStyle = ph === 7 ? '#f59e0b' : P.grid;
    ctx.lineWidth = (ph === 7 ? 2.2 : 1) * u;
    ctx.beginPath(); ctx.moveTo(x0, py(ph)); ctx.lineTo(x1, py(ph)); ctx.stroke();
    ctx.fillStyle = P.muted; ctx.textAlign = 'right';
    ctx.fillText(String(ph), x0 - 9 * u, py(ph));
  }
  ctx.textAlign = 'center';
  for (var m = 0; m <= 60; m += 10) {
    ctx.strokeStyle = P.gridSoft; ctx.lineWidth = u;
    ctx.beginPath(); ctx.moveTo(px(m), y0); ctx.lineTo(px(m), y1); ctx.stroke();
    ctx.fillStyle = P.muted;
    ctx.fillText(simBn(m), px(m), y1 + 20 * u);
  }
  ctx.textBaseline = 'alphabetic';
  simDrawAxes(ctx, x0, y0, x1, y1,
    'যোগ করা ' + (type === 'acid' ? 'HCl' : 'NaOH') + ' (mmol)', 'pH');
  /* curves: fine sampling (0.25 mmol) so the steep water curve is a smooth
     line, clipped to the plot area so nothing spills past the axes */
  ctx.save();
  ctx.beginPath(); ctx.rect(x0, y0, x1 - x0, y1 - y0); ctx.clip();
  function curve(key, color) {
    ctx.strokeStyle = color; ctx.lineWidth = 4 * u;
    ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.beginPath();
    for (var i = 0; i <= 240; i++) {
      var mm = i * 0.25;
      var X = px(mm), Y = py(simPhValues(type, mm, conc)[key]);
      if (i === 0) ctx.moveTo(X, Y); else ctx.lineTo(X, Y);
    }
    ctx.stroke();
  }
  curve('water', P.red);
  curve('buffer', P.blue);
  ctx.restore();
  /* current point markers + value labels, kept inside the plot */
  var cx = px(mmol);
  ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 1.5 * u; ctx.setLineDash([5 * u, 5 * u]);
  ctx.beginPath(); ctx.moveTo(cx, y0); ctx.lineTo(cx, y1); ctx.stroke(); ctx.setLineDash([]);
  [['water', P.red], ['buffer', P.blue]].forEach(function (pair, idx) {
    var Y = py(v[pair[0]]);
    ctx.fillStyle = pair[1]; ctx.beginPath(); ctx.arc(cx, Y, 7.5 * u, 0, 7); ctx.fill();
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 2.2 * u; ctx.stroke();
    ctx.font = simFont(Math.max(13, 18 * u), true);
    var label = simFmt(v[pair[0]]);
    var lx = simClamp(cx + (cx > (x0 + x1) / 2 ? -14 * u : 14 * u), x0 + 26 * u, x1 - 26 * u);
    var ly = simClamp(Y + (idx === 0 ? -14 * u : 20 * u), y0 + 16 * u, y1 - 6 * u);
    ctx.textAlign = 'center';
    ctx.fillStyle = P.pill;
    ctx.fillRect(lx - 27 * u, ly - 15 * u, 54 * u, 21 * u);
    ctx.fillStyle = pair[1]; ctx.fillText(label, lx, ly);
  });
  /* legend, clear of both curves */
  ctx.font = simFont(Math.max(13, 18 * u), true); ctx.textAlign = 'left';
  var legendY = type === 'acid' ? y0 + 30 * u : y1 - 58 * u;
  ctx.fillStyle = P.pill;
  ctx.fillRect(x0 + 10 * u, legendY - 24 * u, 232 * u, 62 * u);
  ctx.strokeStyle = P.grid; ctx.lineWidth = u;
  ctx.strokeRect(x0 + 10 * u, legendY - 24 * u, 232 * u, 62 * u);
  ctx.fillStyle = P.red; ctx.fillText('— বিশুদ্ধ পানি', x0 + 18 * u, legendY);
  ctx.fillStyle = P.blue; ctx.fillText('— অ্যাসিটেট বাফার', x0 + 18 * u, legendY + 27 * u);
  ctx.fillStyle = P.amber; ctx.textAlign = 'right';
  ctx.fillText('pH = 7', x1 - 8 * u, py(7) - 9 * u);
}

/* ================= 2. Gas laws ================= */
var simGasR = 0.082057; /* L·atm·mol^-1·K^-1 */
var simGasDefs = [
  ['P', 'চাপ P (atm)', 0.2, 5, 0.01, 1],
  ['V', 'আয়তন V (L)', 1, 50, 0.5, 24.5],
  ['n', 'মোল সংখ্যা n (mol)', 0.1, 5, 0.05, 1],
  ['T', 'তাপমাত্রা T (K)', 200, 600, 1, 298]
];

function simRenderGas(panel) {
  var sliders = simGasDefs.map(function (d) {
    var cur = simState.gasVals[d[0]];
    return '<div class="sim-control"><label for="simGas' + d[0] + '">' + simEsc(d[1]) +
      ': <span class="sim-val" id="simGas' + d[0] + 'Val"></span></label>' +
      '<input type="range" id="simGas' + d[0] + '" min="' + d[2] + '" max="' + d[3] +
      '" step="' + d[4] + '" value="' + simClamp(cur, d[2], d[3]) + '" oninput="simGasUpdate()"></div>';
  }).join('');
  panel.innerHTML =
    '<div class="sim-card"><h3>গ্যাসের সূত্র সিমুলেটর</h3>' +
    '<div class="sim-formula">আদর্শ গ্যাস সমীকরণ: PV = nRT &nbsp; (R = 0.082057 L·atm·mol<sup>−1</sup>·K<sup>−1</sup>)</div>' +
    '<p>যে রাশিটি বের করতে চান সেটি বেছে নিন, বাকি তিনটির স্লাইডার নাড়ুন — চতুর্থটি নিজে নিজে হিসাব হয়ে যাবে।</p>' +
    '<div class="sim-grid">' +
    '<div class="sim-control"><label for="simGasSolve">কোনটি বের করবেন?</label>' +
    '<select id="simGasSolve" onchange="simGasUpdate()">' +
    [['P','চাপ P'],['V','আয়তন V'],['n','মোল সংখ্যা n'],['T','তাপমাত্রা T']].map(function (o) {
      return '<option value="' + o[0] + '"' + (simState.gasSolve === o[0] ? ' selected' : '') + '>' + o[1] + '</option>';
    }).join('') + '</select></div>' +
    sliders + '</div>' +
    '<div class="sim-out" style="margin-top:12px"><small>ফলাফল</small>' +
    '<div class="sim-big" id="simGasResult">—</div><small id="simGasCheck"></small>' +
    '<div class="sim-hint" id="simGasRange"></div></div>' +
    '<h3 style="margin-top:20px">কণার ছবি (আয়তন, তাপমাত্রা ও মোল অনুযায়ী)</h3>' +
    '<canvas class="sim-canvas" id="simGasCanvas" width="720" height="320"></canvas>' +
    '<div class="sim-btns"><button type="button" id="simGasPause" onclick="simGasToggle()">⏸ অ্যানিমেশন থামান</button></div>' +
    '<p class="sim-hint">পিস্টন সরলে আয়তন বদলায়; তাপমাত্রা বাড়লে কণার গতি বাড়ে; মোল বাড়লে কণার সংখ্যা বাড়ে।</p>' +
    '<h3 style="margin-top:20px">সূত্র অনুযায়ী গ্রাফ</h3>' +
    '<div class="sim-btns">' +
    '<button type="button" id="simGasMode-boyle" onclick="simGasSetMode(\'boyle\')">বয়েলের সূত্র</button>' +
    '<button type="button" id="simGasMode-charles" onclick="simGasSetMode(\'charles\')">চার্লসের সূত্র</button>' +
    '<button type="button" id="simGasMode-gay" onclick="simGasSetMode(\'gay\')">গে-লুসাকের সূত্র</button></div>' +
    '<canvas class="sim-canvas" id="simGasGraph" width="720" height="400"></canvas>' +
    '<div class="sim-note" id="simGasNote"></div>' +
    '</div>';
  simGasParticles = [];
  simState.gasRunning = true;
  simGasUpdate();
  simGasStart();
}

function simGasRead() {
  var solveEl = simEl('simGasSolve');
  if (!solveEl) return null;
  var v = { solve: solveEl.value };
  var prevSolve = simState.gasSolve;
  simGasDefs.forEach(function (d) {
    var el = simEl('simGas' + d[0]);
    /* আগে হিসাব করা রাশির স্লাইডার সীমায় আটকে (clamp) থাকতে পারে;
       সেটি আবার ইনপুট হলে স্লাইডারের নয়, সংরক্ষিত প্রকৃত মানটাই নিন। */
    if (d[0] === prevSolve && d[0] !== v.solve) v[d[0]] = simState.gasVals[d[0]];
    else {
      var parsed = el ? parseFloat(el.value) : NaN;
      v[d[0]] = isFinite(parsed) && parsed > 0 ? parsed : simState.gasVals[d[0]];
    }
  });
  if (v.solve === 'P') v.P = v.n * simGasR * v.T / v.V;
  else if (v.solve === 'V') v.V = v.n * simGasR * v.T / v.P;
  else if (v.solve === 'n') v.n = v.P * v.V / (simGasR * v.T);
  else v.T = v.P * v.V / (v.n * simGasR);
  simState.gasSolve = v.solve;
  simState.gasVals = { P: v.P, V: v.V, n: v.n, T: v.T };
  return v;
}

function simGasUpdate() {
  var v = simGasRead();
  if (!v) return;
  var units = { P: 'atm', V: 'L', n: 'mol', T: 'K' };
  var names = { P: 'চাপ P', V: 'আয়তন V', n: 'মোল সংখ্যা n', T: 'তাপমাত্রা T' };
  simGasDefs.forEach(function (d) {
    var el = simEl('simGas' + d[0]), val = simEl('simGas' + d[0] + 'Val');
    if (!el || !val) return;
    if (d[0] === v.solve) {
      el.disabled = true;
      el.value = simClamp(v[d[0]], d[2], d[3]);
      val.textContent = simFmt(v[d[0]], d[0] === 'T' ? 0 : 2) + ' ' + units[d[0]] + ' (হিসাব করা)';
    } else {
      el.disabled = false;
      val.textContent = simFmt(v[d[0]], d[0] === 'T' ? 0 : 2) + ' ' + units[d[0]];
    }
  });
  var res = simEl('simGasResult'), chk = simEl('simGasCheck');
  if (res) res.textContent = names[v.solve] + ' = ' + simFmt(v[v.solve], v.solve === 'T' ? 1 : 3) + ' ' + units[v.solve];
  if (chk) chk.textContent = 'যাচাই: PV = ' + simFmt(v.P * v.V) + ' L·atm · nRT = ' + simFmt(v.n * simGasR * v.T) + ' L·atm';
  var rangeEl = simEl('simGasRange');
  if (rangeEl) {
    var def = null;
    simGasDefs.forEach(function (d) { if (d[0] === v.solve) def = d; });
    rangeEl.textContent = (def && (v[v.solve] < def[2] || v[v.solve] > def[3]))
      ? 'নোট: হিসাব করা মানটি স্লাইডারের পরিসরের (' + def[2] + '–' + def[3] + ' ' + units[v.solve] + ') বাইরে — স্লাইডার প্রান্তে আটকে দেখালেও ফলাফলটি সঠিক।'
      : '';
  }
  simGasSyncParticles(v);
  simGasDrawGraph(v);
  if (!simState.gasRunning) simGasDrawParticles(v);
}

function simGasSetMode(mode) {
  simState.gasMode = mode;
  var v = simGasRead();
  if (v) simGasDrawGraph(v);
}

function simGasDrawGraph(v) {
  ['boyle', 'charles', 'gay'].forEach(function (m) {
    var b = simEl('simGasMode-' + m);
    if (b) b.className = m === simState.gasMode ? '' : 'sim-off';
  });
  var s = simCtx('simGasGraph'); if (!s) return;
  var ctx = s.ctx, W = s.w, H = s.h;
  var x0 = 80, x1 = W - 30, y0 = 30, y1 = H - 60;
  var P = simBg(ctx, W, H);
  var xmin, xmax, ymax, fn, xLabel, yLabel, note, px, py;
  if (simState.gasMode === 'boyle') {
    xmin = Math.max(0.5, v.V * 0.25); xmax = v.V * 2.5; ymax = v.P * 2.4;
    fn = function (V) { return v.n * simGasR * v.T / V; };
    xLabel = 'আয়তন V (L)'; yLabel = 'চাপ P (atm)';
    px = v.V; py = v.P;
    note = '<b>বয়েলের সূত্র</b> (n ও T স্থির): P ∝ 1/V, অর্থাৎ PV = ধ্রুবক। আয়তন অর্ধেক করলে চাপ দ্বিগুণ হয় — গ্রাফটি অধিবৃত্ত (hyperbola)।';
  } else if (simState.gasMode === 'charles') {
    xmin = 0; xmax = 650; ymax = Math.max(v.V * 1.5, v.n * simGasR * 650 / v.P * 1.05);
    fn = function (T) { return v.n * simGasR * T / v.P; };
    xLabel = 'তাপমাত্রা T (K)'; yLabel = 'আয়তন V (L)';
    px = v.T; py = v.V;
    note = '<b>চার্লসের সূত্র</b> (n ও P স্থির): V ∝ T। সরলরেখাটি বাড়ালে T = 0 K (−273.15°C, পরম শূন্য) দিয়ে যায় — সেখানেই আদর্শ গ্যাসের আয়তন শূন্য হতো।';
  } else {
    xmin = 0; xmax = 650; ymax = Math.max(v.P * 1.5, v.n * simGasR * 650 / v.V * 1.05);
    fn = function (T) { return v.n * simGasR * T / v.V; };
    xLabel = 'তাপমাত্রা T (K)'; yLabel = 'চাপ P (atm)';
    px = v.T; py = v.P;
    note = '<b>গে-লুসাকের সূত্র</b> (n ও V স্থির): P ∝ T। বন্ধ পাত্র গরম করলে কণাগুলো দেয়ালে জোরে ধাক্কা দেয়, তাই চাপ বাড়ে — এজন্যই গ্যাস সিলিন্ডার রোদে রাখা বিপজ্জনক।';
  }
  ctx.font = simFont(16); ctx.fillStyle = P.muted;
  for (var i = 0; i <= 4; i++) {
    var gy = y1 - (i / 4) * (y1 - y0);
    ctx.strokeStyle = P.grid; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(x0, gy); ctx.lineTo(x1, gy); ctx.stroke();
    ctx.textAlign = 'right'; ctx.fillText(simFmt(ymax * i / 4, ymax < 10 ? 1 : 0), x0 - 8, gy + 5);
    var gx = x0 + (i / 4) * (x1 - x0);
    ctx.textAlign = 'center';
    ctx.fillText(simFmt(xmin + (xmax - xmin) * i / 4, xmax < 20 ? 1 : 0), gx, y1 + 22);
  }
  simDrawAxes(ctx, x0, y0, x1, y1, xLabel, yLabel);
  ctx.strokeStyle = P.violet; ctx.lineWidth = 3.5; ctx.beginPath();
  for (var j = 0; j <= 80; j++) {
    var xv = xmin + (xmax - xmin) * j / 80;
    var yv = simClamp(fn(xv), 0, ymax);
    var sx = x0 + (j / 80) * (x1 - x0), sy = y1 - (yv / ymax) * (y1 - y0);
    if (j === 0) ctx.moveTo(sx, sy); else ctx.lineTo(sx, sy);
  }
  ctx.stroke();
  var cx = x0 + ((px - xmin) / (xmax - xmin)) * (x1 - x0);
  var cy = y1 - (simClamp(py, 0, ymax) / ymax) * (y1 - y0);
  ctx.fillStyle = '#dc2626'; ctx.beginPath(); ctx.arc(cx, cy, 7, 0, 7); ctx.fill();
  ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = P.red; ctx.font = simFont(17, true); ctx.textAlign = 'left';
  ctx.fillText('বর্তমান অবস্থা', Math.max(x0 + 6, Math.min(cx + 12, W - 165)), Math.max(cy - 10, 24));
  var noteEl = simEl('simGasNote');
  if (noteEl) noteEl.innerHTML = note;
}

/* --- particle animation (stops itself when the canvas leaves the page) --- */
function simGasSyncParticles(v) {
  var want = simClamp(Math.round(18 * v.n), 5, 80);
  while (simGasParticles.length < want) {
    var a = Math.random() * Math.PI * 2;
    simGasParticles.push({ x: Math.random(), y: Math.random(), dx: Math.cos(a), dy: Math.sin(a) });
  }
  simGasParticles.length = want;
}
function simGasToggle() {
  simState.gasRunning = !simState.gasRunning;
  var b = simEl('simGasPause');
  if (b) b.textContent = simState.gasRunning ? '⏸ অ্যানিমেশন থামান' : '▶ অ্যানিমেশন চালান';
  if (simState.gasRunning) simGasStart();
  else simStopGas();
}
function simGasStart() {
  if (simGasRaf) return;
  simGasLast = 0;
  var step = function (t) {
    var c = simEl('simGasCanvas');
    if (!c || !document.body.contains(c) || !simState.gasRunning) { simGasRaf = 0; return; }
    var dt = simGasLast ? Math.min(0.05, (t - simGasLast) / 1000) : 0.016;
    simGasLast = t;
    var v = simGasRead();
    if (v) {
      var speed = 0.16 * Math.sqrt(v.T / 298); /* mean speed ∝ √T */
      simGasParticles.forEach(function (p) {
        p.x += p.dx * speed * dt; p.y += p.dy * speed * dt;
        if (p.x < 0.015) { p.x = 0.015; p.dx = Math.abs(p.dx); }
        if (p.x > 0.985) { p.x = 0.985; p.dx = -Math.abs(p.dx); }
        if (p.y < 0.03) { p.y = 0.03; p.dy = Math.abs(p.dy); }
        if (p.y > 0.97) { p.y = 0.97; p.dy = -Math.abs(p.dy); }
      });
      simGasDrawParticles(v);
    }
    simGasRaf = requestAnimationFrame(step);
  };
  simGasRaf = requestAnimationFrame(step);
}
function simGasDrawParticles(v) {
  var s = simCtx('simGasCanvas'); if (!s) return;
  var ctx = s.ctx, W = s.w, H = s.h;
  var P = simBg(ctx, W, H);
  var boxX = 50, boxY = 45, boxH = H - 100;
  var frac = (Math.log(simClamp(v.V, 1, 50)) - Math.log(1)) / (Math.log(50) - Math.log(1));
  var boxW = 200 + frac * (W - 320);
  ctx.fillStyle = P.pale; ctx.fillRect(boxX, boxY, boxW, boxH);
  ctx.strokeStyle = P.dark ? '#a78bfa' : '#3730a3'; ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(boxX + boxW, boxY); ctx.lineTo(boxX, boxY); ctx.lineTo(boxX, boxY + boxH);
  ctx.lineTo(boxX + boxW, boxY + boxH); ctx.stroke();
  /* piston */
  ctx.fillStyle = P.violet; ctx.fillRect(boxX + boxW - 6, boxY - 8, 14, boxH + 16);
  ctx.fillRect(boxX + boxW + 8, boxY + boxH / 2 - 6, 55, 12);
  ctx.fillStyle = P.blue;
  simGasParticles.forEach(function (p) {
    ctx.beginPath();
    ctx.arc(boxX + p.x * boxW, boxY + p.y * boxH, 6, 0, 7);
    ctx.fill();
  });
  ctx.fillStyle = P.ink; ctx.font = simFont(18, true); ctx.textAlign = 'left';
  ctx.fillText('V = ' + simFmt(v.V, 1) + ' L · T = ' + simFmt(v.T, 0) + ' K · n = ' + simFmt(v.n) + ' mol · P = ' + simFmt(v.P) + ' atm', boxX, 30);
  ctx.fillText('পিস্টন →', boxX + boxW - 10, boxY + boxH + 34);
}

/* ================= 3. Daniell cell ================= */
function simRenderCell(panel) {
  panel.innerHTML =
    '<div class="sim-card"><h3>তড়িৎরাসায়নিক কোষ: ড্যানিয়েল কোষ</h3>' +
    '<div class="sim-formula">Zn(s) | Zn<sup>2+</sup>(aq) || Cu<sup>2+</sup>(aq) | Cu(s) &nbsp;·&nbsp; E°<sub>কোষ</sub> = 0.34 − (−0.76) = +1.10 V</div>' +
    '<div class="sim-grid">' +
    '<div class="sim-control"><label for="simCellZn">[Zn<sup>2+</sup>] ঘনমাত্রা: <span class="sim-val" id="simCellZnVal"></span></label>' +
    '<input type="range" id="simCellZn" min="0.01" max="2" step="0.01" value="1" oninput="simCellUpdate()"></div>' +
    '<div class="sim-control"><label for="simCellCu">[Cu<sup>2+</sup>] ঘনমাত্রা: <span class="sim-val" id="simCellCuVal"></span></label>' +
    '<input type="range" id="simCellCu" min="0.01" max="2" step="0.01" value="1" oninput="simCellUpdate()"></div>' +
    '<div class="sim-control"><label for="simCellT">তাপমাত্রা: <span class="sim-val" id="simCellTVal"></span></label>' +
    '<input type="range" id="simCellT" min="273" max="373" step="1" value="298" oninput="simCellUpdate()"></div>' +
    '</div>' +
    '<canvas class="sim-canvas" id="simCellCanvas" width="720" height="480"></canvas>' +
    '<div class="sim-grid2">' +
    '<div class="sim-out"><small>কোষ বিভব E (নের্নস্ট)</small><div class="sim-big" id="simCellE">—</div></div>' +
    '<div class="sim-out"><small>Q = [Zn<sup>2+</sup>]/[Cu<sup>2+</sup>]</small><div class="sim-big" id="simCellQ">—</div></div>' +
    '<div class="sim-out"><small>ΔG = −nFE</small><div class="sim-big" id="simCellG">—</div></div>' +
    '</div>' +
    '<div class="sim-note" id="simCellNote"></div>' +
    '<p><b>অ্যানোডে (Zn, ঋণাত্মক):</b> Zn(s) → Zn<sup>2+</sup>(aq) + 2e<sup>−</sup> (জারণ; দণ্ডটি ক্ষয়ে যায়)<br>' +
    '<b>ক্যাথোডে (Cu, ধনাত্মক):</b> Cu<sup>2+</sup>(aq) + 2e<sup>−</sup> → Cu(s) (বিজারণ; দণ্ডে তামা জমে)<br>' +
    '<b>সামগ্রিক:</b> Zn(s) + Cu<sup>2+</sup>(aq) → Zn<sup>2+</sup>(aq) + Cu(s)</p>' +
    '<p>ইলেকট্রন বাইরের তার দিয়ে অ্যানোড (Zn) থেকে ক্যাথোডে (Cu) যায়। লবণ সেতু (KNO<sub>3</sub>) দুই দ্রবণের আধান নিরপেক্ষ রাখে: K<sup>+</sup> যায় ক্যাথোডের দিকে, NO<sub>3</sub><sup>−</sup> যায় অ্যানোডের দিকে — না হলে আধান জমে বিক্রিয়া থেমে যেত।</p>' +
    '<div class="sim-formula">নের্নস্ট সমীকরণ: E = E° − (RT/2F) ln Q &nbsp;·&nbsp; 25°C-এ E = 1.10 − (0.0592/2) log Q</div>' +
    '<p>চেষ্টা করুন: [Cu<sup>2+</sup>] কমালে Q বাড়ে, E কমে — কারণ বিক্রিয়ক কমে গেছে। [Zn<sup>2+</sup>] কমালে উল্টোটা হয়। দুটোই 1 mol/L হলে Q = 1, log Q = 0, তাই E = E° = 1.10 V।</p>' +
    '</div>';
  simCellUpdate();
}

function simCellUpdate() {
  var znEl = simEl('simCellZn'), cuEl = simEl('simCellCu'), tEl = simEl('simCellT');
  if (!znEl || !cuEl || !tEl) return;
  var zn = parseFloat(znEl.value), cu = parseFloat(cuEl.value), T = parseFloat(tEl.value);
  simEl('simCellZnVal').textContent = simFmt(zn) + ' mol/L';
  simEl('simCellCuVal').textContent = simFmt(cu) + ' mol/L';
  simEl('simCellTVal').textContent = simFmt(T, 0) + ' K (' + simFmt(T - 273.15, 0) + '°C)';
  var Q = zn / cu;
  var E = 1.10 - (8.314 * T / (2 * 96485)) * Math.log(Q);
  var dG = -2 * 96485 * E / 1000; /* kJ/mol */
  simEl('simCellE').textContent = simFmt(E, 3) + ' V';
  simEl('simCellQ').textContent = simFmt(Q, 3);
  simEl('simCellG').textContent = simFmt(dG, 1) + ' kJ/mol';
  simEl('simCellNote').innerHTML = E > 0
    ? 'E ধনাত্মক ও ΔG ঋণাত্মক — বিক্রিয়াটি <b>স্বতঃস্ফূর্ত</b>; কোষটি বিদ্যুৎ সরবরাহ করছে (গ্যালভানিক কোষ)।'
    : 'E ঋণাত্মক — এই দিকে বিক্রিয়া স্বতঃস্ফূর্ত নয়; উল্টো দিকে চলতে বাইরে থেকে বিদ্যুৎ দিতে হবে (তড়িৎবিশ্লেষণ)।';
  simCellDraw(E, zn, cu);
}

function simCellDraw(E, zn, cu) {
  /* Layout mirrors the personal site: deep navy panel, cream voltmeter,
     red e- flow arrow, gradient salt bridge, trapezoid beakers, captions. */
  var s = simCtx('simCellCanvas'); if (!s) return;
  var ctx = s.ctx, W = s.w, H = s.h;
  var P = simBg(ctx, W, H);
  ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  /* panel */
  ctx.fillStyle = P.dark ? '#141033' : '#eef2ff';
  ctx.beginPath();
  if (ctx.roundRect) ctx.roundRect(8, 8, W - 16, H - 16, 22); else ctx.rect(8, 8, W - 16, H - 16);
  ctx.fill();
  ctx.strokeStyle = P.dark ? '#45347e' : '#c9bdf0'; ctx.lineWidth = 2; ctx.stroke();
  var znX = 170, cuX = 550, top = 240, bottom = 398;
  /* solutions (trapezoid clip) */
  function beakerPath(cx) {
    ctx.beginPath();
    ctx.moveTo(cx - 98, top); ctx.lineTo(cx - 76, bottom);
    ctx.lineTo(cx + 76, bottom); ctx.lineTo(cx + 98, top);
  }
  [[znX, P.dark ? 'rgba(100,116,139,.55)' : 'rgba(148,163,184,.45)'],
   [cuX, 'rgba(37,99,235,' + simClamp(0.30 + cu * 0.30, 0.30, 0.75) + ')']].forEach(function (b) {
    ctx.save(); beakerPath(b[0]); ctx.clip();
    ctx.fillStyle = b[1]; ctx.fillRect(b[0] - 100, top + 42, 200, bottom - top);
    ctx.restore();
  });
  /* salt bridge: thick purple-pink gradient inverted U */
  var grad = ctx.createLinearGradient(255, 0, 465, 0);
  grad.addColorStop(0, '#7c3aed'); grad.addColorStop(0.55, '#c026d3'); grad.addColorStop(1, '#db2777');
  ctx.strokeStyle = grad; ctx.lineWidth = 30;
  ctx.beginPath();
  ctx.moveTo(258, 318); ctx.lineTo(258, 196); ctx.lineTo(462, 196); ctx.lineTo(462, 318);
  ctx.stroke();
  /* electrodes */
  ctx.fillStyle = P.dark ? '#9aa7bd' : '#94a3b8'; ctx.fillRect(znX - 17, 148, 34, 198);
  ctx.fillStyle = P.dark ? '#d97706' : '#b45309'; ctx.fillRect(cuX - 17, 148, 34, 198);
  ctx.strokeStyle = P.dark ? 'rgba(255,255,255,.35)' : 'rgba(30,41,59,.35)'; ctx.lineWidth = 1.6;
  ctx.strokeRect(znX - 17, 148, 34, 198); ctx.strokeRect(cuX - 17, 148, 34, 198);
  /* beakers outline */
  ctx.strokeStyle = P.dark ? '#e9e4ff' : '#475569'; ctx.lineWidth = 4;
  [znX, cuX].forEach(function (cx) { beakerPath(cx); ctx.stroke(); });
  /* wire */
  ctx.strokeStyle = P.dark ? '#ffffff' : '#1e293b'; ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(znX, 148); ctx.lineTo(znX, 80); ctx.lineTo(302, 80);
  ctx.moveTo(418, 80); ctx.lineTo(cuX, 80); ctx.lineTo(cuX, 148); ctx.stroke();
  /* voltmeter */
  ctx.fillStyle = '#fff7e0'; ctx.beginPath(); ctx.arc(360, 80, 57, 0, 7); ctx.fill();
  ctx.strokeStyle = '#d97706'; ctx.lineWidth = 4; ctx.stroke();
  ctx.fillStyle = '#92400e'; ctx.textAlign = 'center';
  ctx.font = simFont(26, true);
  ctx.fillText(simBn(simFmt(E, 2)) + ' V', 360, 82);
  ctx.font = simFont(16, true);
  ctx.fillText('ভোল্টমিটার', 360, 106);
  /* e- flow label + big arrow top-right */
  ctx.fillStyle = '#dc2626'; ctx.font = simFont(22, true); ctx.textAlign = 'left';
  ctx.fillText('e⁻ প্রবাহ', 478, 42);
  ctx.strokeStyle = '#dc2626'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(478, 58); ctx.lineTo(612, 58); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(640, 58); ctx.lineTo(610, 44); ctx.lineTo(610, 72); ctx.closePath();
  ctx.fillStyle = '#dc2626'; ctx.fill();
  /* electrode labels + signs */
  ctx.textAlign = 'center'; ctx.font = simFont(24, true);
  ctx.fillStyle = P.ink;
  ctx.fillText('Zn', znX, 138); ctx.fillText('Cu', cuX, 138);
  ctx.font = simFont(28, true);
  ctx.fillStyle = '#ef4444'; ctx.fillText('−', znX - 42, 168);
  ctx.fillStyle = P.dark ? '#4ade80' : '#166534'; ctx.fillText('+', cuX + 42, 168);
  /* salt bridge label pill */
  ctx.font = simFont(19, true);
  var bl = 'NO₃⁻ ← লবণ সেতু → K⁺';
  var bw = ctx.measureText(bl).width + 30;
  ctx.fillStyle = P.dark ? '#2e1065' : '#ede9fe';
  ctx.beginPath();
  if (ctx.roundRect) ctx.roundRect(360 - bw / 2, 158, bw, 34, 17); else ctx.rect(360 - bw / 2, 158, bw, 34);
  ctx.fill();
  ctx.strokeStyle = '#a855f7'; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = P.dark ? '#f0abfc' : '#5b21b6';
  ctx.fillText(bl, 360, 181);
  /* ion pills in solutions */
  function pill(cx, y, text, bg, fg) {
    ctx.font = simFont(19, true);
    var w = ctx.measureText(text).width + 28;
    ctx.fillStyle = bg; ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(cx - w / 2, y - 17, w, 34, 17); else ctx.rect(cx - w / 2, y - 17, w, 34);
    ctx.fill(); ctx.fillStyle = fg; ctx.fillText(text, cx, y + 7);
  }
  pill(znX, 322, 'Zn²⁺ ' + simBn(simFmt(zn)) + ' M', P.dark ? '#1e3a5f' : '#dbeafe', P.dark ? '#bae6fd' : '#1d4ed8');
  pill(cuX, 322, 'Cu²⁺ ' + simBn(simFmt(cu)) + ' M', P.dark ? '#1e3a5f' : '#dbeafe', P.dark ? '#bae6fd' : '#1d4ed8');
  /* captions */
  ctx.font = simFont(20, true);
  ctx.fillStyle = P.dark ? '#f9a8d4' : '#9d174d';
  ctx.fillText('অ্যানোড (−) • জারণ', znX, 428);
  ctx.fillStyle = P.dark ? '#6ee7b7' : '#047857';
  ctx.fillText('ক্যাথোড (+) • বিজারণ', cuX, 428);
  ctx.font = simFont(16, true);
  ctx.fillStyle = P.dark ? '#fbcfe8' : '#be185d';
  ctx.fillText('Zn ক্ষয়ে Zn²⁺ হয়ে দ্রবণে যাচ্ছে', znX, 454);
  ctx.fillStyle = P.dark ? '#a7f3d0' : '#065f46';
  ctx.fillText('Cu²⁺ ধাতু হয়ে পাতে জমছে', cuX, 454);
}

/* ================= shared 3D-lite drawing ================= */
var simAtomStyle = {
  H: ['#f8fafc', 13, '#334155'], C: ['#334155', 21, '#ffffff'],
  O: ['#dc2626', 21, '#ffffff'], N: ['#2563eb', 21, '#ffffff'],
  F: ['#65a30d', 20, '#ffffff'], Cl: ['#16a34a', 24, '#ffffff'],
  B: ['#f9a8d4', 20, '#831843'], P: ['#f97316', 24, '#ffffff'],
  S: ['#eab308', 24, '#713f12'], Na: ['#9333ea', 25, '#ffffff'],
  X: ['#0d9488', 21, '#ffffff'], A: ['#7c3aed', 24, '#ffffff']
};
function simStyleOf(el) { return simAtomStyle[el] || ['#7c3aed', 22, '#ffffff']; }

function simProject(p, rot, cx, cy, scale) {
  var cyv = Math.cos(rot.ry), syv = Math.sin(rot.ry);
  var cxv = Math.cos(rot.rx), sxv = Math.sin(rot.rx);
  var x1 = p[0] * cyv + p[2] * syv;
  var z1 = -p[0] * syv + p[2] * cyv;
  var y1 = p[1] * cxv - z1 * sxv;
  var z2 = p[1] * sxv + z1 * cxv;
  var f = 9 / (9 + z2); /* mild perspective; larger z2 = farther */
  return { x: cx + x1 * scale * f, y: cy - y1 * scale * f, z: z2, f: f };
}

/* atoms: [[element,x,y,z],...]  bonds: [[i,j,order],...] order 0 = dashed (ionic)
   opts: atomScale, centralIndex, labels,
         loneDirs [[x,y,z]...] (from origin) or lonePairs [{c:[x,y,z],d:[x,y,z]}],
         angle {c:i, a:j, b:k, label:'104.5\u00b0'} bond-angle arc,
         aromatic [i,j,...] ring indices -> inner delocalisation circle. */
function simDraw3D(canvasId, atoms, bonds, rot, opts) {
  opts = opts || {};
  var s = simCtx(canvasId); if (!s) return;
  var ctx = s.ctx, W = s.w, H = s.h;
  var P = simBg(ctx, W, H);
  var maxR = 0.001;
  atoms.forEach(function (a) {
    maxR = Math.max(maxR, Math.sqrt(a[1] * a[1] + a[2] * a[2] + a[3] * a[3]));
  });
  var lonePairs = (opts.lonePairs || []).slice();
  (opts.loneDirs || []).forEach(function (d) { lonePairs.push({ c: [0, 0, 0], d: d }); });
  lonePairs.forEach(function (lp) {
    var p = [lp.c[0] + lp.d[0] * 1.25, lp.c[1] + lp.d[1] * 1.25, lp.c[2] + lp.d[2] * 1.25];
    maxR = Math.max(maxR, Math.sqrt(p[0] * p[0] + p[1] * p[1] + p[2] * p[2]));
  });
  var atomScale = opts.atomScale || 1;
  var baseScale = Math.min(W, H) * 0.40 / maxR;
  var raw = atoms.map(function (a) { return simProject([a[1], a[2], a[3]], rot, 0, 0, baseScale); });
  var rawLone = lonePairs.map(function (lp) {
    return simProject([lp.c[0] + lp.d[0] * 1.25, lp.c[1] + lp.d[1] * 1.25, lp.c[2] + lp.d[2] * 1.25], rot, 0, 0, baseScale);
  });
  /* Fit the projected bounds (incl. atom radii) into the canvas and centre
     them, so the molecule fills the viewer instead of sitting small/off-centre
     in a huge empty canvas. */
  var minX = 1e9, maxX = -1e9, minY = 1e9, maxY = -1e9;
  raw.forEach(function (pt, i) {
    var r = simStyleOf(atoms[i][0])[1] * atomScale * pt.f * (opts.centralIndex === i ? 1.25 : 1);
    minX = Math.min(minX, pt.x - r); maxX = Math.max(maxX, pt.x + r);
    minY = Math.min(minY, pt.y - r); maxY = Math.max(maxY, pt.y + r);
  });
  rawLone.forEach(function (pt) {
    minX = Math.min(minX, pt.x - 24); maxX = Math.max(maxX, pt.x + 24);
    minY = Math.min(minY, pt.y - 24); maxY = Math.max(maxY, pt.y + 24);
  });
  var fit = Math.min((W - 44) / Math.max(1, maxX - minX), (H - 44) / Math.max(1, maxY - minY));
  fit = simClamp(fit, 0.55, 1.85);
  var offX = W / 2 - (minX + maxX) / 2 * fit;
  var offY = H / 2 - (minY + maxY) / 2 * fit;
  function place(pt) { return { x: pt.x * fit + offX, y: pt.y * fit + offY, z: pt.z, f: pt.f }; }
  var pts = raw.map(place);
  var lonePts = rawLone.map(place);
  var radScale = Math.min(fit, 1.45); /* atoms grow with the fit, but not absurdly */
  /* bonds, far first */
  var sortedBonds = bonds.slice().sort(function (b1, b2) {
    return (pts[b2[0]].z + pts[b2[1]].z) - (pts[b1[0]].z + pts[b1[1]].z);
  });
  sortedBonds.forEach(function (b) {
    var p = pts[b[0]], q = pts[b[1]], order = b[2] || 1;
    var dx = q.x - p.x, dy = q.y - p.y;
    var len = Math.sqrt(dx * dx + dy * dy) || 1;
    var nx = -dy / len, ny = dx / len;
    ctx.strokeStyle = order === 0 ? '#c084fc' : (P.dark ? '#cbd5e1' : '#64748b');
    ctx.lineWidth = (order === 0 ? 3 : 6) * Math.min(radScale, 1.3);
    ctx.setLineDash(order === 0 ? [7, 7] : []);
    var off = 5.5 * Math.min(radScale, 1.3);
    var offsets = order === 2 ? [-off, off] : order === 3 ? [-off * 1.4, 0, off * 1.4] : [0];
    offsets.forEach(function (o) {
      ctx.beginPath();
      ctx.moveTo(p.x + nx * o, p.y + ny * o);
      ctx.lineTo(q.x + nx * o, q.y + ny * o);
      ctx.stroke();
    });
    ctx.setLineDash([]);
  });
  /* aromatic ring: inner circle for the delocalised pi electrons */
  if (opts.aromatic && opts.aromatic.length > 2) {
    var cen = { x: 0, y: 0 };
    opts.aromatic.forEach(function (i) { cen.x += pts[i].x; cen.y += pts[i].y; });
    cen.x /= opts.aromatic.length; cen.y /= opts.aromatic.length;
    ctx.beginPath();
    opts.aromatic.forEach(function (i, k) {
      var X = cen.x + (pts[i].x - cen.x) * 0.58;
      var Y = cen.y + (pts[i].y - cen.y) * 0.58;
      if (k === 0) ctx.moveTo(X, Y); else ctx.lineTo(X, Y);
    });
    ctx.closePath();
    ctx.strokeStyle = '#7c3aed'; ctx.lineWidth = 4 * Math.min(radScale, 1.3); ctx.stroke();
  }
  /* bond-angle arc between the two bonds at the centre atom */
  if (opts.angle && pts[opts.angle.c] && pts[opts.angle.a] && pts[opts.angle.b]) {
    var C = pts[opts.angle.c], A = pts[opts.angle.a], B = pts[opts.angle.b];
    var a1 = Math.atan2(A.y - C.y, A.x - C.x), a2 = Math.atan2(B.y - C.y, B.x - C.x);
    var diff = a2 - a1;
    while (diff > Math.PI) diff -= 2 * Math.PI;
    while (diff < -Math.PI) diff += 2 * Math.PI;
    if (Math.abs(diff) > 0.12 && Math.abs(diff) < Math.PI - 0.12) {
      var arcR = 52 * Math.min(radScale, 1.35);
      ctx.beginPath();
      ctx.arc(C.x, C.y, arcR, a1, a1 + diff, diff < 0);
      ctx.strokeStyle = '#db2777'; ctx.lineWidth = 3.5; ctx.stroke();
      var mid = a1 + diff / 2;
      var lx = C.x + Math.cos(mid) * (arcR + 30), ly = C.y + Math.sin(mid) * (arcR + 30);
      lx = simClamp(lx, 44, W - 44); ly = simClamp(ly, 20, H - 12);
      ctx.font = simFont(19, true); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      var tw = ctx.measureText(opts.angle.label).width + 18;
      ctx.fillStyle = P.pill;
      ctx.beginPath();
      if (ctx.roundRect) ctx.roundRect(lx - tw / 2, ly - 15, tw, 30, 15);
      else ctx.rect(lx - tw / 2, ly - 15, tw, 30);
      ctx.fill();
      ctx.strokeStyle = '#f9a8d4'; ctx.lineWidth = 1.5; ctx.stroke();
      ctx.fillStyle = P.dark ? '#f9a8d4' : '#9d174d'; ctx.fillText(opts.angle.label, lx, ly + 1);
      ctx.textBaseline = 'alphabetic';
    }
  }
  /* lone pairs: amber lobe with two electron dots */
  lonePts.forEach(function (p) {
    var r = 19 * p.f * Math.min(radScale, 1.3);
    ctx.fillStyle = 'rgba(250,204,21,.72)';
    ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, 7); ctx.fill();
    ctx.strokeStyle = '#d97706'; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = '#92400e';
    ctx.beginPath(); ctx.arc(p.x - r * 0.32, p.y, 3.8, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(p.x + r * 0.32, p.y, 3.8, 0, 7); ctx.fill();
  });
  /* atoms, far first */
  var orderIdx = atoms.map(function (_, i) { return i; })
    .sort(function (i, j) { return pts[j].z - pts[i].z; });
  orderIdx.forEach(function (i) {
    var st = simStyleOf(atoms[i][0]);
    if (P.dark && atoms[i][0] === 'C') st = ['#94a3b8', st[1], '#0f172a'];
    var r = st[1] * atomScale * pts[i].f * radScale * (opts.centralIndex === i ? 1.25 : 1);
    ctx.fillStyle = st[0];
    ctx.beginPath(); ctx.arc(pts[i].x, pts[i].y, r, 0, 7); ctx.fill();
    ctx.strokeStyle = P.dark ? 'rgba(255,255,255,.8)' : 'rgba(30,41,59,.55)'; ctx.lineWidth = 1.6; ctx.stroke();
    if (opts.labels !== false && r >= 11) {
      ctx.fillStyle = st[2];
      ctx.font = simFont(Math.max(12, Math.min(21, r * 0.85)), true);
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(atoms[i][0], pts[i].x, pts[i].y + 1);
      ctx.textBaseline = 'alphabetic';
    }
  });
}

function simAttachDrag(canvasId, rot, redraw) {
  var c = simEl(canvasId);
  if (!c) return;
  simDragHandlers[canvasId] = { rot: rot, redraw: redraw, dragging: false, lx: 0, ly: 0 };
  c.addEventListener('pointerdown', function (e) {
    var h = simDragHandlers[canvasId]; if (!h) return;
    h.dragging = true; h.lx = e.clientX; h.ly = e.clientY;
    try { c.setPointerCapture(e.pointerId); } catch (err) {}
    e.preventDefault();
  });
  c.addEventListener('pointermove', function (e) {
    var h = simDragHandlers[canvasId];
    if (!h || !h.dragging) return;
    h.rot.ry += (e.clientX - h.lx) * 0.012;
    h.rot.rx = simClamp(h.rot.rx + (e.clientY - h.ly) * 0.012, -1.5, 1.5);
    h.lx = e.clientX; h.ly = e.clientY;
    h.redraw();
  });
  ['pointerup', 'pointercancel'].forEach(function (ev) {
    c.addEventListener(ev, function () {
      var h = simDragHandlers[canvasId];
      if (h) h.dragging = false;
    });
  });
}
function simRotate(target, drx, dry) {
  var rot = target === 'mol' ? simState.molRot
    : target === 'vsepr' ? simState.vseprRot : simState.crystalRot;
  if (drx === 0 && dry === 0) { rot.rx = -0.35; rot.ry = 0.55; }
  else { rot.rx = simClamp(rot.rx + drx, -1.5, 1.5); rot.ry += dry; }
  if (target === 'mol') simMolDraw();
  else if (target === 'vsepr') simVseprUpdate();
  else simCrystalDraw();
}
function simRotateBtns(target) {
  return '<div class="sim-btns">' +
    '<button type="button" class="sim-off" onclick="simRotate(\'' + target + '\',0,-0.4)">⟲ বাঁয়ে ঘোরান</button>' +
    '<button type="button" class="sim-off" onclick="simRotate(\'' + target + '\',0,0.4)">⟳ ডানে ঘোরান</button>' +
    '<button type="button" class="sim-off" onclick="simRotate(\'' + target + '\',-0.35,0)">↑ ওপরে</button>' +
    '<button type="button" class="sim-off" onclick="simRotate(\'' + target + '\',0.35,0)">↓ নিচে</button>' +
    '<button type="button" class="sim-off" onclick="simRotate(\'' + target + '\',0,0)">রিসেট</button></div>';
}

/* ================= 4. Molecule lab ================= */
/* atoms: [element, x, y, z] (approx. geometry), bonds: [i, j, order] */
var simMolecules = [
  { f: 'H₂O', name: 'পানি', shape: 'বাঁকানো (bent)', angle: '104.5°', hyb: 'sp³', polar: 'পোলার',
    note: 'O-এর 2টি নিঃসঙ্গ জোড় (lone pair) বন্ধন জোড়গুলোকে ঠেলে কোণ 109.5° থেকে কমিয়ে 104.5° করে। পোলার বলেই পানি ভালো দ্রাবক ও হাইড্রোজেন বন্ধন গড়ে।',
    atoms: [['O',0,0,0],['H',-0.76,-0.59,0],['H',0.76,-0.59,0]], bonds: [[0,1,1],[0,2,1]],
    lonePairs: [{c:[0,0,0],d:[0,0.61,0.79]},{c:[0,0,0],d:[0,0.61,-0.79]}], arc: {c:0,a:1,b:2,label:'104.5°'} },
  { f: 'CO₂', name: 'কার্বন ডাই-অক্সাইড', shape: 'সরলরৈখিক (linear)', angle: '180°', hyb: 'sp (C)', polar: 'অপোলার (সামগ্রিক)',
    note: 'প্রতিটি C=O বন্ধন পোলার, কিন্তু দুটি ডাইপোল ঠিক বিপরীত দিকে থাকায় পরস্পরকে বাতিল করে — তাই অণুটি অপোলার।',
    atoms: [['C',0,0,0],['O',-1.16,0,0],['O',1.16,0,0]], bonds: [[0,1,2],[0,2,2]] },
  { f: 'CH₄', name: 'মিথেন', shape: 'চতুস্তলকীয় (tetrahedral)', angle: '109.5°', hyb: 'sp³ (C)', polar: 'অপোলার',
    note: '4টি বন্ধন জোড় যতটা সম্ভব দূরে থাকতে চায় — চতুস্তলকের চার কোণই সেই ব্যবস্থা।',
    atoms: [['C',0,0,0],['H',0.63,0.63,0.63],['H',0.63,-0.63,-0.63],['H',-0.63,0.63,-0.63],['H',-0.63,-0.63,0.63]],
    bonds: [[0,1,1],[0,2,1],[0,3,1],[0,4,1]], arc: {c:0,a:1,b:2,label:'109.5°'} },
  { f: 'NH₃', name: 'অ্যামোনিয়া', shape: 'ত্রিকোণীয় পিরামিড (trigonal pyramidal)', angle: '107°', hyb: 'sp³ (N)', polar: 'পোলার',
    note: 'N-এর 1টি নিঃসঙ্গ জোড় বন্ধনগুলোকে নিচে ঠেলে দেয়, তাই আকৃতি পিরামিডের মতো ও কোণ 109.5°-এর কম।',
    atoms: [['N',0,0.2,0],['H',0.93,-0.17,0],['H',-0.46,-0.17,0.8],['H',-0.46,-0.17,-0.8]],
    bonds: [[0,1,1],[0,2,1],[0,3,1]], lonePairs: [{c:[0,0.2,0],d:[0,1,0]}], arc: {c:0,a:1,b:2,label:'107°'} },
  { f: 'BF₃', name: 'বোরন ট্রাইফ্লুরাইড', shape: 'সমতল ত্রিকোণীয় (trigonal planar)', angle: '120°', hyb: 'sp² (B)', polar: 'অপোলার (সামগ্রিক)',
    note: 'B-এর অষ্টক অপূর্ণ (মাত্র 6টি ইলেকট্রন), তাই BF₃ ইলেকট্রন জোড় গ্রহণ করে — লুইস অম্ল।',
    atoms: [['B',0,0,0],['F',0,1.3,0],['F',-1.13,-0.65,0],['F',1.13,-0.65,0]],
    bonds: [[0,1,1],[0,2,1],[0,3,1]], arc: {c:0,a:1,b:2,label:'120°'} },
  { f: 'PCl₅', name: 'ফসফরাস পেন্টাক্লোরাইড', shape: 'ত্রিকোণীয় দ্বি-পিরামিড (trigonal bipyramidal)', angle: '120° (বিষুবীয়), 90° (অক্ষীয়)', hyb: 'sp³d (P)', polar: 'অপোলার (সামগ্রিক)',
    note: 'P অষ্টক প্রসারিত করে 10টি ইলেকট্রন রাখে। অক্ষীয় বন্ধন বিষুবীয় বন্ধনের চেয়ে লম্বা ও দুর্বল।',
    atoms: [['P',0,0,0],['Cl',0,1.65,0],['Cl',0,-1.65,0],['Cl',1.5,0,0],['Cl',-0.75,0,1.3],['Cl',-0.75,0,-1.3]],
    bonds: [[0,1,1],[0,2,1],[0,3,1],[0,4,1],[0,5,1]] },
  { f: 'SF₆', name: 'সালফার হেক্সাফ্লুরাইড', shape: 'অষ্টতলকীয় (octahedral)', angle: '90°', hyb: 'sp³d² (S)', polar: 'অপোলার (সামগ্রিক)',
    note: 'অত্যন্ত সুষম ও নিষ্ক্রিয় গ্যাস; S-এর চারপাশে 12টি ইলেকট্রন।',
    atoms: [['S',0,0,0],['F',1.56,0,0],['F',-1.56,0,0],['F',0,1.56,0],['F',0,-1.56,0],['F',0,0,1.56],['F',0,0,-1.56]],
    bonds: [[0,1,1],[0,2,1],[0,3,1],[0,4,1],[0,5,1],[0,6,1]] },
  { f: 'SO₂', name: 'সালফার ডাই-অক্সাইড', shape: 'বাঁকানো (bent)', angle: '119°', hyb: 'sp² (S)', polar: 'পোলার',
    note: 'S-এর নিঃসঙ্গ জোড়ের কারণে CO₂-এর মতো সরলরৈখিক না হয়ে বাঁকানো; অনুরণন (resonance) থাকে।',
    atoms: [['S',0,0,0],['O',-1.24,-0.72,0],['O',1.24,-0.72,0]], bonds: [[0,1,2],[0,2,2]],
    lonePairs: [{c:[0,0,0],d:[0,1,0]}], arc: {c:0,a:1,b:2,label:'119°'} },
  { f: 'H₂S', name: 'হাইড্রোজেন সালফাইড', shape: 'বাঁকানো (bent)', angle: '92.1°', hyb: 'প্রায় খাঁটি p অরবিটাল (sp³-এর কাছাকাছি)', polar: 'পোলার (দুর্বল)',
    note: 'পানির (104.5°) তুলনায় কোণ অনেক ছোট — বড় S পরমাণুতে সংকরায়ণ কম, বন্ধন প্রায় লম্ব p অরবিটাল দিয়ে হয়।',
    atoms: [['S',0,0,0],['H',-0.96,-0.93,0],['H',0.96,-0.93,0]], bonds: [[0,1,1],[0,2,1]],
    lonePairs: [{c:[0,0,0],d:[0,0.61,0.79]},{c:[0,0,0],d:[0,0.61,-0.79]}], arc: {c:0,a:1,b:2,label:'92.1°'} },
  { f: 'C₂H₄', name: 'ইথিন (ইথিলিন)', shape: 'সমতল (planar); প্রতিটি C-এর চারপাশে ত্রিকোণীয়', angle: 'প্রায় 120° (H–C–H 117°)', hyb: 'sp² (C)', polar: 'অপোলার',
    note: 'C=C দ্বিবন্ধন = 1টি σ + 1টি π বন্ধন। π বন্ধনের কারণে দ্বিবন্ধন ঘিরে ঘূর্ণন হয় না, সব পরমাণু এক সমতলে থাকে।',
    atoms: [['C',-0.67,0,0],['C',0.67,0,0],['H',-1.24,0.93,0],['H',-1.24,-0.93,0],['H',1.24,0.93,0],['H',1.24,-0.93,0]],
    bonds: [[0,1,2],[0,2,1],[0,3,1],[1,4,1],[1,5,1]] },
  { f: 'C₂H₂', name: 'ইথাইন (অ্যাসিটিলিন)', shape: 'সরলরৈখিক (linear)', angle: '180°', hyb: 'sp (C)', polar: 'অপোলার',
    note: 'C≡C ত্রিবন্ধন = 1টি σ + 2টি π বন্ধন।',
    atoms: [['C',-0.6,0,0],['C',0.6,0,0],['H',-1.66,0,0],['H',1.66,0,0]],
    bonds: [[0,1,3],[0,2,1],[1,3,1]] },
  { f: 'HCl', name: 'হাইড্রোজেন ক্লোরাইড', shape: 'সরলরৈখিক (দ্বি-পরমাণুক)', angle: '—', hyb: 'H 1s – Cl 3p অধিক্রমণ', polar: 'পোলার',
    note: 'Cl অনেক বেশি তড়িৎঋণাত্মক, তাই ইলেকট্রন জোড় Cl-এর দিকে সরে থাকে (Hδ+–Clδ−)।',
    atoms: [['H',-0.64,0,0],['Cl',0.64,0,0]], bonds: [[0,1,1]] },
  { f: 'NaCl', name: 'সোডিয়াম ক্লোরাইড (আয়নিক)', shape: 'কোনো আলাদা অণু নেই — ঘনক জালি (cubic lattice)', angle: '90° (জালিতে)', hyb: 'প্রযোজ্য নয় (আয়নিক বন্ধন)', polar: 'আয়নিক যৌগ',
    note: 'কঠিন NaCl-এ Na⁺ ও Cl⁻ পর্যায়ক্রমে সাজানো থাকে (ছবিতে ছোট্ট অংশ, ড্যাশ = তড়িৎ আকর্ষণ)। প্রতিটি আয়ন 6টি বিপরীত আয়ন দিয়ে ঘেরা — বিস্তারিত "স্ফটিক গঠন" ট্যাবে।',
    atoms: [['Na',-0.8,-0.8,-0.8],['Cl',0.8,-0.8,-0.8],['Cl',-0.8,0.8,-0.8],['Na',0.8,0.8,-0.8],
            ['Cl',-0.8,-0.8,0.8],['Na',0.8,-0.8,0.8],['Na',-0.8,0.8,0.8],['Cl',0.8,0.8,0.8]],
    bonds: [[0,1,0],[0,2,0],[0,4,0],[1,3,0],[1,5,0],[2,3,0],[2,6,0],[3,7,0],[4,5,0],[4,6,0],[5,7,0],[6,7,0]] },
  { f: 'C₆H₆', name: 'বেনজিন', shape: 'সমতল ষড়ভুজ (planar hexagon)', angle: '120°', hyb: 'sp² (প্রতিটি C)', polar: 'অপোলার',
    note: 'সব C–C বন্ধন সমান দৈর্ঘ্যের (1.39 Å) — ছবির একক/দ্বিবন্ধন শুধু একটি অনুরণন কাঠামো; আসলে 6টি π ইলেকট্রন পুরো বলয়ে ছড়ানো (অ্যারোমেটিক)।',
    atoms: [['C',1.4,0,0],['C',0.7,1.21,0],['C',-0.7,1.21,0],['C',-1.4,0,0],['C',-0.7,-1.21,0],['C',0.7,-1.21,0],
            ['H',2.48,0,0],['H',1.24,2.15,0],['H',-1.24,2.15,0],['H',-2.48,0,0],['H',-1.24,-2.15,0],['H',1.24,-2.15,0]],
    bonds: [[0,1,2],[1,2,1],[2,3,2],[3,4,1],[4,5,2],[5,0,1],[0,6,1],[1,7,1],[2,8,1],[3,9,1],[4,10,1],[5,11,1]],
    aromatic: [0,1,2,3,4,5], arc: {c:0,a:1,b:5,label:'120°'} },
  { f: 'C₂H₅OH', name: 'ইথানল', shape: 'C-এর চারপাশে চতুস্তলকীয়, O-এর চারপাশে বাঁকানো', angle: 'প্রায় 109.5° (C–O–H 108.9°)', hyb: 'sp³ (C ও O)', polar: 'পোলার (–OH অংশ)',
    note: '–OH দল হাইড্রোজেন বন্ধন গড়ে, তাই ইথানল পানিতে মেশে; CH₃CH₂– অংশটি অপোলার।',
    atoms: [['C',-1.2,0,0],['C',0.1,0.35,0],['O',1.05,-0.45,0],['H',1.8,-0.02,0.3],
            ['H',-1.6,0.85,0.35],['H',-1.6,-0.55,0.75],['H',-1.75,-0.25,-0.8],
            ['H',0.0,1.15,0.55],['H',0.05,0.55,-0.95]],
    bonds: [[0,1,1],[1,2,1],[2,3,1],[0,4,1],[0,5,1],[0,6,1],[1,7,1],[1,8,1]],
    lonePairs: [{c:[1.05,-0.45,0],d:[0.55,-0.55,0.62]},{c:[1.05,-0.45,0],d:[0.55,-0.55,-0.62]}], arc: {c:2,a:1,b:3,label:'108.9°'} },
  { f: 'C₆H₁₂O₆', name: 'গ্লুকোজ (সরলীকৃত ছবি)', shape: 'পাইরানোস বলয় (আসলে chair আকৃতি)', angle: 'প্রায় 109.5° (প্রতিটি C)', hyb: 'sp³ (প্রতিটি C)', polar: 'খুব পোলার',
    note: 'ছবিটি সরলীকৃত: বলয়ের 5টি C + 1টি O এবং –OH দলগুলোর O দেখানো হয়েছে, বেশিরভাগ H বাদ। অনেক –OH থাকায় প্রচুর হাইড্রোজেন বন্ধন হয় — তাই গ্লুকোজ পানিতে সহজে দ্রবীভূত হয়।',
    atoms: [['C',1.45,0,0],['C',0.73,1.26,0],['C',-0.73,1.26,0],['C',-1.45,0,0],['C',-0.73,-1.26,0],['O',0.73,-1.26,0],
            ['O',2.45,0.55,0.3],['O',1.25,2.2,-0.3],['O',-1.25,2.2,0.3],['O',-2.45,0.55,-0.3],
            ['C',-1.35,-2.35,0.35],['O',-2.3,-2.9,-0.2]],
    bonds: [[0,1,1],[1,2,1],[2,3,1],[3,4,1],[4,5,1],[5,0,1],[0,6,1],[1,7,1],[2,8,1],[3,9,1],[4,10,1],[10,11,1]] }
];

function simRenderMol(panel) {
  var options = simMolecules.map(function (m, i) {
    return '<option value="' + i + '"' + (i === simState.molIdx ? ' selected' : '') + '>' +
      simEsc(m.f + ' — ' + m.name) + '</option>';
  }).join('');
  panel.innerHTML =
    '<div class="sim-card"><h3>অণু ল্যাব: বল-ও-দণ্ড মডেল</h3>' +
    '<div class="sim-control"><label for="simMolSelect">অণু বেছে নিন</label>' +
    '<select id="simMolSelect" onchange="simMolSelect()">' + options + '</select></div>' +
    '<canvas class="sim-canvas sim-drag sim-mol-canvas" id="simMolCanvas" width="720" height="420"></canvas>' +
    '<p class="sim-hint">ছবিটা টেনে (drag) ঘোরান, অথবা বোতাম ব্যবহার করুন। হলুদ ফোঁটা = নিঃসঙ্গ জোড় (lone pair), গোলাপি চাপ = বন্ধন কোণ।</p>' +
    simRotateBtns('mol') +
    '<div id="simMolInfo"></div></div>' +
    '<div class="sim-card"><h3>VSEPR আকৃতি নির্মাতা</h3>' +
    '<p>কেন্দ্রীয় পরমাণুর বন্ধন জোড় ও নিঃসঙ্গ জোড়ের সংখ্যা দিন — আকৃতি, কোণ ও সংকরায়ণ অনুমান করা হবে। হলুদ ফোঁটা = নিঃসঙ্গ জোড়।</p>' +
    '<div class="sim-grid">' +
    '<div class="sim-control"><label for="simVseprCentral">কেন্দ্রীয় পরমাণু (যেমন C, N, S)</label>' +
    '<input type="text" id="simVseprCentral" value="C" maxlength="3" oninput="simVseprUpdate()"></div>' +
    '<div class="sim-control"><label for="simVseprTerminal">প্রান্তীয় পরমাণু (যেমন H, F, Cl)</label>' +
    '<input type="text" id="simVseprTerminal" value="H" maxlength="3" oninput="simVseprUpdate()"></div>' +
    '<div class="sim-control"><label for="simVseprBonded">বন্ধনযুক্ত পরমাণুর সংখ্যা: <span class="sim-val" id="simVseprBondedVal"></span></label>' +
    '<input type="range" id="simVseprBonded" min="2" max="6" step="1" value="4" oninput="simVseprUpdate()"></div>' +
    '<div class="sim-control"><label for="simVseprLone">নিঃসঙ্গ জোড়ের সংখ্যা: <span class="sim-val" id="simVseprLoneVal"></span></label>' +
    '<input type="range" id="simVseprLone" min="0" max="3" step="1" value="0" oninput="simVseprUpdate()"></div>' +
    '</div>' +
    '<canvas class="sim-canvas sim-drag sim-mol-canvas" id="simVseprCanvas" width="720" height="400"></canvas>' +
    simRotateBtns('vsepr') +
    '<div id="simVseprInfo"></div>' +
    '<div class="sim-note"><b>VSEPR মূল কথা:</b> ইলেকট্রন জোড়গুলো পরস্পরকে বিকর্ষণ করে যত দূরে সম্ভব থাকে। বিকর্ষণের ক্রম: নিঃসঙ্গ–নিঃসঙ্গ &gt; নিঃসঙ্গ–বন্ধন &gt; বন্ধন–বন্ধন — তাই নিঃসঙ্গ জোড় থাকলে বন্ধন কোণ আদর্শ মানের চেয়ে কমে (যেমন CH₄ 109.5° → NH₃ 107° → H₂O 104.5°)।</div>' +
    '</div>';
  simAttachDrag('simMolCanvas', simState.molRot, simMolDraw);
  simAttachDrag('simVseprCanvas', simState.vseprRot, simVseprUpdate);
  simMolDraw();
  simVseprUpdate();
}

function simMolSelect() {
  var sel = simEl('simMolSelect');
  if (!sel) return;
  simState.molIdx = simClamp(parseInt(sel.value, 10) || 0, 0, simMolecules.length - 1);
  simMolDraw();
}

function simMolDraw() {
  var m = simMolecules[simState.molIdx];
  if (!m || !simEl('simMolCanvas')) return;
  simDraw3D('simMolCanvas', m.atoms, m.bonds, simState.molRot,
    { atomScale: m.atoms.length > 10 ? 0.8 : 1, lonePairs: m.lonePairs,
      angle: m.arc, aromatic: m.aromatic });
  var info = simEl('simMolInfo');
  if (info) {
    info.innerHTML = '<h3>' + simFormula(simEsc(m.f)) + ' — ' + simEsc(m.name) + '</h3>' +
      '<table class="sim-facts">' +
      '<tr><th>আকৃতি</th><td>' + simFormula(simEsc(m.shape)) + '</td></tr>' +
      '<tr><th>বন্ধন কোণ</th><td>' + simFormula(simEsc(m.angle)) + '</td></tr>' +
      '<tr><th>সংকরায়ণ</th><td>' + simFormula(simEsc(m.hyb)) + '</td></tr>' +
      '<tr><th>পোলারিটি</th><td>' + simFormula(simEsc(m.polar)) + '</td></tr></table>' +
      '<div class="sim-note">' + simFormula(simEsc(m.note)) + '</div>';
  }
}

/* --- VSEPR --- */
function simVseprInfo(bonded, lone) {
  var tetra = [[0.58,0.58,0.58],[0.58,-0.58,-0.58],[-0.58,0.58,-0.58],[-0.58,-0.58,0.58]];
  var table = {
    '2,0': { shape: 'সরলরৈখিক (linear)', angle: '180°', hyb: 'sp', eg: 'সরলরৈখিক',
      dirs: [[-1,0,0],[1,0,0]], loneDirs: [], ex: 'CO₂, BeCl₂, C₂H₂' },
    '2,1': { shape: 'বাঁকানো (bent)', angle: 'প্রায় 120°-এর কম (যেমন SO₂ 119°)', hyb: 'sp²', eg: 'সমতল ত্রিকোণীয়',
      dirs: [[-0.87,-0.5,0],[0.87,-0.5,0]], loneDirs: [[0,1,0]], ex: 'SO₂, O₃' },
    '2,2': { shape: 'বাঁকানো (bent)', angle: 'প্রায় 104.5° (H₂O)', hyb: 'sp³', eg: 'চতুস্তলকীয়',
      dirs: [[-0.79,-0.61,0],[0.79,-0.61,0]], loneDirs: [[0,0.61,0.79],[0,0.61,-0.79]], ex: 'H₂O, H₂S' },
    '2,3': { shape: 'সরলরৈখিক (linear)', angle: '180°', hyb: 'sp³d', eg: 'ত্রিকোণীয় দ্বি-পিরামিড',
      dirs: [[0,1,0],[0,-1,0]], loneDirs: [[1,0,0],[-0.5,0,0.87],[-0.5,0,-0.87]], ex: 'XeF₂, I₃⁻' },
    '3,0': { shape: 'সমতল ত্রিকোণীয় (trigonal planar)', angle: '120°', hyb: 'sp²', eg: 'সমতল ত্রিকোণীয়',
      dirs: [[0,1,0],[-0.87,-0.5,0],[0.87,-0.5,0]], loneDirs: [], ex: 'BF₃, BCl₃, CO₃²⁻' },
    '3,1': { shape: 'ত্রিকোণীয় পিরামিড (trigonal pyramidal)', angle: 'প্রায় 107° (NH₃)', hyb: 'sp³', eg: 'চতুস্তলকীয়',
      dirs: [[0.93,-0.37,0],[-0.46,-0.37,0.8],[-0.46,-0.37,-0.8]], loneDirs: [[0,1,0]], ex: 'NH₃, PCl₃' },
    '3,2': { shape: 'T-আকৃতি (T-shaped)', angle: 'প্রায় 90°', hyb: 'sp³d', eg: 'ত্রিকোণীয় দ্বি-পিরামিড',
      dirs: [[0,1,0],[0,-1,0],[1,0,0]], loneDirs: [[-0.5,0,0.87],[-0.5,0,-0.87]], ex: 'ClF₃' },
    '4,0': { shape: 'চতুস্তলকীয় (tetrahedral)', angle: '109.5°', hyb: 'sp³', eg: 'চতুস্তলকীয়',
      dirs: tetra, loneDirs: [], ex: 'CH₄, NH₄⁺, SO₄²⁻' },
    '4,1': { shape: 'ঢেঁকি/করাত-ঘোড়া (seesaw)', angle: 'প্রায় 120° ও 90°-এর কম', hyb: 'sp³d', eg: 'ত্রিকোণীয় দ্বি-পিরামিড',
      dirs: [[0,1,0],[0,-1,0],[0.87,0,-0.5],[-0.87,0,-0.5]], loneDirs: [[0,0,1]], ex: 'SF₄' },
    '4,2': { shape: 'সমতল বর্গাকার (square planar)', angle: '90°', hyb: 'sp³d²', eg: 'অষ্টতলকীয়',
      dirs: [[1,0,0],[-1,0,0],[0,0,1],[0,0,-1]], loneDirs: [[0,1,0],[0,-1,0]], ex: 'XeF₄' },
    '5,0': { shape: 'ত্রিকোণীয় দ্বি-পিরামিড (trigonal bipyramidal)', angle: '120° (বিষুবীয়), 90° (অক্ষীয়)', hyb: 'sp³d', eg: 'ত্রিকোণীয় দ্বি-পিরামিড',
      dirs: [[0,1,0],[0,-1,0],[1,0,0],[-0.5,0,0.87],[-0.5,0,-0.87]], loneDirs: [], ex: 'PCl₅, PF₅' },
    '5,1': { shape: 'বর্গ পিরামিড (square pyramidal)', angle: 'প্রায় 90°-এর কম', hyb: 'sp³d²', eg: 'অষ্টতলকীয়',
      dirs: [[0,1,0],[0.98,-0.2,0],[-0.98,-0.2,0],[0,-0.2,0.98],[0,-0.2,-0.98]], loneDirs: [[0,-1,0]], ex: 'BrF₅, IF₅' },
    '6,0': { shape: 'অষ্টতলকীয় (octahedral)', angle: '90°', hyb: 'sp³d²', eg: 'অষ্টতলকীয়',
      dirs: [[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]], loneDirs: [], ex: 'SF₆, [Fe(CN)₆]⁴⁻' }
  };
  return table[bonded + ',' + lone] || null;
}

function simVseprUpdate() {
  var cEl = simEl('simVseprCentral'), tEl = simEl('simVseprTerminal');
  var bEl = simEl('simVseprBonded'), lEl = simEl('simVseprLone');
  if (!cEl || !tEl || !bEl || !lEl) return;
  var central = (cEl.value || 'A').trim().slice(0, 3) || 'A';
  var terminal = (tEl.value || 'X').trim().slice(0, 3) || 'X';
  var knownEls = 'H He Li Be B C N O F Ne Na Mg Al Si P S Cl Ar K Ca Zn Br I Xe A X'.split(' ');
  var symbolNote = (knownEls.indexOf(central) < 0 || knownEls.indexOf(terminal) < 0)
    ? '<div class="sim-note">সতর্কতা: "' + simEsc(central) + '" বা "' + simEsc(terminal) +
      '" পরিচিত মৌলের প্রতীক নয় — ছবিটি সাধারণ AXE মডেল হিসেবে দেখুন। সঠিক প্রতীক যেমন C, N, O, S, Cl, F লিখুন।</div>'
    : '';
  var bonded = parseInt(bEl.value, 10), lone = parseInt(lEl.value, 10);
  simEl('simVseprBondedVal').textContent = simBn(bonded) + 'টি';
  simEl('simVseprLoneVal').textContent = simBn(lone) + 'টি';
  var info = simEl('simVseprInfo');
  var v = simVseprInfo(bonded, lone);
  if (!v) {
    simDraw3D('simVseprCanvas', [[central, 0, 0, 0]], [], simState.vseprRot, { centralIndex: 0 });
    if (info) info.innerHTML = symbolNote + '<div class="sim-note">AX<sub>' + bonded + '</sub>E<sub>' + lone +
      '</sub> সংমিশ্রণটি সাধারণ পাঠ্যক্রমের আওতার বাইরে (স্টেরিক সংখ্যা ' + (bonded + lone) +
      ')। বন্ধন 2–6 ও নিঃসঙ্গ জোড় এমনভাবে বেছে নিন যাতে মোট স্টেরিক সংখ্যা 2–6 হয়।</div>';
    return;
  }
  var atoms = [[central, 0, 0, 0]];
  var bonds = [];
  v.dirs.forEach(function (d, i) {
    atoms.push([terminal, d[0] * 1.4, d[1] * 1.4, d[2] * 1.4]);
    bonds.push([0, i + 1, 1]);
  });
  simDraw3D('simVseprCanvas', atoms, bonds, simState.vseprRot,
    { centralIndex: 0, loneDirs: v.loneDirs,
      angle: atoms.length > 2 ? { c: 0, a: 1, b: 2, label: (v.angle.match(/[0-9]+(\.[0-9]+)?°/) || [''])[0] } : null });
  if (info) {
    info.innerHTML = symbolNote +
      '<table class="sim-facts">' +
      '<tr><th>সংকেত (AXE)</th><td>' + simEsc(central) + simEsc(terminal) + '<sub>' + bonded + '</sub>' +
      (lone ? 'E<sub>' + lone + '</sub>' : '') + ' · স্টেরিক সংখ্যা ' + (bonded + lone) + '</td></tr>' +
      '<tr><th>ইলেকট্রন জোড়ের বিন্যাস</th><td>' + simEsc(v.eg) + '</td></tr>' +
      '<tr><th>অণুর আকৃতি</th><td><b>' + simEsc(v.shape) + '</b></td></tr>' +
      '<tr><th>বন্ধন কোণ</th><td>' + simEsc(v.angle) + '</td></tr>' +
      '<tr><th>সংকরায়ণ</th><td>' + simFormula(simEsc(v.hyb)) + '</td></tr>' +
      '<tr><th>উদাহরণ</th><td>' + simFormula(simEsc(v.ex)) + '</td></tr></table>';
  }
}

/* ================= 5. Crystal structures ================= */
function simCrystalData(type) {
  var atoms = [], bonds = [], i, j, k, a, b;
  function dist(p, q) {
    return Math.sqrt((p[1]-q[1])*(p[1]-q[1]) + (p[2]-q[2])*(p[2]-q[2]) + (p[3]-q[3])*(p[3]-q[3]));
  }
  if (type === 'nacl') {
    for (i = -1; i <= 1; i++) for (j = -1; j <= 1; j++) for (k = -1; k <= 1; k++) {
      atoms.push([((i + j + k) % 2 === 0) ? 'Na' : 'Cl', i, j, k]);
    }
    for (a = 0; a < atoms.length; a++) for (b = a + 1; b < atoms.length; b++) {
      if (Math.abs(dist(atoms[a], atoms[b]) - 1) < 0.01) bonds.push([a, b, 0]);
    }
    return { atoms: atoms, bonds: bonds, atomScale: 0.95, labels: true, facts: {
      name: 'NaCl — সোডিয়াম ক্লোরাইড (শিলা লবণ)',
      coord: '6 : 6 — প্রতিটি Na⁺-এর চারপাশে 6টি Cl⁻, প্রতিটি Cl⁻-এর চারপাশে 6টি Na⁺ (অষ্টতলকীয়)',
      bonding: 'আয়নিক বন্ধন; ড্যাশ রেখা = বিপরীত আধানের তড়িৎ আকর্ষণ (কোনো আলাদা অণু নেই)',
      props: 'উচ্চ গলনাঙ্ক (801°C), কঠিন কিন্তু ভঙ্গুর; কঠিন অবস্থায় বিদ্যুৎ পরিবহন করে না (আয়ন আটকে থাকে), গলিত/দ্রবীভূত অবস্থায় করে; পানিতে দ্রবণীয়' } };
  }
  if (type === 'diamond') {
    var basis = [[0,0,0],[0,.5,.5],[.5,0,.5],[.5,.5,0],
                 [.25,.25,.25],[.25,.75,.75],[.75,.25,.75],[.75,.75,.25]];
    var seen = {};
    for (i = -1; i <= 0; i++) for (j = -1; j <= 0; j++) for (k = -1; k <= 0; k++) {
      basis.forEach(function (bs) {
        var x = i + bs[0], y = j + bs[1], z = k + bs[2];
        if (Math.max(Math.abs(x), Math.abs(y), Math.abs(z)) > 0.76) return;
        var key = x.toFixed(2) + ',' + y.toFixed(2) + ',' + z.toFixed(2);
        if (seen[key]) return;
        seen[key] = true;
        atoms.push(['C', x * 2.2, y * 2.2, z * 2.2]);
      });
    }
    for (a = 0; a < atoms.length; a++) for (b = a + 1; b < atoms.length; b++) {
      if (Math.abs(dist(atoms[a], atoms[b]) - 0.433 * 2.2) < 0.05) bonds.push([a, b, 1]);
    }
    return { atoms: atoms, bonds: bonds, atomScale: 0.72, labels: false, facts: {
      name: 'হীরা (Diamond) — কার্বনের জালি',
      coord: '4 — প্রতিটি C চতুস্তলকীয়ভাবে 4টি C-এর সঙ্গে যুক্ত (sp³)',
      bonding: 'শক্তিশালী সমযোজী বন্ধনের ত্রিমাত্রিক জালি; সব যোজ্যতা ইলেকট্রন বন্ধনে আবদ্ধ',
      props: 'প্রকৃতির কঠিনতম পদার্থগুলোর একটি, উচ্চ গলনাঙ্ক (প্রায় 3550°C-এ গলে/পোড়ে), বিদ্যুৎ অপরিবাহী, তাপের চমৎকার পরিবাহী' } };
  }
  /* graphite: honeycomb layers in the xz-plane, stacked along y */
  var bondLen = 0.72;
  var a1 = [1.5 * bondLen, 0, 0.866 * bondLen];
  var a2 = [1.5 * bondLen, 0, -0.866 * bondLen];
  [-0.62, 0, 0.62].forEach(function (layerY, layerIdx) {
    var start = atoms.length;
    var offX = layerIdx === 1 ? bondLen * 0.5 : 0;
    var offZ = layerIdx === 1 ? bondLen * 0.29 : 0;
    for (i = -2; i <= 2; i++) for (j = -2; j <= 2; j++) {
      var ax = i * a1[0] + j * a2[0] + offX, az = i * a1[2] + j * a2[2] + offZ;
      [[ax, az], [ax + bondLen, az]].forEach(function (p) {
        if (Math.sqrt(p[0] * p[0] + p[1] * p[1]) <= 1.95) {
          atoms.push(['C', p[0], layerY, p[1]]);
        }
      });
    }
    for (a = start; a < atoms.length; a++) for (b = a + 1; b < atoms.length; b++) {
      if (Math.abs(dist(atoms[a], atoms[b]) - bondLen) < 0.05) bonds.push([a, b, 1]);
    }
  });
  return { atoms: atoms, bonds: bonds, atomScale: 0.62, labels: false, facts: {
    name: 'গ্রাফাইট (Graphite) — কার্বনের স্তরযুক্ত জালি',
    coord: '3 — প্রতিটি C সমতলে 3টি C-এর সঙ্গে যুক্ত (sp²); চতুর্থ ইলেকট্রন π-ব্যবস্থায় মুক্ত',
    bonding: 'স্তরের ভিতরে শক্তিশালী সমযোজী বন্ধন; স্তরগুলোর মাঝে দুর্বল ভ্যান ডার ওয়ালস বল',
    props: 'নরম ও পিচ্ছিল (স্তর পিছলে যায় — পেনসিলের শিস ও পিচ্ছিলকারক), স্তর বরাবর বিদ্যুৎ পরিবাহী (মুক্ত π ইলেকট্রন), উচ্চ গলনাঙ্ক' } };
}

function simRenderCrystal(panel) {
  panel.innerHTML =
    '<div class="sim-card"><h3>স্ফটিক গঠন</h3>' +
    '<p>ছবিটা টেনে (drag) ঘোরান। তিনটি গঠনের বন্ধন ও ধর্মের তুলনা লক্ষ করুন — বিশেষ করে হীরা বনাম গ্রাফাইট: একই কার্বন, অথচ ধর্ম সম্পূর্ণ আলাদা!</p>' +
    '<div class="sim-btns">' +
    '<button type="button" id="simCrystal-nacl" onclick="simCrystalSet(\'nacl\')">NaCl</button>' +
    '<button type="button" id="simCrystal-diamond" onclick="simCrystalSet(\'diamond\')">হীরা</button>' +
    '<button type="button" id="simCrystal-graphite" onclick="simCrystalSet(\'graphite\')">গ্রাফাইট</button></div>' +
    '<canvas class="sim-canvas sim-drag" id="simCrystalCanvas" width="720" height="460"></canvas>' +
    simRotateBtns('crystal') +
    '<div id="simCrystalInfo"></div>' +
    '<div class="sim-note"><b>মূল শিক্ষা:</b> পদার্থের ধর্ম শুধু উপাদান দিয়ে নয়, পরমাণুর সাজানো ও বন্ধনের ধরন দিয়েও ঠিক হয় — একে বলে গঠন–ধর্ম সম্পর্ক।</div>' +
    '</div>';
  simAttachDrag('simCrystalCanvas', simState.crystalRot, simCrystalDraw);
  simCrystalDraw();
}

function simCrystalSet(type) {
  simState.crystal = type;
  simCrystalDraw();
}

function simCrystalDraw() {
  if (!simEl('simCrystalCanvas')) return;
  ['nacl', 'diamond', 'graphite'].forEach(function (t) {
    var b = simEl('simCrystal-' + t);
    if (b) b.className = t === simState.crystal ? '' : 'sim-off';
  });
  var d = simCrystalData(simState.crystal);
  simDraw3D('simCrystalCanvas', d.atoms, d.bonds, simState.crystalRot,
    { atomScale: d.atomScale, labels: d.labels });
  var info = simEl('simCrystalInfo');
  if (info) {
    info.innerHTML = '<h3>' + simEsc(d.facts.name) + '</h3>' +
      '<table class="sim-facts">' +
      '<tr><th>সমন্বয় সংখ্যা</th><td>' + simEsc(d.facts.coord) + '</td></tr>' +
      '<tr><th>বন্ধন</th><td>' + simEsc(d.facts.bonding) + '</td></tr>' +
      '<tr><th>ধর্ম</th><td>' + simEsc(d.facts.props) + '</td></tr></table>';
  }
}

/* ================= 6. Equation balancer (ordinary + ionic, practice) ================= */
var simBalanceElements = ('H He Li Be B C N O F Ne Na Mg Al Si P S Cl Ar K Ca Sc Ti V Cr Mn Fe Co Ni Cu Zn Ga Ge As Se Br Kr Rb Sr Y Zr Nb Mo Tc Ru Rh Pd Ag Cd In Sn Sb Te I Xe Cs Ba La Ce Pr Nd Pm Sm Eu Gd Tb Dy Ho Er Tm Yb Lu Hf Ta W Re Os Ir Pt Au Hg Tl Pb Bi Po At Rn Fr Ra Ac Th Pa U').split(' ');
var simBalanceState = { input: 'CH4 + O2 -> CO2 + H2O', out: '', practiceIdx: 0, score: 0, tries: 0, solved: false, revealed: false, feedback: '', feedbackClass: '', coeffInput: '' };
var simBalancePractice = [
  'H2 + O2 -> H2O',
  'CH4 + O2 -> CO2 + H2O',
  'Fe + O2 -> Fe2O3',
  'CaCO3 + HCl -> CaCl2 + H2O + CO2',
  'Al + HCl -> AlCl3 + H2',
  'NH3 + O2 -> NO + H2O',
  'C6H12O6 + O2 -> CO2 + H2O',
  'Zn + Cu^2+ -> Zn^2+ + Cu',
  'Cu + Ag^+ -> Cu^2+ + Ag',
  'Ag^+ + Cl^- -> AgCl',
  'H^+ + OH^- -> H2O',
  'Fe^2+ + Cl2 -> Fe^3+ + Cl^-',
  'MnO4^- + Fe^2+ + H^+ -> Mn^2+ + Fe^3+ + H2O'
];

function simBalanceParseSpecies(raw) {
  var s = String(raw || '').trim()
    .replace(/²/g, '^2').replace(/³/g, '^3').replace(/⁴/g, '^4')
    .replace(/⁻/g, '-').replace(/⁺/g, '+');
  if (!s) return { error: 'খালি পদ আছে।' };
  s = s.replace(/^\d+\s*/, ''); /* দেওয়া সহগ উপেক্ষা করে নতুন করে হিসাব */
  if (/^e\^-?$/.test(s) || s === 'e-') return { formula: 'e^-', counts: {}, charge: -1 };
  var charge = 0;
  var cm = s.match(/\^(\d*)([+-])$/);
  if (cm) {
    charge = (cm[1] ? parseInt(cm[1], 10) : 1) * (cm[2] === '+' ? 1 : -1);
    s = s.slice(0, s.length - cm[0].length);
  }
  if (!s) return { error: 'পদের সংকেত পাওয়া যায়নি।' };
  var total = {};
  var segments = s.split(/[·.]/);
  for (var segI = 0; segI < segments.length; segI++) {
    var seg = segments[segI], coef = 1, rest = seg;
    var lm = seg.match(/^(\d+)([A-Z(\\[].*)$/);
    if (lm && segI > 0) { coef = parseInt(lm[1], 10); rest = lm[2]; }
    var i = 0;
    var parseGroup = function (close) {
      var local = {};
      while (i < rest.length && rest[i] !== close) {
        var ch = rest[i];
        if (ch === '(' || ch === '[') {
          i++;
          var inner = parseGroup(ch === '(' ? ')' : ']');
          if (inner.error) return inner;
          if (rest[i] !== (ch === '(' ? ')' : ']')) return { error: '"' + raw + '"-এ বন্ধনী বন্ধ হয়নি।' };
          i++;
          var num = ''; while (i < rest.length && /\d/.test(rest[i])) num += rest[i++];
          var mult = num ? parseInt(num, 10) : 1;
          for (var k in inner) local[k] = (local[k] || 0) + inner[k] * mult;
        } else if (/[A-Z]/.test(ch)) {
          var el = ch; i++;
          if (i < rest.length && /[a-z]/.test(rest[i])) el += rest[i++];
          if (simBalanceElements.indexOf(el) < 0) return { error: '"' + el + '" পরিচিত মৌলের প্রতীক নয়।' };
          var n = ''; while (i < rest.length && /\d/.test(rest[i])) n += rest[i++];
          local[el] = (local[el] || 0) + (n ? parseInt(n, 10) : 1);
        } else {
          return { error: '"' + raw + '"-এ অপ্রত্যাশিত অক্ষর "' + ch + '"।' };
        }
      }
      return local;
    };
    var part = parseGroup('');
    if (part.error) return part;
    if (i < rest.length) return { error: '"' + raw + '"-এর গঠন ঠিক নেই।' };
    for (var el2 in part) total[el2] = (total[el2] || 0) + part[el2] * coef;
  }
  var display = s + (charge ? '^' + (Math.abs(charge) > 1 ? Math.abs(charge) : '') + (charge > 0 ? '+' : '-') : '');
  return { formula: display, counts: total, charge: charge };
}

function simBalanceSplit(raw) {
  var norm = String(raw || '').replace(/→|⇌|=>/g, '->').replace(/=/g, '->');
  var sides = norm.split('->');
  if (sides.length !== 2) return { error: 'সমীকরণে -> ব্যবহার করুন, যেমন CH4 + O2 -> CO2 + H2O' };
  function species(side) {
    /* আধান থাকলে (Cu^2+) পদ আলাদা করতে + এর দুই পাশে ফাঁকা জায়গা লাগবে */
    var parts = /\^/.test(norm) ? side.split(/\s+\+\s+/) : side.split('+');
    return parts.map(function (x) { return x.trim(); }).filter(Boolean);
  }
  var left = species(sides[0]), right = species(sides[1]);
  if (!left.length || !right.length) return { error: 'দুই পাশেই পদ থাকতে হবে।' };
  return { left: left, right: right };
}

function simBalanceGcd(a, b) { return b ? simBalanceGcd(b, a % b) : a; }

function simBalanceEquation(raw) {
  var split = simBalanceSplit(raw);
  if (split.error) return split;
  var names = split.left.concat(split.right);
  var parsed = [];
  for (var i = 0; i < names.length; i++) {
    var p = simBalanceParseSpecies(names[i]);
    if (p.error) return p;
    parsed.push(p);
  }
  var els = [];
  parsed.forEach(function (p) {
    Object.keys(p.counts).forEach(function (el) { if (els.indexOf(el) < 0) els.push(el); });
  });
  var hasCharge = parsed.some(function (p) { return p.charge !== 0; });
  var rows = els.map(function (el) {
    return parsed.map(function (p, idx) { return (idx < split.left.length ? 1 : -1) * (p.counts[el] || 0); });
  });
  if (hasCharge) {
    rows.push(parsed.map(function (p, idx) { return (idx < split.left.length ? 1 : -1) * p.charge; }));
  }
  var n = names.length;
  var frac = function (a, b) {
    if (b < 0) { a = -a; b = -b; }
    var g = simBalanceGcd(Math.abs(a), b) || 1;
    return [a / g, b / g];
  };
  var sub = function (x, y) { return frac(x[0] * y[1] - y[0] * x[1], x[1] * y[1]); };
  var mul = function (x, y) { return frac(x[0] * y[0], x[1] * y[1]); };
  var div = function (x, y) { return frac(x[0] * y[1], x[1] * y[0]); };
  var M = rows.map(function (row) { return row.map(function (v) { return [v, 1]; }); });
  var pivots = [], r = 0;
  for (var c = 0; c < n && r < M.length; c++) {
    var piv = -1;
    for (var ii = r; ii < M.length; ii++) if (M[ii][c][0] !== 0) { piv = ii; break; }
    if (piv < 0) continue;
    var tmp = M[r]; M[r] = M[piv]; M[piv] = tmp;
    var pv = M[r][c];
    for (var j = c; j < n; j++) M[r][j] = div(M[r][j], pv);
    for (var i2 = 0; i2 < M.length; i2++) {
      if (i2 !== r && M[i2][c][0] !== 0) {
        var factor = M[i2][c];
        for (var j2 = c; j2 < n; j2++) M[i2][j2] = sub(M[i2][j2], mul(factor, M[r][j2]));
      }
    }
    pivots.push(c); r++;
  }
  var free = [];
  for (var c2 = 0; c2 < n; c2++) if (pivots.indexOf(c2) < 0) free.push(c2);
  if (free.length !== 1) {
    return { error: free.length === 0
      ? 'এই সমীকরণ ব্যালান্স করা যায় না — সংকেত বা উৎপাদ যাচাই করুন।'
      : 'একাধিক স্বাধীন সমাধান আছে — সমীকরণটি অসম্পূর্ণ বা পদ বেশি দেওয়া হয়েছে।' };
  }
  var x = new Array(n).fill(null);
  x[free[0]] = [1, 1];
  pivots.forEach(function (col, idx) { x[col] = frac(-M[idx][free[0]][0], M[idx][free[0]][1]); });
  var lcm = 1;
  x.forEach(function (v) { lcm = lcm * v[1] / simBalanceGcd(lcm, v[1]); });
  var coef = x.map(function (v) { return v[0] * lcm / v[1]; });
  if (coef.some(function (v) { return v <= 0; })) {
    return { error: 'এই সমীকরণ ব্যালান্স করা যায় না — কোনো পদ ভুল পাশে আছে কি?' };
  }
  var g = 0;
  coef.forEach(function (v) { g = simBalanceGcd(g, v); });
  coef = coef.map(function (v) { return v / g; });
  var fmt = function (arr, off) {
    return arr.map(function (s, k) {
      var sp = simBalanceParseSpecies(s);
      return (coef[off + k] > 1 ? coef[off + k] : '') + sp.formula;
    }).join(' + ');
  };
  return {
    left: split.left, right: split.right, coefficients: coef,
    text: fmt(split.left, 0) + ' -> ' + fmt(split.right, split.left.length),
    ionic: hasCharge
  };
}

function simBalanceCheck(raw, coeffs) {
  var split = simBalanceSplit(raw);
  if (split.error) return split;
  var names = split.left.concat(split.right);
  if (!coeffs || coeffs.length !== names.length) {
    return { error: 'মোট ' + names.length + 'টি পদের জন্য ' + names.length + 'টি সহগ দিন (বাঁ থেকে ডানে)।' };
  }
  var diffs = [];
  var totals = {};
  names.forEach(function (name, idx) {
    var p = simBalanceParseSpecies(name);
    var sign = idx < split.left.length ? 1 : -1;
    Object.keys(p.counts).forEach(function (el) {
      totals[el] = totals[el] || [0, 0];
      totals[el][sign > 0 ? 0 : 1] += p.counts[el] * coeffs[idx];
    });
    if (p.charge) {
      totals['আধান'] = totals['আধান'] || [0, 0];
      totals['আধান'][sign > 0 ? 0 : 1] += p.charge * coeffs[idx];
    }
  });
  Object.keys(totals).forEach(function (el) {
    if (totals[el][0] !== totals[el][1]) {
      diffs.push(el + ': বাঁয়ে ' + totals[el][0] + ', ডানে ' + totals[el][1]);
    }
  });
  return { ok: diffs.length === 0, diffs: diffs, species: names };
}

function simRenderBalance(panel) {
  var st = simBalanceState;
  var practice = simBalancePractice[st.practiceIdx];
  var split = simBalanceSplit(practice);
  var species = split.left.concat(split.right);
  panel.innerHTML =
    '<div class="sim-card"><h3>সমীকরণ ব্যালান্সার</h3>' +
    '<p>সাধারণ ও আয়নিক — দুই ধরনের সমীকরণই ব্যালান্স হয় (পরমাণু ও আধান, দুটোই মেলানো হয়)। আয়নের আধান লিখুন <b>Cu^2+</b>, <b>SO4^2-</b>, <b>OH^-</b> এভাবে, আর পদের মাঝের <b>+</b> চিহ্নের দুই পাশে ফাঁকা জায়গা রাখুন।</p>' +
    '<div class="sim-control"><label for="simBalanceInput">সমীকরণ</label>' +
    '<input type="text" id="simBalanceInput" value="' + simEsc(st.input) + '" placeholder="যেমন MnO4^- + Fe^2+ + H^+ -> Mn^2+ + Fe^3+ + H2O"></div>' +
    '<div class="sim-btns"><button type="button" onclick="simBalanceRun()">⚖️ ব্যালান্স করুন</button></div>' +
    '<div class="sim-btns">' +
    [['CH4 + O2 -> CO2 + H2O', 'CH4 দহন'], ['Fe + O2 -> Fe2O3', 'Fe + O2'],
     ['Zn + Cu^2+ -> Zn^2+ + Cu', 'আয়নিক: Zn + Cu2+'],
     ['MnO4^- + Fe^2+ + H^+ -> Mn^2+ + Fe^3+ + H2O', 'আয়নিক: MnO4- + Fe2+'],
     ['Ca(OH)2 + H3PO4 -> Ca3(PO4)2 + H2O', 'বন্ধনীসহ']].map(function (ex) {
      return '<button type="button" class="sim-off" onclick="simBalanceExample(\'' + ex[0] + '\')">' + simEsc(ex[1]) + '</button>';
    }).join('') + '</div>' +
    '<div id="simBalanceOut">' + st.out + '</div>' +
    '</div>' +
    '<div class="sim-card"><h3>অনুশীলন মোড</h3>' +
    '<p>নিচের সমীকরণটি ব্যালান্স করে সহগগুলো বাঁ থেকে ডানে কমা দিয়ে লিখুন। স্কোর: <b>' + st.score + '</b></p>' +
    '<div class="sim-formula">' + simEsc(practice) + '</div>' +
    '<p class="sim-hint">পদের ক্রম: ' + species.map(function (s, i) { return (i + 1) + ') ' + simEsc(s); }).join(' · ') + '</p>' +
    '<div class="sim-control"><label for="simBalanceCoeffs">সহগ (যেমন 2, 1, 2)</label>' +
    '<input type="text" id="simBalanceCoeffs" value="' + simEsc(st.coeffInput) + '" placeholder="' +
    species.map(function () { return '?'; }).join(', ') + '"></div>' +
    '<div class="sim-btns">' +
    '<button type="button" onclick="simBalancePracticeCheck()">যাচাই করুন</button>' +
    '<button type="button" class="sim-off" onclick="simBalancePracticeReveal()">উত্তর দেখুন</button>' +
    '<button type="button" class="sim-off" onclick="simBalancePracticeNext()">🎲 পরের সমীকরণ</button></div>' +
    (st.feedback ? '<div class="sim-note">' + st.feedback + '</div>' : '') +
    '</div>';
}
function simBalanceExample(eq) {
  simBalanceState.input = eq;
  simRenderPanel();
  simBalanceRun();
}
function simBalanceRun() {
  var input = simEl('simBalanceInput');
  if (input) simBalanceState.input = input.value;
  var r = simBalanceEquation(simBalanceState.input);
  simBalanceState.out = r.error
    ? '<div class="sim-note">❌ ' + simEsc(r.error) + '</div>'
    : '<div class="sim-formula">✅ ' + simEsc(r.text) + '</div>' +
      '<p class="sim-hint">' + (r.ionic ? 'আয়নিক সমীকরণ: পরমাণু ও মোট আধান — দুই পাশেই সমান।' : 'দুই পাশে প্রতিটি মৌলের পরমাণু সংখ্যা সমান।') +
      ' সহগগুলো সবচেয়ে ছোট পূর্ণসংখ্যায় দেওয়া হয়েছে।</p>';
  var out = simEl('simBalanceOut');
  if (out) out.innerHTML = simBalanceState.out;
}
function simBalancePracticeCheck() {
  var st = simBalanceState;
  var input = simEl('simBalanceCoeffs');
  st.coeffInput = input ? input.value : '';
  if (st.solved || st.revealed) {
    st.feedback = 'এই সমীকরণ শেষ — "পরের সমীকরণ" চাপুন।';
    simRenderPanel(); return;
  }
  var coeffs = st.coeffInput.split(/[,\s]+/).filter(Boolean).map(function (x) { return Number(x); });
  if (coeffs.some(function (v) { return !isFinite(v) || v <= 0 || Math.floor(v) !== v; })) {
    st.feedback = '❌ সহগগুলো ধনাত্মক পূর্ণসংখ্যা হতে হবে, কমা দিয়ে আলাদা করে লিখুন।';
    simRenderPanel(); return;
  }
  var practice = simBalancePractice[st.practiceIdx];
  var check = simBalanceCheck(practice, coeffs);
  if (check.error) { st.feedback = '❌ ' + simEsc(check.error); simRenderPanel(); return; }
  st.tries++;
  if (check.ok) {
    var answer = simBalanceEquation(practice);
    var smallest = answer.coefficients.join(',') === coeffs.join(',');
    var pts = st.tries === 1 ? 10 : (st.tries === 2 ? 5 : 2);
    st.score += pts;
    st.solved = true;
    st.feedback = '🎉 সঠিক! +' + pts + ' পয়েন্ট। ব্যালান্সড সমীকরণ: <b>' + simEsc(answer.text) + '</b>' +
      (smallest ? '' : ' (আপনার সহগগুলো ঠিক, তবে সবচেয়ে ছোট অনুপাতে নামানো যায়।)');
  } else {
    st.feedback = '❌ এখনো ব্যালান্স হয়নি। মিলছে না: ' + simEsc(check.diffs.join(' · ')) +
      '। কোন মৌল কম-বেশি আছে দেখে সহগ বদলান।';
  }
  simRenderPanel();
}
function simBalancePracticeReveal() {
  var st = simBalanceState;
  var answer = simBalanceEquation(simBalancePractice[st.practiceIdx]);
  st.revealed = true;
  st.feedback = 'উত্তর: <b>' + simEsc(answer.text) + '</b> — সহগগুলো কেন এমন, পরমাণু গুনে মিলিয়ে দেখুন, তারপর পরের সমীকরণে যান।';
  simRenderPanel();
}
function simBalancePracticeNext() {
  var st = simBalanceState;
  var idx;
  do { idx = Math.floor(Math.random() * simBalancePractice.length); }
  while (simBalancePractice.length > 1 && idx === st.practiceIdx);
  st.practiceIdx = idx;
  st.tries = 0; st.solved = false; st.revealed = false;
  st.feedback = ''; st.coeffInput = '';
  simRenderPanel();
}
