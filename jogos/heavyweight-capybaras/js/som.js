/* SOM.JS - todos os sons e a música são gerados por código (nenhum arquivo de áudio). */
const Som = {
  ctx: null, mudo: false, musica: null, passoAtual: 0, proximo: 0, tema: null,
  iniciar() { // o navegador só libera som depois de um clique ou tecla
    if (!this.ctx) {
      const A = window.AudioContext || window.webkitAudioContext; if (!A) return;
      this.ctx = new A(); this.geral = this.ctx.createGain(); this.geral.gain.value = this.mudo ? 0 : .5; this.geral.connect(this.ctx.destination);
      const n = this.ctx.sampleRate, b = this.ctx.createBuffer(1, n, n), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; this.ruidoBuf = b;
      setInterval(() => this.sequenciar(), 50);
    }
    if (this.ctx.state === 'suspended') this.ctx.resume();
  },
  alternarMudo() { this.mudo = !this.mudo; if (this.geral) this.geral.gain.value = this.mudo ? 0 : .5; },
  nota(f1, f2, dur, tipo = 'square', vol = .2, quando = 0) {
    if (!this.ctx) return; const t = quando || this.ctx.currentTime, o = this.ctx.createOscillator(), g = this.ctx.createGain();
    o.type = tipo; o.frequency.setValueAtTime(f1, t); if (f2 !== f1) o.frequency.exponentialRampToValueAtTime(Math.max(20, f2), t + dur);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + dur); o.connect(g); g.connect(this.geral); o.start(t); o.stop(t + dur + .02);
  },
  ruido(dur, freq, vol = .3, tipo = 'lowpass', quando = 0) {
    if (!this.ctx) return; const t = quando || this.ctx.currentTime, s = this.ctx.createBufferSource(), f = this.ctx.createBiquadFilter(), g = this.ctx.createGain();
    s.buffer = this.ruidoBuf; f.type = tipo; f.frequency.value = freq; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + dur);
    s.connect(f); f.connect(g); g.connect(this.geral); s.start(t, Math.random() * .5); s.stop(t + dur);
  },
  tocar(nome) {
    const s = this;
    ({
      vento: () => s.ruido(.09, 1800, .12, 'bandpass'),
      soco: () => { s.ruido(.09, 1400, .5); s.nota(190, 60, .1, 'square', .25); },
      forte: () => { s.ruido(.22, 900, .7); s.nota(150, 35, .25, 'square', .4); },
      chinelo: () => { s.ruido(.07, 3500, .7, 'highpass'); s.nota(420, 120, .08, 'square', .3); },
      queda: () => { s.ruido(.18, 300, .7); s.nota(80, 35, .18, 'triangle', .5); },
      pulo: () => s.nota(220, 520, .14, 'square', .12),
      agua: () => { s.ruido(.5, 900, .6, 'bandpass'); s.nota(300, 70, .3, 'sine', .4); },
      item: () => { s.nota(660, 660, .07, 'square', .18); s.nota(990, 990, .14, 'square', .18, s.ctx && s.ctx.currentTime + .07); },
      quebra: () => { s.ruido(.25, 1100, .6); s.ruido(.12, 3000, .3, 'highpass'); },
      especial: () => { s.nota(200, 900, .3, 'sawtooth', .22); s.ruido(.45, 1600, .4, 'bandpass'); },
      dor: () => s.nota(330, 140, .16, 'sawtooth', .18),
      vai: () => [0, .12, .24].forEach(d => s.nota(880, 880, .07, 'square', .16, s.ctx && s.ctx.currentTime + d)),
      menu: () => s.nota(520, 700, .06, 'square', .14),
      rugido: () => { s.nota(120, 45, .7, 'sawtooth', .4); s.ruido(.7, 500, .4); },
      vitoria: () => [523, 659, 784, 1047, 784, 1047].forEach((f, i) => s.nota(f, f, .18, 'square', .2, s.ctx && s.ctx.currentTime + i * .13)),
      derrota: () => [392, 349, 311, 262].forEach((f, i) => s.nota(f, f, .3, 'square', .18, s.ctx && s.ctx.currentTime + i * .24))
    }[nome] || (() => {}))();
  },
  // ---- Música: cada número é a nota (0 = lá grave, 12 = uma oitava acima); '.' é silêncio ----
  temas: {
    rua: { bpm: 142, baixo: '0 . 0 12 . 0 10 12 0 . 0 12 . 7 10 7 5 . 5 17 . 5 15 17 3 . 3 15 7 . 10 11', solo: '12 . . 15 . . 17 . 18 17 15 . 12 . 10 . 12 . . 15 . . 17 . 19 . 22 . 19 17 15 17 24 . . 22 . . 19 . 17 . 18 17 15 . 12 . 15 . 17 . 15 12 10 . 7 . 10 . 11 . . .' },
    mata: { bpm: 126, baixo: '0 . . 0 . . 7 . 0 . . 0 . . 10 . 5 . . 5 . . 12 . 3 . . 3 . 7 . 10', solo: '12 . 15 . 17 . 15 12 . . 10 . 12 . . . 17 . 19 . 22 . 19 17 . . 15 . 17 . . . 24 . 22 . 19 . 17 15 . . 17 . 12 . . . 15 . 17 15 12 . 10 . 7 . 10 . 12 . . .' },
    chefe: { bpm: 160, baixo: '0 0 . 0 1 . 0 . 0 0 . 0 6 . 5 . 0 0 . 0 1 . 0 . 3 3 . 3 1 1 . 1', solo: '12 . 13 . 12 . . . 18 . 17 . 13 . 12 . 12 . 13 . 12 . . . 15 . 13 . 12 . 6 .' },
    titulo: { bpm: 112, baixo: '0 . . 7 12 . 7 . 5 . . 12 17 . 12 . 3 . . 10 15 . 10 . 7 . . 14 19 . 11 .', solo: '12 . 15 . 19 . . 17 . . 15 . 17 . . . 15 . 19 . 22 . . 19 . . 17 . 14 . 11 .' }
  },
  trocarMusica(nome) { if (this.tema === nome) return; this.tema = nome; this.passoAtual = 0; if (this.ctx) this.proximo = this.ctx.currentTime + .1; },
  sequenciar() {
    const m = this.temas[this.tema]; if (!m || !this.ctx || this.ctx.state !== 'running') return;
    m.b = m.b || m.baixo.split(' '); m.s = m.s || m.solo.split(' ');
    if (this.proximo < this.ctx.currentTime - .3) this.proximo = this.ctx.currentTime + .05;
    const dur = 60 / m.bpm / 4, hz = n => 55 * Math.pow(2, n / 12);
    while (this.proximo < this.ctx.currentTime + .15) {
      const p = this.passoAtual++, t = this.proximo, b = m.b[p % m.b.length], s = m.s[p % m.s.length]; this.proximo += dur;
      if (b !== '.') this.nota(hz(+b), hz(+b), dur * 1.3, 'triangle', .34, t);
      if (s !== '.' && (p % 256) > 31) { this.nota(hz(+s) * 4, hz(+s) * 4, dur * 1.8, 'square', .055, t); }
      if (p % 8 === 0) this.nota(140, 40, .12, 'sine', .5, t);
      if (p % 8 === 4) this.ruido(.1, 1800, .2, 'highpass', t);
      if (p % 2 === 0) this.ruido(.03, 7000, .07, 'highpass', t);
    }
  }
};
