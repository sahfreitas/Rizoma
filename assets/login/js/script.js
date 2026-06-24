function verificarLogin() {
  const emailDigitado = document.getElementById("email").value.trim();
  const senhaDigitada = document.getElementById("senha").value;
  const msgErro = document.getElementById("msgErro");

  if (!emailDigitado || !senhaDigitada) {
    msgErro.textContent = "Preencha todos os campos.";
    msgErro.style.display = "block";
    return;
  }

  
  const usuario = Auth.login(emailDigitado, senhaDigitada);

  if (usuario) {
    msgErro.style.display = "none";
    const msg = document.createElement("div");
    msg.textContent = "✓ Login realizado com sucesso!";
    msg.style.color = "#2D6A31";
    msg.style.textAlign = "center";
    msg.style.padding = "10px";
    msgErro.parentNode.insertBefore(msg, msgErro);

    setTimeout(() => {
      window.location = "homeusu.html";
    }, 1200);
  } else {
    msgErro.style.display = "block";
    msgErro.textContent = "Email ou senha incorretos.";
  }
}

document.addEventListener("DOMContentLoaded", () => {
  
  if (Auth.estaLogado()) {
    window.location = "homeusu.html";
    return;
  }

  const botao = document.querySelector(".btn-login");
  if (botao) {
    botao.addEventListener("click", (e) => {
      e.preventDefault();
      verificarLogin();
    });
  }

  
  const inputs = document.querySelectorAll("input[type='text'], input[type='password']");
  inputs.forEach(input => {
    input.addEventListener("keypress", (e) => {
      if (e.key === "Enter") {
        verificarLogin();
      }
    });
  });
});