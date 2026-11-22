
// Erick Kitamura

// Cria uma constante que pego os IDs do index.html
const formulario = document.querySelector("#formLogin");
const email = document.querySelector("#email");
const senha = document.querySelector("#senha");
const erroEmail = document.querySelector("#erroEmail");
const erroSenha = document.querySelector("#erroSenha");

// Verifica quando o formulário é enviado
formulario.addEventListener("submit", function(event) {

    // Impede que a página seja atualizada ao enviar o formulário
    event.preventDefault();

    // Limpa as mensagens de erro anteriores
    erroEmail.innerText = "";
    erroSenha.innerText = "";

    // Remove a classe "is-invalid" do Bootstrap, retirando a borda vermelha dos campos que estavam marcados
    email.classList.remove("is-invalid");
    senha.classList.remove("is-invalid");

    // Verifica se o e-mail está vazio
    if (email.value.trim() === "") {
        erroEmail.innerText = "O e-mail é obrigatório.";
        email.classList.add("is-invalid");

    // Verifica se o formato do e-mail está incorreto
    } else if (email.validity.typeMismatch) {
        erroEmail.innerText = "Informe um e-mail válido.";
        email.classList.add("is-invalid");
    }

    // Verifica se a senha está vazia
    if (senha.value === "") {
        erroSenha.innerText = "A senha é obrigatória.";
        senha.classList.add("is-invalid");

    // Verifica se a senha possui menos de 8 caracteres
    } else if (senha.value.length < 8) {
        erroSenha.innerText = "A senha está incorreta. Ela deve ter pelo menos 8 caracteres.";
        senha.classList.add("is-invalid");
    }

    // Verifica se não existem mensagens de erro
    if (erroEmail.innerText === "" && erroSenha.innerText === "") {
        alert("Login realizado com sucesso!");
        formulario.reset();
    }
});

// Envia e-mail e senha para a API e, se der certo, salva o usuário e vai para o dashboard
async function fazerLogin(email, senha) {
    try {
        const resposta = await fetch(`${API_URL}/login`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email, senha })
        });

        const dados = await resposta.json();

        if (!resposta.ok) {
            mostrarErro(campoSenha, erroSenha, dados.mensagem);
            return;
        }

        // Salva o usuário logado para as outras telas saberem quem é e qual o cargo
        localStorage.setItem("usuario", dados.id_utilizador);

        window.location.href = "dashboard.html";
    } catch (erro) {
        mostrarErro(campoSenha, erroSenha, "Não foi possível conectar ao servidor. Verifique se a API está rodando.");
    }
}
