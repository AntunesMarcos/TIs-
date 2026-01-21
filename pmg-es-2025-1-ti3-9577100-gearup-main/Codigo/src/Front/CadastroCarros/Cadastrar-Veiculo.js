document.addEventListener("DOMContentLoaded", () => {
  const formContainer = document.getElementById("form-container");
  const btnAdicionar = document.getElementById("btn-adicionar");
  const veiculoForm = document.getElementById("veiculo-form");
  const carrosContainer = document.getElementById("carros-container");
  const erroPlaca = document.getElementById("erro-placa");

  const userId = localStorage.getItem("userId");
  const API_URL = `http://localhost:8080/api/carros`;

  async function carregarVeiculos() {
    try {
      const response = await fetch(`${API_URL}/${userId}`);
      const veiculos = await response.json();
      renderVeiculos(veiculos);
    } catch (error) {
      console.error("Erro ao carregar veículos:", error);
    }
  }

  async function excluirVeiculo(placa) {
    if (!confirm("Tem certeza que deseja excluir este veículo?")) return;

    try {
      const response = await fetch(`${API_URL}/${placa}`, {
        method: "DELETE",
      });

      if (!response.ok) throw new Error("Erro ao excluir veículo");

      carregarVeiculos();
    } catch (error) {
      console.error(error);
    }
  }

  function renderVeiculos(veiculos) {
    carrosContainer.innerHTML = "";
    veiculos.forEach((veiculo) => {
      const card = document.createElement("div");
      card.className = "carro-card";

      const img = document.createElement("div");
      img.className = "carro-img";

      if (veiculo.foto) {
        const image = document.createElement("img");
        image.src = `data:image/jpeg;base64,${veiculo.foto}`;
        image.alt = "Foto do veículo";
        image.style.width = "100%";
        image.style.height = "100%";
        image.style.borderRadius = "8px";
        image.style.objectFit = "cover";
        img.innerHTML = "";
        img.appendChild(image);
      } else {
        img.textContent = "Imagem";
      }

      const info = document.createElement("div");
      info.className = "carro-info";
      info.innerHTML = `
        <div><strong>Modelo:</strong> ${veiculo.name}</div>
        <div><strong>Placa:</strong> ${veiculo.placa}</div>
        <div><strong>Ano Mod.:</strong> ${veiculo.anoModelo}</div>
        <div><strong>Ano Fab.:</strong> ${veiculo.anoFabricacao}</div>
        <div><strong>Cor:</strong> ${veiculo.cor}</div>
      `;

      const btnExcluir = document.createElement("button");
      btnExcluir.className = "btn btn-danger";
      btnExcluir.textContent = "Excluir";
      btnExcluir.style.marginTop = "10px";
      btnExcluir.addEventListener("click", () => excluirVeiculo(veiculo.placa));

      card.appendChild(img);
      card.appendChild(info);
      card.appendChild(btnExcluir);
      carrosContainer.appendChild(card);
    });
  }

  btnAdicionar.addEventListener("click", () => {
    formContainer.style.display =
      formContainer.style.display === "none" ? "block" : "none";
  });

  veiculoForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const modelo = document.getElementById("modelo").value;
    const anoModelo = document.getElementById("anoModelo").value;
    const anoFabricacao = document.getElementById("anoFabricacao").value;
    const placa = document.getElementById("placa").value;
    const cor = document.getElementById("cor").value;
    const fotoInput = document.getElementById("foto");

    const novoVeiculo = {
      name: modelo,
      anoModelo,
      anoFabricacao,
      placa,
      cor,
      cliente: {
        id: userId  
      }
    };

    const file = fotoInput.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = async function (event) {
        novoVeiculo.foto = event.target.result.split(",")[1];
        await salvarVeiculo(novoVeiculo);
      };
      reader.readAsDataURL(file);
    } else {
      await salvarVeiculo(novoVeiculo);
    }
  });

  async function salvarVeiculo(veiculo) {
    try {
      const response = await fetch(API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(veiculo),
      });

      if (!response.ok) throw new Error("Erro ao salvar veículo");

      veiculoForm.reset();
      formContainer.style.display = "none";
      carregarVeiculos();
    } catch (error) {
      console.error(error);
    }
  }

  carregarVeiculos();
});
