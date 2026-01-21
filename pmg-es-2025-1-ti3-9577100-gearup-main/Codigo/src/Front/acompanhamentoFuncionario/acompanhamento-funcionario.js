const userId = localStorage.getItem("userId");
const tipoUsuario = localStorage.getItem("tipoUsuario");

if (tipoUsuario !== "funcionario") {
  alert("Acesso não autorizado.");
  window.location.href = "login.html";
}

// Seleção de elementos
const dayViewBtn = document.getElementById('day-view');
const weekViewBtn = document.getElementById('week-view');
const monthViewBtn = document.getElementById('month-view');
const todayBtn = document.getElementById('today-button');
const prevBtn = document.getElementById('prev-button');
const nextBtn = document.getElementById('next-button');
const periodDisplay = document.querySelector('.period-display');
const botaoMostrar = document.getElementById("mostrar-formulario");
const formulario = document.getElementById("form-agendamento");

// Configuração inicial da data e do tipo de View
let currentDate = new Date();
let viewMode = 'month'; 

// para renderizar o calendario e os status
renderStatusServicos();
renderCalendar();

// Define o botão como ativo para view selecionada
function setActiveButton(mode) {
  const buttons = document.querySelectorAll('.view-toggle button');
  buttons.forEach(btn => btn.classList.remove('active'));

  if (mode === 'week') {
    weekViewBtn.classList.add('active');
  } else if (mode === 'month') {
    monthViewBtn.classList.add('active');
  }
}

// Define a View para semana
weekViewBtn.addEventListener('click', () => {
  viewMode = 'week';
  setActiveButton('week');
  renderCalendar();
});

// Define a view para mes
monthViewBtn.addEventListener('click', () => {
  viewMode = 'month';
  setActiveButton('month');
  renderCalendar();
});

// Função para renderizar o calendário
function renderCalendar() {
  const calendarBody = document.getElementById('calendar-body');
  calendarBody.innerHTML = '';

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  if (viewMode === 'week') {
    const startOfWeek = new Date(currentDate);
    startOfWeek.setDate(currentDate.getDate() - currentDate.getDay());//achar e setar o domingo

    const row = document.createElement('div');
    row.className = 'calendar-row';

    for (let i = 0; i < 7; i++) {
      const date = new Date(startOfWeek);
      date.setDate(startOfWeek.getDate() + i);

      const cell = document.createElement('div');
      cell.className = 'day-cell';
      cell.setAttribute('data-date', date.toISOString().split('T')[0]);
      cell.innerHTML = `<span>${date.getDate()}</span>`;

      row.appendChild(cell);
    }

    calendarBody.appendChild(row);
  }

  else if (viewMode === 'month') {
    const firstDayOfMonth = new Date(year, month, 1);
    const lastDayOfMonth = new Date(year, month + 1, 0);
    const totalDaysInMonth = lastDayOfMonth.getDate();
    const startDay = firstDayOfMonth.getDay();

    let currentDay = 1;
    for (let week = 0; week < 6; week++) {
      const row = document.createElement('div');
      row.className = 'calendar-row';

      for (let day = 0; day < 7; day++) {
        const cell = document.createElement('div');
        cell.className = 'day-cell';

        const cellIndex = week * 7 + day;
        if (cellIndex >= startDay && currentDay <= totalDaysInMonth) {
          const date = new Date(year, month, currentDay);
          cell.innerHTML = `<span>${currentDay}</span>`;
          cell.setAttribute('data-date', date.toISOString().split('T')[0]);
          currentDay++;
        }

        row.appendChild(cell);
      }

      calendarBody.appendChild(row);
    }
  }

  updatePeriodText();
  carregarAgendamentosFuncionario();
}

// Atualiza o texto do período exibido
function updatePeriodText() {
  const options = { day: 'numeric', month: 'short', year: 'numeric' };
  const monthOptions = { month: 'long', year: 'numeric' };

  if (viewMode === 'day') {
    periodDisplay.textContent = currentDate.toLocaleDateString('pt-BR', options);
  } else if (viewMode === 'week') {
    const startDate = new Date(currentDate);
    const endDate = new Date(currentDate);
    endDate.setDate(startDate.getDate() + 6);

    const startDay = startDate.getDate();
    const endDay = endDate.getDate();

    const month = new Intl.DateTimeFormat('pt-BR', { month: 'short' }).format(startDate);
    const year = startDate.getFullYear();

    periodDisplay.textContent = `${startDay} – ${endDay} de ${month} de ${year}`;
  } else {
    // Modo mês
    periodDisplay.textContent = currentDate.toLocaleDateString('pt-BR', monthOptions);
  }
}

// Função para ir pro mês anterior
function goToPrevious() {
  if (viewMode === 'day') {
    currentDate.setDate(currentDate.getDate() - 1);
  } else if (viewMode === 'week') {
    currentDate.setDate(currentDate.getDate() - 7);
  } else {
    currentDate.setMonth(currentDate.getMonth() - 1);
  }
  renderCalendar();
}

// Função para ir pro próximo mês
function goToNext() {
  if (viewMode === 'day') {
    currentDate.setDate(currentDate.getDate() + 1);
  } else if (viewMode === 'week') {
    currentDate.setDate(currentDate.getDate() + 7);
  } else {
    currentDate.setMonth(currentDate.getMonth() + 1);
  }
  renderCalendar();
}

// Função para navegar para o dia de hoje
function goToToday() {
  currentDate = new Date();
  renderCalendar();
}

// Função para carregar os agendamentos do funcionário
function carregarAgendamentosFuncionario() {
  fetch("http://localhost:8080/api/agendamentos/todos")
    .then(response => response.json())
    .then(agendamentos => {
      console.log("Agendamentos recebidos:", agendamentos); 
      console.log("Total de agendamentos:", agendamentos.length);
      agendamentos.forEach(agendamento => {
        renderAgendamentoNoCalendario(agendamento);
      });
    })
    .catch(error => {
      console.error("Erro ao carregar agendamentos:", error);
    });
}

// Função para renderizar agendamentos no calendário
function renderAgendamentoNoCalendario(agendamento) {
  const dataCompleta = agendamento.horario?.split("T")[0]; // corrigido
  const cell = document.querySelector(`.day-cell[data-date='${dataCompleta}']`);

  if (cell) {
    const jaExiste = cell.querySelector(`[data-agendamento-id="${agendamento.id}"]`);
    if (jaExiste) return;

    const idCard = `card-${agendamento.id}`;

    const div = document.createElement('div');
    div.className = 'service-card service-card-yellow';
    div.setAttribute('data-agendamento-id', agendamento.id);
    div.setAttribute('data-target', idCard);

    div.addEventListener('click', () => {
      const targetCard = document.getElementById(idCard);
      if (targetCard) {
        targetCard.scrollIntoView({ behavior: 'smooth', block: 'start' });
        targetCard.classList.add('highlight');
        setTimeout(() => targetCard.classList.remove('highlight'), 2000);
      }
    });

    div.innerHTML = `
      <div class="service-time">${formatarData(agendamento.horario)}</div>
      <div class="service-title">${agendamento.tipoServico}</div>
      <div class="service-vehicle">Veículo: ${agendamento.modeloVeiculo}</div>
      <div class="service-placa">Placa: ${agendamento.placaVeiculo}</div>
    `;

    cell.appendChild(div);
  }
}


prevBtn.addEventListener('click', goToPrevious);
nextBtn.addEventListener('click', goToNext);
todayBtn.addEventListener('click', goToToday);

// Função para enviar a observação
function enviarObservacao(agendamentoId) {
  const campo = document.getElementById(`observacao-${agendamentoId}`);
  if (!campo) {
    console.error(`Campo de observação não encontrado para o ID: observacao-${agendamentoId}`);
    return;
  }

  const observacao = campo.value;
  console.log("Observação digitada:", observacao);

  if (!observacao.trim()) {
    alert("Por favor, insira uma observação.");
    return;
  }

  // Enviar a observação para o backend
  fetch(`http://localhost:8080/api/agendamentos/${agendamentoId}/observacoes`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ observacoes: observacao })  
  })
  .then(response => {
    if (!response.ok) {
      throw new Error('Falha ao atualizar a observação');
    }
    return response.json();
  })
  .then(agendamentoAtualizado => {
    console.log('Observação atualizada:', agendamentoAtualizado);
    alert('Observação atualizada com sucesso!');
  })
  .catch(error => {
    console.error('Erro:', error);
    alert('Erro ao atualizar a observação');
  });
}

// Função para mapear o status e definir a classe para o badge
function getBadgeClass(status) {
  switch (status) {
    case "Agendado": return "status-badge-yellow";
    case "Em preparação": return "status-badge-blue";
    case "Em andamento": return "status-badge-green";
    case "Concluído": return "status-badge-gray";
    case "Cancelado": return "status-badge-red";

    default: return "";
  }
}

// Função para mapear o status e definir a classe da barra de progresso
function getProgressClass(status) {
  switch (status) {
    case "Agendado": return "progress-fill-yellow";
    case "Em preparação": return "progress-fill-blue";
    case "Em andamento": return "progress-fill-green";
    case "Concluído": return "progress-fill-gray";
    case "Cancelado": return "progress-fill-red";
    default: return "";
  }
}

// Função para calcular o progresso com base no status
function getProgressWidth(status) {
  switch (status) {
    case "Agendado": return 25;
    case "Em preparação": return 50;
    case "Em andamento": return 75;
    case "Concluído": return 100;
    case "Cancelado": return 100;

    default: return 0;
  }
}

// Função para formatar a data para DD/MM/YYYY
function formatarData(horario) {
  if (!horario || !horario.includes("T")) {
    console.warn("Horário inválido:", horario);
    return "Data inválida";
  }

  const [data, hora] = horario.split("T");
  const [ano, mes, dia] = data.split("-");

  return `${dia}/${mes}/${ano} às ${hora.substring(0, 5)}`;
}




// Função para renderizar os status dos serviços no final da pagina
function renderStatusServicos() {
  const statusContainer = document.querySelector(".service-status");
  statusContainer.innerHTML = '';

  fetch('http://localhost:8080/api/agendamentos/todos')
    .then(res => res.json())
    .then(agendamentos => {
      agendamentos.forEach(agendamento => {
const idCard = `card-${agendamento.id}`;
        const card = document.createElement('div');
        card.className = 'status-card';
        card.id = idCard;

        const statusBadgeClass = getBadgeClass(agendamento.status);
        const progressClass = getProgressClass(agendamento.status);
        const progressWidth = getProgressWidth(agendamento.status);

        card.innerHTML = `
          <div class="status-header">
            <div>
              <div class="service-name">${agendamento.tipoServico}</div>
              <div class="service-date">Agendado para ${formatarData(agendamento.horario)}</div>
              <div class="service-info">Cliente: ${agendamento.nomeCliente}</div>
              <div class="service-info">Telefone: ${agendamento.telefoneCliente}</div>
              <div class="service-info">Placa: ${agendamento.placaVeiculo}</div>

              </div>
            <div class="status-badge ${statusBadgeClass}">${agendamento.status}</div>
          </div>
          <div class="progress-container">
            <div class="progress-bar">
              <div class="progress-fill ${progressClass}" style="width: ${progressWidth}%"></div>
            </div>
            <div class="progress-steps">
              <span>Agendado</span><span>Em preparação</span>
              <span>Em andamento</span><span>Concluído</span>
            </div>
          </div>

          <div class="observacoes-anteriores">
            <strong>Observações anteriores:</strong>
            <p id="obs-anteriores-${agendamento.id}">
              ${agendamento.observacoes ? agendamento.observacoes : 'Nenhuma observação registrada.'}
            </p>
          </div>

          <textarea id="observacao-${agendamento.id}" placeholder="Adicione uma observação..."></textarea>
          <button class="btn-observacao" data-id="${agendamento.id}">Enviar Observação</button>

          <select id="status-select-${agendamento.id}">
            <option value="Agendado" ${agendamento.status === 'Agendado' ? 'selected' : ''}>Agendado</option>
            <option value="Em preparação" ${agendamento.status === 'Em preparação' ? 'selected' : ''}>Em preparação</option>
            <option value="Em andamento" ${agendamento.status === 'Em andamento' ? 'selected' : ''}>Em andamento</option>
            <option value="Concluído" ${agendamento.status === 'Concluído' ? 'selected' : ''}>Concluído</option>
            <option value="Cancelado" ${agendamento.status === 'Cancelado' ? 'selected' : ''}>Cancelado</option>
          </select>
          <button onclick="alterarStatus(${agendamento.id}, document.getElementById('status-select-${agendamento.id}').value)">Mudar Status</button>
        `;

        statusContainer.appendChild(card);

        const botaoObservacao = card.querySelector(".btn-observacao");
        botaoObservacao.addEventListener("click", () => {
          const id = botaoObservacao.getAttribute("data-id");
          enviarObservacao(id);
        });

        carregarObservacoes(agendamento.id);
      });
    })
    .catch(err => {
      console.error("Erro ao carregar status dos serviços:", err);
    });
}


// Função para alterar o status de um agendamento
function alterarStatus(id) {
  const novoStatus = document.getElementById(`status-select-${id}`).value;

  console.log("Status enviado:", novoStatus); 

  fetch(`http://localhost:8080/api/agendamentos/${id}/status`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ status: novoStatus }) // ✅ Correto
  })
  .then(response => {
    if (!response.ok) throw new Error('Erro ao atualizar status');
    return response.json();
  })
  .then(agendamentoAtualizado => {
    alert("Status atualizado com sucesso!");
    renderStatusServicos(); 
  })
  .catch(error => {
    console.error("Erro ao atualizar status:", error);
    alert("Erro ao atualizar o status");
  });
}

// Função para carregar as observações ja salvas no Banco de Dados
function carregarObservacoes(agendamentoId) {
  fetch(`http://localhost:8080/api/agendamentos/${agendamentoId}/observacoes`)
    .then(res => res.text())
    .then(texto => {
      const observacoesEl = document.getElementById(`obs-anteriores-${agendamentoId}`);
      if (observacoesEl) {
        observacoesEl.innerText = texto || "Nenhuma observação registrada.";
      }
    })
    .catch(err => {
      console.error("Erro ao carregar observações:", err);
    });
}
//---------------------------------------------------------------------------------------------------
//Desocultar o formulario
document.addEventListener("DOMContentLoaded", function () {
  const botaoMostrar = document.getElementById("mostrar-formulario");
  const formulario = document.getElementById("form-agendamento");
  const horarioBotoes = document.querySelectorAll(".horario-btn");
  const inputHora = document.getElementById("hora");
  const modal = document.getElementById("form-modal");
  const botaoFechar = document.getElementById("fechar-formulario");

  document.getElementById("data").addEventListener("change", verificarHorariosDisponiveis);

  botaoMostrar.addEventListener("click", () => {
    modal.style.display = "flex";
  });

  horarioBotoes.forEach(btn => {
    btn.addEventListener("click", () => {
      if (btn.disabled) return;

      horarioBotoes.forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      inputHora.value = btn.dataset.hora;
    });
  });
});



    // Enviar dados do formulário
formulario.addEventListener("submit", function (e) {
  e.preventDefault();

  const tipoServico = document.getElementById("tipoServico").value;
  const placa = document.getElementById("placa").value;
  const modelo = document.getElementById("modelo").value;
  const ano = document.getElementById("ano").value;
  const nomeCliente = document.getElementById("nomeCliente").value;
  const telefoneCliente = document.getElementById("telefoneCliente").value;
  const data = document.getElementById("data").value;
  const hora = document.getElementById("hora").value;

  if (!data || !hora) {
    alert("Preencha a data e o horário corretamente.");
    return;
  }

  const horario = `${data}T${hora}`;

  const agendamento = {
    tipoServico,
    placaVeiculo: placa,
    modeloVeiculo: modelo,
    ano,
    nomeCliente,
    telefoneCliente,
    horario
  };

  fetch("http://localhost:8080/api/agendamentos/agendamentoFuncionario", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(agendamento)
  })
    .then(response => {
      if (response.ok) {
        alert("Agendamento cadastrado com sucesso!");
        formulario.reset();
        formulario.style.display = "none";
        document.getElementById("mostrar-formulario").textContent = "Cadastrar Novo Agendamento";
        location.reload();
      } else {
        alert("Erro ao cadastrar agendamento.");
      }
    })
    .catch(error => {
      console.error("Erro:", error);
      alert("Erro ao conectar com o servidor.");
    });
});


  //fechar formulario
  const botaoFechar = document.getElementById("fechar-formulario");
  const modal = document.getElementById("form-modal");
  botaoFechar.addEventListener("click", () => {
    modal.style.display = "none";
    botaoMostrar.textContent = "Cadastrar Novo Agendamento";
  });

 function verificarHorariosDisponiveis() {
  fetch("http://localhost:8080/api/agendamentos/todos")
    .then(res => res.json())
    .then(agendamentos => {
      const contagemHorarios = {};

      agendamentos.forEach(a => {
        const chave = a.horario;
        contagemHorarios[chave] = (contagemHorarios[chave] || 0) + 1;
      });

      const dataSelecionada = document.getElementById("data").value;
      const botoesHorarios = document.querySelectorAll(".horario-btn");

      botoesHorarios.forEach(botao => {
        const hora = botao.dataset.hora;
        const chaveCompleta = `${dataSelecionada}T${hora}:00`;

        const ocupados = contagemHorarios[chaveCompleta] || 0;
        botao.disabled = ocupados >= 2;
      });

      // Se todos os horários estiverem ocupados, limpa o input e avisa
      const todosDesabilitados = [...botoesHorarios].every(botao => botao.disabled);
      if (todosDesabilitados) {
        document.getElementById("hora").value = "";
        alert("Todos os horários desta data estão ocupados. Por favor, selecione outro dia.");
      }
    })
    .catch(err => {
      console.error("Erro ao verificar horários disponíveis:", err);
    });
}
function toggleMenu() {
  const nav = document.getElementById("nav-links");
  nav.classList.toggle("show");
}

function renderMobileCalendar(events) {
  const container = document.getElementById("calendar-mobile");
  container.innerHTML = "";

  events.forEach(event => {
    const div = document.createElement("div");
    div.classList.add("calendar-mobile-event");

    div.innerHTML = `
      <h4>${event.data} às ${event.horario}</h4>
      <p><strong>${event.tipoServico}</strong></p>
      <p>Veículo: ${event.modeloVeiculo}</p>
      <p>Placa: ${event.placa}</p>
    `;

    container.appendChild(div);
  });
}

if (window.innerWidth <= 768) {
  renderMobileCalendar(eventos);
}

