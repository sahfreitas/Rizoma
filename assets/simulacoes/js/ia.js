const GROQ_API_KEY = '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';

const LS_KEY = Auth.getStorageKey('rizoma_simulacoes');
let simulacoes = JSON.parse(localStorage.getItem(LS_KEY) || '[]');
let proximoId  = simulacoes.length ? Math.max(...simulacoes.map(s => s.id)) + 1 : 1;

function salvarDados() {
  localStorage.setItem(LS_KEY, JSON.stringify(simulacoes));
}

function emojiSim(nome) {
  const n = nome.toLowerCase();
  if (n.includes('emergência') || n.includes('emergencia')) return '🛡️';
  if (n.includes('viagem'))    return '✈️';
  if (n.includes('carro'))     return '🚗';
  if (n.includes('casa'))      return '🏠';
  if (n.includes('aposentad')) return '🌿';
  if (n.includes('estudo') || n.includes('facul')) return '📚';
  return '💰';
}

function calcular(valor, tempo, taxa) {
  const p = parseFloat(valor) || 0;
  const n = parseInt(tempo)   || 0;
  const i = (parseFloat(taxa) || 0) / 100;
  return p * Math.pow(1 + i, n);
}

function fmt(v) {
  return 'R$ ' + Number(v).toLocaleString('pt-BR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

function fmtData(d) {
  if (!d) return '—';
  const [y, m, dia] = d.split('-');
  return `${dia}/${m}/${y}`;
}

function hoje() {
  return new Date().toISOString().slice(0, 10);
}

async function analisarComIA(id) {
  const s = simulacoes.find(s => s.id === id);
  if (!s) return;

  // Mostrar modal de análise
  const modal = new bootstrap.Modal(document.getElementById('modalIA'));
  modal.show();

  const container = document.getElementById('iaResultado');
  container.innerHTML = `
    <div class="ia-loading">
      <div class="ia-spinner"></div>
      <p>Analisando sua simulação com IA...</p>
    </div>`;

  const lucro = s.resultado - s.valor;
  const rentabilidade = ((s.resultado / s.valor - 1) * 100).toFixed(2);

  const prompt = `Você é um assistente financeiro dentro de uma plataforma de educação financeira para jovens chamada Rizoma.
Sua função é explicar simulações de investimentos de forma simples, didática e motivadora.

O usuário criou a seguinte simulação:
- Nome da simulação: ${s.nome}
- Valor inicial investido: R$ ${s.valor.toFixed(2)}
- Tempo de investimento: ${s.tempo} meses
- Taxa estimada de rendimento mensal: ${s.taxa}%
- Resultado calculado pelo sistema: R$ ${s.resultado.toFixed(2)}
- Lucro total: R$ ${lucro.toFixed(2)}
- Rentabilidade total: ${rentabilidade}%

Regras importantes:
- NÃO invente valores que não foram fornecidos acima
- NÃO prometa retorno financeiro
- Deixe claro que é uma simulação e que investimentos possuem riscos
- Use linguagem simples para pessoas iniciantes em investimentos
- Seja motivador e educativo

Estruture sua resposta EXATAMENTE neste formato com estes emojis e títulos:

📌 Resumo da simulação:
(explique o objetivo desta simulação em 2-3 frases)

📈 Evolução esperada:
(explique o crescimento do dinheiro usando os valores fornecidos, mencione os juros compostos)

💡 Aprendizado financeiro:
(explique o conceito de juros compostos de forma simples e motivadora)

🚀 Sugestão:
(dê uma recomendação educativa prática para melhorar o planejamento)`;

  try {
    const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${GROQ_API_KEY}`
      },
      body: JSON.stringify({
        model: 'llama-3.3-70b-versatile',
        max_tokens: 1000,
        messages: [{ role: 'user', content: prompt }]
      })
    });

    const data = await response.json();
    const texto = data.choices?.[0]?.message?.content || '';

    if (!texto) throw new Error('Resposta vazia da IA');

    // Converter o texto estruturado em HTML
    const html = texto
      .split('\n')
      .map(linha => {
        if (linha.startsWith('📌') || linha.startsWith('📈') || linha.startsWith('💡') || linha.startsWith('🚀')) {
          return `<div class="ia-secao-titulo">${linha}</div>`;
        }
        if (linha.trim() === '') return '<br>';
        return `<p class="ia-secao-texto">${linha}</p>`;
      })
      .join('');

    container.innerHTML = `<div class="ia-resposta">${html}</div>
      <div class="ia-aviso">⚠️ Esta é uma simulação educativa. Investimentos reais envolvem riscos e os resultados podem variar.</div>`;

  } catch (err) {
    container.innerHTML = `
      <div class="ia-erro">
        <p>😕 Não foi possível gerar a análise agora. Tente novamente em instantes.</p>
      </div>`;
  }
}

function renderLista() {
  const container = document.getElementById('listaSimulacoes');

  if (simulacoes.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <svg width="44" height="44" viewBox="0 0 24 24" fill="none">
          <rect x="2" y="3" width="20" height="18" rx="3" stroke="white" stroke-width="1.5"/>
          <path d="M2 8h20" stroke="white" stroke-width="1.5"/>
          <path d="M7 13h4M7 16h6" stroke="white" stroke-width="1.5" stroke-linecap="round"/>
        </svg>
        <p>Nenhuma simulação cadastrada ainda.</p>
      </div>`;
    return;
  }

  container.innerHTML = simulacoes.map(s => `
    <div class="sim-item" id="sim-${s.id}">
      <div class="sim-thumb">${emojiSim(s.nome)}</div>
      <div class="sim-body">
        <div class="sim-nome">${s.nome}</div>
        <div class="sim-meta">
          ${fmt(s.valor)} &middot; ${s.tempo} meses &middot; ${s.taxa}%
        </div>
        <div class="sim-resultado">
          Resultado: <span>${fmt(s.resultado)}</span>
        </div>
        <div class="sim-data">${fmtData(s.data)}</div>
      </div>
      <div class="sim-actions">
        <button class="act-btn act-ia" onclick="analisarComIA(${s.id})" title="Analisar com IA">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
            <circle cx="12" cy="12" r="9" stroke="#a8edaf" stroke-width="1.5"/>
            <path d="M9 12l2 2 4-4" stroke="#a8edaf" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
          IA
        </button>
        <button class="act-btn act-edit" onclick="abrirEdicao(${s.id})" title="Editar">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
            <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"
                  stroke="#F2D98A" stroke-width="1.5" stroke-linecap="round"/>
            <path d="M18.5 2.5a2.12 2.12 0 013 3L12 15l-4 1 1-4 9.5-9.5z"
                  stroke="#F2D98A" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
        </button>
        <button class="act-btn act-del" onclick="deletarSimulacao(${s.id})" title="Excluir">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
            <path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6"
                  stroke="rgba(255,255,255,0.75)" stroke-width="1.5"
                  stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
        </button>
      </div>
    </div>
  `).join('');
}

function atualizarPreview() {
  const v   = document.getElementById('inputValor').value;
  const t   = document.getElementById('inputTempo').value;
  const tx  = document.getElementById('inputTaxa').value;
  const box = document.getElementById('resultadoBox');

  if (v && t && tx) {
    document.getElementById('resultadoPreview').textContent = fmt(calcular(v, t, tx));
    box.classList.add('show');
  } else {
    box.classList.remove('show');
  }
}

['inputValor', 'inputTempo', 'inputTaxa'].forEach(id => {
  document.getElementById(id).addEventListener('input', atualizarPreview);
});

document.getElementById('btnCalcular').addEventListener('click', () => {
  const nome  = document.getElementById('inputNome').value.trim();
  const valor = document.getElementById('inputValor').value;
  const tempo = document.getElementById('inputTempo').value;
  const taxa  = document.getElementById('inputTaxa').value;

  if (!nome)                              { alert('Informe o nome da simulação.'); return; }
  if (!valor || Number(valor) <= 0)       { alert('Informe um valor inicial válido.'); return; }
  if (!tempo || Number(tempo) < 1)        { alert('Informe o tempo em meses.'); return; }
  if (taxa === '' || isNaN(Number(taxa))) { alert('Informe a taxa ao mês.'); return; }

  simulacoes.push({
    id:        proximoId++,
    nome,
    valor:     parseFloat(valor),
    tempo:     parseInt(tempo),
    taxa:      parseFloat(taxa),
    resultado: calcular(valor, tempo, taxa),
    data:      hoje(),
  });

  ['inputNome', 'inputValor', 'inputTempo', 'inputTaxa'].forEach(id => {
    document.getElementById(id).value = '';
  });
  document.getElementById('resultadoBox').classList.remove('show');

  salvarDados();
  renderLista();
});

function deletarSimulacao(id) {
  if (!confirm('Deseja excluir esta simulação?')) return;
  simulacoes = simulacoes.filter(s => s.id !== id);
  salvarDados();
  renderLista();
}

function abrirEdicao(id) {
  const s = simulacoes.find(s => s.id === id);
  if (!s) return;

  document.getElementById('editId').value    = s.id;
  document.getElementById('editNome').value  = s.nome;
  document.getElementById('editValor').value = s.valor;
  document.getElementById('editTempo').value = s.tempo;
  document.getElementById('editTaxa').value  = s.taxa;

  const box = document.getElementById('modalResultadoBox');
  document.getElementById('modalResultadoValor').textContent = fmt(s.resultado);
  box.classList.add('show');

  new bootstrap.Modal(document.getElementById('modalEditar')).show();
}

document.getElementById('btnRecalcular').addEventListener('click', () => {
  const v   = document.getElementById('editValor').value;
  const t   = document.getElementById('editTempo').value;
  const tx  = document.getElementById('editTaxa').value;
  const box = document.getElementById('modalResultadoBox');

  if (v && t && tx !== '') {
    document.getElementById('modalResultadoValor').textContent = fmt(calcular(v, t, tx));
    box.classList.add('show');
  }
});

document.getElementById('btnSalvarEdicao').addEventListener('click', () => {
  const id    = parseInt(document.getElementById('editId').value);
  const nome  = document.getElementById('editNome').value.trim();
  const valor = document.getElementById('editValor').value;
  const tempo = document.getElementById('editTempo').value;
  const taxa  = document.getElementById('editTaxa').value;

  if (!nome)                        { alert('Informe o nome.'); return; }
  if (!valor || Number(valor) <= 0) { alert('Informe um valor válido.'); return; }
  if (!tempo || Number(tempo) < 1)  { alert('Informe o tempo.'); return; }

  const idx = simulacoes.findIndex(s => s.id === id);
  if (idx !== -1) {
    simulacoes[idx] = {
      ...simulacoes[idx],
      nome,
      valor:     parseFloat(valor),
      tempo:     parseInt(tempo),
      taxa:      parseFloat(taxa),
      resultado: calcular(valor, tempo, taxa),
    };
  }

  salvarDados();
  bootstrap.Modal.getInstance(document.getElementById('modalEditar')).hide();
  renderLista();
});

window.abrirEdicao      = abrirEdicao;
window.deletarSimulacao = deletarSimulacao;
window.analisarComIA    = analisarComIA;

renderLista();