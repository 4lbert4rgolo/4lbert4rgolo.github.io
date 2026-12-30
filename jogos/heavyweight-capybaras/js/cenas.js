/* CENAS.JS - a história contada em desenho animado.
   Cada cena tem uma duração (60 = 1 segundo) e uma função que desenha o momento t. Para mudar o texto, procure por legenda(...). */
const boneco = (c, esp, pose, i, x, y, dir = 1, e = 1, pisca) => { const q = SPRITES[esp][pose][i]; c.save(); c.translate(Math.round(x), Math.round(y)); c.scale(dir * e, e); c.drawImage(pisca ? q.branco : q.img, -q.ax, -q.ay); c.restore(); return q; };
const sombra = (c, x, z, r) => { c.fillStyle = 'rgba(32,20,43,.42)'; for (let i = -3; i <= 3; i++) { const w = Math.round(r * Math.sqrt(1 - i * i / 14)); c.fillRect(Math.round(x) - w, z + i, w * 2, 1); } };
const ator = (c, esp, pose, i, x, z, dir = 1, y = 0, pisca) => { sombra(c, x, z, 17 * ESPECIES[esp].esc); return boneco(c, esp, pose, i, x, z - y, dir, 1, pisca); };
const anda = (t, v = 7) => Math.floor(t / v) % 6, respira = t => Math.floor(t / 11) % 4;
const obj = (c, n, x, y, e = 1) => { const o = OBJ[n]; c.drawImage(o, Math.round(x - o.width * e / 2), Math.round(y - o.height * e / 2), o.width * e, o.height * e); };
const estrela = (c, x, y, r) => { c.fillStyle = '#ffd23f'; c.beginPath(); for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283 + .2, q = i % 2 ? r * .42 : r; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.fill(); c.fillStyle = '#fff'; c.fillRect(x - 3, y - 3, 6, 6); };
const falaCena = (c, s, x, y, cor = '#ffd23f') => texto(c, s, x, y, { cor, contorno: TINTA, alinhar: 'c' });
function chinelo(c, q, x, z, dir) { c.save(); c.translate(Math.round(x), z); c.scale(dir, 1); c.translate(Math.round(q.mao.x), Math.round(q.mao.y)); c.rotate(q.mao.a - .25); c.drawImage(OBJ.chinelo, -4, -7); c.restore(); }
// Golpe em laço: devolve em que momento da pancada estamos
const luta = (t, ini, dur = 96) => { const q = (t + ini) % dur; return { q, bate: q >= 40 && q < 54, arma: q >= 32 && q < 40, dor: q >= 42 && q < 66 }; };

const legenda = (c, t, ...ls) => { c.fillStyle = TINTA; c.fillRect(0, 0, 480, 20); c.fillRect(0, 214, 480, 56); let n = Math.floor(t * .9); ls.forEach((l, i) => { if (n > 0) texto(c, l.slice(0, n), 240 - larguraTexto(l) / 2, 228 + i * 17, { cor: i === ls.length - 1 ? '#ffd23f' : '#fff1cf' }); n -= l.length; }); };
const ABERTURA = [
  { nome: 'O sossego', dur: 330, desenha(c, t) {
    c.drawImage(CENA.ceu, 0, 0); c.drawImage(CENA.morro, -250, 10); rq(c, 0, 130, 480, 140, '#2f6f86'); for (let i = 0; i < 60; i++) rq(c, (i * 83 + Math.sin(t / 30 + i) * 6) % 480, 132 + (i * 29) % 84, 8 + i % 14, 1, i % 3 ? '#f79550' : '#ffdf8a');
    for (const [e, x, d] of [['tonelada', 158, 1], ['bigorna', 326, -1]]) { const y = Math.round(Math.sin(t / 28 + x) * 2), q = SPRITES[e].parado[0]; c.save(); c.beginPath(); c.rect(0, 0, 480, 178); c.clip(); boneco(c, e, 'parado', 0, x, 256 + y, d, 2.4); c.restore(); rq(c, x - 48, 176, 100, 3, '#bff1f5'); rq(c, x - 64, 181, 130, 1, '#8fd0dc'); }
    obj(c, 'melancia', 242 + Math.sin(t / 40) * 4, 188 + Math.sin(t / 20) * 2, 2); 
    rq(c, 428, 96, 9, 96, TINTA); rq(c, 430, 98, 5, 94, '#8a5a42'); rq(c, 400, 104, 64, 20, TINTA); rq(c, 402, 106, 60, 16, '#8a3b2f'); disco(c, 432, 114, 13, TINTA); disco(c, 432, 114, 11, '#ffcf3f'); texto(c, '1', 432, 111, { alinhar: 'c', cor: TINTA });
    legenda(c, t, 'TONELADA E BIGORNA JÁ FORAM CAMPEÕES DE LUTA.', 'HOJE SÓ QUEREM BANHO DE RIO E MELANCIA.'); } },
  { nome: 'O roubo', dur: 330, desenha(c, t) {
    c.drawImage(CENA.ceu, 0, 0); c.drawImage(CENA.rua, -240, 10); c.fillStyle = 'rgba(24,18,70,.62)'; c.fillRect(0, 0, 480, 270); const x = Math.min(300, t * 1.6);
    for (const [e, d, z] of [['rato', 170, 198], ['quati', 120, 206], ['ratao', 70, 200]]) { const px = (x - d + 120) * 1.05; ator(c, e, 'vitoria', 0, px, z, 1, Math.abs(Math.sin(t / 6 + d)) * 3); obj(c, 'melancia', px + 2, z - 70 * ESPECIES[e].esc - Math.abs(Math.sin(t / 6 + d)) * 3, 1); }
    ator(c, 'jacare', 'andar', anda(t, 8), x + 40, 208, 1); obj(c, 'ouro', x + 86, 134 + Math.sin(t / 10) * 2); if (t % 40 < 20) { c.fillStyle = '#fff'; c.fillRect(Math.round(x + 76), 122, 1, 7); c.fillRect(Math.round(x + 73), 125, 7, 1); }
    legenda(c, t, 'ZÉ DENTADA ROUBOU TODAS AS MELANCIAS DA FEIRA...', '...E O TROFÉU DAS CAPIVARAS: A MELANCIA DE OURO!'); } },
  { nome: 'O plano', dur: 400, desenha(c, t) {
    c.drawImage(MAPA.tela, 0, -14); const o = noMapa(-56, -18); o[1] -= 14;
    const L = [['AMAZÔNIA', -60, -3.1, 'c', 0, 12], ['SERTÃO', -41, -6.4, 'e', 16, -6], ['SALVADOR', -38.6, -13, 'e', 14, -3], ['SÃO PAULO', -47, -23.2, 'd', -14, 2], ['RIO', -43.2, -22.7, 'e', 14, 0]];
    disco(c, o[0], o[1], 5, TINTA); disco(c, o[0], o[1], 3, '#e5322f'); falaCena(c, 'BREJO', o[0] - 2, o[1] + 8, '#fff1cf');
    L.forEach(([n, lo, la, al, dx, dy], i) => { const p = noMapa(lo, la); p[1] -= 14; const u = Math.max(0, Math.min(1, (t - 40 - i * 32) / 40)); if (!u) return; const x = o[0] + (p[0] - o[0]) * u, y = o[1] + (p[1] - o[1]) * u - Math.sin(u * 3.14) * 34; for (let k = 0; k < 20 * u; k++) { const v = k / 20; rq(c, o[0] + (p[0] - o[0]) * v, o[1] + (p[1] - o[1]) * v - Math.sin(v * 3.14) * 34, 2, 2, '#fff1cf'); } obj(c, 'fatia', x, y); if (u === 1) texto(c, n, p[0] + dx, p[1] + dy, { cor: '#ffd23f', contorno: TINTA, alinhar: al }); });
    boneco(c, 'jacare', 'giro', 0, 62, 212, 1, 1); legenda(c, t, 'ELE CORTOU O TROFÉU E ESPALHOU AS FATIAS PELO BRASIL.', 'CADA UMA FICOU COM UM CAPANGA.'); } },
  { nome: 'A gota d’água', dur: 300, desenha(c, t) {
    const z = t < 110 ? 0 : 1; rq(c, 0, 0, 480, 270, z ? '#d8322f' : '#2f6f86'); if (z) for (let i = 0; i < 26; i++) { const a = i / 26 * 6.28 + .1; c.fillStyle = '#ff7a3a'; c.beginPath(); c.moveTo(240, 120); c.lineTo(240 + Math.cos(a) * 420, 120 + Math.sin(a) * 420); c.lineTo(240 + Math.cos(a + .1) * 420, 120 + Math.sin(a + .1) * 420); c.fill(); }
    const tr = z && t < 126 ? (t % 4 < 2 ? 3 : -3) : 0; boneco(c, 'bigorna', z ? 'soco1' : 'parado', 0, 366 + tr, 372, -1, 5); boneco(c, 'tonelada', z ? 'soco1' : 'parado', 0, 112 - tr, 384, 1, 5);
    legenda(c, t, 'CAPIVARA É CALMA.', t > 110 ? 'ATÉ MEXEREM NA MELANCIA.' : ''); } },
  { nome: 'O título', dur: 320, desenha(c, t) {
    c.drawImage(CENA.ceu, 0, 0); c.drawImage(CENA.morro, -Math.round(t * .1), 14); rq(c, 0, 176, 480, 94, '#23504f'); rq(c, 0, 176, 480, 2, '#2f6f64');
    const y = Math.max(0, 40 - t * 2); CONFIG.titulo.forEach((l, i) => texto(c, l, 240, 18 + i * 45 - y * 3, { escala: 5, alinhar: 'c', contorno: TINTA, grosso: 4, cor: ['#fff3b0', '#ffe07a', '#ffd23f', '#ffb347', '#ff8f3f', '#f2603c', '#d8322f'] }));
    const b = luta(t, 0), k = b.arma ? 0 : b.bate ? 1 : 2; const q = SPRITES.tonelada.arma[k]; c.save(); c.translate(120, 262); c.scale(2, 2); c.save(); c.translate(q.mao.x, q.mao.y); c.rotate(q.mao.a - .25); c.drawImage(OBJ.chinelo, -4, -7); c.restore(); c.drawImage(q.img, -q.ax, -q.ay); c.restore(); boneco(c, 'bigorna', 'soco1', 1, 370, 262, -1, 2);
    rq(c, 126, 112, 228, 24, TINTA); rq(c, 128, 114, 224, 20, '#d8322f'); texto(c, CONFIG.subtitulo, 240, 118, { escala: 2, alinhar: 'c', cor: '#fff1cf' }); if (t > 60) texto(c, 'AGORA É NA CHINELADA!', 240, 142, { alinhar: 'c', escala: 1, cor: '#ffd23f', contorno: TINTA }); } }
];


const FUGA = [
  { nome: 'A fuga', dur: 330, desenha(c, t) {
    c.drawImage(CENA.ceu, 0, 0); c.drawImage(CENA.morro, -200, 10); rq(c, 0, 128, 480, 142, '#2f6f86'); for (let i = 0; i < 70; i++) rq(c, (i * 83 + t * .4) % 480, 130 + (i * 29) % 84, 8 + i % 14, 1, i % 3 ? '#f79550' : '#ffdf8a');
    const x = 90 + t * .8, y = 178 + Math.sin(t / 18) * 2; for (let i = 0; i < 6; i++) rq(c, x - 40 - i * 16, y + 24 + (i + (t >> 3)) % 3 * 2, 12, 2, '#bff1f5');
    rq(c, x - 30, y, 170, 28, TINTA); rq(c, x - 28, y + 2, 166, 24, '#5a3b52'); rq(c, x - 28, y + 2, 166, 3, '#8c5f6c'); for (let l = 0; l < 3; l++) for (let i = 0; i < 4 - l; i++) { disco(c, Math.round(x - 12 + i * 15 + l * 7), Math.round(y - 7 - l * 11), 8, TINTA); disco(c, Math.round(x - 12 + i * 15 + l * 7), Math.round(y - 7 - l * 11), 7, '#2f9e4a'); }
    boneco(c, 'jacare', 'parado', respira(t), x + 88, y + 4, -1); obj(c, 'ouro', x + 48, y - 62); boneco(c, 'tonelada', 'correr', anda(t, 5), 18 + Math.min(20, t * .3), 212, 1);
    legenda(c, t, 'ZÉ DENTADA PERDEU A BRIGA, MAS FUGIU NA BALSA!', 'ELE SUBIU O RIO. PRÓXIMA PARADA: AMAZÔNIA.'); } }
];
const FATIA = [
  { nome: 'A primeira fatia', dur: 330, desenha(c, t) {
    const A = CENARIOS.amazonia; c.drawImage(A.ceu, 0, 0); c.drawImage(A.morro, -120, 0); c.drawImage(A.meio, -300, 0); c.drawImage(A.rua, -2190, -16);
    c.fillStyle = 'rgba(255,240,150,.5)'; for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283 + t / 160; c.beginPath(); c.moveTo(200, 92); c.lineTo(200 + Math.cos(a) * 300, 92 + Math.sin(a) * 300); c.lineTo(200 + Math.cos(a + .2) * 300, 92 + Math.sin(a + .2) * 300); c.fill(); }
    ator(c, 'onca', 'caido', 0, 390, 206, -1); const p = Math.floor(t / 14) % 2; ator(c, 'tonelada', 'vitoria', p, 160, 206, 1); ator(c, 'bigorna', 'vitoria', p, 240, 206, -1); obj(c, 'fatia', 200, 92 + Math.sin(t / 14) * 3, 3);
    legenda(c, t, 'UMA FATIA DA MELANCIA DE OURO DE VOLTA!', 'FALTAM QUATRO.'); } }
];
const CENAS = { fuga: FUGA, fatia: FATIA };
