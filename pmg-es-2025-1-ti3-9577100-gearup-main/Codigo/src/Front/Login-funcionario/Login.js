document.addEventListener("DOMContentLoaded", () => {
    const loginForm = document.getElementById("loginForm");

    if (!loginForm) return;

    loginForm.addEventListener("submit", async (event) => {
        event.preventDefault();

        const email = document.getElementById("email").value.trim();
        const senha = document.getElementById("senha").value.trim();

        if (!email || !senha) {
            alert("Por favor, preencha todos os campos.");
            return;
        }

        try {
            const response = await fetch("http://localhost:8080/api/usuarios/login-funcionario", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email, senha })
            });

            if (!response.ok) {
                const erro = await response.text();
                alert("Erro ao fazer login: " + erro);
                return;
            }

            const data = await response.json();

            localStorage.setItem("userId", data.id);
            localStorage.setItem("logado", "true");
            localStorage.setItem("tipoUsuario", "funcionario"); // fixo para esse login

            alert("Login realizado com sucesso!");
            window.location.href = "../Estoque-Pecas/index.html";

        } catch (error) {
            alert("Erro ao tentar fazer login. Verifique a conexão.");
            console.error(error);
        }
    });
});
