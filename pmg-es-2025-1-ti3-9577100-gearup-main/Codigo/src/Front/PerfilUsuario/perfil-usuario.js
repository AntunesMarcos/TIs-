document.addEventListener("DOMContentLoaded", () => {
  const userId = localStorage.getItem("userId");
  const nomeEl = document.getElementById("nome-usuario");
  const emailEl = document.getElementById("email-usuario");
  const celularEl = document.getElementById("celular-usuario");
  const editarBtn = document.getElementById("editar-perfil");
  const salvarBtn = document.getElementById("salvar-perfil");
  const carrosBtn = document.getElementById("carros");
  const mostrarUploadBtn = document.getElementById("mostrar-upload");
  const uploadArea = document.getElementById("upload-area");

  mostrarUploadBtn.addEventListener("click", () => {
    uploadArea.classList.toggle("hidden");
  });

  let isEditing = false;

  if (!userId) {
    alert("Usuário não logado.");
    return;
  }

  fetch(`http://localhost:8080/api/usuarios/${userId}`)
    .then(response => {
      if (!response.ok) throw new Error("Erro ao buscar os dados do usuário");
      return response.json();
    })
    .then(usuario => {
      nomeEl.textContent = usuario.nome;
      emailEl.textContent = usuario.email;
      celularEl.textContent = usuario.celular;
    })
    .catch(error => {
      console.error(error);
      alert("Não foi possível carregar os dados do perfil.");
    });

  const fotoPerfil = document.getElementById("foto-perfil");
  if (fotoPerfil) {
    fotoPerfil.src = `http://localhost:8080/api/usuarios/${userId}/foto`;
    fotoPerfil.onerror = () => {
      fotoPerfil.src = "default-user.png";
    };
  }

  const fotoForm = document.getElementById("foto-form");
  if (fotoForm) {
    fotoForm.addEventListener("submit", function (e) {
      e.preventDefault();
      const fotoInput = document.getElementById("foto");
      if (!fotoInput.files[0]) return alert("Selecione uma foto primeiro.");

      const formData = new FormData();
      formData.append("foto", fotoInput.files[0]);

      fetch(`http://localhost:8080/api/usuarios/${userId}/foto`, {
        method: "POST",
        body: formData
      })
        .then(res => {
          if (!res.ok) throw new Error("Erro ao enviar foto.");
          alert("Foto enviada com sucesso!");
          window.location.reload();
        })
        .catch(err => console.error("Erro:", err));
    });
  }

  editarBtn.addEventListener("click", () => {
    if (!isEditing) {
      nomeEl.innerHTML = `<input type="text" id="edit-nome" value="${nomeEl.textContent}" />`;
      emailEl.innerHTML = `<input type="email" id="edit-email" value="${emailEl.textContent}" />`;
      celularEl.innerHTML = `<input type="tel" id="edit-celular" value="${celularEl.textContent}" />`;

      editarBtn.classList.add("hidden");
      salvarBtn.classList.remove("hidden");
      isEditing = true;
    }
  });

  salvarBtn.addEventListener("click", () => {
    const updatedData = {
      nome: document.getElementById("edit-nome").value,
      email: document.getElementById("edit-email").value,
      celular: document.getElementById("edit-celular").value
    };

    fetch(`http://localhost:8080/api/usuarios/${userId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(updatedData)
    })
      .then(res => {
        if (!res.ok) throw new Error("Erro ao atualizar perfil.");
        return res.json();
      })
      .then(usuario => {
        nomeEl.textContent = usuario.nome;
        emailEl.textContent = usuario.email;
        celularEl.textContent = usuario.celular;

        salvarBtn.classList.add("hidden");
        editarBtn.classList.remove("hidden");
        isEditing = false;
      })
      .catch(err => {
        console.error(err);
        alert("Erro ao salvar alterações.");
      });
  });

  carrosBtn.addEventListener("click", () => {
    window.location.href = "cadastrar-veiculo.html";
  });

  document.getElementById("sair").addEventListener("click", () => {
    localStorage.removeItem("userId");
    window.location.href = "login.html";
  });
});
