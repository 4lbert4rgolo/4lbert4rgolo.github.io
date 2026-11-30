/* =========================================================
   PORTFÓLIO - ALBERT ARGOLO
   Todo o JavaScript da página. Cada bloco é independente.
   ========================================================= */

// "DOMContentLoaded" espera o HTML carregar antes de rodar o código,
// para os elementos já existirem quando a gente procurar por eles.
document.addEventListener('DOMContentLoaded', () => {

  /* ---------------------------------------------------------
     1. MENU HAMBÚRGUER (celular)
     --------------------------------------------------------- */
  const menuBtn = document.getElementById('menuBtn');
  const menuLinks = document.getElementById('menuLinks');

  menuBtn.addEventListener('click', () => {
    // classList.toggle adiciona a classe se não existir e remove se existir.
    // Ele devolve true/false, que usamos para atualizar o aria-expanded
    // (informa a leitores de tela se o menu está aberto).
    const aberto = menuLinks.classList.toggle('aberto');
    menuBtn.setAttribute('aria-expanded', aberto);
    menuBtn.setAttribute('aria-label', aberto ? 'Fechar menu' : 'Abrir menu');
  });

  // Fecha o menu ao clicar em um link (senão ele fica aberto por cima da página)
  menuLinks.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      menuLinks.classList.remove('aberto');
      menuBtn.setAttribute('aria-expanded', 'false');
    });
  });

  /* ---------------------------------------------------------
     2. BORDA NO MENU AO ROLAR A PÁGINA
     --------------------------------------------------------- */
  const topo = document.getElementById('topo');
  // { passive: true } avisa o navegador que não vamos bloquear a rolagem,
  // o que deixa o scroll mais leve.
  window.addEventListener('scroll', () => {
    topo.classList.toggle('rolou', window.scrollY > 20);
  }, { passive: true });

  /* ---------------------------------------------------------
     3. INTERSECTION OBSERVER
     É uma API do navegador que "observa" elementos e avisa quando
     eles entram ou saem da tela. Muito mais leve do que calcular
     posições a cada rolagem. Usamos para 3 coisas abaixo.
     --------------------------------------------------------- */

  // 3a. Animação de entrada das seções (.revelar -> .visivel)
  const observadorRevelar = new IntersectionObserver((entradas, obs) => {
    entradas.forEach(entrada => {
      if (entrada.isIntersecting) {          // o elemento apareceu na tela
        entrada.target.classList.add('visivel');
        obs.unobserve(entrada.target);       // anima só uma vez e para de observar
      }
    });
  }, { threshold: 0.12 });                   // dispara quando 12% do elemento aparece

  document.querySelectorAll('.revelar').forEach(el => observadorRevelar.observe(el));

  // 3b. Destacar no menu a seção que está na tela
  const linksMenu = document.querySelectorAll('.nav-links a');
  const observadorMenu = new IntersectionObserver((entradas) => {
    entradas.forEach(entrada => {
      if (entrada.isIntersecting) {
        const id = entrada.target.id;
        linksMenu.forEach(link => {
          // Template string (crases): monta o texto "#sobre", "#projetos"...
          link.classList.toggle('ativo', link.getAttribute('href') === `#${id}`);
        });
      }
    });
    // rootMargin encolhe a área "visível" para o meio da tela,
    // assim só a seção central conta como ativa.
  }, { rootMargin: '-45% 0px -50% 0px' });

  document.querySelectorAll('main section[id]').forEach(secao => observadorMenu.observe(secao));

  // 3c. Contadores animados (0 -> número final)
  const animarContador = (el) => {
    const alvo = Number(el.dataset.alvo);    // lê o atributo data-alvo do HTML
    const duracao = 1200;                    // milissegundos
    const inicio = performance.now();

    // requestAnimationFrame chama a função a cada quadro da tela (~60x por segundo),
    // o que deixa a animação suave.
    const passo = (agora) => {
      const progresso = Math.min((agora - inicio) / duracao, 1);   // vai de 0 a 1
      const suavizado = 1 - Math.pow(1 - progresso, 3);            // começa rápido e desacelera
      el.textContent = Math.round(alvo * suavizado);
      if (progresso < 1) requestAnimationFrame(passo);
    };
    requestAnimationFrame(passo);
  };

  const observadorContador = new IntersectionObserver((entradas, obs) => {
    entradas.forEach(entrada => {
      if (entrada.isIntersecting) {
        animarContador(entrada.target);
        obs.unobserve(entrada.target);
      }
    });
  }, { threshold: 0.6 });

  document.querySelectorAll('.contador').forEach(el => observadorContador.observe(el));

  /* ---------------------------------------------------------
     4. LIGHTBOX (imagem ampliada ao clicar nos prints)
     --------------------------------------------------------- */
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxLegenda = document.getElementById('lightboxLegenda');
  const lightboxFechar = document.getElementById('lightboxFechar');

  const abrirLightbox = (img) => {
    lightboxImg.src = img.src;
    lightboxImg.alt = img.alt;
    lightboxLegenda.textContent = img.alt;
    lightbox.hidden = false;
    lightboxFechar.focus();                  // leva o foco para o botão fechar
    document.body.style.overflow = 'hidden'; // trava a rolagem da página por trás
  };

  const fecharLightbox = () => {
    lightbox.hidden = true;
    document.body.style.overflow = '';
  };

  document.querySelectorAll('.galeria-grade img').forEach(img => {
    img.addEventListener('click', () => abrirLightbox(img));
  });

  lightboxFechar.addEventListener('click', fecharLightbox);
  // Fecha também ao clicar no fundo escuro (fora da imagem)
  lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox) fecharLightbox();
  });
  // E com a tecla Esc. O listener fica só enquanto o lightbox está aberto.
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !lightbox.hidden) fecharLightbox();
  });

  /* ---------------------------------------------------------
     5. COPIAR E-MAIL
     navigator.clipboard só funciona em HTTPS (o GitHub Pages é HTTPS).
     Usamos async/await porque copiar é uma operação assíncrona:
     o "await" espera ela terminar antes de seguir.
     --------------------------------------------------------- */
  const botaoCopiar = document.getElementById('copiarEmail');
  const toast = document.getElementById('toast');

  const mostrarToast = (mensagem) => {
    toast.textContent = mensagem;
    toast.classList.add('mostrar');
    setTimeout(() => toast.classList.remove('mostrar'), 2500);
  };

  botaoCopiar.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(botaoCopiar.dataset.email);
      mostrarToast('E-mail copiado!');
    } catch (erro) {
      // Se o navegador bloquear a cópia, mostramos o e-mail para copiar à mão
      mostrarToast(botaoCopiar.dataset.email);
    }
  });

  /* ---------------------------------------------------------
     6. ANO ATUAL NO RODAPÉ (atualiza sozinho todo ano)
     --------------------------------------------------------- */
  document.getElementById('ano').textContent = new Date().getFullYear();
});
