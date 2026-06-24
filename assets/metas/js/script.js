document.addEventListener('DOMContentLoaded', () => {

  
  Auth.protegerPagina();

  
  const inputNome      = document.getElementById('inputNome');
  const inputValorAlvo = document.getElementById('inputValorAlvo');
  const inputData      = document.getElementById('inputData');

  const btnCriar       = document.getElementById('btnCriarMeta');
  const btnLimpar      = document.getElementById('btnLimpar');

  const listaMetas     = document.getElementById('listaMetas');
  const emptyState     = document.getElementById('emptyState');

  
  const modalProgEl        = document.getElementById('modalValorAtual');
  const modalMetaId        = document.getElementById('modalMetaId');
  const modalProgInput     = document.getElementById('modalValorAtualInput');
  const btnSalvarProg      = document.getElementById('btnSalvarValorAtual');


  const modalEditEl        = document.getElementById('modalEditar');
  const editId             = document.getElementById('editId');
  const editNome           = document.getElementById('editNome');
  const editValorAlvo      = document.getElementById('editValorAlvo');
  const editDataObj        = document.getElementById('editDataObjetivo');
  const btnSalvarEdicao    = document.getElementById('btnSalvarEdicao');

  
  const bsModalProg = modalProgEl  ? new bootstrap.Modal(modalProgEl)  : null;
  const bsModalEdit = modalEditEl  ? new bootstrap.Modal(modalEditEl)  : null;

  
  const EMOJIS = ['🎯','💰','✈️','🏠','🚗','📱','🎓','💎','🏋️','🌴','🛍️','🎸'];
  function thumbEmoji(id) {
    return EMOJIS[Number(id) % EMOJIS.length];
  }

  
  const LS_KEY = Auth.getStorageKey('rizoma_metas');

  function getMetas() {
    try { return JSON.parse(localStorage.getItem(LS_KEY)) || []; }
    catch { return []; }
  }

  function saveMetas(metas) {
    localStorage.setItem(LS_KEY, JSON.stringify(metas));
  }

  function gerarId() {
    const metas = getMetas();
    if (!metas.length) return 1;
    return Math.max(...metas.map(m => Number(m.id))) + 1;
  }

  
  function fmtMoeda(val) {
    return Number(val).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  }

  function fmtData(str) {
    if (!str) return '—';
    const [y, m, d] = str.split('-');
    return `${d}/${m}/${y}`;
  }

  function calcProgresso(alvo, atual) {
    if (!alvo || alvo <= 0) return 0;
    return Math.min(100, Math.round((atual / alvo) * 100));
  }

  function escapeHtml(str) {
    const d = document.createElement('div');
    d.textContent = str;
    return d.innerHTML;
  }

  function mostrarMsg(texto, tipo) {
    let msg = document.getElementById('formMsg');
    if (!msg) {
      msg = document.createElement('div');
      msg.id = 'formMsg';
      msg.className = 'form-msg';
      btnCriar.insertAdjacentElement('afterend', msg);
    }
    msg.textContent = texto;
    msg.className = `form-msg ${tipo}`;
    clearTimeout(msg._t);
    msg._t = setTimeout(() => { msg.className = 'form-msg'; }, 3000);
  }

  
  function renderLista(metas) {
    [...listaMetas.querySelectorAll('.meta-item')].forEach(el => el.remove());

    if (!metas || metas.length === 0) {
      emptyState.style.display = 'block';
      return;
    }

    emptyState.style.display = 'none';

    metas.forEach(meta => {
      const pct      = calcProgresso(meta.valorAlvo, meta.valorAtual || 0);
      const completa = pct >= 100;

      const item = document.createElement('div');
      item.className  = 'meta-item';
      item.dataset.id = meta.id;

      item.innerHTML = `
        <div class="meta-thumb">${thumbEmoji(meta.id)}</div>

        <div class="meta-body">
          <div class="meta-nome">${escapeHtml(meta.nome)}</div>

          <div class="meta-info">
            Meta: <span>${fmtMoeda(meta.valorAlvo)}</span>
            &nbsp;·&nbsp; Até: ${fmtData(meta.dataObjetivo)}
          </div>

          <div class="meta-info">
            Economizado: <span>${fmtMoeda(meta.valorAtual || 0)}</span>
            &nbsp;
            <button class="meta-btn-progresso" data-id="${meta.id}">+ Atualizar</button>
          </div>

          <div class="meta-progress-wrap">
            <div class="meta-progress-bar-bg">
              <div class="meta-progress-bar-fill ${completa ? 'completa' : ''}"
                   style="width:${pct}%"></div>
            </div>
            <span class="meta-progress-pct">${pct}%</span>
          </div>
        </div>

        <div class="meta-actions">
          <button class="act-btn act-edit" data-id="${meta.id}" title="Editar">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
              <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"
                    stroke="#F2D98A" stroke-width="1.5" stroke-linecap="round"/>
              <path d="M18.5 2.5a2.12 2.12 0 013 3L12 15l-4 1 1-4 9.5-9.5z"
                    stroke="#F2D98A" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
          </button>
          <button class="act-btn act-del" data-id="${meta.id}" title="Excluir">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
              <path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6"
                    stroke="rgba(255,255,255,0.7)" stroke-width="1.5"
                    stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
          </button>
        </div>
      `;

      listaMetas.appendChild(item);
    });
  }

  
  function carregarMetas() {
    renderLista(getMetas());
  }

  
  function validarForm() {
    const nome  = inputNome.value.trim();
    const valor = parseFloat(inputValorAlvo.value);
    const data  = inputData.value;

    if (!nome)                { mostrarMsg('Informe o nome da meta.', 'erro');       return null; }
    if (!valor || valor <= 0) { mostrarMsg('Informe um valor alvo válido.', 'erro'); return null; }
    if (!data)                { mostrarMsg('Informe a data objetivo.', 'erro');      return null; }

    return { nome, valorAlvo: valor, dataObjetivo: data };
  }

  
  function criarMeta() {
    const payload = validarForm();
    if (!payload) return;

    const metas = getMetas();
    metas.push({
      id:           gerarId(),
      nome:         payload.nome,
      valorAlvo:    payload.valorAlvo,
      dataObjetivo: payload.dataObjetivo,
      valorAtual:   0,
      progresso:    0,
    });

    saveMetas(metas);
    mostrarMsg('Meta criada com sucesso!', 'ok');
    limparForm();
    carregarMetas();
  }

 
  function limparForm() {
    inputNome.value      = '';
    inputValorAlvo.value = '';
    inputData.value      = '';
  }

  
  function abrirModalEdicao(id) {
    const meta = getMetas().find(m => Number(m.id) === Number(id));
    if (!meta) { mostrarMsg('Meta não encontrada.', 'erro'); return; }

    editId.value         = Number(meta.id);
    editNome.value       = meta.nome;
    editValorAlvo.value  = meta.valorAlvo;
    editDataObj.value    = meta.dataObjetivo;

    if (bsModalEdit) bsModalEdit.show();
  }

  
  function salvarEdicao() {
    const id    = Number(editId.value);
    const nome  = editNome.value.trim();
    const valor = parseFloat(editValorAlvo.value);
    const data  = editDataObj.value;

    if (!nome)                { alert('Informe o nome da meta.');        return; }
    if (!valor || valor <= 0) { alert('Informe um valor alvo válido.');  return; }
    if (!data)                { alert('Informe a data objetivo.');       return; }

    const metas = getMetas();
    const idx   = metas.findIndex(m => Number(m.id) === id);
    if (idx === -1) { alert('Meta não encontrada.'); return; }

    metas[idx] = {
      ...metas[idx],
      nome,
      valorAlvo:    valor,
      dataObjetivo: data,
      progresso:    calcProgresso(valor, metas[idx].valorAtual || 0),
    };

    saveMetas(metas);
    if (bsModalEdit) bsModalEdit.hide();
    carregarMetas();
  }

  
  function excluirMeta(id) {
    if (!confirm('Tem certeza que deseja excluir esta meta?')) return;
    saveMetas(getMetas().filter(m => Number(m.id) !== Number(id)));
    carregarMetas();
  }

 
  function abrirModalProgresso(id) {
    const meta = getMetas().find(m => Number(m.id) === Number(id));
    if (!meta) { mostrarMsg('Meta não encontrada.', 'erro'); return; }

    modalMetaId.value = Number(meta.id);
    modalProgInput.value = meta.valorAtual || 0;

    if (bsModalProg) bsModalProg.show();
  }

  
  function salvarValorAtual() {
    const id    = Number(modalMetaId.value);
    const valor = parseFloat(modalProgInput.value);

    if (isNaN(valor) || valor < 0) { alert('Informe um valor válido.'); return; }

    const metas = getMetas();
    const idx   = metas.findIndex(m => Number(m.id) === id);
    if (idx === -1) { alert('Meta não encontrada.'); return; }

    metas[idx].valorAtual = valor;
    metas[idx].progresso  = calcProgresso(metas[idx].valorAlvo, valor);

    saveMetas(metas);
    if (bsModalProg) bsModalProg.hide();
    carregarMetas();
  }

  
  listaMetas.addEventListener('click', (e) => {
    const editBtn = e.target.closest('.act-edit');
    if (editBtn) { abrirModalEdicao(editBtn.dataset.id); return; }

    const delBtn = e.target.closest('.act-del');
    if (delBtn) { excluirMeta(delBtn.dataset.id); return; }

    const progBtn = e.target.closest('.meta-btn-progresso');
    if (progBtn) { abrirModalProgresso(progBtn.dataset.id); return; }
  });

  
  btnCriar.addEventListener('click',    criarMeta);
  btnLimpar.addEventListener('click',   limparForm);
  btnSalvarProg.addEventListener('click', salvarValorAtual);
  btnSalvarEdicao.addEventListener('click', salvarEdicao);

  
  carregarMetas();

});