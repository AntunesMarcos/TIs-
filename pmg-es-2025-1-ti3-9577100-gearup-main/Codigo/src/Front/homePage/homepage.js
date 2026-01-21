document.addEventListener("DOMContentLoaded", () => {
  const userId = localStorage.getItem("userId");
  const tipoUsuario = localStorage.getItem("tipoUsuario");
  const logoutLink = document.getElementById("logout-link");
  const btnVeiculos = document.getElementById("btn-veiculos");
  const btnAgendar = document.getElementById("btn-agendar");
  const userLink = document.getElementById("user-link");

  // Esconde o botão de logout se não estiver logado
  if (!userId && logoutLink) {
    logoutLink.style.display = "none";
  }

  // Redirecionamento para a página de veículos
  if (btnVeiculos) {
    if (!userId) {
      btnVeiculos.addEventListener("click", () => {
        window.location.href = '../Login/Login.html';
      });
    } else if (tipoUsuario === "funcionario") {
      btnVeiculos.style.pointerEvents = "none";
      btnVeiculos.style.opacity = "0.5";
      btnVeiculos.title = "Acesso restrito para funcionários";
    } else {
      btnVeiculos.addEventListener("click", () => {
        window.location.href = '../CadastroCarros/Cadastrar-Veiculo.html';
      });
    }
  }

  // Redirecionamento para a página de agendamentos
  if (btnAgendar) {
    if (!userId) {
      btnAgendar.addEventListener("click", () => {
        window.location.href = '../Login/Login.html';
      });
    } else if (tipoUsuario === "funcionario") {
      btnAgendar.addEventListener("click", () => {
        window.location.href = '../AcompanhamentoFuncionario/acompanhamento-funcionario.html';
      });
    } else {
      btnAgendar.addEventListener("click", () => {
        window.location.href = '../AcompanhamentoCliente/cliente-acompanhar.html';
      });
    }
  }

  // Redirecionamento para o perfil do usuário
  if (userLink) {
    userLink.addEventListener("click", () => {
      const destino = userId ? '../PerfilUsuario/PerfilUsuario.html' : '../Login/Login.html';
      window.location.href = destino;
    });
  }

  // 🚨 Verifica se há agendamentos próximos e exibe o popup
  if (userId) {
    fetch(`http://localhost:8080/api/agendamentos/proximos/${userId}`)
      .then(response => response.json())
      .then(agendamentos => {
        if (agendamentos.length > 0) {
          document.getElementById("popup-alert").classList.remove("hidden");
        }
      })
      .catch(error => console.error("Erro ao buscar agendamentos próximos:", error));
  }
});

// Função para logout
function logout() {
  localStorage.removeItem("userId");
  localStorage.removeItem("logado");
  localStorage.removeItem("tipoUsuario");
  alert("Você saiu com sucesso.");
  window.location.href = '';
}

// Menu hamburger
document.getElementById("hamburger").addEventListener("click", () => {
  const nav = document.getElementById("nav-links");
  nav.classList.toggle("active");
});

// Função para fechar o popup
function fecharPopup() {
  document.getElementById("popup-alert").classList.add("hidden");
}

// Função para redirecionar a pagina de avisos
function irParaAvisos() {
    window.location.href = "../Avisos/Avisos.html";
}