/* ENTRADA.JS - teclado, controle (gamepad) e botões na tela do celular */
const TECLAS = {
  // sozinho: setas ou WASD para andar
  um: { esq: ['ArrowLeft', 'KeyA'], dir: ['ArrowRight', 'KeyD'], cima: ['ArrowUp', 'KeyW'], baixo: ['ArrowDown', 'KeyS'], soco: ['KeyJ', 'KeyZ', 'KeyF'], pulo: ['KeyK', 'KeyX', 'KeyG', 'Space'], especial: ['KeyL', 'KeyC', 'KeyH'] },
  // em dupla, no mesmo teclado
  j1: { esq: ['KeyA'], dir: ['KeyD'], cima: ['KeyW'], baixo: ['KeyS'], soco: ['KeyF'], pulo: ['KeyG', 'Space'], especial: ['KeyH'] },
  j2: { esq: ['ArrowLeft'], dir: ['ArrowRight'], cima: ['ArrowUp'], baixo: ['ArrowDown'], soco: ['KeyJ', 'Numpad1'], pulo: ['KeyK', 'Numpad2'], especial: ['KeyL', 'Numpad3'] }
};
const Entrada = {
  baixas: new Set(), novas: new Set(), toque: { esq: 0, dir: 0, cima: 0, baixo: 0, soco: 0, pulo: 0, especial: 0 }, antes: [{}, {}], agora: [{}, {}],
  iniciar(tela) {
    addEventListener('keydown', e => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (/^(Arrow|Space|Enter|Escape|Numpad)/.test(e.code)) e.preventDefault();
      if (!e.repeat) this.novas.add(e.code); this.baixas.add(e.code); Som.iniciar();
    });
    addEventListener('keyup', e => this.baixas.delete(e.code));
    addEventListener('blur', () => { this.baixas.clear(); for (const k in this.toque) this.toque[k] = 0; Jogo.pausarSeJogando(); });
    tela.addEventListener('pointerdown', e => { Som.iniciar(); const r = tela.getBoundingClientRect(); Jogo.clique((e.clientX - r.left) / r.width * 480, (e.clientY - r.top) / r.height * 270); });
    // botões de toque
    document.querySelectorAll('[data-botao]').forEach(b => {
      const k = b.dataset.botao, solta = () => { this.toque[k] = 0; b.classList.remove('on'); };
      b.addEventListener('pointerdown', e => { e.preventDefault(); Som.iniciar(); this.toque[k] = 1; this.novas.add('toque-' + k); b.classList.add('on'); });
      ['pointerup', 'pointercancel', 'pointerleave'].forEach(n => b.addEventListener(n, solta));
    });
    const d = document.getElementById('direcional'), pino = d.firstElementChild;
    const mexe = e => {
      const r = d.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * 2 - 1, y = (e.clientY - r.top) / r.height * 2 - 1, q = Math.max(1, Math.hypot(x, y));
      Object.assign(this.toque, { esq: +(x < -.28), dir: +(x > .28), cima: +(y < -.35), baixo: +(y > .35) }); pino.style.transform = `translate(${x / q * 36}px,${y / q * 36}px)`;
    };
    d.addEventListener('pointerdown', e => { e.preventDefault(); d.setPointerCapture(e.pointerId); Som.iniciar(); mexe(e); });
    d.addEventListener('pointermove', e => { if (d.hasPointerCapture(e.pointerId)) mexe(e); });
    ['pointerup', 'pointercancel'].forEach(n => d.addEventListener(n, () => { Object.assign(this.toque, { esq: 0, dir: 0, cima: 0, baixo: 0 }); pino.style.transform = ''; }));
    document.getElementById('pausa').addEventListener('click', () => { Som.iniciar(); this.novas.add('KeyP'); });
  },
  ler(dupla) { // chamado uma vez por quadro
    let pads = []; try { pads = [...(navigator.getGamepads ? navigator.getGamepads() : [])].filter(Boolean); } catch (e) { /* bloqueado: segue sem controle */ }
    for (let j = 0; j < 2; j++) {
      const mapa = !dupla ? (j ? null : TECLAS.um) : j ? TECLAS.j2 : TECLAS.j1, r = {};
      for (const k in TECLAS.um) r[k] = !!mapa && mapa[k].some(t => this.baixas.has(t) || this.novas.has(t));
      if (j === 0) for (const k in this.toque) if (this.toque[k] || this.novas.has('toque-' + k)) r[k] = true; // toque rápido também conta
      const pad = !dupla ? (j ? null : pads[0]) : pads.length > 1 ? pads[j] : j ? pads[0] : null; // com 1 controle só, ele fica com o jogador 2
      if (pad) {
        const b = i => pad.buttons[i] && pad.buttons[i].pressed, ex = pad.axes[0] || 0, ey = pad.axes[1] || 0;
        if (ex < -.35 || b(14)) r.esq = true; if (ex > .35 || b(15)) r.dir = true; if (ey < -.45 || b(12)) r.cima = true; if (ey > .45 || b(13)) r.baixo = true;
        if (b(2) || b(5)) r.soco = true; if (b(0)) r.pulo = true; if (b(1) || b(3)) r.especial = true;
        const st = !!b(9); if (st && !this.antes[j].start) this.novas.add('Enter'); r.start = st;
      }
      this.antes[j] = this.agora[j]; this.agora[j] = r;
    }
  },
  segura(j, k) { return !!this.agora[j][k]; },
  apertou(j, k) { return !!this.agora[j][k] && !this.antes[j][k]; },
  tecla(...cs) { return cs.some(c => this.novas.has(c)); },
  fimQuadro() { this.novas.clear(); }
};
