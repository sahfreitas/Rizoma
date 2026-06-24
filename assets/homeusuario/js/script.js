document.addEventListener('DOMContentLoaded', () => {

  // Protege a página - redireciona para login se não estiver autenticado
  Auth.protegerPagina();

  // ===== DADOS DO USUÁRIO =====
  const usuario = Auth.obterUsuarioLogado();
  if (!usuario) return;

  const nomeCompleto = `${usuario.nome} ${usuario.sobrenome || ''}`.trim();
  const primeiroNome = nomeCompleto.split(' ')[0] || nomeCompleto;
  const iniciais = nomeCompleto
    .split(' ')
    .slice(0, 2)
    .map(n => n[0].toUpperCase())
    .join('');

  // Atualiza header com o primeiro nome e o avatar com iniciais
  document.querySelector('.page-header-title').textContent = `Bem-vindo, ${primeiroNome}`;
  document.querySelector('.nav-avatar').textContent = iniciais;

  // ===== DADOS DO LOCALSTORAGE =====
  const metas = JSON.parse(localStorage.getItem(Auth.getStorageKey('rizoma_metas')) || '[]');
  const metasAtivas = metas.filter(m => {
    const hoje = new Date().toISOString().slice(0, 10);
    return !m.dataConclusao || m.dataConclusao > hoje;
  }).length;

  // ===== REDIRECIONAMENTOS DOS CARDS =====
  const cardLinks = {
    modulos: './modulos.html',
    gastos: './gastos.html',
    receitas: './receitas.html',
    metas: './metas.html',
    simulacoes: './simulacoes.html',
    categorias: './categorias.html'
  };

  // Atualiza links dos cards com dados dinâmicos
  const cards = document.querySelectorAll('.cat-card');
  cards.forEach((card, index) => {
    const isModulos = card.querySelector('.cat-title').textContent.includes('Módulo');
    const isGastos = card.querySelector('.cat-title').textContent.includes('Gastos');
    const isReceitas = card.querySelector('.cat-title').textContent.includes('Receita');
    const isMetas = card.querySelector('.cat-title').textContent.includes('Metas');
    const isSimulacoes = card.querySelector('.cat-title').textContent.includes('Simulações');
    const isCategorias = card.querySelector('.cat-title').textContent.includes('Categorias');

    if (isModulos) {
      card.href = cardLinks.modulos;
      card.querySelector('.cat-sub').textContent = 'Aprenda sobre finanças';
    } else if (isGastos) {
      card.href = cardLinks.gastos;
      card.querySelector('.cat-sub').textContent = 'Controle seus gastos';
    } else if (isReceitas) {
      card.href = cardLinks.receitas;
      card.querySelector('.cat-sub').textContent = 'Gerencie suas receitas';
    } else if (isMetas) {
      card.href = cardLinks.metas;
      card.querySelector('.cat-sub').textContent = `${metasAtivas} metas ativas`;
    } else if (isSimulacoes) {
      card.href = cardLinks.simulacoes;
      card.querySelector('.cat-sub').textContent = 'Simule seus investimentos';
    } else if (isCategorias) {
      card.href = cardLinks.categorias;
      card.querySelector('.cat-sub').textContent = 'Organize seus gastos';
    }

    // Adiciona evento de clique
    card.addEventListener('click', (e) => {
      if (card.href && card.href !== '#') {
        e.preventDefault();
        window.location.href = card.href;
      }
    });
  });

  /* ---- 1. MENU MOBILE (hamburger) ---- */
  const menuToggle = document.getElementById('menuToggle');
  const mainNav    = document.getElementById('mainNav');

  menuToggle?.addEventListener('click', () => {
    const isOpen = mainNav.classList.toggle('open');
    menuToggle.setAttribute('aria-expanded', isOpen);
    const spans = menuToggle.querySelectorAll('span');
    if (isOpen) {
      spans[0].style.transform = 'translateY(7px) rotate(45deg)';
      spans[1].style.opacity   = '0';
      spans[2].style.transform = 'translateY(-7px) rotate(-45deg)';
    } else {
      spans.forEach(s => { s.style.transform = ''; s.style.opacity = ''; });
    }
  });

  mainNav?.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', () => {
      mainNav.classList.remove('open');
      menuToggle?.querySelectorAll('span').forEach(s => {
        s.style.transform = ''; s.style.opacity = '';
      });
    });
  });

  /* ---- 2. XP BAR – anima ao entrar na tela ---- */
  const xpFill = document.querySelector('.xp-bar-fill');
  const targetWidth = xpFill?.style.width || '55%';

  if (xpFill) {
    xpFill.style.width = '0%';
    const xpObserver = new IntersectionObserver(entries => {
      if (entries[0].isIntersecting) {
        setTimeout(() => { xpFill.style.width = targetWidth; }, 200);
        xpObserver.disconnect();
      }
    });
    xpObserver.observe(xpFill);
  }

  /* ---- 3. BOTÃO "Começar" – feedback visual ---- */
  const btnMissao = document.getElementById('btnMissao');
  
  btnMissao?.addEventListener('click', function () {
    if (this.classList.contains('done')) return;

    this.textContent = '✓ Iniciado!';
    this.classList.add('done');
    this.style.background = '#4a6e4c';
    this.style.color = 'white';

    // Incrementa XP ficção
    const xpValue = document.querySelector('.xp-stat-val');
    if (xpValue && xpValue.textContent.includes('222')) {
      animateNumber(xpValue, 222, 444, 800);
    }
  });

  /* ---- 4. ANIMAÇÃO NUMÉRICA ---- */
  function animateNumber(el, from, to, duration) {
    const start = performance.now();
    const update = now => {
      const progress = Math.min((now - start) / duration, 1);
      const value = Math.round(from + (to - from) * easeOut(progress));
      el.textContent = value;
      if (progress < 1) requestAnimationFrame(update);
    };
    requestAnimationFrame(update);
  }

  function easeOut(t) { return 1 - Math.pow(1 - t, 3); }

});