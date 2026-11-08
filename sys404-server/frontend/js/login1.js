// Erick Kitamura

const API_URL = "http://localhost:3000";

const formulario = document.querySelector("#formLogin");
const campoEmail = document.querySelector("#email");
const campoSenha = document.querySelector("#senha");

const erroEmail = document.querySelector("#erroEmail");
const erroSenha = document.querySelector("#erroSenha");

function mostrarErro(campo, elementoErro, mensagem) {
    campo.classList.add("is-invalid");
    elementoErro.innerText = mensagem;
}

function limparErros() {
    campoEmail.classList.remove("is-invalid");
    campoSenha.classList.remove("is-invalid");
    erroEmail.innerText = "";
    erroSenha.innerText = "";
}

formulario.addEventListener("submit", function (event) {
    event.preventDefault();

    limparErros();

    const email = campoEmail.value.trim();
    const senha = campoSenha.value;

    let formValido = true;

    if (email === "") {
        mostrarErro(campoEmail, erroEmail, "O e-mail é obrigatório.");
        formValido = false;
    } else if (campoEmail.validity.typeMismatch) {
        mostrarErro(campoEmail, erroEmail, "Informe um e-mail válido.");
        formValido = false;
    }

    if (senha === "") {
        mostrarErro(campoSenha, erroSenha, "A senha é obrigatória.");
        formValido = false;
    } else if (senha.length < 8) {
        mostrarErro(campoSenha, erroSenha, "A senha deve ter pelo menos 8 caracteres.");
        formValido = false;
    }

    if (formValido) {
        fazerLogin(email, senha);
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
