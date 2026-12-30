/* DESENHOS.JS - cria os personagens em pixel art por código.
   Cada POSE diz onde ficam quadril, mãos e pés. O jogo desenha o boneco,
   "arredonda" as cores para uma paleta pequena e guarda o quadro pronto. */

const TINTA = '#20142b';

const ESPECIES = {
  tonelada: {
    esc: 1, membro: 7, tronco: [12, 15], cabeca: 'capivara',
    c: { pele: '#a8693a', luz: '#cf8f52', sombra: '#75432a', barriga: '#dda869', roupa: '#d8322f', roupa2: '#96202f', mao: '#f4ead2', mao2: '#bfae95', extra: '#ff5a43', focinho: '#5e3527' }
  },
  bigorna: {
    esc: 1, membro: 7, tronco: [12, 15], cabeca: 'capivara', laranja: true,
    c: { pele: '#94623f', luz: '#bd8856', sombra: '#65402f', barriga: '#d2a273', roupa: '#1c8fae', roupa2: '#125a7a', mao: '#ffe07a', mao2: '#c99a3a', extra: '#35c3d6', focinho: '#4d3029', fruta: '#ff9a1f', folha: '#4fae3c' }
  },
  rato: {
    esc: .92, membro: 5, tronco: [8.5, 13], cabeca: 'rato', rabo: 'fino', colete: true,
    c: { pele: '#8d8f9e', luz: '#b7bac4', sombra: '#5f6074', barriga: '#c9c6c6', roupa: '#6d4aa5', roupa2: '#47307a', mao: '#e8a3a0', mao2: '#b56f77', extra: '#e8a3a0', focinho: '#e0647a' }
  },
  ratao: {
    esc: 1.08, membro: 6.5, tronco: [10.5, 14], cabeca: 'rato', rabo: 'fino', colete: true,
    c: { pele: '#6d5a57', luz: '#94796f', sombra: '#473a40', barriga: '#a68f80', roupa: '#d99a1e', roupa2: '#96601a', mao: '#d98d84', mao2: '#9c5b60', extra: '#d98d84', focinho: '#c94a5c' }
  },
  quati: {
    esc: .98, membro: 5.5, tronco: [9, 14], cabeca: 'quati', rabo: 'listrado', colete: true,
    c: { pele: '#b5703a', luz: '#dd9a55', sombra: '#7c4630', barriga: '#ecc88f', roupa: '#2f9e62', roupa2: '#1d6a4c', mao: '#4a3034', mao2: '#33222b', extra: '#f2d13c', focinho: '#33222b' }
  },
  tatu: {
    esc: 1.05, membro: 7, tronco: [12, 14], cabeca: 'tatu', casco: true,
    c: { pele: '#c79a86', luz: '#e6c0a8', sombra: '#8f6562', barriga: '#efd3ba', roupa: '#3f5f86', roupa2: '#2b3f63', mao: '#c79a86', mao2: '#8f6562', extra: '#7f93a8', focinho: '#8f6562', casco1: '#8499ab', casco2: '#5b6d86', casco3: '#b3c6cd' }
  },
  jacare: {
    esc: 1.6, membro: 7.5, tronco: [13, 16], cabeca: 'jacare', rabo: 'grosso', colete: true,
    c: { pele: '#4d9a46', luz: '#83c455', sombra: '#2b6643', barriga: '#e3d98c', roupa: '#3a2b45', roupa2: '#271b33', mao: '#4d9a46', mao2: '#2b6643', extra: '#ffcf3f', focinho: '#2b6643', dente: '#fff8e4', lente: '#ff4f4f' }
  }
};

/* ---- POSES ----
   h: quadril [x,y] | inc: inclinação do tronco | pF,pT: pé da frente/de trás
   mF,mT: mão da frente/de trás (a partir do ombro) | cb: giro da cabeça
   rot: gira o corpo inteiro | cara: 'n' normal, 'b' bravo, 'd' dor | punho: tamanho da mão da frente */
const P = (o) => Object.assign({ h: [0, -21], inc: .06, pF: [8, 0], pT: [-8, 0], mF: [13, 3], mT: [9, 7], cb: 0, rot: 0, cara: 'n', punho: 1, punhoT: 1 }, o);
const passo = (i, n, a, s, extra) => {
  const f = i / n * Math.PI * 2;
  return P(Object.assign({
    h: [0, -21 - Math.abs(Math.sin(f)) * 1.5],
    pF: [Math.sin(f) * a, -Math.max(0, Math.cos(f)) * s], pT: [-Math.sin(f) * a, -Math.max(0, -Math.cos(f)) * s],
    mF: [7 - Math.sin(f) * a * .7, 9], mT: [5 + Math.sin(f) * a * .7, 9]
  }, extra));
};
const seis = [0, 1, 2, 3, 4, 5];
const POSES = {
  parado: [P({}), P({ h: [0, -20.5], mF: [13, 4] }), P({ h: [0, -20], mF: [13, 5], mT: [9, 8] }), P({ h: [0, -20.5], mF: [13, 4] })],
  andar: seis.map(i => passo(i, 6, 10, 5, { mF: [11 - Math.sin(i / 6 * 6.28) * 4, 5], mT: [7 + Math.sin(i / 6 * 6.28) * 4, 8] })),
  correr: seis.map(i => passo(i, 6, 16, 10, { inc: .38, cara: 'b' })),
  soco1: [P({ inc: -.08, mF: [2, 8], cara: 'b' }), P({ inc: .24, mF: [21, -1], mT: [2, 8], pF: [11, 0], cara: 'b', punho: 1.25 })],
  soco2: [P({ inc: 0, mT: [-6, 6], cara: 'b' }), P({ h: [3, -20], inc: .34, mT: [23, 0], mF: [1, 9], pF: [13, 0], pT: [-10, 0], cara: 'b', punhoT: 1.25 })],
  chute: [P({ inc: -.1, pF: [8, -13], cara: 'b' }), P({ inc: -.42, pF: [24, -24], pT: [-3, 0], mF: [6, 10], mT: [-8, 9], cara: 'b' })],
  final: [P({ h: [0, -15], inc: .5, mF: [-5, 13], mT: [8, 6], cara: 'b', punho: 1.4 }), P({ h: [5, -22], inc: .3, mF: [21, -4], pF: [14, 0], pT: [-9, 0], cara: 'b', punho: 2 }), P({ h: [5, -26], inc: -.12, mF: [11, -20], mT: [-5, 10], pF: [7, -5], pT: [-5, 0], cara: 'b', punho: 2 })],
  pulo: [P({ h: [0, -23], pF: [8, -10], pT: [-6, -5], mF: [10, -10], mT: [-10, -6] }), P({ h: [0, -23], pF: [7, -4], pT: [-8, -8], mF: [13, -6], mT: [-11, -4] })],
  voadora: [P({ h: [0, -24], inc: -.45, pF: [23, -17], pT: [-4, -15], mF: [4, 9], mT: [-12, 3], cara: 'b' })],
  investida: [P({ h: [4, -20], inc: .95, cb: -.35, pF: [10, -3], pT: [-16, -3], mF: [-7, 9], mT: [-9, 7], cara: 'b' })],
  dor: [P({ h: [-2, -20], inc: -.32, cb: -.25, mF: [10, 5], mT: [6, 10], cara: 'd' }), P({ h: [-2, -19], inc: .5, cb: .3, mF: [7, 11], mT: [4, 12], cara: 'd' })],
  voando: [P({ h: [0, -26], rot: -1.0, pF: [15, -18], pT: [8, -8], mF: [12, -12], mT: [6, -14], cara: 'd' })],
  caido: [P({ h: [4, -10], rot: -1.5, inc: 0, pF: [6, 10], pT: [-3, 11], mF: [9, -11], mT: [-9, -12], cara: 'd' })],
  levanta: [P({ h: [0, -13], inc: .6, pF: [9, 0], pT: [-9, 0], mF: [6, 16], mT: [2, 14] })],
  giro: [P({ inc: .05, mF: [20, 0], mT: [-20, 0], pF: [9, 0], pT: [-9, 0], cara: 'b', punho: 1.3, punhoT: 1.3 }), P({ h: [0, -23], inc: 0, mF: [6, 4], mT: [-6, 4], pF: [5, -2], pT: [-5, 0], cara: 'b' })],
  arma: [P({ inc: -.2, mF: [-7, -17], mT: [8, 7], cara: 'b' }), P({ h: [3, -20], inc: .35, mF: [20, 1], mT: [-3, 9], pF: [13, 0], pT: [-10, 0], cara: 'b' }), P({ h: [3, -19], inc: .45, mF: [12, 14], mT: [-3, 9], pF: [13, 0], pT: [-10, 0], cara: 'b' })],
  joga: [P({ inc: -.2, mF: [-6, -16], mT: [-2, -17], cara: 'b' }), P({ inc: .4, mF: [18, 3], mT: [16, 6], pF: [12, 0], cara: 'b' })],
  aviso: [P({ h: [-2, -17], inc: -.18, mF: [-3, 9], mT: [-8, 8], pF: [10, 0], pT: [-10, 0], cara: 'b' })],
  vitoria: [P({ mF: [9, -18], mT: [-9, -18] }), P({ h: [0, -23], mF: [8, -19], mT: [-8, -19] })]
};

const girar = (x, y, a) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];

// Descobre onde fica o cotovelo/joelho e limita o alcance do braço/perna
function membroIK(ax, ay, bx, by, l1, l2, lado) {
  const ang = Math.atan2(by - ay, bx - ax);
  const d = Math.max(2, Math.min(Math.hypot(bx - ax, by - ay), l1 + l2 - .1));
  const q = Math.acos(Math.max(-1, Math.min(1, (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d)))) * lado;
  return [ax + Math.cos(ang + q) * l1, ay + Math.sin(ang + q) * l1, ax + Math.cos(ang) * d, ay + Math.sin(ang) * d];
}

function linha(c, pts, w, cor) {
  c.strokeStyle = cor; c.lineWidth = w; c.lineCap = c.lineJoin = 'round';
  c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.stroke();
}
function bola(c, x, y, rx, ry, cor, borda = true, rot = 0) {
  c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, 7);
  if (borda) { c.strokeStyle = TINTA; c.lineWidth = 2.6; c.stroke(); }
  c.fillStyle = cor; c.fill();
}
function forma(c, pts, cor, borda = true) { // polígono de cantos arredondados
  c.beginPath();
  const n = pts.length, meio = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const ini = meio(pts[n - 1], pts[0]); c.moveTo(...ini);
  for (let i = 0; i < n; i++) { const m = meio(pts[i], pts[(i + 1) % n]); c.quadraticCurveTo(pts[i][0], pts[i][1], m[0], m[1]); }
  c.closePath();
  if (borda) { c.strokeStyle = TINTA; c.lineWidth = 2.6; c.stroke(); }
  c.fillStyle = cor; c.fill();
}
function olho(c, x, y, cara, bravo) {
  if (cara === 'd') { linha(c, [[x - 2, y - 2], [x + 1.5, y], [x - 2, y + 2]], 1.4, TINTA); return; }
  c.fillStyle = '#fff'; c.fillRect(x - 2, y - 2, 5, 4);
  c.fillStyle = TINTA; c.fillRect(x + 1, y - 1, 2, 3);
  if (cara === 'b' || bravo) linha(c, [[x - 3, y - 4], [x + 4, y - 1.5]], 1.8, TINTA);
  else { c.fillStyle = TINTA; c.fillRect(x - 3, y - 3, 7, 2); }
}

const CABECAS = {
  capivara(c, k, cara, sp) {
    bola(c, -8, -10, 3.2, 3.6, k.sombra);
    forma(c, [[-14, -11], [2, -13], [17, -10], [20, -6], [20, 8], [15, 11], [-2, 12], [-14, 10]], k.pele);
    c.save(); c.clip();
    c.fillStyle = k.luz; c.fillRect(-14, -13, 34, 5);
    c.fillStyle = k.sombra; c.fillRect(-14, 7, 30, 6);
    c.fillStyle = k.focinho; c.beginPath(); c.ellipse(19, -4, 5.5, 5, 0, 0, 7); c.fill();
    c.fillStyle = k.extra; c.fillRect(-14, -9, 17, 4);
    c.restore();
    linha(c, [[-13, -7], [-19, -9]], 4.4, TINTA); linha(c, [[-13, -6], [-18, -2]], 4.4, TINTA);
    linha(c, [[-12, -7], [-19, -9]], 2.2, k.extra); linha(c, [[-12, -6], [-18, -2]], 2.2, k.extra);
    c.fillStyle = TINTA; c.fillRect(17, -6, 2, 2);
    linha(c, cara === 'd' ? [[11, 6], [15, 4], [17, 6]] : [[10, 5], [17, 5]], 1.5, TINTA);
    if (cara === 'b') { c.fillStyle = '#fff'; c.fillRect(14, 5, 3, 3); }
    olho(c, 6, -2, cara);
    if (sp.laranja) { bola(c, -1, -17, 5, 4.6, k.fruta); c.fillStyle = '#ffe07a'; c.fillRect(-3, -20, 2, 2); linha(c, [[0, -21], [4, -23]], 2, k.folha); }
  },
  rato(c, k, cara) {
    bola(c, -7, -10, 6.5, 6.5, k.pele); bola(c, -7, -10, 3.6, 3.8, k.extra, false);
    forma(c, [[-11, -10], [2, -11], [11, -3], [21, 2], [17, 6], [4, 9], [-10, 8]], k.pele);
    c.save(); c.clip(); c.fillStyle = k.luz; c.fillRect(-12, -12, 18, 5); c.fillStyle = k.sombra; c.fillRect(-12, 5, 34, 6); c.restore();
    bola(c, 18, 2, 2.4, 2.2, k.focinho);
    c.fillStyle = '#fff'; c.fillRect(11, 6, 3, 4);
    olho(c, 4, -3, cara, true);
  },
  quati(c, k, cara) {
    bola(c, -8, -8, 3.6, 4, k.sombra);
    forma(c, [[-11, -10], [3, -11], [10, -5], [24, -7], [25, -2], [10, 6], [0, 9], [-11, 8]], k.pele);
    c.save(); c.clip(); c.fillStyle = k.barriga; c.fillRect(-12, 4, 24, 6); c.fillStyle = k.focinho; c.fillRect(-1, -6, 11, 6); c.restore();
    bola(c, 23, -5, 2.4, 2.4, k.focinho);
    olho(c, 4, -3, cara, true);
    forma(c, [[-13, -9], [-11, -17], [3, -17], [7, -8]], k.extra);
    linha(c, [[-10, -9], [-19, -8]], 5, TINTA); linha(c, [[-10, -9], [-19, -8]], 2.6, k.extra);
  },
  tatu(c, k, cara) {
    linha(c, [[-3, -7], [-6, -17]], 7, TINTA); linha(c, [[-3, -7], [-6, -17]], 4, k.pele);
    linha(c, [[-8, -6], [-13, -14]], 7, TINTA); linha(c, [[-8, -6], [-13, -14]], 4, k.sombra);
    forma(c, [[-11, -9], [2, -10], [12, -2], [22, 3], [19, 7], [2, 9], [-10, 8]], k.pele);
    c.save(); c.clip(); c.fillStyle = k.casco1; c.fillRect(-12, -12, 12, 11); c.fillStyle = k.casco2; c.fillRect(-7, -12, 2, 11); c.fillRect(-2, -12, 2, 11); c.fillStyle = k.sombra; c.fillRect(-12, 6, 34, 5); c.restore();
    bola(c, 19, 4, 2, 2, k.focinho);
    olho(c, 5, -2, cara, true);
  },
  jacare(c, k, cara) {
    const abre = cara === 'b' ? .3 : cara === 'd' ? .2 : .04;
    c.save(); c.translate(-2, 3); c.rotate(abre);
    forma(c, [[-8, -2], [28, 0], [29, 6], [4, 9], [-9, 6]], k.barriga);
    c.fillStyle = k.dente; for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(6 + i * 4, 1); c.lineTo(8 + i * 4, -3); c.lineTo(10 + i * 4, 1); c.fill(); }
    c.restore();
    forma(c, [[-13, -10], [0, -12], [8, -6], [24, -6], [30, -5], [30, 3], [6, 4], [-12, 7]], k.pele);
    c.save(); c.clip(); c.fillStyle = k.luz; c.fillRect(-14, -13, 45, 6); c.fillStyle = k.sombra; c.fillRect(-14, 1, 45, 4); c.restore();
    c.fillStyle = k.dente; for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(9 + i * 4, 2); c.lineTo(11 + i * 4, 6.5); c.lineTo(13 + i * 4, 2); c.fill(); }
    bola(c, 25, -6, 2.6, 2, k.sombra);
    bola(c, 0, -10, 5, 4.5, k.pele);
    if (cara === 'd') olho(c, 1, -9, 'd');
    else { linha(c, [[-9, -9], [7, -8]], 2.4, TINTA); forma(c, [[-4, -12], [8, -11], [7, -4], [-3, -5]], k.lente); c.fillStyle = '#fff'; c.fillRect(0, -10, 2, 2); }
  }
};

function desenhaBoneco(c, sp, p) {
  const k = sp.c, w = sp.membro, [rx, ry] = sp.tronco;
  c.translate(p.h[0], p.h[1]); c.rotate(p.rot);
  const [ox, oy] = girar(0, -ry * 1.2, p.inc);            // ombro
  const pe = (q) => [q[0] - p.h[0] + (p.rot ? p.h[0] : 0), p.rot ? q[1] + 12 : q[1] - p.h[1] - 2];
  const perna = (dest, fundo) => {
    const [qx, qy] = [fundo ? -3 : 3, -1], d = pe(dest);
    const [jx, jy, fx, fy] = membroIK(qx, qy, d[0], d[1], 11, 11, -1);
    linha(c, [[qx, qy], [jx, jy], [fx, fy]], w + 3, TINTA);
    linha(c, [[jx, jy], [fx, fy]], w, fundo ? k.sombra : k.pele);
    linha(c, [[qx, qy], [jx, jy]], w + .6, fundo ? k.roupa2 : k.roupa);
    const a = Math.max(-.9, Math.min(.5, Math.atan2(fy - jy, fx - jx) - Math.PI / 2)) * .8;
    bola(c, fx + 2.5, fy, w * .85, w * .5, fundo ? k.sombra : k.pele, true, a);
  };
  let mao = null;
  const braco = (m, fundo) => {
    const sx = ox + (fundo ? -2 : 1), sy = oy + 3;
    const [jx, jy, fx, fy] = membroIK(sx, sy, sx + m[0], sy + m[1], 10.5, 11, 1);
    linha(c, [[sx, sy], [jx, jy], [fx, fy]], w + 2.6, TINTA);
    linha(c, [[sx, sy], [jx, jy], [fx, fy]], w - .4, fundo ? k.sombra : k.pele);
    if (!fundo) linha(c, [[sx, sy - 1.4], [jx, jy - 1.4]], 1.8, k.luz);
    const r = w * .62 * (fundo ? p.punhoT : p.punho);
    bola(c, fx, fy, r, r, fundo ? k.mao2 : k.mao);
    if (!fundo) {
      if (r > 5.5) { linha(c, [[fx + r * .3, fy - r * .5], [fx + r * .3, fy + r * .5]], 1.2, k.mao2); }
      mao = { x: fx, y: fy, a: Math.atan2(fy - jy, fx - jx) };
    }
  };
  // rabo
  if (sp.rabo === 'fino') { const q = [[-5, 0], [-14, 3], [-20, -3], [-27, -4]]; linha(c, q, 4.4, TINTA); linha(c, q, 2, k.extra); }
  if (sp.rabo === 'listrado') {
    const q = [[-5, -2], [-14, -2], [-20, -10], [-20, -20], [-16, -27]]; linha(c, q, 9, TINTA); linha(c, q, 6, k.pele);
    for (const [x, y] of [[-12, -2], [-19, -8], [-20, -16], [-17, -25]]) bola(c, x, y, 3, 2.2, k.sombra, false);
  }
  if (sp.rabo === 'grosso') {
    forma(c, [[-2, -10], [-16, -2], [-27, 4], [-38, 4], [-28, 12], [-10, 12], [0, 6]], k.pele);
    for (let i = 0; i < 4; i++) forma(c, [[-8 - i * 6, -5 + i * 3], [-12 - i * 6, -11 + i * 3.4], [-14 - i * 6, -2 + i * 3]], k.sombra);
  }
  if (p.punhoT <= 1) braco(p.mT, true);
  perna(p.pT, true); perna(p.pF, false);
  // tronco
  c.save(); c.rotate(p.inc);
  if (sp.casco) {
    bola(c, -5, -ry * .75, rx + 3, ry + 3, k.casco1);
    c.save(); c.clip(); c.fillStyle = k.casco3; c.fillRect(-26, -30, 30, 7);
    for (let i = 0; i < 5; i++) linha(c, [[-24, -23 + i * 6], [8, -26 + i * 6]], 1.8, k.casco2); c.restore();
  }
  bola(c, 0, -ry * .68, rx, ry, k.pele);
  c.save(); c.clip();
  c.fillStyle = k.sombra; c.fillRect(-rx, -40, rx * .55, 60);
  c.beginPath(); c.fillStyle = k.barriga; c.ellipse(rx * .5, -ry * .55, rx * .72, ry * .72, 0, 0, 7); c.fill();
  if (sp.pintas) { c.fillStyle = TINTA; for (const [x, y] of [[-9, -20], [-5, -13], [-10, -8], [-3, -23], [-1, -17]]) c.fillRect(x, y, 3, 2.6); }
  if (sp.colete) { c.fillStyle = k.roupa; c.fillRect(-rx - 1, -40, rx * 1.15, 60); c.fillStyle = k.roupa2; c.fillRect(-rx - 1, -40, rx * .45, 60); }
  c.fillStyle = k.roupa; c.fillRect(-rx, -3, rx * 2, 12); c.fillStyle = k.roupa2; c.fillRect(-rx, -4, rx * 2, 2);
  c.restore();
  if (sp.rabo === 'grosso') linha(c, [[-4, -ry * 1.45], [4, -ry * 1.05], [9, -ry * 1.4]], 2.2, k.extra);
  c.restore();
  // cabeça
  const [cx, cy] = girar(4, -ry * 1.2 - 11, p.inc);
  c.save(); c.translate(cx, cy); c.rotate(p.inc * .35 + p.cb); CABECAS[sp.cabeca](c, k, p.cara, sp); c.restore();
  if (p.punhoT > 1) braco(p.mT, true); // soco com a mão de trás passa na frente do corpo
  braco(p.mF, false);
  return mao;
}

function desenhaBola(c, sp, i) { // tatu enrolado
  const k = sp.c; c.translate(0, -16); c.rotate(i * Math.PI / 4);
  bola(c, 0, 0, 16, 16, k.casco1); c.save(); c.clip();
  c.fillStyle = k.casco3; c.fillRect(-16, -16, 32, 8);
  for (let j = -2; j < 3; j++) linha(c, [[j * 7, -18], [j * 9, 18]], 2, k.casco2);
  c.restore(); bola(c, 9, 9, 4, 3, k.pele);
}

// Transforma o desenho suave em pixel art: sem transparência parcial e só com cores da paleta
function pixelar(tela, paleta) {
  const c = tela.getContext('2d', { willReadFrequently: true }), im = c.getImageData(0, 0, tela.width, tela.height), d = im.data, memo = new Map();
  for (let i = 0; i < d.length; i += 4) {
    if (d[i + 3] < 128) { d[i + 3] = 0; continue; }
    const key = (d[i] >> 2) << 12 | (d[i + 1] >> 2) << 6 | d[i + 2] >> 2;
    let m = memo.get(key);
    if (!m) {
      let melhor = 1e9;
      for (const q of paleta) { const e = (q[0] - d[i]) ** 2 + (q[1] - d[i + 1]) ** 2 + (q[2] - d[i + 2]) ** 2; if (e < melhor) { melhor = e; m = q; } }
      memo.set(key, m);
    }
    d[i] = m[0]; d[i + 1] = m[1]; d[i + 2] = m[2]; d[i + 3] = 255;
  }
  c.putImageData(im, 0, 0);
}
const hexRgb = h => { const n = parseInt(h.length === 4 ? h.replace(/[^#]/g, '$&$&').slice(1) : h.slice(1), 16); return [n >> 16, n >> 8 & 255, n & 255]; };
function silhueta(tela, cor) {
  const s = novaTela(tela.width, tela.height), c = s.getContext('2d');
  c.drawImage(tela, 0, 0); c.globalCompositeOperation = 'source-in'; c.fillStyle = cor; c.fillRect(0, 0, s.width, s.height); return s;
}

const SPRITES = {};
function criarSprites() {
  for (const nome in ESPECIES) {
    const sp = ESPECIES[nome], pal = [...Object.values(sp.c), TINTA, '#ffffff'].map(hexRgb);
    const W = Math.ceil(120 * sp.esc), H = Math.ceil(100 * sp.esc), ax = Math.round(W / 2), ay = H - 12;
    const quadro = (fn) => {
      const t = novaTela(W, H), c = t.getContext('2d', { willReadFrequently: true });
      c.translate(ax, ay); c.scale(sp.esc, sp.esc);
      const mao = fn(c); pixelar(t, pal);
      if (mao) { mao.x *= sp.esc; mao.y *= sp.esc; }
      return { img: t, ax, ay, mao, get branco() { return this._b || (this._b = silhueta(t, '#fff')); } };
    };
    SPRITES[nome] = {};
    for (const pose in POSES) SPRITES[nome][pose] = POSES[pose].map(p => quadro(c => {
      const m = desenhaBoneco(c, sp, p); if (!m) return null;
      const [x, y] = girar(m.x, m.y, p.rot); return { x: x + p.h[0], y: y + p.h[1], a: m.a + p.rot };
    }));
    if (sp.casco) SPRITES[nome].bola = [0, 1, 2, 3, 4, 5, 6, 7].map(i => quadro(c => { desenhaBola(c, sp, i); return null; }));
  }
  criarObjetos();
}

const OBJ = {};
function criarObjetos() {
  const faz = (nome, w, h, cores, fn) => { const t = novaTela(w, h), c = t.getContext('2d', { willReadFrequently: true }); fn(c); pixelar(t, [...cores, TINTA, '#ffffff'].map(hexRgb)); OBJ[nome] = t; };
  faz('chinelo', 30, 14, ['#2f7fe0', '#1b4f9c', '#f5f0e0', '#ffcf3f'], c => {
    forma(c, [[2, 2], [14, 3], [27, 1], [29, 7], [27, 13], [14, 11], [2, 12]], '#1b4f9c'); forma(c, [[4, 4], [14, 5], [26, 3], [27, 7], [26, 11], [14, 9], [4, 10]], '#f5f0e0', false);
    linha(c, [[13, 3], [22, 7], [13, 11]], 2.4, '#2f7fe0');
  });
  faz('melancia', 30, 20, ['#2f9e4a', '#1c6a3c', '#ff4d55', '#ffe9d8', '#c92d45'], c => {
    c.beginPath(); c.arc(15, 4, 13, 0, Math.PI); c.closePath(); c.strokeStyle = TINTA; c.lineWidth = 3; c.stroke(); c.fillStyle = '#2f9e4a'; c.fill();
    c.beginPath(); c.arc(15, 4, 10.5, 0, Math.PI); c.fillStyle = '#ffe9d8'; c.fill(); c.beginPath(); c.arc(15, 4, 9, 0, Math.PI); c.fillStyle = '#ff4d55'; c.fill();
    c.fillStyle = TINTA; for (const [x, y] of [[10, 6], [15, 9], [20, 6], [15, 5]]) c.fillRect(x, y, 1, 2);
  });
  faz('laranja', 18, 18, ['#ff9a1f', '#d96a12', '#ffd873', '#4fae3c'], c => { bola(c, 9, 10, 6, 6, '#ff9a1f'); c.fillStyle = '#ffd873'; c.fillRect(6, 7, 3, 2); linha(c, [[9, 4], [13, 2]], 2.4, '#4fae3c'); });
  faz('moeda', 16, 16, ['#ffcf3f', '#c98a1c', '#fff3b0'], c => { bola(c, 8, 8, 5.5, 5.5, '#ffcf3f'); linha(c, [[8, 5], [8, 11]], 2, '#c98a1c'); });
  faz('lata', 14, 14, ['#d8322f', '#d9dfe3', '#8c98a8'], c => { c.fillStyle = TINTA; c.fillRect(2, 1, 10, 12); c.fillStyle = '#d8322f'; c.fillRect(3, 3, 8, 8); c.fillStyle = '#d9dfe3'; c.fillRect(3, 2, 8, 1); c.fillRect(3, 11, 8, 1); c.fillRect(4, 5, 2, 4); });
  faz('caixote', 34, 34, ['#c98a4b', '#8f5a34', '#e8b46c'], c => {
    c.fillStyle = TINTA; c.fillRect(1, 1, 32, 32); c.fillStyle = '#c98a4b'; c.fillRect(2, 2, 30, 30); c.fillStyle = '#e8b46c'; c.fillRect(2, 2, 30, 6);
    c.fillStyle = '#8f5a34'; for (const y of [8, 16, 24]) c.fillRect(2, y, 30, 1); c.fillRect(2, 28, 30, 4);
    c.fillStyle = '#e8b46c'; c.fillRect(4, 9, 4, 19); c.fillRect(26, 9, 4, 19); c.fillStyle = TINTA; for (const x of [5, 27]) for (const y of [11, 25]) c.fillRect(x, y, 2, 2);
  });
}
