// Erick Kitamura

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
        alert("Login realizado com sucesso!");
        formulario.reset();
    }
});
