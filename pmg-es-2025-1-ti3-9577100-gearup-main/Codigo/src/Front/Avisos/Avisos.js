function toggleMenu() {
  const nav = document.getElementById("nav-links");
  nav.classList.toggle("show");
}

document.addEventListener("DOMContentLoaded", () => {
  const userId = localStorage.getItem("userId");
  const container = document.getElementById("avisos-container");

  if (!userId) {
    container.innerHTML = "<p>Você precisa estar logado para visualizar os avisos.</p>";
    return;
  }

  fetch(`http://localhost:8080/api/agendamentos/proximos/${userId}`)
    .then(response => {
      if (!response.ok) {
        throw new Error("Erro ao buscar dados");
      }
      return response.json();
    })
    .then(agendamentos => {
      if (agendamentos.length === 0) {
        container.innerHTML = "<p>Você não possui avisos no momento.</p>";
        return;
      }

      agendamentos.forEach(agendamento => {
        const data = new Date(agendamento.data);
        const dia = String(data.getDate()).padStart(2, '0');
        const mes = String(data.getMonth() + 1).padStart(2, '0');
        const ano = data.getFullYear();

        const horario = agendamento.horario?.substring(0, 5) || "00:00";

        const avisoHTML = `
          <div class="status-card">
            <div class="status-header">
              <span class="service-name">Agendamento Próximo</span>
              <span class="status-badge status-badge-yellow">Em até 2 dias</span>
            </div>
            <p>Você possui um serviço agendado para <strong>${dia}/${mes}/${ano}</strong>, às <strong>${horario}</strong>.</p>
          </div>
        `;
        container.insertAdjacentHTML("beforeend", avisoHTML);
      });
    })
    .catch(err => {
      container.innerHTML = "<p>Erro ao carregar os avisos. Tente novamente mais tarde.</p>";
      console.error(err);
    });
});
