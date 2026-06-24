/**
 * Sistema centralizado de autenticação
 * Gerencia login, logout, sessão e persistência de usuário logado
 */

const Auth = {
  // Chaves do localStorage
  USERS_KEY: 'rizoma_usuarios',
  CURRENT_USER_KEY: 'rizoma_usuario_logado',
  SESSION_KEY: 'rizoma_sessao',

  /**
   * Obtém lista de todos os usuários cadastrados
   */
  obterUsuarios() {
    const usuarios = JSON.parse(localStorage.getItem(this.USERS_KEY)) || [];
    
    // Adiciona usuário padrão se não existir
    const temAdmin = usuarios.some(u => u.email === 'admin@email.com');
    if (!temAdmin) {
      usuarios.push({
        nome: 'Administrador',
        sobrenome: 'Rizoma',
        email: 'admin@email.com',
        senha: '123456',
        dataCadastro: new Date().toISOString().slice(0, 10)
      });
      localStorage.setItem(this.USERS_KEY, JSON.stringify(usuarios));
    }
    
    return usuarios;
  },

  /**
   * Obtém o usuário atual logado (se existir)
   */
  obterUsuarioLogado() {
    const usuarioJSON = localStorage.getItem(this.CURRENT_USER_KEY);
    return usuarioJSON ? JSON.parse(usuarioJSON) : null;
  },

  /**
   * Verifica se há um usuário logado
   */
  estaLogado() {
    return this.obterUsuarioLogado() !== null;
  },

  /**
   * Realiza o login do usuário
   * @param {string} email
   * @param {string} senha
   * @returns {object|null} Usuário logado ou null se falhar
   */
  login(email, senha) {
    const usuarios = this.obterUsuarios();
    const usuario = usuarios.find(u => u.email === email && u.senha === senha);

    if (usuario) {
      // Não salva a senha na sessão por segurança
      const usuarioSessao = { ...usuario };
      delete usuarioSessao.senha;
      
      localStorage.setItem(this.CURRENT_USER_KEY, JSON.stringify(usuarioSessao));
      localStorage.setItem(this.SESSION_KEY, new Date().toISOString());
      
      return usuarioSessao;
    }

    return null;
  },

  /**
   * Realiza o logout
   */
  logout() {
    localStorage.removeItem(this.CURRENT_USER_KEY);
    localStorage.removeItem(this.SESSION_KEY);
  },

  /**
   * Cria um novo usuário
   * @param {string} nome
   * @param {string} sobrenome
   * @param {string} email
   * @param {string} senha
   * @returns {boolean} true se criado com sucesso
   */
  criarUsuario(nome, sobrenome, email, senha) {
    const usuarios = this.obterUsuarios();

    // Verifica se email já existe
    if (usuarios.some(u => u.email === email)) {
      return false;
    }

    usuarios.push({
      nome,
      sobrenome,
      email,
      senha,
      dataCadastro: new Date().toISOString().slice(0, 10)
    });

    localStorage.setItem(this.USERS_KEY, JSON.stringify(usuarios));
    return true;
  },

  /**
   * Atualiza dados do usuário logado
   * @param {object} dados - Dados a atualizar
   */
  atualizarUsuarioLogado(dados) {
    const usuario = this.obterUsuarioLogado();
    if (usuario) {
      const usuarioAtualizado = { ...usuario, ...dados };
      localStorage.setItem(this.CURRENT_USER_KEY, JSON.stringify(usuarioAtualizado));
      
      // Também atualiza na lista de usuários
      const usuarios = this.obterUsuarios();
      const index = usuarios.findIndex(u => u.email === usuario.email);
      if (index !== -1) {
        usuarios[index] = { ...usuarios[index], ...dados };
        // Mantém a senha original (não deixa atualizar via sessão)
        usuarios[index].senha = usuarios[index].senha;
        localStorage.setItem(this.USERS_KEY, JSON.stringify(usuarios));
      }
      
      return usuarioAtualizado;
    }
    return null;
  },

  /**
   * Redireciona para login se não estiver autenticado
   * Útil para proteger páginas que requerem login
   */
  protegerPagina() {
    if (!this.estaLogado()) {
      window.location.href = 'login.html';
    }
  },

  /**
   * Retorna uma chave de armazenamento isolada por usuário
   * para evitar que dados de contas diferentes se misturem.
   */
  getStorageKey(baseKey) {
    const usuario = this.obterUsuarioLogado();
    if (!usuario || !usuario.email) return baseKey;
    const emailSafe = encodeURIComponent(usuario.email.trim().toLowerCase());
    return `${baseKey}_${emailSafe}`;
  }
};

// Exporta para uso em módulos
if (typeof module !== 'undefined' && module.exports) {
  module.exports = Auth;
}
