/* FONTE.JS - letras em pixel desenhadas à mão (5x7). Não depende de internet. */

// Cada letra tem 7 linhas; cada linha é um número de 0 a 31 (5 pontinhos) escrito em base 32.
const LETRAS = {
  A:'EHHVHHH',B:'UHHUHHU',C:'EHGGGHE',D:'UHHHHHU',E:'VGGUGGV',F:'VGGUGGG',G:'EHGNHHE',H:'HHHVHHH',I:'E44444E',
  J:'72222IC',K:'HIKOKIH',L:'GGGGGGV',M:'HRLLHHH',N:'HPLJHHH',O:'EHHHHHE',P:'UHHUGGG',Q:'EHHHLID',R:'UHHUKIH',
  S:'FGGE11U',T:'V444444',U:'HHHHHHE',V:'HHHHHA4',W:'HHHLLLA',X:'HHA4AHH',Y:'HHHA444',Z:'V1248GV',
  0:'EHJLPHE',1:'4C4444E',2:'EH1248V',3:'V2421HE',4:'26AIV22',5:'VGU11HE',6:'68GUHHE',7:'V124888',8:'EHHEHHE',9:'EHHF12C',
  '.':'00000CC',',':'0000C48','!':'4444404','?':'EH12404',':':'0CC0CC0','-':'000E000','+':'044V440','/':'01248G0',
  "'":'4400000','(':'2488842',')':'8422248','%':'OP248J3','>':'8421248','<':'248G842','&':'CIK8LID','*':'0AVVE40'
};
const ACENTOS = { '\u0301': ['2', '4'], '\u0302': ['4', 'A'], '\u0303': ['D', 'I'], '\u0300': ['8', '4'] };
const cacheTexto = new Map();

function novaTela(w, h) {
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h));
  return c;
}

function larguraTexto(str, escala = 1) { return (str.normalize('NFD').replace(/[\u0300-\u036f]/g, '').length * 6 - 1) * escala; }

// opcoes: cor (ou lista de cores, de cima para baixo), escala, alinhar ('e','c','d'), contorno, grosso
function texto(ctx, str, x, y, op = {}) {
  str = String(str).toUpperCase();
  const { cor = '#fff', escala = 1, alinhar = 'e', contorno = null, grosso = 1 } = op;
  const chave = str + '|' + cor + '|' + escala + '|' + contorno + '|' + grosso;
  let tela = cacheTexto.get(chave);
  const larg = larguraTexto(str, escala), m = contorno ? grosso : 0;
  if (!tela) {
    tela = novaTela(larg + m * 2, 12 * escala + m * 2);
    const c = tela.getContext('2d'), pontos = [];
    let col = -1;
    for (const ch of str.normalize('NFD')) {
      const bits = (s, lin) => { const v = parseInt(s, 32); for (let b = 0; b < 5; b++) if (v & (16 >> b)) pontos.push([col * 6 + b, lin]); };
      if (ACENTOS[ch]) { bits(ACENTOS[ch][0], 0); bits(ACENTOS[ch][1], 1); continue; }
      if (ch === '\u0327') { bits('4', 10); bits('8', 11); continue; }
      col++;
      if (LETRAS[ch]) [...LETRAS[ch]].forEach((s, i) => bits(s, i + 3));
    }
    if (contorno) {
      c.fillStyle = contorno;
      for (const [px, py] of pontos) c.fillRect(px * escala, py * escala, escala + m * 2, escala + m * 2);
    }
    const cores = Array.isArray(cor) ? cor : [cor];
    for (const [px, py] of pontos) {
      c.fillStyle = cores[Math.max(0, Math.min(cores.length - 1, Math.floor((py - 3) / 7 * cores.length)))];
      c.fillRect(px * escala + m, py * escala + m, escala, escala);
    }
    if (cacheTexto.size > 500) cacheTexto.clear();
    cacheTexto.set(chave, tela);
  }
  const dx = alinhar === 'c' ? larg / 2 : alinhar === 'd' ? larg : 0;
  ctx.drawImage(tela, Math.round(x - dx - m), Math.round(y - 3 * escala - m));
}
