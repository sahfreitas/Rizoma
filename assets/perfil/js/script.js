import { perfilPadrao } from './bd.js';

let perfil = null;

function iniciais(nome) {
  return nome.trim()
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map(p => p[0].toUpperCase())
    .join('');
}

function criarPerfilUsuario() {
  const usuario = Auth.obterUsuarioLogado();
  if (!usuario) {
    window.location.href = './login.html';
    return null;
  }

  return {
    nome: usuario.nome || perfilPadrao.nome,
    sobrenome: usuario.sobrenome || '',
    handle: usuario.handle || `@${(usuario.email || '').split('@')[0]}`,
    bio: usuario.bio || perfilPadrao.bio,
    tag1: usuario.tag1 || perfilPadrao.tag1,
    tag2: usuario.tag2 || perfilPadrao.tag2,
  };
}

function salvarPerfil() {
  Auth.atualizarUsuarioLogado(perfil);
}

function renderPerfil() {
  const nomeCompleto = `${perfil.nome} ${perfil.sobrenome || ''}`.trim();
  const ini = iniciais(nomeCompleto);

  document.getElementById('heroAvatar').textContent  = ini;
  document.getElementById('modalAvatar').textContent = ini;
  document.getElementById('heroNome').textContent    = nomeCompleto;
  document.getElementById('heroHandle').textContent  = perfil.handle;
  document.getElementById('heroBio').textContent     = perfil.bio;
  document.getElementById('tag1').textContent        = perfil.tag1;
  document.getElementById('tag2').textContent        = perfil.tag2;
}

document.addEventListener('DOMContentLoaded', () => {
  Auth.protegerPagina();
  perfil = criarPerfilUsuario();
  if (perfil) {
    renderPerfil();
  }
});

document.getElementById('modalEditar').addEventListener('show.bs.modal', () => {
  document.getElementById('editNome').value   = `${perfil.nome} ${perfil.sobrenome || ''}`.trim();
  document.getElementById('editHandle').value = perfil.handle;
  document.getElementById('editBio').value    = perfil.bio;
  document.getElementById('editTag1').value   = perfil.tag1;
  document.getElementById('editTag2').value   = perfil.tag2;
});

document.getElementById('btnSalvarPerfil').addEventListener('click', () => {
  const nomeCompleto = document.getElementById('editNome').value.trim();
  if (!nomeCompleto) { alert('Informe o nome.'); return; }

  const [nome, ...sobrenomeArr] = nomeCompleto.split(' ');
  perfil.nome = nome;
  perfil.sobrenome = sobrenomeArr.join(' ');
  perfil.handle = document.getElementById('editHandle').value.trim() || perfil.handle;
  perfil.bio = document.getElementById('editBio').value.trim() || perfil.bio;
  perfil.tag1 = document.getElementById('editTag1').value.trim() || perfil.tag1;
  perfil.tag2 = document.getElementById('editTag2').value.trim() || perfil.tag2;

  salvarPerfil();
  renderPerfil();
  bootstrap.Modal.getInstance(document.getElementById('modalEditar')).hide();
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
  if (confirm('Deseja sair da conta?')) {
    Auth.logout();
    window.location.href = './login.html';
  }
});