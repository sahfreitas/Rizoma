/* =============================================
   RIZOMA — Meus Gastos | CRUD JS
   ============================================= */

// ---------- ESTADO ----------
const LS_GASTOS = Auth.getStorageKey('rizoma_gastos');
const LS_ORCAMENTO = Auth.getStorageKey('rizoma_orcamento');
let gastos = JSON.parse(localStorage.getItem(LS_GASTOS) || '[]');
let orcamento = parseFloat(localStorage.getItem(LS_ORCAMENTO) || '0');
let categoriaSelecionada = '';
let modoEdicao = false;
let idEditando = null;

// ---------- EMOJIS POR CATEGORIA ----------
const catEmoji = {
  'Alimentação': '🍽️',
  'Transporte': '🚌',
  'Saúde': '💊',
  'Lazer': '🎮',
  'Educação': '📚',
  'Moradia': '🏠',
  'Vestuário': '👗',
  'Outros': '📦',
};

// ---------- UTILITÁRIOS ----------
function gerarId() {
  return '_' + Math.random().toString(36).slice(2, 9);
}

function salvarLocal() {
  localStorage.setItem(LS_GASTOS, JSON.stringify(gastos));
  localStorage.setItem(LS_ORCAMENTO, String(orcamento));
}

function formatarMoeda(valor) {
  return valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

function formatarData(iso) {
  if (!iso) return '';
  const [y, m, d] = iso.split('-');
  return `${d}/${m}/${y}`;
}

function mesAno(iso) {
  if (!iso) return '';
  const [y, m] = iso.split('-');
  const nomes = ['Jan','Fev','Mar','Abr','Mai','Jun','Jul','Ago','Set','Out','Nov','Dez'];
  return `${nomes[parseInt(m)-1]} ${y}`;
}

// ---------- ELEMENTOS DOM ----------
const inputValor      = document.getElementById('inputValor');
const inputData       = document.getElementById('inputData');
const inputDescricao  = document.getElementById('inputDescricao');
const inputCategoria  = document.getElementById('inputCategoria');
const inputOrcamento  = document.getElementById('inputOrcamento');
const btnSalvar       = document.getElementById('btnSalvar');
const btnLimpar       = document.getElementById('btnLimpar');
const btnCancelarEdicao = document.getElementById('btnCancelarEdicao');
const btnOrcamento    = document.getElementById('btnOrcamento');
const formMsg         = document.getElementById('formMsg');
const formTitulo      = document.getElementById('formTitulo');
const listaGastos     = document.getElementById('listaGastos');
const emptyState      = document.getElementById('emptyState');
const filtroCat       = document.getElementById('filtroCat');
const filtroMes       = document.getElementById('filtroMes');
const listFooter      = document.getElementById('listFooter');
const listFooterLabel = document.getElementById('listFooterLabel');
const listFooterValor = document.getElementById('listFooterValor');

// Summary
const resumoTotal       = document.getElementById('resumoTotal');
const resumoOrcamento   = document.getElementById('resumoOrcamento');
const resumoSaldo       = document.getElementById('resumoSaldo');
const resumoSaldoPct    = document.getElementById('resumoSaldoPct');
const resumoLancamentos = document.getElementById('resumoLancamentos');

// ---------- INICIALIZAÇÃO ----------
document.addEventListener('DOMContentLoaded', () => {
  // Data padrão = hoje
  inputData.value = new Date().toISOString().split('T')[0];

  // Orçamento salvo
  if (orcamento > 0) inputOrcamento.value = orcamento;

  preencherFiltroMes();
  renderizar();
  atualizarResumo();
});

// ---------- CATEGORIAS ----------
document.querySelectorAll('.cat-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.cat-btn').forEach(b => b.classList.remove('ativa'));
    btn.classList.add('ativa');
    categoriaSelecionada = btn.dataset.cat;
    inputCategoria.value = categoriaSelecionada;
  });
});

function selecionarCategoria(cat) {
  document.querySelectorAll('.cat-btn').forEach(b => {
    b.classList.toggle('ativa', b.dataset.cat === cat);
  });
  categoriaSelecionada = cat;
  inputCategoria.value = cat;
}

// ---------- ORÇAMENTO ----------
btnOrcamento.addEventListener('click', () => {
  const val = parseFloat(inputOrcamento.value);
  if (!val || val <= 0) return;
  orcamento = val;
  salvarLocal();
  atualizarResumo();
  inputOrcamento.value = '';
  mostrarMsg('Orçamento definido: ' + formatarMoeda(orcamento), 'ok');
});

// ---------- SALVAR (CREATE / UPDATE) ----------
btnSalvar.addEventListener('click', () => {
  const valor   = parseFloat(inputValor.value);
  const data    = inputData.value;
  const desc    = inputDescricao.value.trim();
  const cat     = categoriaSelecionada;

  if (!valor || valor <= 0) return mostrarMsg('Informe um valor válido.', 'erro');
  if (!cat)                 return mostrarMsg('Selecione uma categoria.', 'erro');
  if (!data)                return mostrarMsg('Informe a data.', 'erro');

  if (modoEdicao) {
    // UPDATE
    const idx = gastos.findIndex(g => g.id === idEditando);
    if (idx !== -1) {
      gastos[idx] = { ...gastos[idx], valor, data, descricao: desc || cat, categoria: cat };
    }
    encerrarEdicao();
    mostrarMsg('Gasto atualizado com sucesso!', 'ok');
  } else {
    // CREATE
    const novo = {
      id: gerarId(),
      valor,
      data,
      descricao: desc || cat,
      categoria: cat,
    };
    gastos.unshift(novo);
    mostrarMsg('Gasto adicionado!', 'ok');
  }

  salvarLocal();
  limparForm();
  preencherFiltroMes();
  renderizar();
  atualizarResumo();
});

// ---------- LIMPAR ----------
btnLimpar.addEventListener('click', limparForm);

function limparForm() {
  inputValor.value = '';
  inputDescricao.value = '';
  inputData.value = new Date().toISOString().split('T')[0];
  categoriaSelecionada = '';
  inputCategoria.value = '';
  document.querySelectorAll('.cat-btn').forEach(b => b.classList.remove('ativa'));
}

// ---------- MODO EDIÇÃO ----------
function iniciarEdicao(id) {
  const gasto = gastos.find(g => g.id === id);
  if (!gasto) return;

  modoEdicao = true;
  idEditando = id;

  inputValor.value    = gasto.valor;
  inputData.value     = gasto.data;
  inputDescricao.value = gasto.descricao !== gasto.categoria ? gasto.descricao : '';

  selecionarCategoria(gasto.categoria);

  formTitulo.textContent = '✏️ Editar Gasto';
  btnSalvar.textContent  = 'Salvar Alterações';
  btnSalvar.classList.add('editando');
  btnCancelarEdicao.style.display = 'flex';

  // Scroll pro form
  document.querySelector('.form-card').scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function encerrarEdicao() {
  modoEdicao = false;
  idEditando = null;
  formTitulo.textContent = 'Adicionar Gasto';
  btnSalvar.textContent  = 'Adicionar Gasto';
  btnSalvar.classList.remove('editando');
  btnCancelarEdicao.style.display = 'none';
}

btnCancelarEdicao.addEventListener('click', () => {
  encerrarEdicao();
  limparForm();
  ocultarMsg();
});

// ---------- EXCLUIR ----------
let idParaExcluir = null;
const modalExcluir = new bootstrap.Modal(document.getElementById('modalExcluir'));

function abrirModalExcluir(id) {
  idParaExcluir = id;
  modalExcluir.show();
}

document.getElementById('btnConfirmarExcluir').addEventListener('click', () => {
  if (!idParaExcluir) return;
  gastos = gastos.filter(g => g.id !== idParaExcluir);
  idParaExcluir = null;
  salvarLocal();
  preencherFiltroMes();
  renderizar();
  atualizarResumo();
  modalExcluir.hide();
});

// ---------- FILTROS ----------
filtroCat.addEventListener('change', renderizar);
filtroMes.addEventListener('change', renderizar);

function preencherFiltroMes() {
  const meses = [...new Set(gastos.map(g => g.data.slice(0, 7)))].sort().reverse();
  const atual = filtroMes.value;
  filtroMes.innerHTML = '<option value="">Todos os meses</option>';
  meses.forEach(m => {
    const [y, mo] = m.split('-');
    const nomes = ['Jan','Fev','Mar','Abr','Mai','Jun','Jul','Ago','Set','Out','Nov','Dez'];
    const label = `${nomes[parseInt(mo)-1]} ${y}`;
    filtroMes.innerHTML += `<option value="${m}" ${m === atual ? 'selected' : ''}>${label}</option>`;
  });
}

function gastosFiltrados() {
  let lista = [...gastos];
  const cat = filtroCat.value;
  const mes = filtroMes.value;
  if (cat) lista = lista.filter(g => g.categoria === cat);
  if (mes) lista = lista.filter(g => g.data.startsWith(mes));
  return lista.sort((a, b) => b.data.localeCompare(a.data));
}

// ---------- RENDERIZAR ----------
function renderizar() {
  const lista = gastosFiltrados();
  const container = document.getElementById('listaGastos');

  // Limpa (mantém empty state)
  container.innerHTML = '';

  if (lista.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <svg width="40" height="40" viewBox="0 0 24 24" fill="none">
          <rect x="2" y="5" width="20" height="16" rx="3" stroke="white" stroke-width="1.5" opacity="0.5"/>
          <path d="M2 10h20" stroke="white" stroke-width="1.5" opacity="0.5"/>
          <path d="M6 15h4M14 15h4" stroke="white" stroke-width="1.5" stroke-linecap="round" opacity="0.5"/>
        </svg>
        <p>Nenhum gasto encontrado.</p>
      </div>`;
    listFooter.style.display = 'none';
    return;
  }

  lista.forEach(g => {
    const item = document.createElement('div');
    item.className = 'gasto-item';
    item.dataset.id = g.id;

    const [y, m, d] = g.data.split('-');
    const mAbrev = ['Jan','Fev','Mar','Abr','Mai','Jun','Jul','Ago','Set','Out','Nov','Dez'][parseInt(m)-1];

    item.innerHTML = `
      <div class="gasto-thumb">
        <span>${catEmoji[g.categoria] || '📦'}</span>
        <div class="gasto-thumb-data">${d}<br>${mAbrev}</div>
      </div>
      <div class="gasto-body">
        <div class="gasto-desc">${escHtml(g.descricao)}</div>
        <span class="gasto-cat-badge">${catEmoji[g.categoria] || ''} ${escHtml(g.categoria)}</span>
        <div class="gasto-data-info">${formatarData(g.data)}</div>
      </div>
      <div class="gasto-valor-wrap">
        <div class="gasto-valor">${formatarMoeda(g.valor)}</div>
      </div>
      <div class="gasto-actions">
        <button class="act-btn act-edit" title="Editar" onclick="iniciarEdicao('${g.id}')">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
            <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"
                  stroke="#F2D98A" stroke-width="1.5" stroke-linecap="round"/>
            <path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"
                  stroke="#F2D98A" stroke-width="1.5" stroke-linecap="round"/>
          </svg>
        </button>
        <button class="act-btn act-del" title="Excluir" onclick="abrirModalExcluir('${g.id}')">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
            <path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6"
                  stroke="rgba(255,120,120,0.8)" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
        </button>
      </div>`;

    container.appendChild(item);
  });

  // Rodapé
  const total = lista.reduce((s, g) => s + g.valor, 0);
  const mes = filtroMes.value;
  const cat = filtroCat.value;
  let labelTxt = 'Total filtrado';
  if (mes) {
    const [y, mo] = mes.split('-');
    const nomes = ['Jan','Fev','Mar','Abr','Mai','Jun','Jul','Ago','Set','Out','Nov','Dez'];
    labelTxt = `Total de ${nomes[parseInt(mo)-1]} ${y}`;
  }
  if (cat) labelTxt += ` · ${cat}`;
  if (orcamento > 0 && mes) {
    labelTxt += ` de ${formatarMoeda(orcamento)} orçados`;
  }

  listFooterLabel.textContent = labelTxt;
  listFooterValor.textContent = formatarMoeda(total);
  listFooter.style.display = 'flex';
}

// ---------- RESUMO ----------
function atualizarResumo() {
  const agora = new Date();
  const mesAtual = `${agora.getFullYear()}-${String(agora.getMonth()+1).padStart(2,'0')}`;
  const gastosMes = gastos.filter(g => g.data.startsWith(mesAtual));
  const totalMes  = gastosMes.reduce((s, g) => s + g.valor, 0);
  const saldo     = orcamento - totalMes;
  const pct       = orcamento > 0 ? Math.round((saldo / orcamento) * 100) : 0;

  resumoTotal.textContent       = formatarMoeda(totalMes);
  resumoOrcamento.textContent   = formatarMoeda(orcamento);
  resumoSaldo.textContent       = formatarMoeda(Math.max(saldo, 0));
  resumoSaldoPct.textContent    = orcamento > 0 ? `${Math.max(pct,0)}% disponível` : '—';
  resumoLancamentos.textContent = gastosMes.length;
}

// ---------- MENSAGENS ----------
function mostrarMsg(txt, tipo) {
  formMsg.textContent = txt;
  formMsg.className = `form-msg ${tipo}`;
  clearTimeout(formMsg._t);
  formMsg._t = setTimeout(ocultarMsg, 3500);
}
function ocultarMsg() {
  formMsg.textContent = '';
  formMsg.className = 'form-msg';
}

// ---------- ESCAPE HTML ----------
function escHtml(str) {
  return String(str)
    .replace(/&/g,'&amp;').replace(/</g,'&lt;')
    .replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}