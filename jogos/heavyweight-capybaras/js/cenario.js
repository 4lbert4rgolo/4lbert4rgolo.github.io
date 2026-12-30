/* CENARIO.JS - pinta a fase inteira uma vez só, em camadas.
   Camadas de trás andam mais devagar que a da frente (efeito "parallax"). */

const LARGURA_FASE = 2700, CHAO = 170;   // CHAO = linha onde a calçada começa
const CENA = {}, CENARIOS = {}, MAPA = {};

function sorteador(semente) { return () => { semente = (semente * 16807) % 2147483647; return semente / 2147483647; }; }
const rq = (c, x, y, w, h, cor) => { c.fillStyle = cor; c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
function disco(c, cx, cy, r, cor) { c.fillStyle = cor; for (let y = -r; y <= r; y++) { const w = Math.round(Math.sqrt(r * r - y * y)); c.fillRect(cx - w, cy + y, w * 2, 1); } }

function criarCenario() {
  Object.assign(CENA, { ceu: pintarCeu(), morro: pintarMorro(), meio: pintarMeio(), rua: pintarRua() });
  CENARIOS.brejo = CENA; CENARIOS.amazonia = pintarAmazonia(); MAPA.tela = pintarMapa();
}

function pintarCeu() {
  const t = novaTela(480, 180), c = t.getContext('2d');
  const cores = ['#2f5d8c', '#4a7ba0', '#7fa3a8', '#c9b98e', '#f3b765', '#f79550', '#ef6f4f'], alt = 24;
  cores.forEach((cor, i) => {
    rq(c, 0, i * alt, 480, alt + 12, cor);
    if (i) for (let y = 0; y < 6; y++) for (let x = (y % 2) * (y < 3 ? 1 : 2); x < 480; x += y < 3 ? 2 : 4) rq(c, x, i * alt - 1 - y, 1, 1, cor);
  });
  disco(c, 330, 108, 36, '#f9b95f'); disco(c, 330, 108, 31, '#ffdf8a');
  for (let i = 0; i < 5; i++) rq(c, 290, 112 + i * 7, 80, 1 + i, '#f79550');
  const nuvem = (x, y, w, cor) => { rq(c, x, y, w, 3, cor); rq(c, x + w * .15, y - 3, w * .5, 3, cor); rq(c, x + w * .3, y + 3, w * .6, 2, cor); };
  nuvem(30, 40, 90, '#8fb0b0'); nuvem(190, 26, 70, '#6d97ab'); nuvem(370, 52, 100, '#e2c592'); nuvem(110, 84, 80, '#ffd59a'); nuvem(250, 72, 60, '#ffe2a8');
  return t;
}

function pintarMorro() {
  const W = 1100, t = novaTela(W, 180), c = t.getContext('2d'), r = sorteador(77);
  const topo = x => 92 - 30 * Math.sin(x / 130) - 16 * Math.sin(x / 47 + 1);
  for (let x = 0; x < W; x++) rq(c, x, topo(x) - 6, 1, 180, '#3f7468');
  const paredes = ['#c9694c', '#d99a55', '#5f9a94', '#b9586b', '#d8bd84', '#7a7fa0'];
  for (let l = 0; l < 9; l++) for (let x = -5; x < W; x += 11 + r() * 9) {
    const y = topo(x) + 4 + l * 11 + r() * 5, w = 11 + r() * 7;
    if (r() < .13) { disco(c, Math.round(x + 6), Math.round(y + 2), 6, '#2f6a56'); continue; }
    const cor = paredes[Math.floor(r() * 6)];
    rq(c, x, y, w, 24, cor); rq(c, x - 1, y - 2, w + 2, 2, '#7c3f3d'); rq(c, x + w - 3, y, 3, 24, '#5b4460');
    rq(c, x + 3, y + 4, 3, 3, r() < .5 ? '#ffe48f' : '#4b4a63'); if (w > 14) rq(c, x + 9, y + 4, 3, 3, r() < .4 ? '#ffe48f' : '#4b4a63');
    if (r() < .2) { rq(c, x + 4, y - 7, 5, 5, '#3c7fae'); }
  }
  return t;
}

function palmeira(c, x, y, h, cor, luz) {
  for (let i = 0; i < h; i++) rq(c, x + Math.sin(i / h * 1.6) * 7, y - i, 4, 1, i % 5 ? cor : luz);
  const tx = x + 9, ty = y - h;
  for (const [dx, q] of [[-1, 1], [1, 1], [-1, .4], [1, .4], [-1, 1.8], [1, 1.8]])
    for (let i = 0; i < 24; i++) { const py = ty - 9 * Math.sin(i / 24 * 2.4) + i * i / 24 * q * .8; rq(c, tx + dx * i, py, 2, 5 - i / 6, i % 3 ? cor : luz); }
}

function pintarMeio() {
  const W = 1650, t = novaTela(W, 180), c = t.getContext('2d'), r = sorteador(31);
  for (let x = 20; x < W; x += 90 + r() * 80) palmeira(c, Math.round(x), 180, 85 + r() * 45, '#23504f', '#357063');
  for (let x = 60; x < 1000; x += 170) { rq(c, x, 50, 3, 130, '#33324d'); rq(c, x - 12, 56, 27, 2, '#33324d'); }
  c.fillStyle = '#33324d';
  for (let x = 60; x < 900; x++) { const u = ((x - 60) % 170) / 170; for (const d of [0, 5]) c.fillRect(x, Math.round(56 + d + 40 * u * (1 - u)), 1, 1); }
  return t;
}

const LOJAS = [
  ['PASTEL DA NENA', '#d9604a', '#a63f45', '#ffd873'], ['BAR DO BREJO', '#3f8f8b', '#2b6670', '#fff1cf'], ['HORTIFRUTI', '#e0a647', '#ac7236', '#2f6a3a'],
  ['BARBEARIA', '#c7d0b8', '#8c9c93', '#b5344a'], ['OFICINA', '#6a6f94', '#474a70', '#ffb347'], ['PADARIA', '#e8c98f', '#b98f61', '#8a3b2f'],
  ['LAN HOUSE', '#46628f', '#2f4269', '#8ff0d6'], ['AÇOUGUE', '#cf7a78', '#99505d', '#ffffff'], ['BAZAR 1,99', '#d8b13c', '#9c7630', '#b02a4a'], ['PEIXARIA', '#5fa7b5', '#3b7488', '#ffffff']
];

function pintarLoja(c, x, w, h, loja, r) {
  const [nome, cor, som, letra] = loja, y = CHAO - h;
  rq(c, x, y, w, h, cor); rq(c, x + w - 5, y, 5, h, som); rq(c, x - 2, y - 5, w + 4, 6, som); rq(c, x - 2, y - 5, w + 4, 1, '#fff1cf');
  for (let i = 0; i < 14; i++) { const a = x + 4 + r() * (w - 20), b = y + 6 + r() * (h - 16); rq(c, a, b, 5 + r() * 6, 1, som); } // textura
  if (h > 100) for (let i = 0; i < Math.floor(w / 34); i++) { // janelas de cima
    const jx = x + 12 + i * 34, jy = y + 9; rq(c, jx - 1, jy - 1, 18, 20, TINTA); rq(c, jx, jy, 16, 18, r() < .5 ? '#ffe08a' : '#39577a'); rq(c, jx + 7, jy, 2, 18, som); rq(c, jx - 3, jy + 19, 22, 3, '#fff1cf');
    if (r() < .5) { rq(c, jx + 1, jy + 15, 14, 4, '#3f8a4c'); rq(c, jx + 4, jy + 13, 3, 3, '#ff6a5a'); }
  }
  const py = CHAO - 72; rq(c, x + 6, py, w - 12, 15, TINTA); rq(c, x + 7, py + 1, w - 14, 13, som); texto(c, nome, x + w / 2, py + 4, { cor: letra, alinhar: 'c' });
  const aberto = r() < .55, dw = w - 46; // porta de enrolar
  rq(c, x + 9, CHAO - 50, dw + 2, 50, TINTA); rq(c, x + 10, CHAO - 49, dw, 49, aberto ? '#4a2f45' : '#a9adb5');
  if (aberto) { rq(c, x + 10, CHAO - 49, dw, 8, '#a9adb5'); for (let l = 0; l < 2; l++) { rq(c, x + 12, CHAO - 26 + l * 13 - 4, dw - 4, 2, '#96683f'); for (let i = 0; i < dw - 10; i += 6) rq(c, x + 14 + i, CHAO - 34 + l * 13, 4, 4, ['#ff9a1f', '#d8322f', '#5fae3c', '#ffd23f'][Math.floor(r() * 4)]); } }
  else { for (let l = 0; l < 12; l++) rq(c, x + 10, CHAO - 46 + l * 4, dw, 1, '#7a7f8f'); if (r() < .8) texto(c, ['BREJO!', 'ZD', 'PAZ', 'PESO!'][Math.floor(r() * 4)], x + 10 + dw / 2, CHAO - 32, { cor: ['#e0407a', '#2f9e8a', '#e8742f'][Math.floor(r() * 3)], escala: 2, alinhar: 'c', contorno: TINTA }); }
  rq(c, x + w - 29, CHAO - 44, 20, 44, TINTA); rq(c, x + w - 28, CHAO - 43, 18, 43, som); rq(c, x + w - 25, CHAO - 39, 12, 14, '#39577a'); rq(c, x + w - 14, CHAO - 20, 2, 3, '#ffd873');
}

function toldo(c, x, y, w, a, b) { for (let i = 0; i < w; i += 8) { const cor = (i / 8) % 2 ? a : b; rq(c, x + i, y, 8, 10, cor); rq(c, x + i + 1, y + 10, 6, 3, cor); } rq(c, x, y - 2, w, 2, TINTA); rq(c, x, y + 9, w, 1, TINTA); }

function pintarBarraca(c, x, a, b, r) {
  rq(c, x + 2, CHAO - 50, 2, 62, TINTA); rq(c, x + 60, CHAO - 50, 2, 62, TINTA);
  rq(c, x, CHAO - 14, 64, 26, TINTA); rq(c, x + 1, CHAO - 13, 62, 24, '#b57a45'); rq(c, x + 1, CHAO - 3, 62, 1, '#7c4c33'); rq(c, x + 1, CHAO + 6, 62, 5, '#7c4c33');
  const cores = [['#ff9a1f', '#ffc65a'], ['#d8322f', '#ff7a63'], ['#5fae3c', '#a5d85a'], ['#ffd23f', '#fff0a0']];
  for (let g = 0; g < 3; g++) { const q = cores[Math.floor(r() * 4)]; for (let l = 0; l < 3; l++) for (let i = 0; i < 4 - l; i++) { const fx = x + 5 + g * 20 + i * 4.5 + l * 2.2, fy = CHAO - 17 - l * 4; disco(c, Math.round(fx + 2), Math.round(fy), 2, q[0]); rq(c, fx + 1, fy - 1, 1, 1, q[1]); } }
  toldo(c, x - 4, CHAO - 56, 72, a, b);
}

function pintarRua() {
  const t = novaTela(LARGURA_FASE, 270), c = t.getContext('2d'), r = sorteador(12), CAIS = 1830;
  // prédios (com vãos por onde se vê o céu)
  let x = -20, n = 0;
  while (x < CAIS - 100) {
    const w = 96 + Math.floor(r() * 34), h = 82 + Math.floor(r() * 46), loja = LOJAS[n % LOJAS.length];
    pintarLoja(c, x, Math.max(w, larguraTexto(loja[0]) + 24), h, loja, r); x += Math.max(w, larguraTexto(loja[0]) + 24); n++;
    if (r() < .55 && x < CAIS - 130) { const v = 26 + r() * 30; rq(c, x, CHAO - 46, v, 46, '#6f5266'); for (let l = 0; l < 9; l++) for (let i = 0; i < v; i += 9) rq(c, x + i + (l % 2) * 4, CHAO - 46 + l * 5, 1, 5, '#54405a'), rq(c, x, CHAO - 46 + l * 5, v, 1, '#54405a'); rq(c, x, CHAO - 48, v, 3, '#b08a80'); x += v; }
  }
  const fimPredios = x;
  // calçada de ondas (pedrinha portuguesa)
  rq(c, 0, CHAO, CAIS, 18, '#d8c9ac');
  for (let i = 0; i < CAIS; i++) { const y = CHAO + 7 + Math.round(3 * Math.sin(i / 9)); rq(c, i, y, 1, 4, '#6b5a66'); }
  rq(c, 0, CHAO, CAIS, 2, '#8d7a78'); rq(c, 0, CHAO + 16, CAIS, 3, '#f0e4c8'); rq(c, 0, CHAO + 19, CAIS, 3, '#5b4a5c');
  // rua de paralelepípedo
  rq(c, 0, CHAO + 22, CAIS, 80, '#6a5b70');
  for (let l = 0; l < 12; l++) { const h = 5 + l * .55, y = CHAO + 22 + l * 5 + l * l * .3; for (let i = -(l % 2) * 7; i < CAIS; i += 14) { rq(c, i + 1, y + 1, 12, h - 1, r() < .15 ? '#8a7683' : r() < .2 ? '#76667a' : '#7d6d7f'); rq(c, i + 1, y + 1, 12, 1, '#9c8792'); } }
  for (const [a, b, w] of [[260, 236, 70], [770, 222, 54], [1210, 246, 84], [1600, 228, 60]]) { rq(c, a, b, w, 7, '#4b6d8a'); rq(c, a + 5, b - 2, w - 12, 11, '#4b6d8a'); rq(c, a + 10, b, w - 26, 2, '#f3b765'); rq(c, a + 18, b + 4, w - 40, 1, '#ef8a5a'); }
  // barracas da feira
  [[70, '#d8322f', '#fff1cf'], [300, '#2f8f6a', '#fff1cf'], [505, '#e8a12f', '#fff1cf'], [730, '#2f7fae', '#fff1cf'], [1120, '#d8322f', '#ffd873'], [1480, '#2f8f6a', '#ffd873']].forEach(b => pintarBarraca(c, b[0], b[1], b[2], r));
  // postes e bandeirinhas
  for (let p = 200; p < CAIS; p += 330) { rq(c, p, 48, 4, CHAO - 36, TINTA); rq(c, p + 1, 48, 1, CHAO - 37, '#6b7a8c'); rq(c, p - 9, 46, 22, 3, TINTA); disco(c, p - 8, 52, 4, '#fff0a0'); disco(c, p + 11, 52, 4, '#fff0a0'); rq(c, p - 2, CHAO + 8, 8, 5, TINTA); }
  const band = ['#ff5a43', '#ffd23f', '#35c3d6', '#6fc24a', '#ff8fb0'];
  for (let i = 0; i < CAIS - 200; i++) { const u = ((i + 130) % 330) / 330, y = Math.round(50 + 70 * u * (1 - u)); rq(c, i, y, 1, 1, TINTA); if (i % 11 === 0) { const cor = band[(i / 11) % 5]; rq(c, i, y + 1, 7, 6, cor); rq(c, i, y + 7, 2, 2, cor); rq(c, i + 5, y + 7, 2, 2, cor); } }
  // ---- CAIS ----
  const X = fimPredios; rq(c, X, CHAO - 46, LARGURA_FASE - X, 60, '#2f6f86'); rq(c, X, CHAO - 46, LARGURA_FASE - X, 1, '#ffdf8a');
  for (let i = 0; i < 700; i++) { const y = r() * 44; rq(c, X + r() * (LARGURA_FASE - X), CHAO - 45 + y, 4 + y / 4 + r() * 8, 1, r() < .45 ? '#f79550' : r() < .5 ? '#ffd08a' : '#24566f'); }
  const barco = (bx, by, cor, nome) => {
    rq(c, bx + 24, by - 26, 44, 18, '#fff1cf'); rq(c, bx + 21, by - 29, 50, 4, cor); for (let i = 0; i < 3; i++) rq(c, bx + 29 + i * 13, by - 21, 8, 8, '#39577a');
    for (let i = 0; i < 16; i++) rq(c, bx + i * .8, by - 8 + i, 104 - i * 1.6, 1, i < 4 ? '#fff1cf' : i > 12 ? '#24344f' : cor); texto(c, nome, bx + 52, by - 3, { cor: '#fff1cf', alinhar: 'c' });
  };
  barco(X + 60, CHAO - 16, '#c9453f', 'JURACY'); barco(2250, CHAO - 18, '#2f8f6a', 'MARÉ MANSA');
  // balsa do vilão, cheia de melancia
  rq(c, 2410, CHAO - 26, 230, 24, TINTA); rq(c, 2412, CHAO - 24, 226, 20, '#5a3b52'); rq(c, 2412, CHAO - 24, 226, 3, '#8c5f6c');
  for (let l = 0; l < 6; l++) for (let i = 0; i < 9 - l; i++) { const mx = 2490 + i * 15 + l * 7.5, my = CHAO - 32 - l * 10; disco(c, Math.round(mx), my, 8, TINTA); disco(c, Math.round(mx), my, 7, '#2f9e4a'); rq(c, mx - 4, my - 5, 2, 10, '#1c6a3c'); rq(c, mx + 1, my - 6, 2, 12, '#1c6a3c'); rq(c, mx - 3, my - 5, 2, 2, '#8fd86a'); }
  rq(c, 2424, CHAO - 74, 3, 50, TINTA); rq(c, 2424, CHAO - 76, 50, 25, TINTA); rq(c, 2425, CHAO - 75, 48, 23, '#d8322f'); texto(c, 'PROPR.', 2449, CHAO - 71, { cor: '#fff1cf', alinhar: 'c' }); texto(c, 'ZÉ D.', 2449, CHAO - 60, { cor: '#ffd23f', alinhar: 'c' });
  // tábuas
  rq(c, CAIS, CHAO, LARGURA_FASE - CAIS, 100, '#a5714b');
  for (let l = 0; l < 9; l++) { const y = CHAO + 4 + l * 9 + l * l * .35, h = 9 + l * .7; rq(c, CAIS, y, LARGURA_FASE - CAIS, h, l % 2 ? '#a5714b' : '#98643f'); rq(c, CAIS, y, LARGURA_FASE - CAIS, 1, '#c9925f'); rq(c, CAIS, y + h - 1, LARGURA_FASE - CAIS, 1, '#6a4038'); for (let i = CAIS + r() * 80; i < LARGURA_FASE; i += 70 + r() * 50) { rq(c, i, y, 1, h, '#6a4038'); rq(c, i - 4, y + 3, 1, 1, TINTA); rq(c, i + 4, y + 3, 1, 1, TINTA); } }
  rq(c, CAIS - 3, CHAO, 4, 100, '#5b4a5c'); rq(c, X, CHAO - 2, LARGURA_FASE - X, 3, TINTA);
  for (let p = CAIS + 20; p < LARGURA_FASE; p += 62) { rq(c, p, CHAO - 14, 8, 20, TINTA); rq(c, p + 1, CHAO - 13, 6, 18, '#8a5a42'); rq(c, p + 1, CHAO - 13, 6, 2, '#d9a06a'); for (let i = 8; i < 62; i++) { const u = (i - 8) / 54; rq(c, p + i, CHAO - 9 + 26 * u * (1 - u), 1, 2, '#e8cf98'); } }
  return t;
}
