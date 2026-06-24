// ── Biblioteca de ícones SVG ──────────────────────────────────
const ICONS = {
  book: { label: 'Livro', svg: '<path d="M4 19V6a2 2 0 012-2h11a1 1 0 011 1v11" stroke="#F2D98A" stroke-width="1.5" stroke-linecap="round"/><path d="M6 17h11a1 1 0 000-2H6v2z" stroke="#F2D98A" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>' },
  chart: { label: 'Gráfico', svg: '<path d="M3 20h18M5 20V12M9 20V8M13 20V14M17 20V4" stroke="#F2D98A" stroke-width="1.5" stroke-linecap="round"/>' },
  coins: { label: 'Moeda', svg: '<circle cx="12" cy="12" r="9" stroke="#F2D98A" stroke-width="1.5"/><path d="M12 7v10M9.5 9.5C9.5 8.67 10.67 8 12 8s2.5.67 2.5 1.5S13.33 11 12 11s-2.5.67-2.5 1.5S10.67 14 12 14s2.5-.67 2.5-1.5" stroke="#F2D98A" stroke-width="1.5" stroke-linecap="round"/>' },
  shield: { label: 'Escudo', svg: '<path d="M12 3L4 7v5c0 4.5 3.3 8.7 8 10 4.7-1.3 8-5.5 8-10V7l-8-4z" stroke="#F2D98A" stroke-width="1.5" stroke-linejoin="round"/><path d="M9 12l2 2 4-4" stroke="#F2D98A" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>' },
  trending: { label: 'Tendência', svg: '<path d="M3 17l5-5 4 4 5-6 4 4" stroke="#F2D98A" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M17 10h4v4" stroke="#F2D98A" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>' },
  target: { label: 'Meta', svg: '<circle cx="12" cy="12" r="9" stroke="#F2D98A" stroke-width="1.5"/><circle cx="12" cy="12" r="5" stroke="#F2D98A" stroke-width="1.5"/><circle cx="12" cy="12" r="1" fill="#F2D98A"/>' },
  wallet: { label: 'Carteira', svg: '<rect x="2" y="6" width="20" height="14" rx="3" stroke="#F2D98A" stroke-width="1.5"/><path d="M2 10h20" stroke="#F2D98A" stroke-width="1.5"/><circle cx="17" cy="15" r="1.5" fill="#F2D98A"/>' },
  piggy: { label: 'Cofre', svg: '<path d="M19 10c0-3.87-3.13-7-7-7S5 6.13 5 10c0 2.5 1.3 4.7 3.27 6H7v2h10v-2h-1.27C17.7 14.7 19 12.5 19 10z" stroke="#F2D98A" stroke-width="1.5" stroke-linejoin="round"/><path d="M9 10h.01M15 10h.01M12 14v2" stroke="#F2D98A" stroke-width="1.5" stroke-linecap="round"/><path d="M19 8h2v4h-2" stroke="#F2D98A" stroke-width="1.5" stroke-linejoin="round"/>' },
  calculator: { label: 'Calculadora', svg: '<rect x="4" y="2" width="16" height="20" rx="3" stroke="#F2D98A" stroke-width="1.5"/><rect x="7" y="5" width="10" height="4" rx="1" stroke="#F2D98A" stroke-width="1.5"/><path d="M7 13h2M11 13h2M15 13h2M7 17h2M11 17h2M15 17h2" stroke="#F2D98A" stroke-width="1.5" stroke-linecap="round"/>' },
  bank: { label: 'Banco', svg: '<path d="M3 21h18M3 10h18M5 10V21M8 10V21M12 10V21M16 10V21M19 10V21M12 3L3 10h18L12 3z" stroke="#F2D98A" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>' },
  card: { label: 'Cartão', svg: '<rect x="2" y="5" width="20" height="14" rx="3" stroke="#F2D98A" stroke-width="1.5"/><path d="M2 10h20" stroke="#F2D98A" stroke-width="1.5"/><path d="M6 15h4" stroke="#F2D98A" stroke-width="1.5" stroke-linecap="round"/>' },
  lightbulb: { label: 'Ideia', svg: '<path d="M9 21h6M12 3a6 6 0 016 6c0 2.22-1.2 4.16-3 5.2V17H9v-2.8A6 6 0 0112 3z" stroke="#F2D98A" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>' },
};

// ── Estado ────────────────────────────────────────────────────
const LS_KEY = 'rizoma_modulos';
let modulos = JSON.parse(localStorage.getItem(LS_KEY) || '[]');
let proximoId = modulos.length ? Math.max(...modulos.map(m => m.id)) + 1 : 1;
let filtroAtivo = 'todos';
let buscaAtiva = '';
let deleteIdPendente = null;

if (modulos.length === 0) {
  modulos = [
    { id: proximoId++, nome: 'Juros Compostos', desc: 'Entenda como o dinheiro cresce ao longo do tempo.', progresso: 100, status: 'concluido', icon: 'trending', data: hoje() },
    { id: proximoId++, nome: 'Regra 50-30-20', desc: 'Como dividir seu salário de forma inteligente.', progresso: 60, status: 'andamento', icon: 'chart', data: hoje() },
    { id: proximoId++, nome: 'Fundo de Emergência', desc: 'Por que ter 6 meses de reserva muda tudo.', progresso: 20, status: 'andamento', icon: 'shield', data: hoje() },
    { id: proximoId++, nome: 'Renda Fixa vs Variável', desc: 'Entenda os riscos e retornos de cada tipo.', progresso: 0, status: 'andamento', icon: 'bank', data: hoje() },
  ];
  salvarDados();
}

function salvarDados() { localStorage.setItem(LS_KEY, JSON.stringify(modulos)); }

function hoje() { return new Date().toISOString().slice(0, 10); }

function fmtData(d) {
  if (!d) return '—';
  const [y, m, dia] = d.split('-');
  return `${dia}/${m}/${y}`;
}

function getIconSvg(key, size = 26) {
  const icon = ICONS[key] || ICONS['book'];
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none">${icon.svg}</svg>`;
}

// ── Render ────────────────────────────────────────────────────
function renderLista() {
  const container = document.getElementById('listaModulos');
  const empty = document.getElementById('emptyState');

  let visiveis = modulos.filter(m => {
    const matchFiltro = filtroAtivo === 'todos' ? true : m.status === filtroAtivo;
    const termo = buscaAtiva.toLowerCase();
    return matchFiltro && (m.nome.toLowerCase().includes(termo) || m.desc.toLowerCase().includes(termo));
  });

  container.querySelectorAll('.modulo-item').forEach(el => el.remove());

  if (visiveis.length === 0) {
    empty.style.display = 'block';
  } else {
    empty.style.display = 'none';
    visiveis.forEach(m => container.insertBefore(criarItem(m), empty));
  }
  atualizarStats();
}

function criarItem(m) {
  const pct = Math.min(100, Math.max(0, m.progresso || 0));
  const concluido = m.status === 'concluido';

  const div = document.createElement('div');
  div.className = 'modulo-item';
  div.dataset.id = m.id;

  div.innerHTML = `
    <div class="modulo-thumb">${getIconSvg(m.icon, 30)}</div>
    <div class="modulo-body">
      <div class="modulo-top">
        <span class="modulo-nome">${esc(m.nome)}</span>
        <span class="badge ${concluido ? 'badge-concluido' : 'badge-andamento'}">${concluido ? 'Concluído' : 'Em andamento'}</span>
      </div>
      <div class="modulo-desc">${esc(m.desc)}</div>
      <div class="modulo-progress-wrap">
        <div class="modulo-progress-bg">
          <div class="modulo-progress-fill ${concluido ? 'completo' : ''}" style="width:${pct}%"></div>
        </div>
        <span class="modulo-progress-pct">${pct}%</span>
        <button class="btn-progresso" data-id="${m.id}">Visualizar</button>
      </div>
      <div class="modulo-data">${fmtData(m.data)}</div>
    </div>
    <div class="modulo-actions">
      <button class="act-btn act-edit" title="Editar">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
          <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7" stroke="#F2D98A" stroke-width="1.5" stroke-linecap="round"/>
          <path d="M18.5 2.5a2.12 2.12 0 013 3L12 15l-4 1 1-4 9.5-9.5z" stroke="#F2D98A" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
      </button>
      <button class="act-btn act-del" title="Excluir">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
          <path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6" stroke="rgba(255,255,255,0.75)" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
      </button>
    </div>
  `;

  div.querySelector('.act-edit').addEventListener('click', () => abrirEdicao(m.id));
  div.querySelector('.act-del').addEventListener('click', () => abrirDelete(m.id));
  div.querySelector('.btn-progresso').addEventListener('click', () => {
    window.location.href = 'modulosinfo.html?id=' + m.id;
  });
  return div;
}

function esc(str) {
  return String(str).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

function atualizarStats() {
  document.getElementById('statTotal').textContent = modulos.length;
  document.getElementById('statConcluidos').textContent = modulos.filter(m => m.status === 'concluido').length;
  document.getElementById('statAndamento').textContent = modulos.filter(m => m.status === 'andamento').length;
}

// ── Icon Picker ───────────────────────────────────────────────
function renderIconGrid(selectedKey = 'book') {
  const grid = document.getElementById('iconGrid');
  grid.innerHTML = '';
  Object.entries(ICONS).forEach(([key, icon]) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'icon-option' + (key === selectedKey ? ' selected' : '');
    btn.title = icon.label;
    btn.innerHTML = `<svg width="22" height="22" viewBox="0 0 24 24" fill="none">${icon.svg}</svg>`;
    btn.addEventListener('click', () => {
      grid.querySelectorAll('.icon-option').forEach(b => b.classList.remove('selected'));
      btn.classList.add('selected');
      document.getElementById('editIconKey').value = key;
    });
    grid.appendChild(btn);
  });
  document.getElementById('editIconKey').value = selectedKey;
}

// ── Modal Criar/Editar ────────────────────────────────────────
function abrirModal(modo, id = null) {
  const msg = document.getElementById('formMsgModal');
  msg.className = 'form-msg-modal';
  msg.textContent = '';

  if (modo === 'criar') {
    document.getElementById('modalModuloLabel').textContent = 'Novo Módulo';
    document.getElementById('editId').value = '';
    document.getElementById('editNome').value = '';
    document.getElementById('editDesc').value = '';
    document.getElementById('editProgresso').value = '';
    document.getElementById('editStatus').value = 'andamento';
    renderIconGrid('book');
  } else {
    const m = modulos.find(x => x.id === id);
    if (!m) return;
    document.getElementById('modalModuloLabel').textContent = 'Editar Módulo';
    document.getElementById('editId').value = m.id;
    document.getElementById('editNome').value = m.nome;
    document.getElementById('editDesc').value = m.desc;
    document.getElementById('editProgresso').value = m.progresso;
    document.getElementById('editStatus').value = m.status;
    renderIconGrid(m.icon || 'book');
  }
  new bootstrap.Modal(document.getElementById('modalModulo')).show();
}

function abrirEdicao(id) { abrirModal('editar', id); }

document.getElementById('btnNovoModulo').addEventListener('click', () => abrirModal('criar'));

document.getElementById('btnSalvarModulo').addEventListener('click', () => {
  const nome = document.getElementById('editNome').value.trim();
  const desc = document.getElementById('editDesc').value.trim();
  const progressoRaw = document.getElementById('editProgresso').value;
  const status = document.getElementById('editStatus').value;
  const icon = document.getElementById('editIconKey').value || 'book';
  const idStr = document.getElementById('editId').value;
  const msg = document.getElementById('formMsgModal');

  if (!nome) { msg.className = 'form-msg-modal erro'; msg.textContent = 'Informe o nome do módulo.'; return; }

  const progresso = progressoRaw === '' ? 0 : Math.min(100, Math.max(0, Number(progressoRaw)));
  const statusFinal = progresso === 100 ? 'concluido' : status;

  if (idStr) {
    const idx = modulos.findIndex(m => m.id === parseInt(idStr));
    if (idx !== -1) modulos[idx] = { ...modulos[idx], nome, desc, progresso, status: statusFinal, icon };
  } else {
    modulos.push({ id: proximoId++, nome, desc, progresso, status: statusFinal, icon, data: hoje() });
  }

  salvarDados();
  bootstrap.Modal.getInstance(document.getElementById('modalModulo')).hide();
  renderLista();
});

// ── Modal Excluir ─────────────────────────────────────────────
function abrirDelete(id) {
  deleteIdPendente = id;
  const m = modulos.find(x => x.id === id);
  document.getElementById('deleteNome').textContent = m ? m.nome : '';
  new bootstrap.Modal(document.getElementById('modalDelete')).show();
}

document.getElementById('btnConfirmarDelete').addEventListener('click', () => {
  if (deleteIdPendente !== null) {
    modulos = modulos.filter(m => m.id !== deleteIdPendente);
    deleteIdPendente = null;
    salvarDados();
    bootstrap.Modal.getInstance(document.getElementById('modalDelete')).hide();
    renderLista();
  }
});

// ── Filtros e Busca ───────────────────────────────────────────
document.querySelectorAll('.filter-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    filtroAtivo = btn.dataset.filter;
    renderLista();
  });
});

document.getElementById('searchInput').addEventListener('input', e => {
  buscaAtiva = e.target.value;
  renderLista();
});

document.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    ['modalModulo','modalDelete'].forEach(id => {
      const inst = bootstrap.Modal.getInstance(document.getElementById(id));
      if (inst) inst.hide();
    });
  }
});

renderLista();