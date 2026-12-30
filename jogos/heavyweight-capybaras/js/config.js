/* =====================================================================
   CONFIG.JS  -  O ARQUIVO PARA VOCÊ MEXER PRIMEIRO
   Aqui ficam os números e textos do jogo. Mude um valor, salve,
   aperte F5 no navegador e veja o que acontece.
   ===================================================================== */

const CONFIG = {
  titulo: ['HEAVYWEIGHT', 'CAPYBARAS'],  // duas linhas do letreiro
  subtitulo: 'BRIGA NO BREJO',
  nomes: ['TONELADA', 'BIGORNA'],        // jogador 1 e jogador 2

  // ---- Jogadores ----
  vidaMaxima: 100,       // tamanho da barra de vida
  velocidade: 1.55,      // andar
  velocidadeCorrida: 2.9,// correr (dois toques para o lado)
  forcaPulo: 5.1,
  gravidade: 0.27,
  custoEspecial: 50,     // a barra de energia vai de 0 a 100

  // ---- Dano dos golpes do jogador ----
  dano: { soco: 6, chute: 8, final: 14, voadora: 11, investida: 12, chinelo: 13, arremesso: 14, especial: 20 },
  usosDoChinelo: 10,     // quantas chineladas até ele arrebentar

  // ---- Inimigos ----
  // vida, velocidade, dano do golpe, pontos e "calma" (quadros de espera entre ataques; 60 = 1 segundo)
  inimigos: {
    rato:   { nome: 'RATO DE FEIRA', vida: 34,  vel: 1.0,  dano: 6,  pontos: 100,  calma: 70 },
    ratao:  { nome: 'RATAZANA',      vida: 58,  vel: 1.15, dano: 9,  pontos: 200,  calma: 55 },
    quati:  { nome: 'QUATI LATINHA', vida: 40,  vel: 1.05, dano: 7,  pontos: 250,  calma: 95 },
    tatu:   { nome: 'TATU BOLADO',   vida: 70,  vel: 0.75, dano: 12, pontos: 300,  calma: 100 },
    macaco: { nome: 'MACACO DE CIPÓ', vida: 40, vel: 1.3,  dano: 7,  pontos: 250,  calma: 75 },
    // chefes
    jacare: { nome: 'ZÉ DENTADA',    vida: 420, vel: 1.0,  dano: 15, pontos: 5000, calma: 60 },
    onca:   { nome: 'ONÇA MARRENTA', vida: 440, vel: 1.25, dano: 14, pontos: 8000, calma: 55 }
  },

  // ---- Níveis de dificuldade ----
  // Os números multiplicam os valores dos inimigos acima: 1 = igual, 2 = o dobro, 0.5 = a metade.
  // "calma" maior = inimigo espera mais para atacar. "atacantes" = quantos atacam ao mesmo tempo.
  nivelInicial: 1,         // 0 = fácil, 1 = normal, 2 = difícil
  niveis: [
    { nome: 'FÁCIL',   vidas: 5, atacantes: 1, vida: 0.75, dano: 0.6, calma: 1.5,  vel: 0.9,  pontos: 0.5 },
    { nome: 'NORMAL',  vidas: 3, atacantes: 2, vida: 1,    dano: 1,   calma: 1,    vel: 1,    pontos: 1 },
    { nome: 'DIFÍCIL', vidas: 2, atacantes: 3, vida: 1.3,  dano: 1.4, calma: 0.65, vel: 1.15, pontos: 2 }
  ],

  // ---- Fases ----
  // brigas: "camera" é o ponto da fase onde a tela trava; "ondas" são grupos de inimigos, um depois do outro
  // caixotes: posição na fase, profundidade (0 a 1) e o que tem dentro
  // buracos: x e largura (w) do vão na passarela; z é a linha onde ele começa (até a borda da tela)
  danoDaAgua: 12,          // quanto o jogador perde ao cair na água (inimigo comum é derrotado)
  fases: [
    {
      nome: 'O BREJO', cenario: 'brejo', musica: 'rua', chefe: 'ZÉ DENTADA CHEGOU!', fim: 'ZÉ DENTADA FUGIU!', cena: 'fuga', buracos: [],
      brigas: [
        { camera: 150,  ondas: [['rato', 'rato'], ['rato', 'rato', 'rato']] },
        { camera: 560,  ondas: [['rato', 'quati'], ['rato', 'rato', 'quati']] },
        { camera: 980,  ondas: [['tatu', 'rato'], ['ratao', 'rato', 'quati']] },
        { camera: 1400, ondas: [['ratao', 'ratao'], ['tatu', 'quati', 'rato', 'rato']] },
        { camera: 1820, ondas: [['tatu', 'tatu'], ['ratao', 'quati', 'quati', 'ratao']] },
        { camera: 2220, ondas: [['jacare']], chefe: true }
      ],
      caixotes: [
        { x: 330,  z: 0.10, item: 'melancia' }, { x: 520,  z: 0.85, item: 'chinelo' },
        { x: 880,  z: 0.15, item: 'laranja' },  { x: 960,  z: 0.70, item: 'melancia' },
        { x: 1290, z: 0.20, item: 'chinelo' },  { x: 1420, z: 0.90, item: 'moeda' },
        { x: 1690, z: 0.10, item: 'melancia' }, { x: 1800, z: 0.60, item: 'laranja' },
        { x: 2130, z: 0.15, item: 'chinelo' },  { x: 2230, z: 0.80, item: 'melancia' }
      ]
    },
    {
      nome: 'AMAZÔNIA', cenario: 'amazonia', musica: 'mata', chefe: 'ONÇA MARRENTA CHEGOU!', fim: 'FATIA RECUPERADA!', cena: 'fatia',
      buracos: [{ x: 700, w: 78, z: 232 }, { x: 1190, w: 84, z: 230 }, { x: 1590, w: 72, z: 234 }, { x: 1990, w: 88, z: 230 }, { x: 2390, w: 92, z: 234 }],
      brigas: [
        { camera: 150,  ondas: [['rato', 'macaco'], ['macaco', 'macaco', 'rato']] },
        { camera: 520,  ondas: [['macaco', 'quati'], ['ratao', 'macaco', 'macaco']] },
        { camera: 980,  ondas: [['tatu', 'macaco'], ['macaco', 'ratao', 'quati']] },
        { camera: 1400, ondas: [['macaco', 'macaco', 'macaco'], ['tatu', 'ratao', 'quati']] },
        { camera: 1820, ondas: [['ratao', 'ratao', 'macaco'], ['tatu', 'macaco', 'macaco', 'quati']] },
        { camera: 2220, ondas: [['onca']], chefe: true }
      ],
      caixotes: [
        { x: 300,  z: 0.10, item: 'laranja' },  { x: 560,  z: 0.20, item: 'chinelo' },
        { x: 870,  z: 0.15, item: 'melancia' }, { x: 1080, z: 0.80, item: 'moeda' },
        { x: 1330, z: 0.10, item: 'melancia' }, { x: 1470, z: 0.75, item: 'chinelo' },
        { x: 1750, z: 0.15, item: 'laranja' },  { x: 1880, z: 0.70, item: 'melancia' },
        { x: 2150, z: 0.10, item: 'chinelo' },  { x: 2250, z: 0.80, item: 'melancia' }
      ]
    }
  ]
};
