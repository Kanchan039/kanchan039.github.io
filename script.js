const root = document.documentElement;
const save = v => { try { localStorage.setItem('theme', v); } catch {} };
try { const t = localStorage.getItem('theme'); if (t) root.dataset.theme = t; } catch {}

// Interactive Vietoris-Rips complex
const canvas = document.getElementById('complex'), ctx = canvas.getContext('2d');
const slider = document.getElementById('radius'), stats = document.getElementById('stats');
let w, h, drag = null;
const pts = Array.from({ length: 18 }, () => ({ x: Math.random(), y: Math.random() }));
const pos = p => [12 + p.x * (w - 24), 12 + p.y * (h - 24)];

function draw() {
  const css = getComputedStyle(root), r = +slider.value, P = pts.map(pos);
  const near = (i, j) => Math.hypot(P[i][0] - P[j][0], P[i][1] - P[j][1]) < r;
  const group = P.map((_, i) => i);
  const find = i => group[i] === i ? i : (group[i] = find(group[i]));
  let edges = 0, tris = 0;
  ctx.clearRect(0, 0, w, h);
  const path = ids => { ctx.beginPath(); ids.forEach(i => ctx.lineTo(...P[i])); };
  for (let i = 0; i < P.length; i++)
    for (let j = i + 1; j < P.length; j++) {
      if (!near(i, j)) continue;
      edges++; group[find(i)] = find(j);
      for (let k = j + 1; k < P.length; k++)
        if (near(i, k) && near(j, k)) {
          tris++; path([i, j, k]);
          ctx.fillStyle = css.getPropertyValue('--gold'); ctx.globalAlpha = 0.08; ctx.fill();
        }
      path([i, j]); ctx.globalAlpha = 0.45; ctx.strokeStyle = css.getPropertyValue('--accent'); ctx.stroke();
    }
  ctx.globalAlpha = 1; ctx.fillStyle = css.getPropertyValue('--accent');
  P.forEach(p => { ctx.beginPath(); ctx.arc(...p, 5, 0, 7); ctx.fill(); });
  const pieces = new Set(P.map((_, i) => find(i))).size;
  stats.textContent = `Points: ${P.length}, edges: ${edges}, triangles: ${tris}, connected pieces: ${pieces}`;
}
function resize() {
  const d = window.devicePixelRatio || 1;
  w = canvas.clientWidth; h = canvas.clientHeight;
  canvas.width = w * d; canvas.height = h * d;
  ctx.setTransform(d, 0, 0, d, 0, 0); draw();
}
const at = e => ({
  x: Math.min(1, Math.max(0, (e.offsetX - 12) / (w - 24))),
  y: Math.min(1, Math.max(0, (e.offsetY - 12) / (h - 24)))
});
canvas.onpointerdown = e => {
  drag = pts.find(p => Math.hypot(pos(p)[0] - e.offsetX, pos(p)[1] - e.offsetY) < 16);
  if (!drag && pts.length < 40) pts.push(drag = at(e));
  canvas.setPointerCapture(e.pointerId); draw();
};
canvas.onpointermove = e => { if (drag) { Object.assign(drag, at(e)); draw(); } };
canvas.onpointerup = canvas.onpointercancel = () => drag = null;
slider.oninput = draw;
addEventListener('resize', resize);
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', draw);

document.getElementById('theme').onclick = () => {
  const dark = root.dataset.theme ? root.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
  save(root.dataset.theme = dark ? 'light' : 'dark'); draw();
};

// Experience filter
const filters = document.querySelectorAll('[data-f]');
filters.forEach(b => b.onclick = () => {
  filters.forEach(x => x.setAttribute('aria-pressed', x === b));
  document.querySelectorAll('#jobs li').forEach(li => li.hidden = b.dataset.f !== 'all' && li.dataset.kind !== b.dataset.f);
});

// Highlight the section being read
const spy = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) document.querySelectorAll('nav a').forEach(a => a.classList.toggle('on', a.hash === '#' + e.target.id));
}), { rootMargin: '-30% 0px -60% 0px' });
document.querySelectorAll('section').forEach(s => spy.observe(s));
resize();
