document.addEventListener("DOMContentLoaded", () => {
  const selectMes = document.getElementById("mes-select");
  const btnGerar = document.getElementById("btn-gerar");
  const chartCanvas = document.getElementById("relatorio-chart");
  let chart = null;

  btnGerar.addEventListener("click", () => {
    
    const mesAno = selectMes.value.trim(); // ex: "08/2025"
    if (!mesAno.match(/^\d{2}\/\d{4}$/)) {
      alert("Digite o mês no formato MM/AAAA");
      return;
    }

    const [mes, ano] = mesAno.split("/").map(Number);

    fetch(`http://localhost:8080/api/relatorios/gerar?ano=${ano}&mes=${mes}`, {
      method: "POST"
    })
      .then(res => res.text())
      .then(msg => {
        alert(msg);
        carregarRelatorio(mesAno);
      })
      .catch(err => {
        console.error("Erro ao gerar relatório:", err);
      });
  });

  function carregarRelatorio(mesAno) {
    fetch(`http://localhost:8080/api/relatorios/por-mes?mesAno=${mesAno}`)
      .then(res => res.json())
      .then(dados => {
        const labels = dados.map(d => d.status);
        const values = dados.map(d => d.quantidade);

        if (chart !== null) {
          chart.destroy();
        }

        chart = new Chart(chartCanvas, {
          type: "bar",
          data: {
            labels: labels,
            datasets: [{
              label: `Agendamentos - ${mesAno}`,
              data: values,
              backgroundColor: "rgba(30, 41, 59, 0.5)"
            }]
          },
          options: {
            responsive: true,
            scales: {
              y: {
                beginAtZero: true
              }
            }
          }
        });
      })
      .catch(err => {
        console.error("Erro ao carregar relatório:", err);
      });
  }
  const meses = gerarMesesRecentes(12);
  meses.forEach(mesAno => {
    const option = document.createElement("option");
    option.value = mesAno;
    option.textContent = mesAno;
    selectMes.appendChild(option);
  });

  selectMes.addEventListener("change", () => {
    const mesSelecionado = selectMes.value;
    if (mesSelecionado) carregarRelatorio(mesSelecionado);
  });

  function gerarMesesRecentes(qtd) {
    const meses = [];
    const hoje = new Date();

    for (let i = 0; i < qtd; i++) {
      const data = new Date(hoje.getFullYear(), hoje.getMonth() - i, 1);
      const mesAno = `${String(data.getMonth() + 1).padStart(2, '0')}/${data.getFullYear()}`;
      meses.push(mesAno);
    }
    return meses;
  }
});