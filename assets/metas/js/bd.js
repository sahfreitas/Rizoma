export function getSessao() {
  return JSON.parse(sessionStorage.getItem('rizoma_sessao')) || null;
}

export function salvarSessao(usuario) {
  sessionStorage.setItem(
    'rizoma_sessao',
    JSON.stringify({
      id: usuario.id,
      nome: usuario.nome,
      valor: usuario.valor
    })
  );
}