
document.addEventListener('DOMContentLoaded', () => {

  const usuario = Auth.obterUsuarioLogado();
  const avatar = document.querySelector('.nav-avatar');
  if (usuario && avatar) {
    const nomeCompleto = `${usuario.nome} ${usuario.sobrenome || ''}`.trim();
    const iniciais = nomeCompleto
      .split(' ')
      .slice(0, 2)
      .map(part => part[0]?.toUpperCase() || '')
      .join('');
    avatar.textContent = iniciais || 'MV';
  }

  const nav = document.querySelector('.nav');
  if (nav) {
    window.addEventListener('scroll', () => {
      nav.classList.toggle('scrolled', window.scrollY > 10);
    });
  }

  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
      const target = document.querySelector(a.getAttribute('href'));
      if (target) { e.preventDefault(); target.scrollIntoView({ behavior: 'smooth' }); }
    });
  });

  const fadeEls = document.querySelectorAll('.fade-up');
  if (fadeEls.length) {
    const io = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const siblings = [...entry.target.parentElement.querySelectorAll('.fade-up')];
          const idx = siblings.indexOf(entry.target);
          entry.target.style.transitionDelay = `${idx * 0.08}s`;
          entry.target.classList.add('visible');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    fadeEls.forEach(el => io.observe(el));
  }

  
  const authOverlay = document.getElementById('authModal');
  if (authOverlay) {
    const tabBtns = document.querySelectorAll('.modal-tab');
    const panels  = document.querySelectorAll('.modal-panel');

    const openModal = (tab = 'login') => {
      authOverlay.classList.add('open');
      document.body.style.overflow = 'hidden';
      switchTab(tab);
    };
    const closeModal = () => {
      authOverlay.classList.remove('open');
      document.body.style.overflow = '';
    };
    const switchTab = (tab) => {
      tabBtns.forEach(b => b.classList.toggle('active', b.dataset.tab === tab));
      panels.forEach(p => p.classList.toggle('active', p.id === `panel-${tab}`));
    };

    document.querySelectorAll('[data-open-modal]').forEach(btn => {
      btn.addEventListener('click', () => openModal(btn.dataset.openModal || 'login'));
    });
    document.getElementById('modalClose')?.addEventListener('click', closeModal);
    authOverlay.addEventListener('click', e => { if (e.target === authOverlay) closeModal(); });
    tabBtns.forEach(b => b.addEventListener('click', () => switchTab(b.dataset.tab)));
    document.addEventListener('keydown', e => { if (e.key === 'Escape') closeModal(); });

    document.getElementById('loginForm')?.addEventListener('submit', e => {
      e.preventDefault();
      const btn = e.target.querySelector('.form-submit');
      btn.textContent = 'Entrando…'; btn.disabled = true;
      setTimeout(() => { btn.textContent = '✓ Bem-vindo de volta!'; btn.style.background = '#2D6A31'; }, 1200);
    });
    document.getElementById('registerForm')?.addEventListener('submit', e => {
      e.preventDefault();
      const btn = e.target.querySelector('.form-submit');
      btn.textContent = 'Criando conta…'; btn.disabled = true;
      setTimeout(() => { btn.textContent = '✓ Conta criada!'; btn.style.background = '#2D6A31'; }, 1400);
    });
  }

  
  const strip = document.querySelector('.strip');
  if (strip) {
    const animCounter = (el, target, suffix) => {
      const dur = 1400;
      const start = performance.now();
      const tick = now => {
        const p = Math.min((now - start) / dur, 1);
        const eased = 1 - Math.pow(1 - p, 3);
        const val = target < 10 ? (eased * target).toFixed(1) : Math.round(eased * target);
        el.textContent = val + suffix;
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    };
    const stripObs = new IntersectionObserver(entries => {
      if (entries[0].isIntersecting) {
        document.querySelectorAll('[data-count]').forEach(el => {
          animCounter(el, parseFloat(el.dataset.count), el.dataset.suffix || '');
        });
        stripObs.disconnect();
      }
    }, { threshold: 0.5 });
    stripObs.observe(strip);
  }

  
  const catList    = document.getElementById('catList');
  if (!catList) return; 

  const addForm    = document.getElementById('addCatForm');
  const catSearch  = document.getElementById('catSearch');
  const catCount   = document.getElementById('catCount');
  const catEmpty   = document.getElementById('catEmpty');
  const editModal  = document.getElementById('editModal');
  const editForm   = document.getElementById('editForm');
  const editId     = document.getElementById('editId');
  const editName   = document.getElementById('editName');
  const editClose  = document.getElementById('editModalClose');
  const toast      = document.getElementById('toast');
  const iconPicker = document.getElementById('iconPicker');
  const colorPicker= document.getElementById('colorPicker');

  const LS_KEY = Auth.getStorageKey('rizoma_categorias');
  let categorias = [];

  function carregarCategoriasDoStorage() {
    try { return JSON.parse(localStorage.getItem(LS_KEY)) || []; }
    catch { return []; }
  }

  function salvarCategoriasNoStorage() {
    localStorage.setItem(LS_KEY, JSON.stringify(categorias));
  }

  function parseCategoriasAtuais() {
    return Array.from(catList.querySelectorAll('.cat-item')).map(li => ({
      id: Number(li.dataset.id) || 0,
      nome: li.querySelector('.cat-item-name')?.textContent.trim() || '',
      icon: li.dataset.icon || 'wallet',
      color: li.dataset.color || '#2D6A31'
    }));
  }

  const ICONS = {
    cart:   `<svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M6 2L3 6V20C3 21.1 3.9 22 5 22H19C20.1 22 21 21.1 21 20V6L18 2H6Z" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M3 6H21" stroke="currentColor" stroke-width="1.5"/><path d="M16 10C16 12.21 14.21 14 12 14C9.79 14 8 12.21 8 10" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>`,
    car:    `<svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M5 11L7 5H17L19 11" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/><rect x="2" y="11" width="20" height="7" rx="2" stroke="currentColor" stroke-width="1.5"/><circle cx="7" cy="18" r="2" stroke="currentColor" stroke-width="1.5"/><circle cx="17" cy="18" r="2" stroke="currentColor" stroke-width="1.5"/></svg>`,
    star:   `<svg width="18" height="18" viewBox="0 0 24 24" fill="none"><polygon points="12,2 15.09,8.26 22,9.27 17,14.14 18.18,21.02 12,17.77 5.82,21.02 7,14.14 2,9.27 8.91,8.26" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    heart:  `<svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M20.84 4.61C19.12 2.9 16.36 2.9 14.64 4.61L12 7.25L9.36 4.61C7.64 2.9 4.88 2.9 3.16 4.61C1.44 6.32 1.44 9.08 3.16 10.8L12 19.64L20.84 10.8C22.56 9.08 22.56 6.32 20.84 4.61Z" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    home:   `<svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M3 9L12 2L21 9V20C21 21.1 20.1 22 19 22H5C3.9 22 3 21.1 3 20V9Z" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M9 22V12H15V22" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    wallet: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none"><rect x="2" y="7" width="20" height="14" rx="2" stroke="currentColor" stroke-width="1.5"/><path d="M16 14H16.01" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path d="M2 11H22" stroke="currentColor" stroke-width="1.5"/><path d="M6 7V5C6 3.9 6.9 3 8 3H16C17.1 3 18 3.9 18 5V7" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>`,
  };

  const EDIT_SVG = `<svg width="15" height="15" viewBox="0 0 24 24" fill="none"><path d="M11 4H4C2.9 4 2 4.9 2 6V20C2 21.1 2.9 22 4 22H18C19.1 22 20 21.1 20 20V13" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M18.5 2.5C19.33 1.67 20.67 1.67 21.5 2.5C22.33 3.33 22.33 4.67 21.5 5.5L12 15L8 16L9 12L18.5 2.5Z" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  const DEL_SVG  = `<svg width="15" height="15" viewBox="0 0 24 24" fill="none"><polyline points="3 6 5 6 21 6" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/><path d="M19 6L18.1 20C18 21.1 17.1 22 16 22H8C6.9 22 6 21.1 5.9 20L5 6" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M10 11V17M14 11V17" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/><path d="M9 6V4C9 3.45 9.45 3 10 3H14C14.55 3 15 3.45 15 4V6" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>`;

  const hexToRgb = hex => {
    const r = parseInt(hex.slice(1,3),16);
    const g = parseInt(hex.slice(3,5),16);
    const b = parseInt(hex.slice(5,7),16);
    return `${r},${g},${b}`;
  };

  const showToast = (msg, isError = false) => {
    toast.textContent = msg;
    toast.classList.toggle('toast--error', isError);
    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), 2800);
  };

  const updateCount = () => {
    const total = catList.querySelectorAll('.cat-item').length;
    catCount.textContent = `${total} categori${total === 1 ? 'a' : 'as'}`;
    catEmpty.hidden = total > 0;
  };

  const getSelectedIcon  = () => iconPicker.querySelector('.active')?.dataset.icon  || 'wallet';
  const getSelectedColor = () => colorPicker.querySelector('.active')?.dataset.color || '#2D6A31';

  const createItem = (id, name, icon, color) => {
    const rgb = hexToRgb(color);
    const li = document.createElement('li');
    li.className = 'cat-item';
    li.dataset.id    = id;
    li.dataset.icon  = icon;
    li.dataset.color = color;
    li.innerHTML = `
      <div class="cat-item-icon" style="background:rgba(${rgb},0.12);color:${color}">
        ${ICONS[icon] || ICONS.wallet}
      </div>
      <span class="cat-item-name">${name}</span>
      <div class="cat-item-actions">
        <button class="cat-action-btn cat-edit-btn" title="Editar">${EDIT_SVG}</button>
        <button class="cat-action-btn cat-del-btn"  title="Excluir">${DEL_SVG}</button>
      </div>`;
    return li;
  };

  function renderCategorias(list) {
    catList.innerHTML = '';
    if (!list.length) {
      catEmpty.hidden = false;
      return;
    }
    list.forEach(cat => catList.appendChild(createItem(cat.id, cat.nome, cat.icon, cat.color)));
    updateCount();
  }

  let nextId = 5;
  categorias = carregarCategoriasDoStorage();
  if (!categorias.length) {
    categorias = parseCategoriasAtuais();
    salvarCategoriasNoStorage();
  }
  nextId = categorias.length ? Math.max(...categorias.map(c => c.id)) + 1 : 1;
  renderCategorias(categorias);

  addForm.addEventListener('submit', e => {
    e.preventDefault();
    const nameInput = document.getElementById('catName');
    const name = nameInput.value.trim();
    if (!name) return;

    const icon  = getSelectedIcon();
    const color = getSelectedColor();
    const id    = nextId++;
    const li    = createItem(id, name, icon, color);
    categorias.push({ id, nome: name, icon, color });
    salvarCategoriasNoStorage();
    catList.appendChild(li);

    nameInput.value = '';
    iconPicker.querySelectorAll('.cat-icon-opt').forEach(btn => btn.classList.toggle('active', btn === iconPicker.querySelector('[data-icon="cart"]')));
    colorPicker.querySelectorAll('.cat-color-opt').forEach(btn => btn.classList.toggle('active', btn === colorPicker.querySelector('[data-color="#2D6A31"]')));
    updateCount();
    showToast(`"${name}" adicionada com sucesso!`);
  });

  catList.addEventListener('click', e => {

    if (e.target.closest('.cat-del-btn')) {
      const li   = e.target.closest('.cat-item');
      const name = li.querySelector('.cat-item-name').textContent;
      const id   = Number(li.dataset.id);
      li.classList.add('removing');
      li.addEventListener('animationend', () => {
        li.remove();
        categorias = categorias.filter(cat => Number(cat.id) !== id);
        salvarCategoriasNoStorage();
        updateCount();
        showToast(`"${name}" removida.`);
      }, { once: true });
    }

    if (e.target.closest('.cat-edit-btn')) {
      const li = e.target.closest('.cat-item');
      editId.value   = li.dataset.id;
      editName.value = li.querySelector('.cat-item-name').textContent;
      editModal.classList.add('open');
      document.body.style.overflow = 'hidden';
      setTimeout(() => editName.focus(), 80);
    }
  });

  editForm.addEventListener('submit', e => {
    e.preventDefault();
    const id   = editId.value;
    const name = editName.value.trim();
    if (!name) return;

    const li = catList.querySelector(`[data-id="${id}"]`);
    if (li) li.querySelector('.cat-item-name').textContent = name;

    const categoria = categorias.find(cat => Number(cat.id) === Number(id));
    if (categoria) {
      categoria.nome = name;
      salvarCategoriasNoStorage();
    }

    closeEditModal();
    showToast(`Categoria atualizada para "${name}".`);
  });

  const closeEditModal = () => {
    editModal.classList.remove('open');
    document.body.style.overflow = '';
  };
  editClose.addEventListener('click', closeEditModal);
  editModal.addEventListener('click', e => { if (e.target === editModal) closeEditModal(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeEditModal(); });

  // Icon picker
  iconPicker.addEventListener('click', e => {
    if (e.target.closest('.cat-icon-opt')) {
      iconPicker.querySelectorAll('.cat-icon-opt').forEach(btn => btn.classList.remove('active'));
      e.target.closest('.cat-icon-opt').classList.add('active');
    }
  });

  // Color picker
  colorPicker.addEventListener('click', e => {
    if (e.target.closest('.cat-color-opt')) {
      colorPicker.querySelectorAll('.cat-color-opt').forEach(btn => btn.classList.remove('active'));
      e.target.closest('.cat-color-opt').classList.add('active');
    }
  });

  catSearch.addEventListener('input', () => {
    const q = catSearch.value.toLowerCase();
    catList.querySelectorAll('.cat-item').forEach(li => {
      const name = li.querySelector('.cat-item-name').textContent.toLowerCase();
      li.style.display = name.includes(q) ? '' : 'none';
    });
    const visible = [...catList.querySelectorAll('.cat-item')].filter(li => li.style.display !== 'none');
    catEmpty.hidden = visible.length > 0;
  });

  updateCount();

});