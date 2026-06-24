let perfil = Auth.obterUsuarioLogado();

function salvarPerfil() {
  Auth.atualizarUsuarioLogado(perfil);
  localStorage.setItem('perfil', JSON.stringify(perfil));
}

function iniciais(nome) {
  return nome.trim()
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map(p => p[0].toUpperCase())
    .join('');
}

function renderPerfil() {
  if (!perfil) {
    window.location.href = 'login.html';
    return;
  }

  const nomeCompleto = `${perfil.nome} ${perfil.sobrenome || ''}`.trim();
  const ini = iniciais(nomeCompleto);
  
  document.getElementById('heroAvatar').textContent  = ini;
  document.getElementById('modalAvatar').textContent = ini;
  document.getElementById('heroNome').textContent    = nomeCompleto;
  document.getElementById('heroHandle').textContent  = perfil.handle || `@${perfil.email.split('@')[0]}`;
  document.getElementById('heroBio').textContent     = perfil.bio || 'Bem-vindo ao Rizoma!';
  
  const tag1El = document.getElementById('tag1');
  const tag2El = document.getElementById('tag2');
  if (tag1El) tag1El.textContent = perfil.tag1 || '#Investidor';
  if (tag2El) tag2El.textContent = perfil.tag2 || '#Planejamento';
}

document.addEventListener('DOMContentLoaded', () => {
  // Protege a página
  Auth.protegerPagina();
  
  perfil = Auth.obterUsuarioLogado();
  renderPerfil();
});

document.getElementById('modalEditar').addEventListener('show.bs.modal', () => {
  const nomeCompleto = `${perfil.nome} ${perfil.sobrenome || ''}`.trim();
  document.getElementById('editNome').value   = nomeCompleto;
  document.getElementById('editHandle').value = perfil.handle || `@${perfil.email.split('@')[0]}`;
  document.getElementById('editBio').value    = perfil.bio || '';
  document.getElementById('editTag1').value   = perfil.tag1 || '#Investidor';
  document.getElementById('editTag2').value   = perfil.tag2 || '#Planejamento';
});

document.getElementById('btnSalvarPerfil').addEventListener('click', () => {
  const nomeCompleto = document.getElementById('editNome').value.trim();
  if (!nomeCompleto) { alert('Informe o nome.'); return; }

  const [nome, ...sobrenomeArr] = nomeCompleto.split(' ');
  perfil.nome   = nome;
  perfil.sobrenome = sobrenomeArr.join(' ');
  perfil.handle = document.getElementById('editHandle').value.trim() || perfil.handle;
  perfil.bio    = document.getElementById('editBio').value.trim()    || perfil.bio;
  perfil.tag1   = document.getElementById('editTag1').value.trim()   || perfil.tag1;
  perfil.tag2   = document.getElementById('editTag2').value.trim()   || perfil.tag2;

  salvarPerfil();
  renderPerfil();
  bootstrap.Modal.getInstance(document.getElementById('modalEditar')).hide();
  alert('Perfil atualizado com sucesso!');
});

document.querySelectorAll('.config-item:not(.danger)').forEach(item => {
  item.addEventListener('click', function (e) {
    e.preventDefault();
    document.querySelectorAll('.config-item').forEach(i => i.classList.remove('active'));
    this.classList.add('active');
  });
});

document.querySelector('.config-item.danger').addEventListener('click', e => {
  e.preventDefault();
  if (confirm('Tem certeza que deseja sair da conta?')) {
    Auth.logout();
    alert('Você saiu. Redirecionando para o login...');
    window.location.href = 'login.html';
  }
});