document.getElementById("registerForm").addEventListener("submit", async function(event) {
    event.preventDefault();

    const nome = document.getElementById("nome").value;
    const celular = document.getElementById("celular").value;
    const email = document.getElementById("email").value;
    const confirmEmail = document.getElementById("confirmEmail").value;
    const senha = document.getElementById("senha").value;
    const confirmSenha = document.getElementById("confirmSenha").value;

    if (email !== confirmEmail) {
        alert("Os e-mails não coincidem.");
        return;
    }

    if (senha !== confirmSenha) {
        alert("As senhas não coincidem.");
        return;
    }

    const usuario = { nome, celular, email, senha };

    try {
        const response = await fetch("http://localhost:8080/api/usuarios/registrar-funcionario", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(usuario),
        });

        const result = await response.text();
        alert(result);

        if (response.ok) {
            window.location.href = "../homePage/homepage.html"; 
        }

    } catch (error) {
        alert("Erro ao registrar usuário");
    }
});
