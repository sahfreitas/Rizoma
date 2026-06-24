
const STORAGE_KEY = 'rizoma_notas';
 
function carregarNotas() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch (e) {
    return [];
  }
}
 
function salvarNotas(notas) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(notas));
}
 

let notas = carregarNotas();
let editandoId = null; 
 

const inputTitulo  = document.getElementById('nota-titulo');
const inputTexto   = document.getElementById('nota-texto');
const formMsg      = document.getElementById('form-msg');
const listaNotas   = document.getElementById('lista-notas');
const emptyState   = document.getElementById('empty-state');
const badgeCount   = document.getElementById('badge-count');
const btnAlterar   = document.getElementById('btn-alterar');
 

const modalOverlay = document.getElementById('modal-overlay');
const modalTitulo  = document.getElementById('modal-titulo');
const modalTexto   = document.getElementById('modal-texto');

const hamburger    = document.getElementById('hamburger');
const navbarNav    = document.getElementById('navbar-nav');
 

window.onload = function () {
  renderizarNotas();
};
 

hamburger.onclick = function () {
  navbarNav.classList.toggle('open');
};
 

function mostrarMensagem(tipo, texto) {
  formMsg.className = 'form-msg ' + tipo;
  formMsg.textContent = texto;
  setTimeout(() => {
    formMsg.className = 'form-msg';
    formMsg.textContent = '';
  }, 3000);
}
 

function salvarNota() {
  const titulo = inputTitulo.value.trim();
  const texto  = inputTexto.value.trim();
 
  if (!titulo && !texto) {
    mostrarMensagem('erro', '⚠️ Preencha ao menos o título ou o texto da nota.');
    return;
  }
 
  const nova = {
    id:     Date.now(),
    titulo: titulo || 'Sem título',
    texto:  texto  || '',
    data:   new Date().toLocaleDateString('pt-BR', { day:'2-digit', month:'short', year:'numeric' })
  };
 
  notas.unshift(nova);
  salvarNotas(notas);
  renderizarNotas();
  limparForm();
  mostrarMensagem('ok', '✅ Nota salva com sucesso!');
}
 

function renderizarNotas() {
 
  const itens = listaNotas.querySelectorAll('.nota-item');
  itens.forEach(el => el.remove());
 
  
  badgeCount.textContent = notas.length + (notas.length === 1 ? ' nota' : ' notas');
 
  if (notas.length === 0) {
    if (!document.getElementById('empty-state')) {
      listaNotas.appendChild(criarEmptyState());
    } else {
      emptyState && (emptyState.style.display = '');
    }
    return;
  }
 
  
  const es = document.getElementById('empty-state');
  if (es) es.style.display = 'none';
 
  
  const icones = ['📝', '💡', '📌', '🔖', '✏️', '🌱', '📖', '💰'];
 
  notas.forEach((nota, idx) => {
    const item = document.createElement('div');
    item.className = 'nota-item';
    item.setAttribute('data-id', nota.id);
 
    item.innerHTML = `
      <div class="nota-thumb">${icones[idx % icones.length]}</div>
      <div class="nota-body">
        <div class="nota-titulo">${escapeHTML(nota.titulo)}</div>
        <div class="nota-preview">${escapeHTML(nota.texto) || '<em style="opacity:.5">Sem texto</em>'}</div>
        <div class="nota-data">${nota.data}</div>
      </div>
      <div class="nota-actions">
        <button class="act-btn act-edit" title="Editar" onclick="abrirModal(${nota.id})">✏️</button>
        <button class="act-btn act-del"  title="Excluir" onclick="excluirNota(${nota.id})">🗑️</button>
      </div>
    `;
 
    listaNotas.appendChild(item);
  });
}
 
function criarEmptyState() {
  const div = document.createElement('div');
  div.className = 'empty-state';
  div.id = 'empty-state';
  div.innerHTML = `
    <svg width="40" height="40" viewBox="0 0 40 40" fill="none">
      <rect x="8" y="6" width="24" height="30" rx="4" stroke="currentColor" stroke-width="1.5"/>
      <path d="M14 14h12M14 20h12M14 26h8" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
    </svg>
    <p>Nenhuma anotação ainda.<br/>Crie sua primeira nota!</p>
  `;
  return div;
}
 

function abrirModal(id) {
  const nota = notas.find(n => n.id === id);
  if (!nota) return;
 
  editandoId = id;
  modalTitulo.value = nota.titulo;
  modalTexto.value  = nota.texto;
  modalOverlay.style.display = 'flex';
  setTimeout(() => modalTitulo.focus(), 50);
}
 
function salvarEdicaoModal() {
  const titulo = modalTitulo.value.trim();
  const texto  = modalTexto.value.trim();
 
  if (!titulo && !texto) {
    alert('Preencha ao menos o título ou o texto.');
    return;
  }
 
  notas = notas.map(n => {
    if (n.id === editandoId) {
      return { ...n, titulo: titulo || 'Sem título', texto: texto || '', data: n.data + ' (editado)' };
    }
    return n;
  });
 
  salvarNotas(notas);
  renderizarNotas();
  fecharModalBtn();
  mostrarMensagem('ok', '✅ Nota atualizada!');
}
 
function fecharModalBtn() {
  modalOverlay.style.display = 'none';
  editandoId = null;
}
 
function fecharModal(event) {
  if (event.target === modalOverlay) fecharModalBtn();
}
 

function excluirNota(id) {
  if (!confirm('Tem certeza que deseja excluir esta anotação?')) return;
 
  notas = notas.filter(n => n.id !== id);
  salvarNotas(notas);
 
  
  const item = document.querySelector(`.nota-item[data-id="${id}"]`);
  if (item) {
    item.style.transition = 'opacity .2s, transform .2s';
    item.style.opacity = '0';
    item.style.transform = 'translateX(20px)';
    setTimeout(() => {
      item.remove();
      renderizarNotas();
    }, 200);
  } else {
    renderizarNotas();
  }
 
  mostrarMensagem('ok', '🗑️ Nota excluída.');
}
 

function limparForm() {
  inputTitulo.value = '';
  inputTexto.value  = '';
  formMsg.className = 'form-msg';
}
 
function cancelarEdicao() {
  limparForm();
  editandoId = null;
  btnAlterar.style.display = 'none';
}
 

document.addEventListener('keydown', function (e) {
  if (e.key === 'Escape' && modalOverlay.style.display === 'flex') {
    fecharModalBtn();
  }
  
  if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
    if (document.activeElement === inputTexto || document.activeElement === inputTitulo) {
      salvarNota();
    }
    if (document.activeElement === modalTexto || document.activeElement === modalTitulo) {
      salvarEdicaoModal();
    }
  }
});
 

function escapeHTML(str) {
  if (!str) return '';
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
 

document.addEventListener('click', function (e) {
  if (!navbarNav.contains(e.target) && !hamburger.contains(e.target)) {
    navbarNav.classList.remove('open');
  }
});