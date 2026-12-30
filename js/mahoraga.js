// Mahoraga Trading Bot: el robot entra caminando, saluda y se presenta. Al tocarlo salta y dice lo siguiente.
// El dibujo es el mismo robot de la página del bot, en unidades propias: de pie mide unas 210 y los pies van en y = 0.
(() => {
  const stage = document.getElementById('mahStage');
  if (!stage) return;
  const canvas = stage.querySelector('canvas'), bubble = stage.querySelector('.mah-bubble');
  const link = document.getElementById('mahLink');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const METAL = '#f2b90f', SOMBRA = '#b07e08', HUECO = '#10201a', FOSFORO = '#3ddc84';
  const { sin, cos, abs, max, min, PI, hypot } = Math;
  const lerp = (a, b, k) => a + (b - a) * k;

  const TXT = {
    es: [
      'Hola, ¿cómo estás? Soy Mahoraga, un bot de trading.',
      'Hago operaciones, mayormente en el oro y en Bitcoin.',
      'Puedes ver mi rendimiento visitándome aquí.',
      'Y muy pronto estaré disponible al público.',
    ],
    en: [
      "Hi, how are you? I'm Mahoraga, a trading bot.",
      'I trade mostly gold and Bitcoin.',
      'You can see my performance by visiting me here.',
      "And very soon I'll be available to the public.",
    ],
  };
  const lines = () => TXT[(document.documentElement.lang || 'es').startsWith('en') ? 'en' : 'es'];

  // x: posición; los demás van de 0 a 1 y se acercan solos a su meta.
  const s = { t: 0, x: 0, anda: 0, paso: 0, saluda: 0, activos: 0, salto: 0, mx: 0, my: 0 };
  const meta = { saluda: 0, activos: 0, mx: 0, my: 0 };
  let W = 0, H = 0, esc = 1, linea = -1, letras = 0, espera = 0, estado = 'fuera';

  const size = () => {
    const r = stage.getBoundingClientRect(), d = min(devicePixelRatio || 1, 2);
    const w = stage.clientWidth || r.width, h = stage.clientHeight || r.height;
    canvas.width = w * d; canvas.height = h * d;
    esc = h / 330; W = w / esc; H = 330;
    ctx.setTransform(d * esc, 0, 0, d * esc, 0, 0);
  };

  const rr = (x, y, w, h, r, c) => { ctx.fillStyle = c; ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fill(); };
  const disc = (x, y, r, c) => { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); };
  const trazo = (c, w, f) => { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.lineCap = ctx.lineJoin = 'round'; ctx.beginPath(); f(); ctx.stroke(); };

  function robot() {
    const t = s.t, rumbo = s.anda;
    const sube = sin(t * 2.2) * 1.2 * (1 - s.anda) - abs(sin(s.paso)) * 3 * s.anda;
    const cadera = -55 + sube, hombros = cadera - 64;
    for (const l of [-1, 1]) {
      const f = s.paso + (l > 0 ? PI : 0);
      const px = l * 14 + sin(f) * 10 * s.anda, py = -max(0, cos(f)) * 8 * s.anda;
      const d = hypot(px - l * 13, py - 9 - cadera) / 2, dobla = max(0, 23 - d) * 1.3;
      trazo(SOMBRA, 10, () => { ctx.moveTo(l * 13, cadera); ctx.lineTo((l * 13 + px) / 2 + l * dobla, (cadera + py - 9) / 2); ctx.lineTo(px, py - 9); });
      rr(px - 12 + rumbo * 3, py - 11, 24, 11, 5, METAL);
    }
    rr(-9, hombros - 12, 18, 18, 0, SOMBRA);
    rr(-30, hombros, 60, cadera + 2 - hombros, [20, 20, 10, 10], METAL);
    rr(-18, hombros + 16, 36, 18, 5, HUECO);
    trazo(FOSFORO, 1.8, () => {
      for (let i = 0; i <= 28; i++) {
        const f = (((i / 28 * 2 - t * 1.4) % 1) + 1) % 1;
        ctx.lineTo(-14 + i, hombros + 28 - max(0, 1 - abs(f - .5) * 8) * 9);
      }
    });
    // cabeza
    ctx.save();
    ctx.translate(0, hombros - 8);
    ctx.rotate(rumbo * .05 - s.saluda * .07);
    trazo(SOMBRA, 4, () => { ctx.moveTo(0, -60); ctx.lineTo(0, -76); });
    disc(0, -79, 6, SOMBRA);
    ctx.globalAlpha = (sin(t * 4) + 1) / 2; disc(0, -79, 6, FOSFORO); ctx.globalAlpha = 1;
    rr(-45, -40, 90, 22, 6, SOMBRA);
    rr(-38, -60, 76, 60, 20, METAL);
    rr(-30.5 + rumbo * 2 + s.mx * 1.5, -47, 61, 33, 14, HUECO);
    for (const l of [-12, 12]) {
      const ex = l + s.mx * 7, ey = -30.5 + s.my * 5;
      if (!reduced && t % 4.3 < .14) trazo(FOSFORO, 3, () => { ctx.moveTo(ex - 6, ey); ctx.lineTo(ex + 6, ey); });
      else rr(ex - 5, ey - 7.5, 10, 15, 5, FOSFORO);
    }
    ctx.restore();
    // brazos
    for (const l of [-1, 1]) {
      const hx = l * 27, hy = hombros + 18;
      let mx = l * 39 + sin(s.paso + (l > 0 ? 0 : PI)) * 9 * s.anda, my = hombros + 60;
      let cx = hx + l * 4, cy = my + 2;
      if (l > 0) {
        mx = lerp(mx, 56 + sin(t * 9) * 9, s.saluda); my = lerp(my, hombros - 30, s.saluda);
        cx = lerp(cx, 62, s.saluda); cy = lerp(cy, hombros + 22, s.saluda);
      }
      trazo(SOMBRA, 11, () => { ctx.moveTo(hx, hy); ctx.quadraticCurveTo(cx, cy, mx, my); });
      disc(mx, my, 7.5, METAL);
    }
  }

  // Un lingote y una moneda que suben del suelo cuando habla del oro y de Bitcoin.
  function activos(suelo) {
    const k = s.activos;
    if (k < .01) return;
    const lado = min(125, W / 2 - 38), y = suelo - 46 * k + sin(s.t * 2) * 3 * k;
    ctx.save();
    ctx.globalAlpha = k;
    ctx.translate(s.x - lado, y);
    ctx.fillStyle = '#ffd75e'; ctx.beginPath(); ctx.moveTo(-20, -12); ctx.lineTo(20, -12); ctx.lineTo(28, 0); ctx.lineTo(-28, 0); ctx.fill();
    rr(-28, 0, 56, 17, [0, 0, 3, 3], '#d99a0b');
    ctx.translate(lado * 2, 2 + sin(s.t * 2 + 1) * 3);
    disc(0, 0, 24, '#c96f0b'); disc(0, 0, 20, '#f7931a');
    ctx.fillStyle = '#fff'; ctx.font = '900 25px Montserrat, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('₿', 0, 1);
    ctx.restore();
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);
    // lluvia de números
    ctx.font = '600 11px "JetBrains Mono", monospace'; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic'; ctx.fillStyle = FOSFORO;
    for (let c = 0; c * 34 < W; c++) {
      const cab = (s.t * (16 + c * 7 % 13) + c * 97) % (H + 160);
      for (let i = 0; i < 9; i++) {
        const y = Math.floor((cab - i * 16) / 16) * 16;
        if (y < 0 || y > H) continue;
        ctx.globalAlpha = .3 * (1 - i / 9);
        ctx.fillText((c * 7 + y / 16 * 3) % 10, c * 34 + 14, y);
      }
    }
    ctx.globalAlpha = 1;
    const suelo = H - 22;
    rr(0, suelo, W, 3, 0, '#1f4a38');
    ctx.fillStyle = 'rgba(0,0,0,.45)'; ctx.beginPath(); ctx.ellipse(s.x, suelo + 2, 40 - s.salto * 14, 5, 0, 0, 7); ctx.fill();
    activos(suelo);
    ctx.save(); ctx.translate(s.x, suelo - s.salto * 26); robot(); ctx.restore();
  }

  const decir = i => {
    linea = i; letras = reduced ? 999 : 0; espera = 0; estado = 'habla';
    meta.saluda = i === 0 || i === 3 ? 1 : 0;
    meta.activos = i === 1 ? 1 : 0;
    link.classList.toggle('mah-link--on', i === 2);
    bubble.classList.add('on');
    if (reduced) { s.activos = meta.activos; s.saluda = meta.saluda; bubble.textContent = lines()[i]; draw(); }
  };

  function step(dt) {
    s.t += dt;
    for (const k in meta) s[k] += (meta[k] - s[k]) * min(1, dt * 7);
    if (brinco > 0) { brinco = max(0, brinco - dt * 2.2); s.salto = sin(brinco * PI); }
    if (estado === 'entra') {
      const falta = W / 2 - s.x;
      s.anda = min(1, falta / 30 + .15);
      s.x += min(falta, 95 * s.anda * dt); s.paso += dt * 9;
      if (falta < 1) { s.x = W / 2; estado = 'llega'; }
    } else {
      s.x = W / 2;
      s.anda = max(0, s.anda - dt * 5);
      if (estado === 'llega' && !s.anda) decir(0);
      if (estado === 'habla') {
        const txt = lines()[linea];
        letras += dt * 32;
        const n = Math.floor(letras);
        bubble.textContent = txt.slice(0, n) + (n < txt.length ? '_' : '');
        if (n >= txt.length && (espera += dt) > 2.6) {
          if (linea < 3) decir(linea + 1);
          else { meta.saluda = 0; estado = 'quieto'; }
        }
      }
      // al terminar deja la última frase a la vista y sigue mirando al visitante
      if (estado === 'quieto') bubble.textContent = lines()[linea];
    }
  }

  let brinco = 0;
  stage.addEventListener('click', () => {
    if (estado === 'fuera' || estado === 'entra' || estado === 'llega') return;
    if (!reduced) brinco = 1;
    decir((linea + 1) % 4);
  });
  addEventListener('pointermove', e => {
    if (!visible || reduced) return;
    const r = stage.getBoundingClientRect();
    meta.mx = max(-1, min(1, (e.clientX - r.left - r.width / 2) / 400));
    meta.my = max(-1, min(1, (e.clientY - r.top - r.height / 2) / 300));
  }, { passive: true });

  let visible = false, corriendo = false, antes = 0;
  const tick = now => {
    const dt = min(.05, (now - antes) / 1000 || 0); antes = now;
    step(dt); draw();
    if (visible) requestAnimationFrame(tick); else corriendo = false;
  };

  size();
  new ResizeObserver(() => { size(); if (estado !== 'entra' && estado !== 'fuera') s.x = W / 2; draw(); }).observe(stage);
  if (reduced) { s.t = 1; s.x = W / 2; decir(0); new MutationObserver(() => { bubble.textContent = lines()[linea]; }).observe(document.documentElement, { attributeFilter: ['lang'] }); return; }
  s.x = -60;
  new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    if (!visible) return;
    if (estado === 'fuera') estado = 'entra';
    if (!corriendo) { corriendo = true; antes = performance.now(); requestAnimationFrame(tick); }
  }, { threshold: .35 }).observe(stage);
})();
