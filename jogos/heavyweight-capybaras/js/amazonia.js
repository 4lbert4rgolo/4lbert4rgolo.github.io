/* AMAZONIA.JS - pinta o cenário da fase 2 e o mapa do Brasil da abertura */
function degrade(c, cores, h, w = 480) {
  const alt = Math.ceil(h / cores.length);
  cores.forEach((cor, i) => { rq(c, 0, i * alt, w, alt + 1, cor); if (i) for (let y = 0; y < 6; y++) for (let x = (y % 2) * (y < 3 ? 1 : 2); x < w; x += y < 3 ? 2 : 4) rq(c, x, i * alt - 1 - y, 1, 1, cor); });
}
function perfil(c, fn, base, cor, a = 0, b = 480) { for (let x = a; x < b; x++) { const y = Math.round(fn(x)); rq(c, x, y, 1, base - y, cor); } }
function folhagem(c, x, y, rx, ry, cores, r, n = 40) { // copa de árvore feita de tufos
  for (let i = 0; i < n; i++) { const a = r() * 6.28, q = Math.sqrt(r()), px = x + Math.cos(a) * rx * q, py = y + Math.sin(a) * ry * q, luz = (y - py) / ry; disco(c, Math.round(px), Math.round(py), 4 + Math.floor(r() * 5), cores[luz > .35 ? 2 : luz > -.25 ? 1 : 0]); }
}


function pintarAmazonia() {
  const r = sorteador(5), nova = (w, h, fn) => { const t = novaTela(w, h); fn(t.getContext('2d')); return t; };
  const ceu = nova(480, 180, c => { degrade(c, ['#8fc9a4', '#a9d6a0', '#cde3a2', '#f0eeb4', '#fff6cc'], 180); disco(c, 300, 96, 24, '#fffbe6'); });
  const morro = nova(1100, 180, c => { perfil(c, x => 92 + 10 * Math.sin(x / 31) + 6 * Math.sin(x / 11), 180, '#8fc39a', 0, 1100); perfil(c, x => 112 + 9 * Math.sin(x / 23 + 2) + 5 * Math.sin(x / 7), 180, '#5fa583', 0, 1100); });
  const meio = nova(1650, 180, c => { // árvores distantes na outra margem
    for (let x = 20; x < 1650; x += 46 + r() * 70) { rq(c, x, 40, 7 + r() * 6, 100, '#4a8a72'); folhagem(c, x + 5, 44 + r() * 20, 26, 14, ['#3f8068', '#4f9478', '#6aac86'], r, 16); }
    perfil(c, x => 126 + 5 * Math.sin(x / 13) + 3 * Math.sin(x / 5), 140, '#3f8068', 0, 1650);
  });
  const L = LARGURA_FASE;
  const rua = nova(L, 270, c => {
    rq(c, 0, 134, L, 40, '#3f8577'); for (let i = 0; i < 900; i++) rq(c, r() * L, 135 + r() * 34, 5 + r() * 16, 1, r() < .5 ? '#7fb898' : '#d9ebb8');
    const casa = (px, cor, som, nome) => {
      for (const x of [6, 34, 62, 86]) { rq(c, px + x, 128, 4, 46, TINTA); rq(c, px + x + 1, 128, 2, 46, '#7a4f36'); }
      rq(c, px - 4, 124, 104, 7, TINTA); rq(c, px - 3, 125, 102, 5, '#a8714a'); rq(c, px + 4, 88, 86, 37, TINTA); rq(c, px + 5, 89, 84, 35, cor); for (let i = 0; i < 10; i++) rq(c, px + 5 + i * 9, 89, 1, 35, som);
      rq(c, px + 14, 98, 18, 26, TINTA); rq(c, px + 16, 100, 14, 24, '#3a2b35'); rq(c, px + 46, 98, 22, 16, TINTA); rq(c, px + 48, 100, 18, 12, '#ffe08a');
      for (let i = 0; i < 20; i++) rq(c, px - 8 + i * 1.1, 88 - i, 104 - i * 2.2, 1, i % 4 ? '#8a7440' : '#5f5230');
      if (nome) { const w = larguraTexto(nome) + 10; rq(c, px + 47 - w / 2, 76, w, 13, TINTA); rq(c, px + 48 - w / 2, 77, w - 2, 11, '#8a3b2f'); texto(c, nome, px + 47, 79, { cor: '#fff1cf', alinhar: 'c' }); }
    };
    const canoa = (x, y, cor) => { for (let i = 0; i < 9; i++) rq(c, x + i * 1.6, y + i, 70 - i * 3.2, 1, i < 2 ? '#fff1cf' : cor); rq(c, x - 4, y - 3, 6, 5, cor); rq(c, x + 68, y - 3, 6, 5, cor); };
    const tronco = (x, w, cor, luz, som) => { for (let y = 0; y < 178; y++) { const k = y > 120 ? (y - 120) ** 2 / 95 : 0; rq(c, x - k, y, w + k * 2, 1, som); rq(c, x - k + 2, y, w * .62 + k, 1, cor); rq(c, x - k + 3, y, w * .2, 1, luz); } for (let i = 0; i < 14; i++) rq(c, x + 3 + r() * (w - 8), r() * 150, 2, 6 + r() * 10, som); };
    // vila de palafitas, porto e, no fim, a toca da onça
    casa(330, '#d8873f', '#a85f2f'); casa(760, '#3f9aa0', '#2a6f78', 'AÇAÍ DO BOTO'); casa(900, '#d8604a', '#a03f3a'); casa(1050, '#e0b040', '#a87a2a', 'PORTO'); casa(1560, '#7fae5a', '#4f7a3f', 'ISCAS');
    canoa(230, 158, '#c9453f'); canoa(690, 156, '#2f7fd8'); canoa(1175, 158, '#e0a020'); canoa(1690, 157, '#c9453f'); canoa(2120, 158, '#2f7fd8');
    for (let i = 0; i < 9; i++) { const x = 66 + i * 296 + (i % 3) * 24; tronco(x, 28 + (i % 3) * 5, i % 2 ? '#6d5644' : '#7d6048', i % 2 ? '#957a58' : '#a98a62', i % 2 ? '#40343a' : '#4b3a3c'); perfil(c, q => 166 + 4 * Math.sin(q / 9), 176, '#2f6a4a', x - 50, x + 86); }
    // toca da onça: pedras cobertas de musgo com uma boca escura
    for (let i = 0; i < 70; i++) { const a = r() * 3.14, k = 40 + r() * 58; disco(c, Math.round(2470 + Math.cos(a) * k * 1.25), Math.round(170 - Math.sin(a) * k), 9 + Math.floor(r() * 9), ['#5d6a62', '#76857a', '#4b5650'][i % 3]); }
    disco(c, 2470, 150, 40, TINTA); rq(c, 2430, 150, 80, 24, TINTA); for (const x of [2452, 2480]) { rq(c, x, 138, 8, 4, '#9be24a'); rq(c, x + 3, 138, 2, 4, TINTA); }
    folhagem(c, 2470, 76, 92, 15, ['#1f4d3c', '#2f7a48', '#6fb04a'], r, 60);
    rq(c, 2330, 120, 4, 54, TINTA); rq(c, 2302, 118, 62, 26, TINTA); rq(c, 2304, 120, 58, 22, '#c98a4b'); texto(c, 'NÃO', 2333, 122, { cor: '#8a1f2a', alinhar: 'c' }); texto(c, 'PERTURBE', 2334, 133, { cor: '#8a1f2a', alinhar: 'c' });
    // cipós e copas
    for (let a = 84; a < L - 160; a += 150 + r() * 90) { const b = a + 130 + r() * 50, q = 22 + r() * 18; for (let x = Math.round(a); x < b; x++) { const u = (x - a) / (b - a), y = 16 + q * 4 * u * (1 - u); rq(c, x, y, 1, 3, '#2a5a3f'); if ((x * 7) % 19 === 0) rq(c, x - 1, y + 2, 4, 5, '#4f9a4a'); } }
    for (let x = -10; x < L + 20; x += 34) folhagem(c, x, 5 + 9 * Math.sin(x / 40), 30, 16, ['#1f4d3c', '#2f7a48', '#6fb04a'], r, 20);
    const folha = (x, y, n) => { for (let k = 0; k < n; k++) { const a = -2.7 + k / (n - 1) * 2.3; for (let i = 0; i < 26; i++) rq(c, x + Math.cos(a) * i, y + Math.sin(a) * i + i * i * .025, 3, 4 - i / 9, i % 4 ? '#3f8a45' : '#7fc04f'); } };
    for (let x = 20; x < L; x += 110 + r() * 110) folha(x, 177, 6 + Math.floor(r() * 2));
    for (let i = 0; i < 9; i++) { const x = 180 + i * 290 + r() * 90, y = 60 + r() * 30, [a, b] = i % 2 ? ['#e5322f', '#2f7fd8'] : ['#2f7fd8', '#ffcf3f']; rq(c, x, y, 9, 4, a); rq(c, x - 9, y + 2, 10, 2, b); rq(c, x + 2, y - 7, 3, 8, b); rq(c, x + 4, y - 9, 3, 6, a); rq(c, x + 9, y + 1, 2, 2, TINTA); }
    // passarela
    rq(c, 0, 172, L, 98, '#27635b'); for (let l = 0; l < 7; l++) { const y = 178 + l * 13; rq(c, 0, y, L, 12, l % 2 ? '#9a6b45' : '#a8774c'); rq(c, 0, y, L, 2, '#c99a62'); rq(c, 0, y + 11, L, 2, '#5a3a35'); for (let x = r() * 60; x < L; x += 60 + r() * 50) { rq(c, x, y, 2, 12, '#5a3a35'); rq(c, x + 4, y + 5, 1, 1, TINTA); } for (let i = 0; i < 26; i++) rq(c, r() * L, y + 3, 8 + r() * 14, 2, '#5f9a4a'); }
    for (let x = 190; x < L; x += 70 + r() * 150) { const w = 16 + r() * 7; for (let i = -3; i <= 3; i++) { const k = Math.sqrt(1 - i * i / 12) * w; rq(c, x - k, 171 + i, k * 2, 1, i < 0 ? '#8fd05a' : '#4f9a4a'); } rq(c, x + 3, 164, 5, 4, '#ffd9e6'); rq(c, x + 4, 162, 3, 3, '#ff9ac0'); }
    // buracos na passarela, com tábuas quebradas na borda
    for (const b of CONFIG.fases[1].buracos) {
      rq(c, b.x - 3, b.z - 5, b.w + 6, 270, '#5a3a35'); rq(c, b.x, b.z - 2, b.w, 270, '#1f5550'); rq(c, b.x, b.z - 2, b.w, 6, '#123a3a');
      for (let i = 0; i < b.w / 3; i++) rq(c, b.x + 3 + r() * (b.w - 18), b.z + 8 + r() * 50, 6 + r() * 10, 1, r() < .5 ? '#4f9a8a' : '#8fd0b0');
      for (let y = b.z - 2; y < 270; y += 13) { const a = 4 + r() * 12, e = 4 + r() * 12; rq(c, b.x, y, a, 9, '#a8774c'); rq(c, b.x, y, a, 2, '#c99a62'); rq(c, b.x + a, y + 2, 3, 4, '#7a4f36'); rq(c, b.x + b.w - e, y, e, 9, '#9a6b45'); rq(c, b.x + b.w - e, y, e, 2, '#c99a62'); rq(c, b.x + b.w - e - 3, y + 3, 3, 4, '#7a4f36'); }
    }
  });
  return { ceu, morro, meio, rua };
}

/* Mapa do Brasil: contorno em longitude/latitude */
const BRASIL = [[-51.6, 4.2], [-50, 1.7], [-50, 0], [-48.5, -.8], [-44.5, -2.3], [-41.5, -2.9], [-38.5, -3.8], [-35.3, -5.2], [-34.8, -7.5], [-35.3, -9.3], [-37.2, -11.4], [-38.5, -13], [-39, -16], [-39.6, -19], [-41, -22], [-43.2, -23], [-45.5, -23.8], [-48.5, -26], [-48.7, -28.5], [-50.3, -30.2], [-52.2, -32.3], [-53.4, -33.7], [-55.8, -30.9], [-57.6, -30.2], [-55, -27.4], [-53.8, -27], [-54.5, -25.6], [-54.3, -24], [-55.6, -22.3], [-57.9, -22.1], [-57.8, -19], [-58.2, -17], [-60.2, -16.2], [-60.3, -13.8], [-62.8, -13], [-65.3, -11], [-65.4, -9.8], [-67.5, -10.5], [-70.5, -11], [-70.6, -9.5], [-73.1, -9.2], [-73.9, -7.3], [-72.8, -5.1], [-70, -4.3], [-69.4, -1], [-69.8, 1.7], [-67.1, 1.9], [-66.3, .8], [-64, 1.9], [-63.4, 3.9], [-60.7, 5.2], [-59.9, 3.6], [-59.7, 1.8], [-56.5, 1.9], [-54.5, 2.3], [-52.6, 2.2]];
const noMapa = (lon, lat) => [Math.round(240 + (lon + 54) * 4.9), Math.round(36 + (5.2 - lat) * 4.4)];
function pintarMapa() {
  const tela = novaTela(480, 270), c = tela.getContext('2d');
  degrade(c, ['#1f6f8a', '#24789a', '#2a83a5'], 270); const r = sorteador(3); for (let i = 0; i < 70; i++) rq(c, r() * 480, r() * 270, 8, 1, '#4fa3bd');
  const dentro = (x, y) => { let d = false; for (let i = 0, j = BRASIL.length - 1; i < BRASIL.length; j = i++) { const [a, b] = noMapa(...BRASIL[i]), [e, f] = noMapa(...BRASIL[j]); if ((b > y) !== (f > y) && x < (e - a) * (y - b) / (f - b) + a) d = !d; } return d; };
  const t = []; for (let y = 34; y < 235; y++) for (let x = 125; x < 350; x++) if (dentro(x + .5, y + .5)) t.push([x, y]);
  c.fillStyle = TINTA; for (const [x, y] of t) c.fillRect(x - 2, y - 2, 5, 8);
  for (const [x, y] of t) { const lon = (x - 240) / 4.9 - 54, lat = 5.2 - (y - 36) / 4.4, n = Math.sin(x / 7) + Math.sin(y / 5); const cor = lon < -48 + n && lat > -11 + n ? '#3f9a4a' : lon > -45 + n && lat > -14 + n ? '#e8a94a' : lat < -21 + n * .7 ? '#7fae5a' : '#b5b85a'; rq(c, x, y, 1, 1, cor); if ((x * 13 + y * 7) % 41 === 0) rq(c, x, y, 2, 1, '#ffffff55'); }
  return tela;
}
