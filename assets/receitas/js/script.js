const LS_KEY = Auth.getStorageKey('rizoma_receitas');
const CATEGORIAS_KEY = Auth.getStorageKey('rizoma_categorias');
let receitas = JSON.parse(localStorage.getItem(LS_KEY) || '[]');
let categorias = JSON.parse(localStorage.getItem(CATEGORIAS_KEY) || '[]');
let proximoId = receitas.length ? Math.max(...receitas.map(r => r.id)) + 1 : 1;
let categoriaSelecionada = categorias.length > 0 ? categorias[0].nome : 'Sem categoria';
let editCategoriaSelecionada = '';

function salvarDados() {
    localStorage.setItem(LS_KEY, JSON.stringify(receitas));
}

function carregarCategorias() {
    categorias = JSON.parse(localStorage.getItem(CATEGORIAS_KEY) || '[]');
    renderizarCategoriasUI();
}

const ICONS = {
    cart:   `<svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M6 2L3 6V20C3 21.1 3.9 22 5 22H19C20.1 22 21 21.1 21 20V6L18 2H6Z" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M3 6H21" stroke="currentColor" stroke-width="1.5"/><path d="M16 10C16 12.21 14.21 14 12 14C9.79 14 8 12.21 8 10" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>`,
    car:    `<svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M5 11L7 5H17L19 11" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/><rect x="2" y="11" width="20" height="7" rx="2" stroke="currentColor" stroke-width="1.5"/><circle cx="7" cy="18" r="2" stroke="currentColor" stroke-width="1.5"/><circle cx="17" cy="18" r="2" stroke="currentColor" stroke-width="1.5"/></svg>`,
    star:   `<svg width="18" height="18" viewBox="0 0 24 24" fill="none"><polygon points="12,2 15.09,8.26 22,9.27 17,14.14 18.18,21.02 12,17.77 5.82,21.02 7,14.14 2,9.27 8.91,8.26" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    heart:  `<svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M20.84 4.61C19.12 2.9 16.36 2.9 14.64 4.61L12 7.25L9.36 4.61C7.64 2.9 4.88 2.9 3.16 4.61C1.44 6.32 1.44 9.08 3.16 10.8L12 19.64L20.84 10.8C22.56 9.08 22.56 6.32 20.84 4.61Z" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    home:   `<svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M3 9L12 2L21 9V20C21 21.1 20.1 22 19 22H5C3.9 22 3 21.1 3 20V9Z" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M9 22V12H15V22" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    wallet: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none"><rect x="2" y="7" width="20" height="14" rx="2" stroke="currentColor" stroke-width="1.5"/><path d="M16 14H16.01" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path d="M2 11H22" stroke="currentColor" stroke-width="1.5"/><path d="M6 7V5C6 3.9 6.9 3 8 3H16C17.1 3 18 3.9 18 5V7" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>`,
};

const hexToRgb = hex => {
    const r = parseInt(hex.slice(1,3),16);
    const g = parseInt(hex.slice(3,5),16);
    const b = parseInt(hex.slice(5,7),16);
    return `${r},${g},${b}`;
};

function getCategoriaPorNome(nome) {
    return categorias.find(c => c.nome === nome);
}

function formatarValor(v) {
    return 'R$ ' + Number(v).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function formatarData(d) {
    if (!d) return '—';
    const [y, m, dia] = d.split('-');
    return `${dia}/${m}/${y}`;
}

function renderizarCategoriasUI() {
    const gridPrincipal = document.getElementById('categoriaGrid');
    const gridEdicao = document.getElementById('editCategoriaGrid');
    
    gridPrincipal.innerHTML = '';
    gridEdicao.innerHTML = '';
    
    if (!categorias.length) {
        gridPrincipal.innerHTML = '<p style="grid-column: 1/-1; text-align: center; color: rgba(255,255,255,0.5);">Nenhuma categoria. <a href="./categorias.html">Adicionar</a></p>';
        gridEdicao.innerHTML = '<p style="grid-column: 1/-1; text-align: center; color: rgba(255,255,255,0.5);">Nenhuma categoria. <a href="./categorias.html">Adicionar</a></p>';
        return;
    }
    
    categorias.forEach((cat, idx) => {
        const rgb = hexToRgb(cat.color);
        const pilhaPrincipal = document.createElement('button');
        pilhaPrincipal.type = 'button';
        pilhaPrincipal.className = 'cat-pill' + (idx === 0 ? ' active' : '');
        pilhaPrincipal.dataset.cat = cat.nome;
        pilhaPrincipal.style.background = `rgba(${rgb}, 0.15)`;
        pilhaPrincipal.style.color = cat.color;
        pilhaPrincipal.style.borderColor = cat.color;
        pilhaPrincipal.textContent = cat.nome;
        gridPrincipal.appendChild(pilhaPrincipal);
        
        const pilhaEdicao = document.createElement('button');
        pilhaEdicao.type = 'button';
        pilhaEdicao.className = 'cat-pill';
        pilhaEdicao.dataset.cat = cat.nome;
        pilhaEdicao.style.background = `rgba(${rgb}, 0.15)`;
        pilhaEdicao.style.color = cat.color;
        pilhaEdicao.style.borderColor = cat.color;
        pilhaEdicao.textContent = cat.nome;
        gridEdicao.appendChild(pilhaEdicao);
    });
    
    if (categorias.length > 0) {
        categoriaSelecionada = categorias[0].nome;
    }
}

function atualizarLista() {
    const container = document.getElementById('listaReceitas');

    if (receitas.length === 0) {
        container.innerHTML = `
          <div class="empty-state" id="emptyState">
            <svg width="40" height="40" viewBox="0 0 24 24" fill="none">
              <path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2" stroke="white" stroke-width="1.5" stroke-linecap="round"/>
              <rect x="9" y="3" width="6" height="4" rx="1" stroke="white" stroke-width="1.5"/>
            </svg>
            <p>Nenhuma receita cadastrada ainda.</p>
          </div>`;
        calcularTotal();
        return;
    }

    container.innerHTML = receitas.map(r => {
        const cat = getCategoriaPorNome(r.categoria);
        const rgb = cat ? hexToRgb(cat.color) : '45,106,49';
        const icone = cat ? (ICONS[cat.icon] || ICONS.wallet) : ICONS.wallet;
        const cor = cat ? cat.color : '#2D6A31';
        
        return `
        <div class="receita-item" id="item-${r.id}">
          <div class="receita-avatar" style="background:rgba(${rgb},0.1);color:${cor}">
            ${icone}
          </div>
          <div class="receita-info">
            <div class="receita-nome">${r.categoria}</div>
            <div class="receita-data">${formatarData(r.data)}</div>
          </div>
          <div class="receita-valor">${formatarValor(r.valor)}</div>
          <div class="receita-actions">
            <button class="act-btn act-edit" onclick="abrirEdicao(${r.id})" title="Editar">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
                <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7" stroke="#F2D98A" stroke-width="1.5" stroke-linecap="round"/>
                <path d="M18.5 2.5a2.12 2.12 0 013 3L12 15l-4 1 1-4 9.5-9.5z" stroke="#F2D98A" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
              </svg>
            </button>
            <button class="act-btn act-del" onclick="removerReceita(${r.id})" title="Excluir">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
                <path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6" stroke="rgba(255,255,255,0.75)" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
              </svg>
            </button>
          </div>
        </div>
      `;
    }).join('');

    calcularTotal();
}

function calcularTotal() {
    const total = receitas.reduce((acc, r) => acc + Number(r.valor), 0);
    document.getElementById('totalValor').textContent = formatarValor(total);
}

document.getElementById('btnAdicionar').addEventListener('click', () => {
    const valor = document.getElementById('inputValor').value;
    const data = document.getElementById('inputData').value;

    if (!valor || Number(valor) <= 0) {
        alert('Informe um valor válido.');
        return;
    }

    receitas.push({
        id: proximoId++,
        valor: parseFloat(valor),
        categoria: categoriaSelecionada,
        data: data || new Date().toISOString().slice(0, 10),
    });

    document.getElementById('inputValor').value = '';
    document.getElementById('inputData').value = '';

    salvarDados();
    atualizarLista();
});


function removerReceita(id) {
    receitas = receitas.filter(r => r.id !== id);
    salvarDados();
    atualizarLista();
}

function abrirEdicao(id) {
    const r = receitas.find(r => r.id === id);
    if (!r) return;

    document.getElementById('editId').value = r.id;
    document.getElementById('editValor').value = r.valor;
    document.getElementById('editData').value = r.data;

    editCategoriaSelecionada = r.categoria;
    document.querySelectorAll('#editCategoriaGrid .cat-pill').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.cat === r.categoria);
    });

    new bootstrap.Modal(document.getElementById('modalEditar')).show();
}

document.getElementById('btnSalvarEdicao').addEventListener('click', () => {
    const id = parseInt(document.getElementById('editId').value);
    const valor = document.getElementById('editValor').value;
    const data = document.getElementById('editData').value;

    if (!valor || Number(valor) <= 0) {
        alert('Informe um valor válido.');
        return;
    }

    const posicao = receitas.findIndex(r => r.id === id);
    if (posicao !== -1) {
        receitas[posicao].valor = parseFloat(valor);
        receitas[posicao].categoria = editCategoriaSelecionada;
        receitas[posicao].data = data;
    }

    salvarDados();
    bootstrap.Modal.getInstance(document.getElementById('modalEditar')).hide();
    atualizarLista();
});

document.getElementById('categoriaGrid').addEventListener('click', e => {
    const botao = e.target.closest('.cat-pill');
    if (!botao) return;
    document.querySelectorAll('#categoriaGrid .cat-pill').forEach(b => b.classList.remove('active'));
    botao.classList.add('active');
    categoriaSelecionada = botao.dataset.cat;
});

document.getElementById('editCategoriaGrid').addEventListener('click', e => {
    const botao = e.target.closest('.cat-pill');
    if (!botao) return;
    document.querySelectorAll('#editCategoriaGrid .cat-pill').forEach(b => b.classList.remove('active'));
    botao.classList.add('active');
    editCategoriaSelecionada = botao.dataset.cat;
});

document.getElementById('inputData').value = new Date().toISOString().slice(0, 10);


carregarCategorias();
atualizarLista();


window.addEventListener('storage', (e) => {
    if (e.key === CATEGORIAS_KEY) {
        carregarCategorias();
        atualizarLista();
    }
});