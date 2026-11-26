// NationLens chart helpers — hand-rolled canvas charts, no libraries.
// Every chart is drawn from plain arrays, scales to the canvas size and
// honours devicePixelRatio so it stays crisp on phones and desktops.

const Charts = {};

Charts.TEAL = '#0f5f5b';
Charts.TEAL_LIGHT = '#2e8b85';
Charts.AMBER = '#e8a33d';
Charts.GREEN = '#7ba05b';
Charts.INK = '#22302e';
Charts.MUTED = '#6b7a76';
Charts.GRID = '#e3ddd0';
Charts.BAR_COLORS = ['#0f5f5b', '#2e8b85', '#e8a33d', '#7ba05b', '#c96f4a', '#5b7ba0', '#8a6fb0', '#4a8a7a'];

function setupCanvas(canvas, height) {
  const dpr = window.devicePixelRatio || 1;
  const w = canvas.clientWidth || canvas.parentElement.clientWidth || 600;
  const h = height || 260;
  canvas.width = Math.round(w * dpr);
  canvas.height = Math.round(h * dpr);
  canvas.style.height = h + 'px';
  const ctx = canvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return { ctx, w, h };
}

function fmt(n) {
  if (n === null || n === undefined) return '—';
  if (Math.abs(n) >= 1000) return n.toLocaleString('en-US');
  return String(n);
}

function niceMax(v) {
  const p = Math.pow(10, Math.floor(Math.log10(v)));
  const f = v / p;
  const nf = f <= 1 ? 1 : f <= 2 ? 2 : f <= 5 ? 5 : 10;
  return nf * p;
}

// A visible "last updated" line under a chart: keeps the canvas's next
// sibling as a caption paragraph (creating it the first time a chart asks
// for one) so the data's year and source stay attached to the figure.
function stampCaption(canvas, text) {
  if (!canvas || !canvas.parentElement || !text) return;
  let note = canvas.nextElementSibling;
  if (!note || !note.classList || !note.classList.contains('chart-caption')) {
    note = document.createElement('p');
    note.className = 'chart-caption';
    canvas.after(note);
  }
  note.textContent = text;
}

function drawAxes(ctx, box, yMax, yTicks, xLabels) {
  ctx.strokeStyle = Charts.GRID;
  ctx.fillStyle = Charts.MUTED;
  ctx.font = '11px system-ui, -apple-system, "Segoe UI", sans-serif';
  ctx.textAlign = 'right';
  ctx.textBaseline = 'middle';
  for (let i = 0; i <= yTicks; i++) {
    const v = (yMax * i) / yTicks;
    const y = box.y + box.h - (box.h * i) / yTicks;
    ctx.beginPath();
    ctx.moveTo(box.x, y);
    ctx.lineTo(box.x + box.w, y);
    ctx.stroke();
    ctx.fillText(fmt(Math.round(v)), box.x - 8, y);
  }
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  const step = Math.max(1, Math.ceil(xLabels.length / 8));
  xLabels.forEach((lab, i) => {
    if (i % step !== 0 && i !== xLabels.length - 1) return;
    const x = box.x + (box.w * (i + 0.5)) / xLabels.length;
    ctx.fillText(String(lab), x, box.y + box.h + 8);
  });
}

// Line chart. points: [{x: label, y: number|null}]. Nulls break the line.
Charts.line = function (canvas, points, opts) {
  const o = opts || {};
  const { ctx, w, h } = setupCanvas(canvas, o.height || 260);
  const padL = 52, padR = 14, padT = 14, padB = 28;
  const box = { x: padL, y: padT, w: w - padL - padR, h: h - padT - padB };
  const vals = points.map(p => p.y).filter(v => v !== null && v !== undefined);
  const yMax = niceMax(Math.max.apply(null, vals) * 1.08);
  drawAxes(ctx, box, yMax, 4, points.map(p => p.x));
  const px = i => box.x + (box.w * (i + 0.5)) / points.length;
  const py = v => box.y + box.h - (box.h * v) / yMax;
  // area fill
  ctx.beginPath();
  let started = false;
  points.forEach((p, i) => {
    if (p.y === null || p.y === undefined) { started = false; return; }
    if (!started) { ctx.moveTo(px(i), py(p.y)); started = true; }
    else ctx.lineTo(px(i), py(p.y));
  });
  ctx.lineTo(px(points.length - 1), box.y + box.h);
  ctx.lineTo(px(0), box.y + box.h);
  ctx.closePath();
  const grad = ctx.createLinearGradient(0, box.y, 0, box.y + box.h);
  grad.addColorStop(0, 'rgba(15,95,91,0.22)');
  grad.addColorStop(1, 'rgba(15,95,91,0.02)');
  ctx.fillStyle = grad;
  ctx.fill();
  // line
  ctx.beginPath();
  started = false;
  points.forEach((p, i) => {
    if (p.y === null || p.y === undefined) { started = false; return; }
    if (!started) { ctx.moveTo(px(i), py(p.y)); started = true; }
    else ctx.lineTo(px(i), py(p.y));
  });
  ctx.strokeStyle = o.color || Charts.TEAL;
  ctx.lineWidth = 2.5;
  ctx.lineJoin = 'round';
  ctx.stroke();
  // dots + last value label
  ctx.fillStyle = o.color || Charts.TEAL;
  points.forEach((p, i) => {
    if (p.y === null || p.y === undefined) return;
    ctx.beginPath();
    ctx.arc(px(i), py(p.y), 3, 0, Math.PI * 2);
    ctx.fill();
  });
  const last = points[points.length - 1];
  if (last && last.y !== null && last.y !== undefined) {
    ctx.font = 'bold 12px system-ui, -apple-system, "Segoe UI", sans-serif';
    ctx.fillStyle = Charts.INK;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'bottom';
    ctx.fillText(fmt(last.y), Math.min(px(points.length - 1) - 24, box.x + box.w - 40), py(last.y) - 8);
  }
  if (o.caption) stampCaption(canvas, o.caption);
};

// Vertical bar chart.
Charts.bars = function (canvas, points, opts) {
  const o = opts || {};
  const { ctx, w, h } = setupCanvas(canvas, o.height || 260);
  const padL = 52, padR = 14, padT = 22, padB = 28;
  const box = { x: padL, y: padT, w: w - padL - padR, h: h - padT - padB };
  const vals = points.map(p => p.y).filter(v => v !== null && v !== undefined);
  const yMax = niceMax(Math.max.apply(null, vals) * 1.08);
  drawAxes(ctx, box, yMax, 4, points.map(p => p.x));
  const slot = box.w / points.length;
  const bw = Math.min(46, slot * 0.62);
  points.forEach((p, i) => {
    if (p.y === null || p.y === undefined) return;
    const bh = (box.h * p.y) / yMax;
    const x = box.x + slot * i + (slot - bw) / 2;
    const y = box.y + box.h - bh;
    ctx.fillStyle = o.color || (i === points.length - 1 ? Charts.AMBER : Charts.TEAL);
    ctx.beginPath();
    ctx.roundRect(x, y, bw, bh, [4, 4, 0, 0]);
    ctx.fill();
    if (o.showValues !== false) {
      ctx.font = '11px system-ui, -apple-system, "Segoe UI", sans-serif';
      ctx.fillStyle = Charts.INK;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'bottom';
      ctx.fillText(fmt(p.y), x + bw / 2, y - 4);
    }
  });
  if (o.caption) stampCaption(canvas, o.caption);
};

// Donut chart with a centre label. parts: [{label, value, color}].
Charts.donut = function (canvas, parts, opts) {
  const o = opts || {};
  const { ctx, w, h } = setupCanvas(canvas, o.height || 220);
  const cx = w / 2, cy = h / 2;
  const r = Math.min(w, h) / 2 - 16;
  const inner = r * 0.62;
  const total = parts.reduce((s, p) => s + p.value, 0);
  let a = -Math.PI / 2;
  parts.forEach(p => {
    const sweep = (p.value / total) * Math.PI * 2;
    ctx.beginPath();
    ctx.arc(cx, cy, r, a, a + sweep);
    ctx.arc(cx, cy, inner, a + sweep, a, true);
    ctx.closePath();
    ctx.fillStyle = p.color;
    ctx.fill();
    a += sweep;
  });
  ctx.fillStyle = Charts.INK;
  ctx.font = 'bold 22px system-ui, -apple-system, "Segoe UI", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(o.center || '', cx, cy - 8);
  ctx.fillStyle = Charts.MUTED;
  ctx.font = '12px system-ui, -apple-system, "Segoe UI", sans-serif';
  ctx.fillText(o.centerSub || '', cx, cy + 14);
  if (o.caption) stampCaption(canvas, o.caption);
};

// Horizontal bar list (e.g. age structure). parts: [{label, value}].
Charts.hbars = function (canvas, parts, opts) {
  const o = opts || {};
  const rowH = 34;
  const h = parts.length * rowH + 8;
  const { ctx, w } = setupCanvas(canvas, h);
  const max = Math.max.apply(null, parts.map(p => p.value));
  ctx.font = '13px system-ui, -apple-system, "Segoe UI", sans-serif';
  parts.forEach((p, i) => {
    const y = 4 + i * rowH;
    ctx.fillStyle = Charts.INK;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(p.label, 0, y + 14);
    const bx = 64, bwMax = w - 64 - 52;
    const bw = (bwMax * p.value) / max;
    ctx.fillStyle = o.color || Charts.TEAL;
    ctx.beginPath();
    ctx.roundRect(bx, y + 3, Math.max(bw, 2), 22, 4);
    ctx.fill();
    ctx.fillStyle = Charts.INK;
    ctx.textAlign = 'left';
    ctx.fillText(p.value + '%', bx + bw + 8, y + 14);
  });
  if (o.caption) stampCaption(canvas, o.caption);
};
