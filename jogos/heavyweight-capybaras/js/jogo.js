/* JOGO.JS - as regras: lutadores, golpes, inimigos, fase, placar e telas.
   O jogo roda 60 vezes por segundo: atualiza tudo e depois desenha tudo.
   x = posição na fase | z = profundidade (linha do pé na tela) | y = altura do pulo */

const LARG = 480, ALT = 270, Z_MIN = 190, Z_MAX = 262;
const sorte = (a, b) => a + Math.random() * (b - a);
const escolhe = l => l[Math.floor(Math.random() * l.length)];
const limita = (v, a, b) => Math.max(a, Math.min(b, v));
const D = CONFIG.dano;

/* GOLPES. quadros: [pose, índice, duração, acerta?]
   alcance em pixels; emp = empurrão; sobe = joga o alvo para cima (derruba) */
const GOLPES = {
  soco1:     { quadros: [['soco1', 0, 3], ['soco1', 1, 8, 1]], alcance: 36, dano: D.soco, emp: 1.2, som: 'soco' },
  soco2:     { quadros: [['soco2', 0, 3], ['soco2', 1, 8, 1]], alcance: 38, dano: D.soco, emp: 1.2, som: 'soco' },
  chute:     { quadros: [['chute', 0, 4], ['chute', 1, 11, 1]], alcance: 42, dano: D.chute, emp: 1.8, som: 'soco' },
  final:     { quadros: [['final', 0, 6], ['final', 1, 5, 1], ['final', 2, 14, 1]], alcance: 44, dano: D.final, emp: 3, sobe: 4.6, som: 'forte', para: 9 },
  voadora:   { alcance: 38, dano: D.voadora, emp: 3, sobe: 2.8, som: 'forte', para: 6 },
  investida: { quadros: [['investida', 0, 24, 1]], alcance: 36, dano: D.investida, emp: 3.4, sobe: 3, som: 'forte', anda: 3.4, para: 7 },
  chinelo:   { quadros: [['arma', 0, 5], ['arma', 1, 6, 1], ['arma', 2, 9]], alcance: 56, dano: D.chinelo, emp: 2.6, som: 'chinelo', para: 6 },
  especial:  { quadros: [['giro', 0, 5, 1], ['giro', 1, 4, 1], ['giro', 0, 5, 1], ['giro', 1, 4, 1], ['giro', 0, 5, 1], ['giro', 1, 4, 1], ['giro', 0, 8, 1]], alcance: 66, volta: true, dano: D.especial, emp: 3.4, sobe: 4, som: 'forte', para: 5 },
  joga:      { quadros: [['joga', 0, 6], ['joga', 1, 12]], alcance: 0, dano: 0 },
  // inimigos (o dano vem do CONFIG)
  garra:     { quadros: [['aviso', 0, 20], ['soco1', 1, 9, 1], ['parado', 0, 14]], alcance: 32, emp: 1.4, som: 'soco' },
  garra2:    { quadros: [['aviso', 0, 17], ['soco1', 1, 8, 1], ['soco2', 0, 5], ['final', 1, 10, 2], ['parado', 0, 18]], alcance: 38, emp: 2, sobe2: 2.6, som: 'soco' },
  lata:      { quadros: [['arma', 0, 24], ['joga', 1, 10, 0, 'lata'], ['parado', 0, 16]], alcance: 0 },
  rolar:     { quadros: [['aviso', 0, 34], ['bola', 0, 62, 1], ['dor', 1, 40]], alcance: 24, volta: true, emp: 3, sobe: 3, som: 'forte', anda: 3.3 },
  mordida:   { quadros: [['aviso', 0, 24], ['soco2', 1, 14, 1], ['parado', 0, 24]], alcance: 66, emp: 3, sobe: 2.8, som: 'forte', anda: 1.4 },
  rabada:    { quadros: [['aviso', 0, 22], ['giro', 0, 7, 1], ['giro', 1, 6, 1], ['giro', 0, 7, 1], ['giro', 1, 6, 1], ['parado', 0, 30]], alcance: 62, volta: true, emp: 4, sobe: 3.2, som: 'forte' },
  arrancada: { quadros: [['aviso', 0, 36], ['investida', 0, 64, 1], ['dor', 1, 54]], alcance: 52, emp: 4.5, sobe: 3.6, som: 'forte', anda: 4 },
  arranhao:  { quadros: [['aviso', 0, 20], ['soco1', 1, 8, 1], ['soco2', 0, 6], ['soco2', 1, 12, 2], ['parado', 0, 24]], alcance: 58, emp: 2.4, sobe2: 3, som: 'forte', anda: 1.2 },
  bote:      { quadros: [['aviso', 0, 26], ['voadora', 0, 999, 1]], alcance: 34, emp: 3.4, sobe: 3, som: 'forte', pula: 4.6, bote: 4.4, para: 6 },
  salto:     { quadros: [['aviso', 0, 30], ['pulo', 0, 999]], alcance: 0, pula: 7.2 }
};
const COMBO = ['soco1', 'soco2', 'chute', 'final'];
const PALAVRAS = ['POF!', 'TUM!', 'PÁ!', 'TOMA!', 'BLAM!'];

class Lutador {
  constructor(esp, x, z) {
    Object.assign(this, { esp, x, z, y: 0, vx: 0, vz: 0, vy: 0, dir: 1, estado: 'livre', t: 0, anim: Math.random() * 60, golpe: null, qi: 0, qt: 0, ja: new Set(), inv: 0, flash: 0, treme: 0, andando: 0, corre: false, raio: ESPECIES[esp].esc });
  }
  mudar(estado) { this.estado = estado; this.t = 0; }
  atacar(nome) {
    this.golpe = GOLPES[nome]; this.nomeGolpe = nome; this.qi = 0; this.qt = 0; this.ja.clear(); this.mudar('ataque'); this.vx = this.vz = 0;
  }
  get vivo() { return this.vida > 0; }
  get quadroSprite() {
    const S = SPRITES[this.esp], a = this.anim;
    switch (this.estado) {
      case 'ataque': { const q = this.golpe.quadros[this.qi]; return q[0] === 'bola' ? S.bola[Math.floor(this.t / 2.5) % 8] : S[q[0]][q[1]]; }
      case 'ar': return this.voadora ? S.voadora[0] : S.pulo[this.vy > 0 ? 0 : 1];
      case 'dor': return S.dor[this.tipoDor || 0];
      case 'voando': return S.voando[0];
      case 'caido': case 'morto': return S.caido[0];
      case 'levanta': return S.levanta[0];
      case 'agua': return S.dor[0];
      case 'cipo': return S.vitoria[0];
      case 'festa': return S.vitoria[Math.floor(a / 14) % 2];
    }
    if (this.andando) return this.corre ? S.correr[Math.floor(a / 4) % 6] : S.andar[Math.floor(a / 6) % 6];
    return S.parado[Math.floor(a / 11) % 4];
  }
  // parte comum a todos: física, golpes, dor, queda
  atualizarCorpo() {
    this.t++; this.anim++; if (this.inv > 0) this.inv--; if (this.flash > 0) this.flash--; if (this.treme > 0) this.treme--;
    const g = CONFIG.gravidade;
    if (this.estado === 'ataque') {
      const q = this.golpe.quadros[this.qi];
      if (this.qt === 0) {
        this.inicioQuadro(q);
        if (q[3]) { Som.tocar('vento'); if (q[3] === 2) this.ja.clear(); }
      }
      if (q[3]) { if (this.golpe.anda) this.x += this.dir * this.golpe.anda; Jogo.testarGolpe(this, this.golpe, q[3]); }
      if (this.estado !== 'ataque') return;
      if (++this.qt >= q[2]) { this.qt = 0; if (++this.qi >= this.golpe.quadros.length) { this.golpe = null; this.mudar('livre'); this.fimAtaque(); } }
    } else if (this.estado === 'dor') {
      this.x += this.vx; this.vx *= .85; if (this.t > (this.tempoDor || 18)) { this.vx = 0; this.mudar('livre'); }
    } else if (this.estado === 'voando') {
      this.x += this.vx; this.y += this.vy; this.vy -= g;
      if (this.projetil) Jogo.testarArremessado(this);
      if (this.y <= 0) {
        this.y = 0; Som.tocar('queda'); Jogo.poeira(this.x, this.z, 6);
        if (this.vy < -2.4) { this.vy = -this.vy * .38; this.vx *= .6; } else { this.vy = 0; this.vx = 0; this.projetil = false; this.mudar(this.vivo ? 'caido' : 'morto'); }
      }
    } else if (this.estado === 'caido') { if (this.t > 34) this.mudar('levanta'); }
    else if (this.estado === 'levanta') { if (this.t > 14) { this.inv = this.jogador ? 70 : 12; this.mudar('livre'); } }
    else if (this.estado === 'agua') { if (this.t > 50) this.sairDaAgua(); }
    this.z = limita(this.z, Z_MIN, Z_MAX);
    if (this.y <= 0 && !['agua', 'cipo', 'morto'].includes(this.estado)) { const b = Jogo.buracoEm(this.x, this.z); if (b) this.cairNaAgua(b); }
  }
  cairNaAgua(b) {
    this.buraco = b; this.golpe = null; this.voadora = false; this.projetil = false; this.vx = this.vz = this.vy = 0; this.y = 0; Som.tocar('agua'); Jogo.respingo(this.x, this.z); Jogo.falar(this.x, this.z - 40, 'TCHIBUM!', '#8fe3f0');
    if (this.jogador) this.vida -= CONFIG.danoDaAgua; else if (this.chefe) this.vida = Math.max(1, this.vida - 30); else { this.vida = 0; Jogo.derrotado(this, this.ultimoGolpe || Jogo.jogadores.find(j => !j.fora) || Jogo.jogadores[0]); }
    this.mudar('agua');
  }
  sairDaAgua() {
    if (!this.vivo) { this.sumiu = true; this.mudar('morto'); return; }
    this.z = this.buraco.z - 10; this.y = 1; this.vy = 3.4; Jogo.respingo(this.x, this.z + 10); this.inv = this.jogador ? 90 : 20; if (this.jogador) this.mudar('ar'); else { this.vx = 0; this.mudar('voando'); }
  }
  // anda sem entrar nos buracos; devolve true se algum bloqueou
  mover(dx, dz) {
    let bateu = false; if (Jogo.buracoEm(this.x + dx, this.z)) bateu = true; else this.x += dx;
    if (Jogo.buracoEm(this.x, this.z + dz)) bateu = true; else this.z += dz; return bateu;
  }
  inicioQuadro() {} fimAtaque() {}
  sofrer(dano, golpe, dir, forca) { // forca 2 = segundo golpe mais forte de alguns inimigos
    this.vida -= dano; this.flash = 5; this.golpe = null; this.voadora = false; const sobe = forca === 2 ? golpe.sobe2 : golpe.sobe;
    this.dir = -dir || this.dir;
    if (sobe || !this.vivo || this.y > 0) { this.vx = dir * (golpe.emp || 2); this.vy = sobe || 3; this.y = Math.max(this.y, 1); this.mudar('voando'); }
    else { this.vx = dir * golpe.emp; this.tipoDor = (this.tipoDor || 0) ^ 1; this.tempoDor = this.jogador ? 16 : 24; this.mudar('dor'); }
  }
}

class Jogador extends Lutador {
  constructor(n) {
    super(n ? 'bigorna' : 'tonelada', 60 + n * 10, 215 + n * 24);
    Object.assign(this, { n, jogador: true, nome: CONFIG.nomes[n], vida: CONFIG.vidaMaxima, vidas: Jogo.nivel.vidas, energia: 50, pontos: 0, combo: 0, comboT: 0, serie: 0, serieT: 0, maiorSerie: 0, arma: 0, toqueT: 0, toqueDir: 0, fora: false });
  }
  atualizar() {
    if (this.fora) return;
    const E = Entrada, n = this.n;
    if (this.comboT > 0 && --this.comboT === 0) this.combo = 0;
    if (this.serieT > 0 && --this.serieT === 0) this.serie = 0;
    if (this.toqueT > 0) this.toqueT--;
    if (E.apertou(n, 'soco') && this.estado === 'ataque') this.fila = 14; else if (this.fila > 0) this.fila--;
    if (this.estado === 'livre') this.controlar(E, n);
    else if (this.estado === 'ar') {
      const h = E.segura(n, 'dir') - E.segura(n, 'esq'); this.vx = limita(this.vx + h * .12, -3, 3);
      this.x += this.vx; this.z += this.vz; this.y += this.vy; this.vy -= CONFIG.gravidade;
      if (!this.voadora && E.apertou(n, 'soco')) { this.voadora = true; this.ja.clear(); Som.tocar('vento'); }
      if (this.voadora) Jogo.testarGolpe(this, GOLPES.voadora, 1);
      if (this.y <= 0) { this.y = 0; this.vx = this.vz = this.vy = 0; this.voadora = false; this.mudar('livre'); Jogo.poeira(this.x, this.z, 3); }
    }
    this.atualizarCorpo();
    if (this.estado === 'morto' && this.t > 50) this.perderVida();
    this.x = limita(this.x, Jogo.cam + 16, Jogo.cam + LARG - 16);
  }
  controlar(E, n) {
    const h = E.segura(n, 'dir') - E.segura(n, 'esq'), v = E.segura(n, 'baixo') - E.segura(n, 'cima');
    for (const [k, d] of [['dir', 1], ['esq', -1]]) if (E.apertou(n, k)) { if (this.toqueT > 0 && this.toqueDir === d) this.corre = true; this.toqueT = 14; this.toqueDir = d; }
    if (!h) this.corre = false;
    const vel = this.corre ? CONFIG.velocidadeCorrida : CONFIG.velocidade;
    this.andando = !!(h || v);
    const presa = h && E.apertou(n, 'soco') && Jogo.inimigos.find(i => i.estado === 'dor' && !i.chefe && Math.abs(i.z - this.z) < 14 && (i.x - this.x) * this.dir > 0 && Math.abs(i.x - this.x) < 44 && h === -this.dir);
    if (presa) return this.arremessar(presa, h);
    if (h) this.dir = h;
    this.mover(h * vel, v * vel * .68);
    if (this.corre && this.anim % 8 === 0) Jogo.poeira(this.x - h * 8, this.z, 1);
    if (E.apertou(n, 'especial') && this.energia >= CONFIG.custoEspecial) { this.energia -= CONFIG.custoEspecial; this.atacar('especial'); this.inv = 45; Som.tocar('especial'); Jogo.banho(this); }
    else if (E.apertou(n, 'pulo')) { this.vx = h * vel; this.vz = v * vel * .5; this.vy = CONFIG.forcaPulo; this.mudar('ar'); Som.tocar('pulo'); Jogo.poeira(this.x, this.z, 3); }
    else if (E.apertou(n, 'soco') || this.fila > 0) {
      this.fila = 0;
      if (this.arma) this.atacar('chinelo'); else if (this.corre) { this.atacar('investida'); this.corre = false; } else this.atacar(COMBO[this.combo]);
    }
  }
  arremessar(i, dir) {
    this.dir = dir; this.atacar('joga'); i.vida -= D.arremesso; i.projetil = true; i.dono = i.ultimoGolpe = this; i.ja.clear(); i.x = this.x + dir * 12; i.z = this.z + 1; i.y = 22; i.vx = dir * 5.2; i.vy = 2.6; i.dir = -dir; i.agressivo = false; i.mudar('voando');
    this.pontuar(150); this.contar(); Som.tocar('forte'); Jogo.falar(this.x, this.z - 84, 'VOA!', '#ffd23f'); if (!i.vivo) Jogo.derrotado(i, this);
  }
  acertou() { // chamado quando um golpe pega em alguém
    this.contar(); this.energia = Math.min(100, this.energia + (this.nomeGolpe === 'especial' && this.estado === 'ataque' ? 0 : 4));
    if (this.estado === 'ataque') {
      const i = COMBO.indexOf(this.nomeGolpe); if (i >= 0 && !this.subiu) { this.combo = (i + 1) % 4; this.comboT = 45; this.subiu = true; }
      if (this.nomeGolpe === 'chinelo' && !this.subiu) { this.subiu = true; if (--this.arma <= 0) { Jogo.falar(this.x, this.z - 84, 'ARREBENTOU!', '#fff1cf'); Som.tocar('quebra'); } }
    }
  }
  inicioQuadro() { if (this.qi === 0) this.subiu = false; }
  contar() { this.serie++; this.serieT = 100; this.maiorSerie = Math.max(this.maiorSerie, this.serie); }
  pontuar(p) { this.pontos += p; }
  sofrer(dano, golpe, dir, forca) {
    super.sofrer(dano, golpe, dir, forca); this.combo = 0; this.serie = 0; this.corre = false; Som.tocar('dor'); Jogo.tremer(4);
    if (this.arma && this.estado === 'voando') { Jogo.itens.push({ tipo: 'chinelo', x: this.x, z: this.z, y: 20, vy: 2, usos: this.arma, t: 0 }); this.arma = 0; }
  }
  perderVida() {
    this.vidas--;
    if (this.vidas <= 0) { this.fora = true; if (Jogo.jogadores.every(j => j.fora)) Jogo.perdeu(); return; }
    this.renascer();
  }
  renascer() { this.vida = CONFIG.vidaMaxima; this.energia = Math.max(50, this.energia); this.fora = false; this.sumiu = false; { const b = Jogo.buracoEm(this.x, this.z); if (b) this.z = b.z - 10; } this.y = 120; this.vx = this.vz = this.vy = 0; this.inv = 150; this.golpe = null; this.mudar('ar'); }
}

class Inimigo extends Lutador {
  constructor(tipo, x, z) {
    super(tipo, x, z); const b = CONFIG.inimigos[tipo], n = Jogo.nivel;
    const c = { ...b, vida: Math.round(b.vida * n.vida), dano: Math.round(b.dano * n.dano), calma: b.calma * n.calma, vel: b.vel * n.vel, pontos: Math.round(b.pontos * n.pontos) };
    Object.assign(this, { cfg: c, nome: c.nome, vida: c.vida, vidaMax: c.vida, calma: sorte(20, 90), agressivo: false, chefe: tipo === 'jacare' || tipo === 'onca', abalo: 0, giroZ: sorte(-26, 26), dist: sorte(70, 125), fase2: false });
  }
  atualizar() {
    if (this.estado === 'livre') this.pensar();
    if (this.estado === 'cipo') this.descerCipo();
    else if (this.estado === 'ataque' && this.golpe.pula && this.qi === 1) this.saltar();
    else this.atualizarCorpo();
    if (this.estado === 'ataque' && !this.golpe.pula && this.golpe.anda) { // bateu na borda da tela
      const a = Jogo.cam + 20, b = Jogo.cam + LARG - 20; if ((this.x < a && this.dir < 0) || (this.x > b && this.dir > 0)) { this.x = limita(this.x, a, b); if (this.nomeGolpe === 'rolar') this.dir *= -1; else if (this.qi === 1) { this.qi = 2; this.qt = 0; Jogo.tremer(8); Som.tocar('forte'); } }
    }
    if (this.entrou) this.x = limita(this.x, Jogo.cam + 12, Jogo.cam + LARG - 12); else if (this.x > Jogo.cam + 14 && this.x < Jogo.cam + LARG - 14) this.entrou = true;
  }
  descerCipo() { this.t++; this.y -= 2.3; if (this.y <= 0) { this.y = 0; this.entrou = true; this.mudar('livre'); Jogo.poeira(this.x, this.z, 4); } }
  pensar() {
    const alvo = Jogo.alvoDe(this); if (!alvo) { this.andando = 0; return; }
    const dx = alvo.x - this.x, dz = alvo.z - this.z, lado = dx > 0 ? -1 : 1; this.dir = dx > 0 ? 1 : -1; this.calma--;
    if (!this.agressivo && this.calma <= 0 && this.entrou && Jogo.inimigos.filter(i => i.agressivo && i.vivo).length < Jogo.nivel.atacantes) this.agressivo = true;
    let mx, mz, perto = 30;
    if (this.esp === 'quati') { mx = alvo.x + lado * 135; mz = alvo.z; }
    else if (this.chefe) { mx = alvo.x + lado * 52; mz = alvo.z; perto = 58; }
    else if (this.esp === 'macaco' && this.agressivo && Math.abs(dx) > 60) { mx = alvo.x + lado * 88; mz = alvo.z; }
    else if (this.agressivo) { mx = alvo.x + lado * 27; mz = alvo.z; }
    else { mx = alvo.x + lado * this.dist; mz = 226 + this.giroZ; if (this.anim % 150 < 2) this.giroZ = sorte(-34, 34); }
    mx = limita(mx, Jogo.cam + 22, Jogo.cam + LARG - 22);
    if (this.agressivo && alvo.estado !== 'caido' && alvo.estado !== 'morto' && alvo.inv < 20) {
      const al = Math.abs(dz) < 9, d = Math.abs(dx);
      if (this.chefe) { if (this.escolherGolpeChefe(d, al)) return; }
      else if (this.esp === 'quati' && al && d > 70) return this.atacar('lata');
      else if (this.esp === 'tatu' && al && d > 60 && d < 230) return this.atacar('rolar');
      else if (this.esp === 'macaco' && al && d > 60 && d < 125) return this.atacar('bote');
      else if (al && d < perto + 6) return this.atacar(this.esp === 'ratao' ? 'garra2' : 'garra');
    }
    let ax = mx - this.x, az = mz - this.z; const q = Math.hypot(ax, az * 1.4); this.andando = q > 5 ? 1 : 0;
    if (q > 5) { const v = this.cfg.vel * (this.fase2 ? 1.35 : 1); if (this.mover(ax / q * v, az / q * v)) this.mover(0, -v * .8); } // contorna o buraco por cima
    for (const o of Jogo.inimigos) if (o !== this && Math.abs(o.x - this.x) < 20 && Math.abs(o.z - this.z) < 9) this.mover(this.x >= o.x ? .3 : -.3, this.z >= o.z ? .4 : -.4);
  }
  escolherGolpeChefe(d, alinhado) {
    const r = Math.random();
    if (this.esp === 'onca') {
      if (d < 70 && Math.abs(Jogo.alvoDe(this).z - this.z) < 14) { this.atacar(r < .7 ? 'arranhao' : 'rabada'); return true; }
      if (this.t > 20 && d > 84 && d < 230 && alinhado && r < .09) { this.atacar('bote'); Som.tocar('rugido'); return true; }
      return false;
    }
    if (d < 74 && Math.abs(Jogo.alvoDe(this).z - this.z) < 14) { this.atacar(r < .6 ? 'mordida' : 'rabada'); return true; }
    if (this.t > 25 && d > 78) { if (alinhado && r < .06) this.atacar('arrancada'); else if (r < .025) this.atacar('salto'); else return false; if (this.nomeGolpe === 'arrancada') Som.tocar('rugido'); return true; }
    return false;
  }
  saltar() {
    this.t++; this.anim++; if (this.flash > 0) this.flash--;
    if (this.qt++ === 0) { const a = Jogo.alvoDe(this) || this; this.vy = this.golpe.pula; const voo = 2 * this.vy / CONFIG.gravidade; this.vx = this.golpe.bote ? this.dir * this.golpe.bote * (this.chefe ? 1 : .72) : (a.x - this.x) / voo; this.vz = this.golpe.bote ? 0 : (a.z - this.z) / voo; Som.tocar('pulo'); }
    this.x += this.vx; this.z = limita(this.z + this.vz, Z_MIN, Z_MAX); this.y += this.vy; this.vy -= CONFIG.gravidade;
    if (this.golpe.bote) {
      this.x = limita(this.x, Jogo.cam + 14, Jogo.cam + LARG - 14); Jogo.testarGolpe(this, this.golpe, 1); if (this.estado !== 'ataque') return;
      if (this.y <= 0) { this.y = 0; this.vx = 0; this.golpe = null; Jogo.poeira(this.x, this.z, 6); Som.tocar('queda'); this.tipoDor = 1; this.tempoDor = this.chefe ? 34 : 22; this.mudar('dor'); this.fimAtaque(); }
      return;
    }
    if (this.y <= 0) {
      this.y = 0; this.vx = this.vz = 0; Jogo.tremer(14); Som.tocar('forte'); Jogo.poeira(this.x, this.z, 16); Jogo.ondas.push({ x: this.x, z: this.z, t: 0 });
      for (const j of Jogo.jogadores) if (!j.fora && j.inv <= 0 && j.y < 10 && Math.abs(j.x - this.x) < 80 && Math.abs(j.z - this.z) < 34 && !['voando', 'caido', 'morto', 'levanta'].includes(j.estado)) j.sofrer(this.cfg.dano, { emp: 3, sobe: 4 }, j.x < this.x ? -1 : 1);
      this.golpe = null; this.tipoDor = 1; this.tempoDor = 42; this.mudar('dor'); this.fimAtaque();
    }
  }
  inicioQuadro(q) { if (q[4] === 'lata') Jogo.latas.push({ x: this.x + this.dir * 24, z: this.z, y: 40, vx: this.dir * 3.1, dono: 'inimigo', dano: this.cfg.dano, t: 0 }); if (q[0] === 'aviso' && this.chefe) Jogo.falar(this.x, this.z - 128, '!', '#ff5a43', 2); }
  fimAtaque() { this.agressivo = false; this.calma = this.cfg.calma * sorte(.6, 1.3) * (this.fase2 ? .6 : 1); }
  sofrer(dano, golpe, dir, forca) {
    if (this.chefe && this.vida - dano > 0) { // chefe aguenta firme: só cai quando acumula pancada
      this.vida -= dano; this.flash = 5; this.abalo += dano; const livre = this.estado === 'livre' || this.estado === 'dor';
      if (!this.fase2 && this.vida < this.vidaMax / 2) { this.fase2 = true; this.abalo = 99; Som.tocar('rugido'); Jogo.falar(this.x, this.z - 130, 'AGORA CHEGA!', '#ff5a43'); Jogo.chegar(this.esp === 'onca' ? ['macaco', 'macaco'] : ['rato', 'rato']); }
      if (this.abalo >= 60) { this.abalo = 0; this.golpe = null; this.agressivo = false; this.calma = 30; this.vx = dir * 2.4; this.vy = 3.2; this.y = Math.max(1, this.y); this.mudar('voando'); }
      else if (livre) { this.vx = dir * .5; this.tempoDor = 12; this.tipoDor = 0; this.mudar('dor'); }
      return;
    }
    super.sofrer(dano, golpe, dir, forca); this.agressivo = false; this.calma = Math.max(this.calma, 25);
  }
}

const Jogo = {
  modo: 'titulo', opcao: 0, nNivel: CONFIG.nivelInicial,
  get nivel() { return CONFIG.niveis[this.nNivel]; },
  t: 0, congela: 0, tremor: 0, cam: 0, jogadores: [], inimigos: [], itens: [], caixas: [], latas: [], faiscas: [], letras: [], ondas: [], pingos: [], recorde: 0,

  iniciar() {
    this.tela = document.getElementById('tela'); this.c = this.tela.getContext('2d'); this.c.imageSmoothingEnabled = false;
    try { this.recorde = +localStorage.getItem('heavyweight_recorde') || 0; const n = localStorage.getItem('heavyweight_nivel'); if (CONFIG.niveis[n]) this.nNivel = +n; } catch (e) { /* navegador sem armazenamento */ }
    criarSprites(); criarObjetosHistoria(); criarCenario(); Entrada.iniciar(this.tela); Som.trocarMusica('titulo');
    let antes = performance.now(), resto = 0;
    const laco = agora => {
      resto = Math.min(resto + agora - antes, 90); antes = agora;
      while (resto >= 1000 / 60) { resto -= 1000 / 60; this.passo(); }
      this.desenhar(); requestAnimationFrame(laco);
    };
    requestAnimationFrame(laco);
  },
  get fase() { return CONFIG.fases[this.nFase]; },
  novoJogo(dupla, n = 0) { this.dupla = dupla; this.jogadores = dupla ? [new Jogador(0), new Jogador(1)] : [new Jogador(0)]; this.tempoTotal = 0; this.comecarFase(n); },
  comecarFase(n) { // mantém vidas e pontos de uma fase para a outra
    this.nFase = n;
    this.jogadores.forEach((j, i) => { if (j.fora) { j.fora = false; j.vidas = 1; } Object.assign(j, { x: 60 + i * 10, z: 205 + i * 18, y: 0, vx: 0, vz: 0, vy: 0, dir: 1, vida: CONFIG.vidaMaxima, golpe: null, voadora: false, inv: 0, combo: 0, serie: 0, corre: false, sumiu: false }); j.mudar('livre'); });
    Object.assign(this, { cam: 0, briga: 0, onda: -1, lutando: false, inimigos: [], itens: [], latas: [], faiscas: [], letras: [], ondas: [], pingos: [], ultimo: null, tempo: 0, vaiT: 0, fimT: 0, congela: 0, tremor: 0, avisoChefe: 0, nomeT: 170 });
    this.caixas = this.fase.caixotes.map(k => ({ x: k.x, z: Z_MIN + 6 + k.z * (Z_MAX - Z_MIN - 8), item: k.item, vida: 2, treme: 0 }));
    this.modo = 'jogando'; this.t = 0; Som.trocarMusica(this.fase.musica);
  },
  buracoEm(x, z) { return this.fase.buracos.find(b => x > b.x && x < b.x + b.w && z > b.z); },
  tocarCenas(roteiro, aoFim) { this.modo = 'cena'; this.roteiro = roteiro; this.nCena = 0; this.t = 0; this.aoFim = aoFim; Som.trocarMusica('titulo'); },
  avancarCena(pular) { this.t = 0; if (pular || ++this.nCena >= this.roteiro.length) this.aoFim(); },
  pausarSeJogando() { if (this.modo === 'jogando') { this.modo = 'pausa'; } },
  clique(x, y) {
    if (this.modo === 'titulo') { const i = Math.floor((y - 170) / 20), d = x < 262 ? -1 : 1; if (i === 0 || i === 1) this.escolher(i); else if (i === 2) { this.opcao = 2; this.trocarNivel(d); } }
    else if (this.modo === 'cena') { if (this.t > 15) this.avancarCena(x > 400 && y < 24); }
    else if (this.modo === 'pausa') this.modo = 'jogando'; else if (this.modo !== 'jogando') Entrada.novas.add('Enter');
  },
  trocarNivel(d) { const n = CONFIG.niveis.length; this.nNivel = (this.nNivel + d + n) % n; Som.tocar('menu'); try { localStorage.setItem('heavyweight_nivel', this.nNivel); } catch (e) { /* tudo bem */ } },
  escolher(o) { this.opcao = Math.min(o, 1); Som.tocar('menu'); this.tocarCenas(ABERTURA, () => this.novoJogo(this.opcao === 1)); },

  passo() {
    this.t++; const E = Entrada;
    if (E.tecla('KeyM')) Som.alternarMudo();
    if (this.modo === 'jogando' && this.congela > 0) { this.congela--; E.novas.delete('KeyM'); return; } // "pausinha" do impacto
    E.ler(this.dupla && this.modo === 'jogando');
    const ok = E.tecla('Enter', 'NumpadEnter') || E.apertou(0, 'soco') || E.apertou(0, 'pulo');
    if (this.modo === 'titulo') {
      const v = E.apertou(0, 'baixo') - E.apertou(0, 'cima'), h = E.apertou(0, 'dir') - E.apertou(0, 'esq');
      if (v) { this.opcao = (this.opcao + v + 3) % 3; Som.tocar('menu'); }
      if (h && this.opcao === 2) this.trocarNivel(h);
      else if (ok) { if (this.opcao === 2) this.trocarNivel(1); else this.escolher(this.opcao); }
    } else if (this.modo === 'cena') { if (E.tecla('Escape')) this.avancarCena(true); else if ((ok && this.t > 15) || this.t > this.roteiro[this.nCena].dur) this.avancarCena(); }
    else if (this.modo === 'resultado') { if (ok && this.t > 60) this.comecarFase(this.nFase + 1); }
    else if (this.modo === 'pausa') { if (E.tecla('KeyP', 'Escape', 'Enter')) this.modo = 'jogando'; else if (E.tecla('KeyQ')) this.irTitulo(); }
    else if (this.modo === 'continua') {
      if (ok && this.t > 40) { this.jogadores.forEach(j => { j.vidas = this.nivel.vidas; j.pontos = 0; j.renascer(); }); this.modo = 'jogando'; Som.trocarMusica(this.lutando && this.fase.brigas[this.briga].chefe ? 'chefe' : this.fase.musica); }
      else if (this.t > 600) this.irTitulo();
    } else if (this.modo === 'vitoria') { if (ok && this.t > 120) this.irTitulo(); }
    else if (E.tecla('KeyP', 'Escape', 'Enter')) this.modo = 'pausa';
    else this.jogar();
    E.fimQuadro();
  },
  irTitulo() { this.modo = 'titulo'; this.dupla = false; this.t = 0; Som.trocarMusica('titulo'); },
  salvarRecorde() { const p = this.jogadores.reduce((s, j) => s + j.pontos, 0); if (p > this.recorde) { this.recorde = p; this.novoRecorde = true; try { localStorage.setItem('heavyweight_recorde', p); } catch (e) { /* tudo bem */ } } else this.novoRecorde = false; },
  perdeu() { this.salvarRecorde(); this.modo = 'continua'; this.t = 0; Som.trocarMusica(null); Som.tocar('derrota'); },

  jogar() {
    this.tempo++; this.tempoTotal++; if (this.nomeT > 0) this.nomeT--;
    this.jogadores.forEach(j => j.atualizar()); if (this.modo !== 'jogando') return;
    this.inimigos.forEach(i => i.atualizar());
    this.inimigos = this.inimigos.filter(i => !(i.estado === 'morto' && i.t > (i.chefe ? 150 : 45)));
    this.atualizarFase(); this.atualizarCamera(); this.atualizarObjetos();
  },
  atualizarFase() {
    const b = this.fase.brigas[this.briga]; if (this.vaiT > 0) this.vaiT--;
    if (!b) return;
    if (!this.lutando) { if (this.cam >= b.camera - 1) { this.lutando = true; this.onda = 0; this.chegar(b.ondas[0]); if (b.chefe) { Som.trocarMusica('chefe'); Som.tocar('rugido'); this.avisoChefe = 170; } } return; }
    if (this.inimigos.some(i => i.vivo)) return;
    if (b.chefe) { // venceu!
      if (this.fimT++ === 0) { Som.trocarMusica(null); Som.tocar('vitoria'); this.latas = []; }
      if (this.fimT > 60) this.jogadores.forEach(j => { if (!j.fora && j.estado === 'livre') j.mudar('festa'); });
      if (this.fimT > 210) { this.jogadores.forEach(j => j.pontuar(j.vidas * 1000)); this.salvarRecorde(); const ultima = this.nFase === CONFIG.fases.length - 1; this.tocarCenas(CENAS[this.fase.cena], () => { this.modo = ultima ? 'vitoria' : 'resultado'; this.t = 0; Som.trocarMusica(null); Som.tocar('vitoria'); }); }
      return;
    }
    if (++this.onda < b.ondas.length) this.chegar(b.ondas[this.onda]);
    else { this.lutando = false; this.briga++; this.vaiT = 200; Som.tocar('vai'); }
  },
  chegar(tipos) {
    const chefao = t => t === 'jacare' || t === 'onca', mais = this.dupla && !chefao(tipos[0]) ? [...tipos, tipos[0]] : tipos; // em dupla vem um a mais
    mais.forEach((tp, i) => { const dir = chefao(tp) || i % 3 !== 2; const e = new Inimigo(tp, dir ? this.cam + LARG + 40 + i * 26 : this.cam - 40 - i * 12, sorte(Z_MIN + 8, Z_MAX - 6)); if (tp === 'macaco') { e.x = this.cam + sorte(150, 440); e.y = 190 + i * 40; e.mudar('cipo'); } { const b = this.buracoEm(e.x, e.z); if (b) e.z = b.z - 10; } if (chefao(tp) && this.dupla) e.vida = e.vidaMax = Math.round(e.vida * 1.5); this.inimigos.push(e); });
  },
  atualizarCamera() {
    const vivos = this.jogadores.filter(j => !j.fora); if (!vivos.length) return;
    const b = this.fase.brigas[this.briga], max = Math.min(b ? b.camera : 9999, LARGURA_FASE - LARG), alvo = vivos.reduce((s, j) => s + j.x, 0) / vivos.length - 205;
    if (!this.lutando) this.cam = limita(this.cam + limita((alvo - this.cam) * .12, 0, 3), 0, max);
    if (max - this.cam < .6 && alvo > max - 1) this.cam = max;
  },
  alvoDe(i) { let m = null, d = 1e9; for (const j of this.jogadores) if (!j.fora && j.estado !== 'morto') { const q = Math.abs(j.x - i.x) + Math.abs(j.z - i.z); if (q < d) { d = q; m = j; } } return m; },

  // O golpe de "a" pega em alguém?
  testarGolpe(a, g, forca) {
    const pega = (x, z, y, folga = 0) => { const d = (x - a.x) * a.dir; return Math.abs(z - a.z) < (g.volta ? 22 : 13) && Math.abs(y - a.y) < 46 && (g.volta ? Math.abs(d) < g.alcance + folga : d > -8 && d < g.alcance + folga); };
    const alvos = a.jogador ? this.inimigos : this.jogadores;
    for (const b of alvos) {
      if (b.fora || !b.vivo || b.inv > 0 || a.ja.has(b) || ['caido', 'levanta', 'agua', 'cipo'].includes(b.estado) || !pega(b.x, b.z, b.y, b.chefe ? 16 : 6)) continue;
      if (b.estado === 'ataque' && b.nomeGolpe === 'rolar' && b.qi === 1 && !g.sobe && !g.volta) { a.ja.add(b); this.faisca(b.x, b.z - 30, 4, '#d9e6ee'); Som.tocar('vento'); continue; } // casco defende golpe fraco
      a.ja.add(b); if (a.jogador) b.ultimoGolpe = a; const dano = a.jogador ? g.dano : a.cfg.dano, dir = g.volta ? (b.x < a.x ? -1 : 1) : a.dir;
      b.sofrer(dano, g, dir, forca); Som.tocar(g.som); this.congela = Math.max(this.congela, g.para || 3); if (g.sobe) this.tremer(5);
      const ix = b.x - dir * 8, iy = b.z - b.y - 38 * b.raio; this.faisca(ix, iy, g.sobe ? 12 : 6, '#fff3b0'); this.pingos.push({ tipo: 'estrela', x: ix, y: iy, t: 0, g: g.sobe ? 1.5 : 1 });
      if (a.jogador) { this.ultimo = b; this.ultimoT = 130; a.acertou(); a.pontuar(10); if (g.sobe || !b.vivo) this.falar(b.x, iy - 26, g === GOLPES.chinelo ? 'CHINELADA!' : escolhe(PALAVRAS), '#ffd23f'); if (!b.vivo) this.derrotado(b, a); }
    }
    if (!a.jogador) return;
    for (const k of this.caixas) if (!a.ja.has(k) && pega(k.x, k.z, 0, 12)) { a.ja.add(k); k.vida -= g.sobe || g === GOLPES.chinelo ? 2 : 1; k.treme = 8; Som.tocar('soco'); this.congela = 2; if (k.vida <= 0) this.quebrar(k); }
    for (const l of this.latas) if (l.dono === 'inimigo' && Math.abs(l.z - a.z) < 14 && Math.abs(l.x - a.x) < g.alcance + 8 && Math.abs(l.y - 36 - a.y) < 34) { l.dono = a; l.vx = a.dir * 5; l.dano = 18; Som.tocar('chinelo'); this.falar(l.x, l.z - 74, 'DEVOLVEU!', '#8ff0d6'); a.pontuar(100); }
  },
  testarArremessado(p) { for (const b of this.inimigos) if (b !== p && b.vivo && !p.ja.has(b) && !['caido', 'agua', 'cipo'].includes(b.estado) && Math.abs(b.x - p.x) < 24 && Math.abs(b.z - p.z) < 16 && b.y < 30) { p.ja.add(b); b.sofrer(D.arremesso, { emp: 2.6, sobe: 3 }, Math.sign(p.vx) || 1); Som.tocar('forte'); this.faisca(b.x, b.z - 34, 8, '#fff3b0'); this.falar(b.x, b.z - 70, 'STRIKE!', '#ffd23f'); p.dono.pontuar(200); if (!b.vivo) this.derrotado(b, p.dono); } },
  derrotado(i, j) { if (i.contado) return; i.contado = true; j.pontuar(i.cfg.pontos); if (i.chefe) { this.congela = 30; this.tremer(20); this.inimigos.forEach(o => { if (o !== i && o.vivo) { o.contado = true; o.sofrer(999, { emp: 3, sobe: 4 }, o.x < i.x ? -1 : 1); } }); } else if (Math.random() < .12) this.itens.push({ tipo: escolhe(['moeda', 'laranja', 'moeda']), x: i.x, z: i.z, y: 20, vy: 3, t: 0 }); },
  quebrar(k) { Som.tocar('quebra'); for (let i = 0; i < 10; i++) this.pingos.push({ tipo: 'tabua', x: k.x + sorte(-12, 12), y: k.z - sorte(4, 26), vx: sorte(-2.4, 2.4), vy: sorte(-4, -1), chao: k.z, t: 0, cor: escolhe(['#c98a4b', '#8f5a34', '#e8b46c']) }); this.itens.push({ tipo: k.item, x: k.x, z: k.z, y: 10, vy: 3.2, t: 0 }); },

  atualizarObjetos() {
    this.caixas = this.caixas.filter(k => { if (k.treme) k.treme--; return k.vida > 0; });
    for (const o of this.itens) { o.t++; if (o.y > 0 || o.vy > 0) { o.y += o.vy; o.vy -= .25; if (o.y <= 0) { o.y = 0; o.vy = 0; const b = this.buracoEm(o.x, o.z); if (b) o.z = b.z - 8; } } }
    this.itens = this.itens.filter(o => {
      if (o.t < 18) return true;
      const j = this.jogadores.find(j => !j.fora && j.estado === 'livre' && Math.abs(j.x - o.x) < 20 && Math.abs(j.z - o.z) < 12 && !(o.tipo === 'chinelo' && j.arma)); if (!j) return true;
      Som.tocar('item'); const y = j.z - 80;
      if (o.tipo === 'melancia') { j.vida = Math.min(CONFIG.vidaMaxima, j.vida + 50); this.falar(j.x, y, 'VIDA +50', '#8fe07a'); } else if (o.tipo === 'laranja') { j.energia = 100; this.falar(j.x, y, 'ENERGIA!', '#ffb347'); } else if (o.tipo === 'moeda') { j.pontuar(500); this.falar(j.x, y, '+500', '#ffd23f'); } else { j.arma = o.usos || CONFIG.usosDoChinelo; this.falar(j.x, y, 'CHINELO!', '#8fd0ff'); }
      return false;
    });
    this.latas = this.latas.filter(l => {
      l.x += l.vx; l.t++; if (l.x < this.cam - 20 || l.x > this.cam + LARG + 20) return false;
      for (const b of l.dono === 'inimigo' ? this.jogadores : this.inimigos) if (!b.fora && b.vivo && b.inv <= 0 && !['caido', 'levanta', 'voando', 'agua', 'cipo'].includes(b.estado) && Math.abs(b.x - l.x) < 14 && Math.abs(b.z - l.z) < 11 && b.y < 38) { b.sofrer(l.dano, { emp: 1.6, sobe: l.dono === 'inimigo' ? 0 : 3 }, Math.sign(l.vx)); Som.tocar('soco'); this.faisca(l.x, l.z - l.y, 7, '#d9e6ee'); if (l.dono !== 'inimigo') { this.ultimo = b; this.ultimoT = 130; l.dono.contar(); if (!b.vivo) this.derrotado(b, l.dono); } return false; }
      return true;
    });
    for (const f of this.faiscas) { f.x += f.vx; f.y += f.vy; f.vy += .12; f.t++; } this.faiscas = this.faiscas.filter(f => f.t < f.vida);
    for (const p of this.pingos) { p.t++; if (p.tipo !== 'estrela') { p.x += p.vx; p.y += p.vy; p.vy += .25; if (p.y > p.chao) { p.y = p.chao; p.vx *= .5; p.vy = 0; } } } this.pingos = this.pingos.filter(p => p.t < (p.tipo === 'estrela' ? 9 : 46));
    for (const l of this.letras) { l.t++; l.y -= l.t < 10 ? 1.4 : .25; } this.letras = this.letras.filter(l => l.t < 46);
    for (const o of this.ondas) o.t++; this.ondas = this.ondas.filter(o => o.t < 22);
    if (this.tremor > 0) this.tremor--; if (this.ultimoT > 0) this.ultimoT--; if (this.avisoChefe > 0) this.avisoChefe--;
  },
  faisca(x, y, n, cor) { for (let i = 0; i < n; i++) this.faiscas.push({ x, y, vx: sorte(-3, 3), vy: sorte(-3, 1.5), t: 0, vida: sorte(10, 22), cor }); },
  poeira(x, z, n) { for (let i = 0; i < n; i++) this.faiscas.push({ x: x + sorte(-10, 10), y: z - 1, vx: sorte(-1, 1), vy: sorte(-1, -.2), t: 0, vida: sorte(10, 20), cor: '#d8c9ac', g: 2 }); },
  banho(j) { for (let i = 0; i < 80; i++) { const a = i / 80 * Math.PI * 2; this.pingos.push({ tipo: 'agua', x: j.x + Math.cos(a) * 12, y: j.z - 20 + Math.sin(a) * 5, vx: Math.cos(a) * sorte(2, 4.6), vy: Math.sin(a) * 1.2 - sorte(1, 4), chao: j.z + Math.sin(a) * 20, t: 0, cor: escolhe(['#bff1f5', '#5fc6dc', '#ffffff']) }); } this.falar(j.x, j.z - 88, 'BANHO DE RIO!', '#8fe3f0'); },
  respingo(x, z) { for (let i = 0; i < 26; i++) this.pingos.push({ tipo: 'agua', x: x + sorte(-10, 10), y: z, vx: sorte(-2.4, 2.4), vy: sorte(-6, -2), chao: z + 6, t: 0, cor: escolhe(['#bff1f5', '#5fc6dc', '#ffffff']) }); },
  falar(x, y, s, cor, escala = 1) { this.letras.push({ x, y, s, cor, escala, t: 0 }); },
  tremer(n) { this.tremor = Math.max(this.tremor, n); },

  // ------------------------------------------------------------------ DESENHO
  desenhar() {
    const c = this.c; c.setTransform(1, 0, 0, 1, 0, 0);
    if (this.modo === 'titulo') return this.telaTitulo(c);
    if (this.modo === 'cena') return this.telaCena(c);
    this.desenharMundo(c); this.desenharPlacar(c);
    if (this.modo === 'pausa') this.telaPausa(c); if (this.modo === 'continua') this.telaContinua(c); if (this.modo === 'vitoria' || this.modo === 'resultado') this.telaVitoria(c);
  },
  fundo(c, cam) { const f = CENARIOS[this.fase.cenario]; c.drawImage(f.ceu, 0, 0); c.drawImage(f.morro, -Math.round(cam * .25), 0); c.drawImage(f.meio, -Math.round(cam * .5), 0); c.drawImage(f.rua, -Math.round(cam), 0); },
  sombra(c, x, z, r) { c.fillStyle = 'rgba(32,20,43,.42)'; for (let i = -3; i <= 3; i++) { const w = Math.round(r * Math.sqrt(1 - i * i / 14)); c.fillRect(Math.round(x) - w, Math.round(z) + i, w * 2, 1); } },
  desenharMundo(c) {
    const tr = this.modo === 'jogando' && this.tremor ? Math.round(sorte(-1, 1) * Math.min(4, this.tremor * .5)) : 0, cam = Math.round(this.cam);
    c.save(); c.translate(0, tr); this.fundo(c, cam); c.translate(-cam, 0);
    for (const o of this.ondas) { c.strokeStyle = o.t % 4 < 2 ? '#fff1cf' : '#f3b765'; c.lineWidth = 3; c.beginPath(); c.ellipse(o.x, o.z, 14 + o.t * 3.4, 5 + o.t * 1.3, 0, 0, 7); c.stroke(); }
    const lista = [...this.jogadores.filter(j => !j.fora), ...this.inimigos, ...this.caixas.map(k => ({ z: k.z, caixa: k })), ...this.itens.map(i => ({ z: i.z, item: i })), ...this.latas.map(l => ({ z: l.z, lata: l }))].sort((a, b) => a.z - b.z);
    for (const o of lista) {
      if (o.caixa) { const k = o.caixa; this.sombra(c, k.x, k.z, 19); c.drawImage(OBJ.caixote, Math.round(k.x - 17 + (k.treme ? sorte(-2, 2) : 0)), Math.round(k.z - 32)); }
      else if (o.item) { const i = o.item, im = OBJ[i.tipo]; this.sombra(c, i.x, i.z, 10); c.drawImage(im, Math.round(i.x - im.width / 2), Math.round(i.z - i.y - im.height - 2 + Math.sin(i.t / 12) * 2)); if (i.t % 60 < 10) { c.fillStyle = '#fff'; c.fillRect(Math.round(i.x + 7), Math.round(i.z - 18), 1, 5); c.fillRect(Math.round(i.x + 5), Math.round(i.z - 16), 5, 1); } }
      else if (o.lata) { const l = o.lata; this.sombra(c, l.x, l.z, 6); c.save(); c.translate(Math.round(l.x), Math.round(l.z - l.y)); c.rotate(Math.floor(l.t / 4) * Math.PI / 4 * Math.sign(l.vx)); c.drawImage(OBJ.lata, -7, -7); c.restore(); }
      else this.desenharLutador(c, o);
    }
    for (const p of this.pingos) {
      if (p.tipo === 'estrela') { const r = (p.t < 4 ? 6 + p.t * 3 : 18 - (p.t - 4) * 2) * p.g; c.fillStyle = p.t < 3 ? '#ffffff' : '#ffd23f'; c.beginPath(); for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283 + .2, q = i % 2 ? r * .42 : r; c.lineTo(p.x + Math.cos(a) * q, p.y + Math.sin(a) * q); } c.fill(); c.fillStyle = '#fff'; c.fillRect(Math.round(p.x - 3), Math.round(p.y - 3), 6, 6); }
      else { c.fillStyle = p.cor; const s = p.tipo === 'agua' ? 4 : 6; if (p.t < 34 || p.t % 4 < 2) c.fillRect(Math.round(p.x), Math.round(p.y), s, 3); }
    }
    for (const f of this.faiscas) { c.fillStyle = f.cor; const s = f.g || (f.t < 8 ? 3 : 2); c.fillRect(Math.round(f.x), Math.round(f.y), s, s); }
    for (const l of this.letras) if (l.t < 36 || l.t % 4 < 2) texto(c, l.s, limita(l.x, cam + 45, cam + LARG - 45), Math.max(46, l.y), { cor: l.cor, contorno: TINTA, alinhar: 'c', escala: l.escala, grosso: l.escala });
    c.restore();
  },
  desenharLutador(c, o) {
    if (o.sumiu) return;
    if (o.estado === 'agua') { const b = Math.floor(o.t / 8) % 3; c.fillStyle = '#bff1f5'; for (let i = -1; i <= 1; i++) c.fillRect(Math.round(o.x + i * 9 - 3), Math.round(o.z - 2 - (b === i + 1 ? 3 : 0)), 5, 3); if (o.vivo && o.t > 30) return; const q = o.quadroSprite, h = Math.max(0, 30 - o.t); c.save(); c.beginPath(); c.rect(o.x - 60, o.z - 120, 120, 122); c.clip(); c.translate(Math.round(o.x), Math.round(o.z + 60 - h)); if (o.dir < 0) c.scale(-1, 1); c.drawImage(q.img, -q.ax, -q.ay); c.restore(); return; }
    if (o.estado === 'cipo') { c.fillStyle = '#2a5a3f'; c.fillRect(Math.round(o.x + o.dir * 8), 0, 3, Math.max(0, Math.round(o.z - o.y - 44))); }
    const q = o.quadroSprite, x = Math.round(o.x), y = Math.round(o.z - o.y); this.sombra(c, o.x + (o.estado === 'caido' || o.estado === 'morto' ? -o.dir * 12 : 0), o.z, (o.y > 4 ? 12 : 17) * o.raio);
    if (o.inv > 0 && o.jogador && o.estado !== 'ataque' && o.inv % 6 < 3) return; if (o.estado === 'morto' && o.t > 12 && o.t % 6 < 3) return;
    c.save(); c.translate(x, y); if (o.dir < 0) c.scale(-1, 1);
    const pisca = o.flash > 2 || (o.estado === 'ataque' && !o.jogador && o.golpe.quadros[o.qi][0] === 'aviso' && o.qt % 10 < 3);
    if (o.arma && q.mao) { c.save(); c.translate(Math.round(q.mao.x), Math.round(q.mao.y)); c.rotate(q.mao.a - .25); c.drawImage(OBJ.chinelo, -4, -7); c.restore(); }
    c.drawImage(pisca ? q.branco : q.img, -q.ax, -q.ay);
    c.restore();
  },
  barra(c, x, y, w, h, v, cor, luz) { c.fillStyle = TINTA; c.fillRect(x - 2, y - 2, w + 4, h + 4); c.fillStyle = '#6b3340'; c.fillRect(x, y, w, h); const p = Math.round(w * limita(v, 0, 1)); c.fillStyle = cor; c.fillRect(x, y, p, h); c.fillStyle = luz; c.fillRect(x, y, p, Math.max(1, Math.floor(h / 3))); },
  retrato(c, esp, x, y) { const q = SPRITES[esp].parado[0]; c.fillStyle = TINTA; c.fillRect(x - 1, y - 1, 28, 28); c.fillStyle = esp === 'tonelada' ? '#f3b765' : '#7fc4c4'; c.fillRect(x, y, 26, 26); c.save(); c.beginPath(); c.rect(x, y, 26, 26); c.clip(); c.drawImage(q.img, x - q.ax + 9, y - q.ay + 67); c.restore(); },
  desenharPlacar(c) {
    this.jogadores.forEach((j, i) => {
      const x = i ? LARG - 158 : 8; this.retrato(c, j.esp, x, 8);
      texto(c, j.nome, x + 32, 8, { contorno: TINTA }); texto(c, String(j.pontos).padStart(6, '0'), x + 148, 8, { alinhar: 'd', contorno: TINTA, cor: '#ffd23f' });
      this.barra(c, x + 33, 20, 115, 6, j.vida / CONFIG.vidaMaxima, j.vida < 30 ? '#ff4d43' : '#5fc24a', j.vida < 30 ? '#ff9a83' : '#b5ee84'); this.barra(c, x + 33, 30, 72, 3, j.energia / 100, j.energia >= CONFIG.custoEspecial ? '#35c3d6' : '#5b7f94', '#bff1f5');
      texto(c, j.fora ? 'FORA' : 'X' + j.vidas, x + 148, 29, { alinhar: 'd', contorno: TINTA });
      if (j.arma) { c.drawImage(OBJ.chinelo, x, 40); texto(c, j.arma, x + 34, 43, { contorno: TINTA }); }
      if (j.serie > 2) { texto(c, j.serie, x + (i ? 148 : 4), 58, { escala: 3, contorno: TINTA, grosso: 2, cor: ['#fff3b0', '#ffd23f', '#f79550'], alinhar: i ? 'd' : 'e' }); texto(c, 'GOLPES', x + (i ? 148 : 4), 84, { contorno: TINTA, alinhar: i ? 'd' : 'e' }); }
    });
    const chefe = this.inimigos.find(i => i.chefe);
    if (this.nomeT > 0 && this.modo === 'jogando') { const k = Math.min(1, (170 - this.nomeT) / 12, this.nomeT / 12), w = Math.max(larguraTexto(this.fase.nome, 3), 110) + 24, x = Math.round(240 - w / 2), y = Math.round(118 - (1 - k) * 160); c.fillStyle = TINTA; c.fillRect(x, y, w, 48); c.fillStyle = '#d8322f'; c.fillRect(x + 3, y + 3, w - 6, 12); texto(c, 'FASE ' + (this.nFase + 1) + ' - ' + this.nivel.nome, 240, y + 5, { cor: '#fff1cf', alinhar: 'c' }); texto(c, this.fase.nome, 240, y + 21, { cor: '#ffd23f', escala: 3, alinhar: 'c' }); }
    if (chefe) { texto(c, chefe.nome, 240, 246, { alinhar: 'c', contorno: TINTA, cor: '#ff8a6a' }); this.barra(c, 110, 257, 260, 6, chefe.vida / chefe.vidaMax, '#e0407a', '#ff9ab5'); }
    else if (this.ultimo && this.ultimoT > 0) { const x = this.dupla ? 185 : LARG - 124, y = this.dupla ? 24 : 8; texto(c, this.ultimo.nome, x, y, { contorno: TINTA }); this.barra(c, x + 1, y + 12, 110, 4, this.ultimo.vida / this.ultimo.vidaMax, '#f79550', '#ffd59a'); }
    if (this.modo !== 'jogando') return;
    if (this.vaiT > 0 && !this.lutando && this.vaiT % 30 > 10) texto(c, 'VAI! >', LARG - 14, 110, { escala: 3, alinhar: 'd', contorno: TINTA, grosso: 2, cor: ['#fff3b0', '#ffd23f', '#f79550'] });
    if (this.avisoChefe > 0 && this.avisoChefe % 40 > 10) { c.fillStyle = '#d8322f'; c.fillRect(0, 96, LARG, 42); c.fillStyle = TINTA; c.fillRect(0, 96, LARG, 3); c.fillRect(0, 135, LARG, 3); texto(c, this.fase.chefe, 240, 110, { escala: 2, alinhar: 'c', cor: '#fff1cf', contorno: TINTA, grosso: 2 }); }
    if (this.tempo < 420 && this.nFase === 0 && !matchMedia('(pointer: coarse)').matches) {
      if (this.dupla) { texto(c, CONFIG.nomes[0] + ': WASD + F SOCO  G PULO  H ESPECIAL', 240, 246, { alinhar: 'c', contorno: TINTA }); texto(c, CONFIG.nomes[1] + ': SETAS + J SOCO  K PULO  L ESPECIAL', 240, 258, { alinhar: 'c', contorno: TINTA }); }
      else texto(c, 'SETAS ANDAM  Z SOCO  X PULO  C ESPECIAL', 240, 256, { alinhar: 'c', contorno: TINTA });
    }
  },
  boneco(c, esp, pose, i, x, y, e, dir = 1) { const q = SPRITES[esp][pose][i]; c.save(); c.translate(x, y); c.scale(e * dir, e); c.drawImage(q.img, -q.ax, -q.ay); c.restore(); },
  telaTitulo(c) {
    const t = this.t; c.drawImage(CENA.ceu, 0, 0, 480, 180, 0, 0, 480, 180); c.drawImage(CENA.morro, -Math.round(t * .1 % 300), 14); c.fillStyle = '#23504f'; c.fillRect(0, 176, 480, 94); c.fillStyle = '#2f6f64'; c.fillRect(0, 176, 480, 2);
    const p = Math.floor(t / 14) % 4; this.boneco(c, 'jacare', 'parado', p, 418, 262, 1.25, -1); this.boneco(c, 'bigorna', 'parado', p, 62, 226, 2); this.boneco(c, 'tonelada', 'soco1', 1, 86, 262, 2);
    const y = 18 + Math.round(Math.sin(t / 26) * 2);
    CONFIG.titulo.forEach((linha, i) => texto(c, linha, 240, y + i * 45, { escala: 5, alinhar: 'c', contorno: TINTA, grosso: 4, cor: ['#fff3b0', '#ffe07a', '#ffd23f', '#ffb347', '#ff8f3f', '#f2603c', '#d8322f'] }));
    c.fillStyle = TINTA; c.fillRect(140, 110, 200, 22); c.fillStyle = '#d8322f'; c.fillRect(142, 112, 196, 18); texto(c, CONFIG.subtitulo, 240, 115, { escala: 2, alinhar: 'c', cor: '#fff1cf' });
    ['1 JOGADOR', '2 JOGADORES', '< ' + this.nivel.nome + ' >'].forEach((s, i) => { const on = this.opcao === i; texto(c, s, 262, 174 + i * 20, { escala: 2, alinhar: 'c', contorno: TINTA, grosso: 2, cor: on ? '#ffd23f' : '#fff1cf' }); if (on && i < 2 && t % 40 < 28) texto(c, '>', 176, 174 + i * 20, { escala: 2, contorno: TINTA, grosso: 2, cor: '#ffd23f' }); });
    texto(c, 'ENTER OU CLIQUE PARA JOGAR', 262, 243, { alinhar: 'c', contorno: TINTA }); if (this.recorde) texto(c, 'RECORDE ' + this.recorde, 262, 254, { alinhar: 'c', contorno: TINTA, cor: '#ffd23f' });
  },
  telaCena(c) { const k = this.roteiro[this.nCena]; if (!k) return; c.fillStyle = TINTA; c.fillRect(0, 0, LARG, ALT); k.desenha(c, this.t); texto(c, 'ENTER AVANÇA', 474, 258, { alinhar: 'd', cor: '#bfae95' }); texto(c, matchMedia('(pointer: coarse)').matches ? 'PULAR >' : 'ESC PULA', 474, 6, { alinhar: 'd', cor: '#bfae95' }); },
  veu(c) { c.fillStyle = 'rgba(32,20,43,.78)'; c.fillRect(0, 0, LARG, ALT); },
  telaPausa(c) {
    this.veu(c); texto(c, 'PAUSA', 240, 40, { escala: 4, alinhar: 'c', cor: '#ffd23f', contorno: TINTA, grosso: 2 });
    const l = this.dupla ? [[CONFIG.nomes[0], 'WASD, F SOCO, G PULO, H ESPECIAL'], [CONFIG.nomes[1], 'SETAS, J SOCO, K PULO, L ESPECIAL']] : [['ANDAR', 'SETAS OU WASD'], ['SOCO / PULO', 'Z / X   OU   J / K'], ['ESPECIAL', 'C OU L (GASTA A BARRA AZUL)']];
    l.push(['CORRER', 'DOIS TOQUES PARA O LADO'], ['ARREMESSAR', 'BATA E APERTE PARA TRÁS + SOCO'], ['CONTINUAR', 'P OU ENTER'], ['SAIR / SOM', 'Q / M']); l.forEach((a, i) => { texto(c, a[0], 180, 92 + i * 20, { alinhar: 'd', cor: '#8fe3f0' }); texto(c, a[1], 196, 92 + i * 20, { cor: '#fff1cf' }); });
  },
  telaContinua(c) { this.veu(c); texto(c, 'CONTINUAR?', 240, 70, { escala: 4, alinhar: 'c', cor: '#ff8a6a', contorno: TINTA, grosso: 2 }); texto(c, Math.max(0, 9 - Math.floor(this.t / 60)), 240, 116, { escala: 7, alinhar: 'c', cor: '#ffd23f', contorno: TINTA, grosso: 3 }); texto(c, 'ENTER VOLTA PARA A BRIGA (PONTOS ZERAM)', 240, 200, { alinhar: 'c' }); },
  telaVitoria(c) {
    this.veu(c); texto(c, this.fase.fim, 240, 34, { escala: 3, alinhar: 'c', cor: ['#fff3b0', '#ffd23f', '#f79550'], contorno: TINTA, grosso: 2 });
    this.jogadores.forEach((j, i) => { const x = this.dupla ? 130 + i * 220 : 240; this.boneco(c, j.esp, 'vitoria', Math.floor(this.t / 14) % 2, x, 150, 1); texto(c, j.nome + '  ' + j.pontos, x, 164, { alinhar: 'c', escala: 2, cor: '#fff1cf' }); texto(c, 'MAIOR SEQUÊNCIA: ' + j.maiorSerie, x, 186, { alinhar: 'c', cor: '#8fe3f0' }); });
    const s = Math.floor((this.modo === 'vitoria' ? this.tempoTotal : this.tempo) / 60); texto(c, this.nivel.nome + '   TEMPO ' + Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0') + (this.novoRecorde ? '   NOVO RECORDE!' : '   RECORDE ' + this.recorde), 240, 206, { alinhar: 'c', cor: '#ffd23f' });
    if (this.modo === 'vitoria') texto(c, 'PRÓXIMA PARADA: SERTÃO (EM BREVE)', 240, 224, { alinhar: 'c', cor: '#ff9a6a' });
    if (this.t > 60 && this.t % 50 < 34) texto(c, this.modo === 'vitoria' ? 'ENTER PARA VOLTAR AO INÍCIO' : 'ENTER PARA A FASE ' + (this.nFase + 2) + ': ' + CONFIG.fases[this.nFase + 1].nome, 240, 244, { alinhar: 'c' });
  }
};
Jogo.iniciar();
