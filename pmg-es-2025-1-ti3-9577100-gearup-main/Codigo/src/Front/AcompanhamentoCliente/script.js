// Seleção de elementos
const dayViewBtn = document.getElementById('day-view');
const weekViewBtn = document.getElementById('week-view');
const monthViewBtn = document.getElementById('month-view');
const todayBtn = document.getElementById('today-button');
const prevBtn = document.getElementById('prev-button');
const nextBtn = document.getElementById('next-button');
const periodDisplay = document.querySelector('.period-display');

const scheduleModal = document.getElementById('schedule-modal');
const scheduleButton = document.getElementById('schedule-button');
const closeModalBtn = document.getElementById('close-modal');
const cancelButton = document.getElementById('cancel-button');
const confirmButton = document.getElementById('confirm-button');
const scheduleForm = document.getElementById('schedule-form');
const successMessage = document.getElementById('success-message');
const timeSlots = document.querySelectorAll('.time-slot');
const selectedTimeInput = document.getElementById('selected-time');
const scheduleDateInput = document.getElementById('schedule-date');

let currentDate = new Date();
let viewMode = 'month';

function getIdCliente() {
  const id = localStorage.getItem('userId');
  console.log('[INFO] ID do cliente:', id);
  return id;
}

function limparSelecaoHorarios() {
  timeSlots.forEach(slot => slot.classList.remove('selected'));
}

function renderCalendar() {
  console.log('[INFO] Renderizando calendário...');
  const calendarRows = document.querySelectorAll('.calendar-row');

  calendarRows.forEach(row => {
    const dayCells = row.querySelectorAll('.day-cell');
    dayCells.forEach(cell => {
      cell.innerHTML = '';
      cell.removeAttribute('data-dia');
      cell.removeAttribute('data-date');
    });
  });

  const firstDayOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1);
  const lastDayOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0);
  const startDay = firstDayOfMonth.getDay();
  const totalDaysInMonth = lastDayOfMonth.getDate();
  let currentDay = 1;

  for (let row = 0; row < calendarRows.length; row++) {
    const dayCells = calendarRows[row].querySelectorAll('.day-cell');

    for (let col = 0; col < dayCells.length; col++) {
      const cell = dayCells[col];

      if (row === 0 && col < startDay) {
        cell.innerHTML = '';
        cell.removeAttribute('data-date');
      } else if (currentDay <= totalDaysInMonth) {
        cell.innerHTML = `<span>${currentDay}</span>`;
        const year = currentDate.getFullYear();
        const month = String(currentDate.getMonth() + 1).padStart(2, '0');
        const day = String(currentDay).padStart(2, '0');
        const fullDate = `${year}-${month}-${day}`;
        cell.setAttribute('data-dia', currentDay);
        cell.setAttribute('data-date', fullDate);
        currentDay++;
      } else {
        cell.innerHTML = '';
        cell.removeAttribute('data-date');
      }
    }
  }

  carregarAgendamentosCliente();
}

function carregarAgendamentosCliente() {
  const idCliente = getIdCliente();
  if (!idCliente) return;

  fetch(`http://localhost:8080/api/agendamentos/cliente/${idCliente}`)
    .then(res => res.json())
    .then(agendamentos => {
      console.log('[INFO] Agendamentos recebidos:', agendamentos);
      agendamentos.forEach(a => renderAgendamentoNoCalendario(a));
    })
    .catch(err => console.error('[ERRO] Erro ao buscar agendamentos:', err));
}

function renderAgendamentoNoCalendario(agendamento) {
  const dataCompleta = agendamento.data;
  const cell = document.querySelector(`.day-cell[data-date='${dataCompleta}']`);
  if (!cell) {
    console.warn('[WARN] Célula não encontrada para data:', dataCompleta);
    return;
  }

  const existente = [...cell.querySelectorAll('.service-card')].some(div =>
    div.textContent.includes(agendamento.horario)
  );
  if (existente) {
    console.log('[INFO] Agendamento já renderizado para', dataCompleta, agendamento.horario);
    return;
  }

  const idCard = `card-${agendamento.data}-${agendamento.horario.replace(/:/g, '-')}`;

  const div = document.createElement('div');
  div.className = 'service-card service-card-yellow';
  div.setAttribute('data-target', idCard);
  div.innerHTML = `
    <div class="service-time">${agendamento.horario}</div>
    <div class="service-title">${agendamento.tipoServico}</div>
    <div class="service-vehicle">${agendamento.modeloVeiculo}</div>
  `;

  // Ao clicar, rola até o card correspondente
  div.addEventListener('click', () => {
    const targetCard = document.getElementById(idCard);
    if (targetCard) {
      targetCard.scrollIntoView({ behavior: 'smooth', block: 'start' });
      targetCard.classList.add('highlight');
      setTimeout(() => targetCard.classList.remove('highlight'), 2000);
    }
  });

  cell.appendChild(div);
}


function carregarCarros() {
  const idCliente = getIdCliente();
  if (!idCliente) return alert('Erro: cliente não identificado.');

  fetch(`http://localhost:8080/api/carros/${idCliente}`)
    .then(response => response.json())
    .then(data => {
      console.log('[INFO] Carros encontrados:', data);
      const carSelect = document.getElementById('car-selection');
      carSelect.innerHTML = '<option value="">Selecione um carro</option>';
      data.forEach(carro => {
        const option = document.createElement('option');
        option.value = carro.id;
        option.textContent = `${carro.name} - ${carro.placa}`;
        carSelect.appendChild(option);
      });
    })
    .catch(error => {
      console.error('[ERRO] Erro ao carregar carros:', error);
      alert('Erro ao carregar os carros. Tente novamente.');
    });
}

function updateView() {
  renderCalendar();
  updatePeriodText();
}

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
    periodDisplay.textContent = currentDate.toLocaleDateString('pt-BR', monthOptions);
  }
}

function goToPrevious() {
  if (viewMode === 'day') currentDate.setDate(currentDate.getDate() - 1);
  else if (viewMode === 'week') currentDate.setDate(currentDate.getDate() - 7);
  else currentDate.setMonth(currentDate.getMonth() - 1);
  updateView();
}

function goToNext() {
  if (viewMode === 'day') currentDate.setDate(currentDate.getDate() + 1);
  else if (viewMode === 'week') currentDate.setDate(currentDate.getDate() + 7);
  else currentDate.setMonth(currentDate.getMonth() + 1);
  updateView();
}

function goToToday() {
  currentDate = new Date();
  updateView();
}

function openScheduleModal(date, time) {
  scheduleModal.classList.add('active');
  if (date) scheduleDateInput.value = date;
  if (time) selectTimeSlot(time);
  scheduleForm.reset();
  successMessage.classList.remove('active');
}

function closeScheduleModal() {
  scheduleModal.classList.remove('active');
  limparSelecaoHorarios();
  selectedTimeInput.value = '';
}

function selectTimeSlot(time) {
  limparSelecaoHorarios();
  timeSlots.forEach(slot => {
    if (slot.dataset.time === time && !slot.classList.contains('unavailable')) {
      slot.classList.add('selected');
      selectedTimeInput.value = time;
    }
  });
}

dayViewBtn.addEventListener('click', () => { viewMode = 'day'; updateView(); });
weekViewBtn.addEventListener('click', () => { viewMode = 'week'; updateView(); });
monthViewBtn.addEventListener('click', () => { viewMode = 'month'; updateView(); });

prevBtn.addEventListener('click', goToPrevious);
nextBtn.addEventListener('click', goToNext);
todayBtn.addEventListener('click', goToToday);

scheduleButton.addEventListener('click', () => {
  carregarCarros();
  openScheduleModal();
});
closeModalBtn.addEventListener('click', closeScheduleModal);
cancelButton.addEventListener('click', closeScheduleModal);
confirmButton.addEventListener('click', submitScheduleForm);

timeSlots.forEach(slot => {
  if (!slot.classList.contains('unavailable')) {
    slot.addEventListener('click', () => {
      limparSelecaoHorarios();
      slot.classList.add('selected');
      selectedTimeInput.value = slot.dataset.time;
    });
  }
});

const today = new Date();
scheduleDateInput.min = today.toISOString().split('T')[0];

function submitScheduleForm() {
  const selectedTime = selectedTimeInput.value;
  if (!selectedTime) return alert('Por favor, selecione um horário disponível.');
  if (!scheduleForm.checkValidity()) return scheduleForm.reportValidity();

  const idCliente = getIdCliente();
  if (!idCliente) return alert('Erro: cliente não identificado.');

  const selectedCarId = document.getElementById('car-selection').value;
  if (!selectedCarId) return alert('Por favor, selecione um carro.');

  // Buscar o carro selecionado para obter o modelo e placa
  fetch(`http://localhost:8080/api/carros/${idCliente}`)
    .then(response => response.json())
    .then(carros => {
      const carroSelecionado = carros.find(c => c.id == selectedCarId);
      if (!carroSelecionado) {
        alert('Carro selecionado não encontrado.');
        return;
      }

      const modelo = `${carroSelecionado.name}-${carroSelecionado.anoFabricacao}/${carroSelecionado.anoModelo}`;
      const placa = carroSelecionado.placa;

      const payload = {
        idCliente: parseInt(idCliente),
        tipoServico: document.getElementById('service-type').value,
        data: scheduleDateInput.value,
        horario: selectedTime,
        idCarro: selectedCarId,
        modeloVeiculo: modelo,
        placaVeiculo: placa,
        observacoes: document.getElementById('comments').value
      };

      console.log('[INFO] Enviando novo agendamento:', payload);

      fetch("http://localhost:8080/api/agendamentos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      })
        .then(response => {
          if (!response.ok) throw new Error("Erro ao salvar agendamento.");
          return response.json();
        })
        .then(data => {
          console.log('[INFO] Agendamento salvo com sucesso:', data);
          successMessage.classList.add('active');
          setTimeout(closeScheduleModal, 2000);
        })
        .catch(error => {
          console.error('[ERRO] Erro ao enviar agendamento:', error);
          alert("Ocorreu um erro ao agendar o serviço. Tente novamente.");
        });
    })
    .catch(error => {
      console.error('[ERRO] Erro ao buscar dados do carro:', error);
      alert("Erro ao carregar informações do veículo.");
    });
}


function carregarStatusServicos() {
  const idCliente = getIdCliente();
  if (!idCliente) return;

  fetch(`http://localhost:8080/api/agendamentos/cliente/${idCliente}`)
    .then(res => res.json())
    .then(agendamentos => {
      console.log('[INFO] Renderizando status dos serviços:', agendamentos.length);
      const container = document.querySelector(".service-status");
      const titulo = container.querySelector("h2");
      const botao = document.getElementById("schedule-button");
      container.innerHTML = "";
      container.appendChild(titulo);

      agendamentos.forEach(ag => {
        const idCard = `card-${ag.data}-${ag.horario.replace(/:/g, '-')}`;
        const card = document.createElement("div");
        card.className = "status-card";
        card.id = idCard;

        const badgeClass = getBadgeClass(ag.status);
        const progressClass = getProgressClass(ag.status);
        const progressWidth = getProgressWidth(ag.status);

        card.innerHTML = `
        <div class="status-header">
          <div>
            <div class="service-name">${ag.tipoServico}</div>
            <div class="service-date">Agendado para ${formatarData(ag.data)} às ${ag.horario}</div>
          </div>
          <div class="status-badge ${badgeClass}">${ag.status}</div>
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
        `;
        const obsDiv = document.createElement("div");
        obsDiv.className = "service-observations";
        obsDiv.innerHTML = `
          <div style="margin-top: 0.5rem;">
            <strong>Observações:</strong>
            <p>${ag.observacoes}</p>
          </div>
        `;
        card.appendChild(obsDiv);
        container.appendChild(card);
      });
    })
    .catch(err => console.error('[ERRO] Erro ao carregar status dos serviços:', err));
}

function getBadgeClass(status) {
  switch (status) {
    case "Agendado": return "status-badge-yellow";
    case "Em preparação": return "status-badge-blue";
    case "Em andamento": return "status-badge-green";
    case "Concluído": return "status-badge-gray";
    default: return "";
  }
}

function getProgressClass(status) {
  switch (status) {
    case "Agendado": return "progress-fill-yellow";
    case "Em preparação": return "progress-fill-blue";
    case "Em andamento": return "progress-fill-green";
    case "Concluído": return "progress-fill-gray";
    default: return "";
  }
}

function getProgressWidth(status) {
  switch (status) {
    case "Agendado": return 25;
    case "Em preparação": return 50;
    case "Em andamento": return 75;
    case "Concluído": return 100;
    default: return 0;
  }
}

function formatarData(dataISO) {
  const [ano, mes, dia] = dataISO.split("-");
  return `${dia}/${mes}/${ano}`;
}


updateView();
carregarStatusServicos();