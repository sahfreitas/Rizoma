function mostrarFeedback(msg, tipo) {
  const el = document.getElementById("msgFeedback"); 
  el.textContent = msg;
  el.style.display = "block";

  if (tipo === "erro") {
    el.style.background = "rgba(220,60,60,0.12)";
    el.style.border     = "1px solid rgba(220,60,60,0.3)";
    el.style.color      = "#c0392b";
  } else {
    el.style.background = "rgba(45,106,49,0.1)";
    el.style.border     = "1px solid rgba(45,106,49,0.3)";
    el.style.color      = "#2D6A31";
  }
}

function ocultarFeedback() {
  document.getElementById("msgFeedback").style.display = "none"; 
}

function validarCampos(nome, sobrenome, email, senha) {
  if (!nome || !sobrenome || !email || !senha) {
    mostrarFeedback("Preencha todos os campos.", "erro");
    return false;
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    mostrarFeedback("Informe um e-mail válido.", "erro");
    return false;
  }

  if (senha.length < 6) {
    mostrarFeedback("A senha deve ter pelo menos 6 caracteres.", "erro");
    return false;
  }

  return true;
}

function realizarCadastro() {
  ocultarFeedback();

  const nome      = document.getElementById("nome").value.trim();
  const sobrenome = document.getElementById("sobrenome").value.trim();
  const email     = document.getElementById("email").value.trim();
  const senha     = document.getElementById("senha").value;

  if (!validarCampos(nome, sobrenome, email, senha)) return;

  // Usa o sistema centralizado de autenticação
  if (!Auth.criarUsuario(nome, sobrenome, email, senha)) {
    mostrarFeedback("Este e-mail já está cadastrado. Tente fazer login.", "erro");
    return;
  }

  mostrarFeedback("Conta criada com sucesso! Redirecionando...", "ok");

  setTimeout(() => {
    window.location = "login.html";
  }, 1500);
}

document.addEventListener("DOMContentLoaded", () => {
  // Inicializa usuários padrão via Auth
  Auth.obterUsuarios();

  document.getElementById("btnContinuar").addEventListener("click", (e) => {
    e.preventDefault();
    realizarCadastro();
  });

  document.getElementById("btnGoogle").addEventListener("click", () => {
    alert("Integração com Google OAuth — conecte sua API aqui.");
  });
});