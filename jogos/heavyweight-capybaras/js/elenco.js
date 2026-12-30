/* ELENCO.JS - personagens da fase 2 em diante e os objetos da história.
   Usa o mesmo sistema de desenho do desenhos.js: cores, tamanho e uma função para a cabeça. */
Object.assign(ESPECIES, {
  macaco: { esc: .9, membro: 5, tronco: [9, 12.5], cabeca: 'macaco', rabo: 'fino', colete: true,
    c: { pele: '#7a4a2c', luz: '#a56b3d', sombra: '#4f2f26', barriga: '#d9a878', roupa: '#e0a020', roupa2: '#a06a18', mao: '#d9a878', mao2: '#a87850', extra: '#4f2f26', focinho: '#e8bd90' } },
  onca: { esc: 1.42, membro: 7.5, tronco: [12, 15], cabeca: 'onca', rabo: 'listrado', pintas: true,
    c: { pele: '#e8a02f', luz: '#ffc95e', sombra: '#b0681f', barriga: '#fff0cc', roupa: '#1f7a5a', roupa2: '#14523f', mao: '#fff0cc', mao2: '#c9a880', extra: '#d8322f', focinho: '#fff0cc', olho: '#9be24a' } }
});
Object.assign(CABECAS, {
  macaco(c, k, cara) {
    bola(c, -9, -1, 4.4, 4.8, k.pele); bola(c, -9, -1, 2.3, 2.6, k.barriga, false);
    bola(c, 1, -2, 11, 10.5, k.pele); c.save(); c.clip(); c.fillStyle = k.sombra; c.fillRect(-12, -14, 26, 6); c.restore();
    bola(c, 6, 0, 7, 7, k.focinho, false); bola(c, 9, 4.5, 6.5, 4.6, k.focinho);
    linha(c, [[-1, -12], [2, -17], [5, -13]], 4, TINTA); linha(c, [[-1, -12], [2, -16], [5, -13]], 2, k.sombra);
    linha(c, cara === 'b' ? [[5, 6], [10, 7], [14, 5]] : [[7, 6], [13, 5]], 1.6, TINTA); c.fillStyle = TINTA; c.fillRect(12, 1, 2, 2); olho(c, 6, -3, cara, true);
  },
  onca(c, k, cara) {
    bola(c, -6, -10, 4.6, 4.8, k.pele); bola(c, -6, -10, 2.2, 2.4, k.sombra, false);
    forma(c, [[-13, -10], [2, -13], [12, -8], [18, -3], [18, 6], [10, 11], [-6, 11], [-14, 6]], k.pele);
    c.save(); c.clip(); c.fillStyle = k.luz; c.fillRect(-14, -13, 34, 5); c.fillStyle = TINTA;
    for (const [x, y] of [[-10, -4], [-6, 2], [-11, 5], [-3, -8], [3, -10], [-3, 7], [-7, -6]]) c.fillRect(x, y, 3, 2.4);
    c.beginPath(); c.fillStyle = k.focinho; c.ellipse(14, 4, 8, 6.5, 0, 0, 7); c.fill(); c.restore();
    bola(c, 17, -1, 3, 2.3, '#20142b', false); linha(c, [[8, 6], [13, 7], [17, 5]], 1.6, TINTA);
    if (cara === 'b') { c.fillStyle = '#fff'; c.fillRect(10, 6, 2.4, 5); c.fillRect(15, 6, 2.4, 4.4); }
    c.fillStyle = TINTA; for (const y of [2, 5]) c.fillRect(8, y, 2, 1.4); olho(c, 6, -4, cara, true);
  }
});
function criarObjetosHistoria() {
  const t = novaTela(44, 40), c = t.getContext('2d', { willReadFrequently: true });
  bola(c, 22, 20, 17, 15, '#f2b01e'); c.save(); c.clip(); c.fillStyle = '#ffe07a'; c.fillRect(0, 4, 44, 7); for (const x of [10, 18, 26, 34]) linha(c, [[x, 4], [x + (x < 22 ? -3 : 3), 20], [x, 36]], 2.6, '#b8741a'); c.restore(); linha(c, [[22, 6], [25, 2]], 3, '#4fae3c');
  pixelar(t, ['#f2b01e', '#ffe07a', '#b8741a', '#4fae3c', TINTA, '#ffffff'].map(hexRgb)); OBJ.ouro = t;
  const f = novaTela(30, 20), d = f.getContext('2d', { willReadFrequently: true });
  d.beginPath(); d.arc(15, 4, 13, 0, Math.PI); d.closePath(); d.strokeStyle = TINTA; d.lineWidth = 3; d.stroke(); d.fillStyle = '#b8741a'; d.fill(); d.beginPath(); d.arc(15, 4, 10, 0, Math.PI); d.fillStyle = '#ffd23f'; d.fill(); d.fillStyle = '#ffffff'; d.fillRect(9, 5, 3, 2); d.fillStyle = TINTA; for (const [x, y] of [[13, 9], [18, 6]]) d.fillRect(x, y, 1, 2);
  pixelar(f, ['#ffd23f', '#b8741a', TINTA, '#ffffff'].map(hexRgb)); OBJ.fatia = f;
}
