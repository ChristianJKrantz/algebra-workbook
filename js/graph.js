/* Algebra Workbook: tiny SVG grapher. Returns an SVG string; colours come from CSS classes. */
(function (root) {
'use strict';
const AQ = root.AQ = root.AQ || {};
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const f2 = n => (Math.round(n * 100) / 100).toString();

/* o: {w,h,xmin,xmax,ymin,ymax,step,lab,xStep,xLab,leftMargin, curves:[{f|pts,cls,dash,from,to}], points:[{x,y,label,cls,open,dx,dy}],
       vlines:[{x,cls}], hlines:[{y,cls}], segs:[[x1,y1,x2,y2,cls]],
       lines:[{a,b,c,cls,dash}] (a*x + b*y = c), shade:[{hp:[[a,b,c],...],cls}] (where every a*x + b*y <= c), label:'aria text'} */
function plot(o) {
  const W = o.w || 420, Hh = o.h || 320, m = 24;
  const { xmin, xmax, ymin, ymax } = o;
  const left = o.leftMargin || m;
  const X = x => left + (x - xmin) / (xmax - xmin) * (W - left - m);
  const Y = y => Hh - m - (y - ymin) / (ymax - ymin) * (Hh - 2 * m);
  const step = o.step || 1, lab = o.lab || step;
  const xStep = o.xStep || step, xLab = o.xLab || o.xStep || lab;
  const xLabelY = Math.min(Hh - 6, Math.max(m + 10, Y(Math.min(ymax, Math.max(ymin, 0))) + 12));
  let s = `<svg class="plot" viewBox="0 0 ${W} ${Hh}" role="img" aria-label="${esc(o.label || 'graph')}" xmlns="http://www.w3.org/2000/svg">`;
  s += `<rect class="pbg" x="0" y="0" width="${W}" height="${Hh}" rx="10"/>`;
  for (let x = Math.ceil(xmin / xStep) * xStep; x <= xmax + 1e-9; x += xStep) s += `<line class="grid${Math.abs(x) < 1e-9 ? ' axis' : ''}" x1="${f2(X(x))}" y1="${m}" x2="${f2(X(x))}" y2="${Hh - m}"/>`;
  for (let y = Math.ceil(ymin / step) * step; y <= ymax + 1e-9; y += step) s += `<line class="grid${Math.abs(y) < 1e-9 ? ' axis' : ''}" x1="${left}" y1="${f2(Y(y))}" x2="${W - m}" y2="${f2(Y(y))}"/>`;
  if (xmin <= 0 && xmax >= 0) s += `<line class="axis" x1="${f2(X(0))}" y1="${m}" x2="${f2(X(0))}" y2="${Hh - m}"/>`;
  if (ymin <= 0 && ymax >= 0) s += `<line class="axis" x1="${left}" y1="${f2(Y(0))}" x2="${W - m}" y2="${f2(Y(0))}"/>`;
  for (let x = Math.ceil(xmin / xLab) * xLab; x <= xmax + 1e-9; x += xLab) if (Math.abs(x) > 1e-9) s += `<text class="tick" x="${f2(X(x))}" y="${f2(xLabelY)}" text-anchor="middle">${f2(x)}</text>`;
  for (let y = Math.ceil(ymin / lab) * lab; y <= ymax + 1e-9; y += lab) if (Math.abs(y) > 1e-9) s += `<text class="tick" x="${f2(Math.min(W - 4, Math.max(left - 4, X(0) - 5)))}" y="${f2(Y(y) + 3)}" text-anchor="end">${f2(y)}</text>`;
  // shaded regions: each is the set of points with a*x + b*y <= c for every [a, b, c] in hp (a convex polygon)
  (o.shade || []).forEach(r => {
    const poly = clipBox(r.hp, xmin, xmax, ymin, ymax);
    if (poly.length >= 3) s += `<path class="shade ${r.cls || 'sh-a'}" d="M${poly.map(q => f2(X(q[0])) + ' ' + f2(Y(q[1]))).join(' L')} Z"/>`;
  });
  // straight lines a*x + b*y = c drawn edge to edge (vertical lines too)
  (o.lines || []).forEach(l => {
    const seg = lineInBox(l.a, l.b, l.c, xmin, xmax, ymin, ymax);
    if (seg) s += `<line class="curve ${l.cls || 'c-a'}${l.dash ? ' dashed' : ''}" x1="${f2(X(seg[0][0]))}" y1="${f2(Y(seg[0][1]))}" x2="${f2(X(seg[1][0]))}" y2="${f2(Y(seg[1][1]))}"/>`;
  });
  (o.vlines || []).forEach(v => { s += `<line class="${v.cls || 'asym'}" x1="${f2(X(v.x))}" y1="${m}" x2="${f2(X(v.x))}" y2="${Hh - m}"/>`; });
  (o.hlines || []).forEach(v => { s += `<line class="${v.cls || 'asym'}" x1="${left}" y1="${f2(Y(v.y))}" x2="${W - m}" y2="${f2(Y(v.y))}"/>`; });
  (o.segs || []).forEach(g => { s += `<line class="curve ${g[4] || 'c-a'}" x1="${f2(X(g[0]))}" y1="${f2(Y(g[1]))}" x2="${f2(X(g[2]))}" y2="${f2(Y(g[3]))}"/>`; });
  (o.curves || []).forEach(c => {
    let pts = c.pts;
    if (!pts && c.f) {
      pts = []; const a = c.from === undefined ? xmin : c.from, b = c.to === undefined ? xmax : c.to, N = 320;
      for (let i = 0; i <= N; i++) { const x = a + (b - a) * i / N; let y; try { y = c.f(x); } catch (e) { y = NaN; } pts.push(Number.isFinite(y) ? [x, y] : null); }
    }
    let d = '', pen = false, last = null;
    const span = ymax - ymin;
    const jump = span * 1.6;
    // Measure off-screen distance from the visible range, even when it excludes zero.
    const limit = 5 * span + 50;
    pts.forEach(p => {
      if (!p || !Number.isFinite(p[0]) || !Number.isFinite(p[1]) || p[1] > ymax + limit || p[1] < ymin - limit) { pen = false; last = null; return; }
      if (last && Math.abs(p[1] - last[1]) > jump) pen = false;
      d += (pen ? 'L' : 'M') + f2(X(p[0])) + ' ' + f2(Y(Math.max(ymin - 2 * span, Math.min(ymax + 2 * span, p[1])))) + ' ';
      pen = true; last = p;
    });
    s += `<path class="curve ${c.cls || 'c-a'}${c.dash ? ' dashed' : ''}" d="${d}"/>`;
  });
  (o.points || []).forEach(p => {
    s += `<circle class="pt ${p.cls || 'c-w'}${p.open ? ' open' : ''}" cx="${f2(X(p.x))}" cy="${f2(Y(p.y))}" r="${p.r || 4.5}"/>`;
    if (p.label) s += `<text class="plab" x="${f2(X(p.x) + (p.dx === undefined ? 8 : p.dx))}" y="${f2(Y(p.y) + (p.dy === undefined ? -8 : p.dy))}">${esc(p.label)}</text>`;
  });
  return s + '</svg>';
}
/* clip the box [xmin, xmax] × [ymin, ymax] by half-planes a*x + b*y <= c (Sutherland–Hodgman) */
function clipBox(hp, xmin, xmax, ymin, ymax) {
  let poly = [[xmin, ymin], [xmax, ymin], [xmax, ymax], [xmin, ymax]];
  for (const [a, b, c] of hp) {
    const out = [], inside = q => a * q[0] + b * q[1] <= c + 1e-9;
    for (let i = 0; i < poly.length; i++) {
      const P = poly[i], Q = poly[(i + 1) % poly.length], pin = inside(P), qin = inside(Q);
      if (pin) out.push(P);
      if (pin !== qin) { const fp = a * P[0] + b * P[1] - c, fq = a * Q[0] + b * Q[1] - c, t = fp / (fp - fq); out.push([P[0] + t * (Q[0] - P[0]), P[1] + t * (Q[1] - P[1])]); }
    }
    poly = out; if (!poly.length) break;
  }
  return poly;
}
/* the part of the line a*x + b*y = c inside the box, as two end points (or null) */
function lineInBox(a, b, c, xmin, xmax, ymin, ymax) {
  const pts = [];
  if (b !== 0) [xmin, xmax].forEach(x => { const y = (c - a * x) / b; if (y >= ymin - 1e-9 && y <= ymax + 1e-9) pts.push([x, y]); });
  if (a !== 0) [ymin, ymax].forEach(y => { const x = (c - b * y) / a; if (x >= xmin - 1e-9 && x <= xmax + 1e-9) pts.push([x, y]); });
  if (pts.length < 2) return null;
  let best = [pts[0], pts[1]], d = -1;
  for (let i = 0; i < pts.length; i++) for (let j = i + 1; j < pts.length; j++) { const e = (pts[i][0] - pts[j][0]) ** 2 + (pts[i][1] - pts[j][1]) ** 2; if (e > d) { d = e; best = [pts[i], pts[j]]; } }
  return d > 1e-12 ? best : null;
}
AQ.plot = plot; AQ.clipBox = clipBox; AQ.lineInBox = lineInBox;
if (typeof module !== 'undefined' && module.exports) module.exports = AQ;
})(typeof window !== 'undefined' ? window : globalThis);
