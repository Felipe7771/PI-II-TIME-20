
// Erick Kitamura

// Identifica os elementos do formulário.
const formulario = document.querySelector("#formLogin");
const campoEmail = document.querySelector("#email");
const campoSenha = document.querySelector("#senha");

const erroEmail = document.querySelector("#erroEmail");
const erroSenha = document.querySelector("#erroSenha");


// Verifica se a senha atende às regras.
function validarSenha(senha) {

    const temMaiuscula = /[A-Z]/.test(senha);
    const temMinuscula = /[a-z]/.test(senha);
    const temEspecial = /[^A-Za-z0-9\s]/.test(senha);
    const tamanhoValido = senha.length >= 8;

    return temMaiuscula && temMinuscula && temEspecial && tamanhoValido;
}


// Mostra o erro no campo correspondente.
function mostrarErro(campo, elementoErro, mensagem) {

    campo.classList.add("is-invalid");
    elementoErro.innerText = mensagem;
}


// Limpa as mensagens e os erros anteriores.
function limparErros() {

    erroEmail.innerText = "";
    erroSenha.innerText = "";

    campoEmail.classList.remove("is-invalid");
    campoSenha.classList.remove("is-invalid");
}


// Verifica o formulário quando o usuário clica em Logar.
formulario.addEventListener("submit", async function(evento) {

    // Impede que a página seja recarregada.
    evento.preventDefault();

    // Limpa os erros anteriores.
    limparErros();

    // Pega os valores digitados pelo usuário.
    const email = campoEmail.value.trim();
    const senha = campoSenha.value;

    let formularioValido = true;


    // Verifica se o e-mail foi preenchido.
    if (email === "") {

        mostrarErro(campoEmail, erroEmail, "Informe seu e-mail.");
        formularioValido = false;

    } else if (campoEmail.validity.typeMismatch) {

        mostrarErro(campoEmail, erroEmail, "Informe um e-mail válido.");
        formularioValido = false;

    }


    // Verifica se a senha foi preenchida.
    if (senha === "") {

        mostrarErro(campoSenha, erroSenha, "Informe sua senha.");
        formularioValido = false;

    } else if (!validarSenha(senha)) {

        mostrarErro(
            campoSenha,
            erroSenha,
            "A senha deve ter pelo menos 8 caracteres, uma letra maiúscula, uma minúscula e um caractere especial."
        );

        formularioValido = false;

    }


    // Se existir algum erro, interrompe o login.
    if (!formularioValido) {
        return;
    }


    // Tenta fazer a comunicação com o backend.
    try {

        const resposta = await fetch("http://localhost:3000/login", {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({ email, senha })

        });


        // Converte a resposta do servidor para JSON.
        const dados = await resposta.json();


        // Verifica se o login foi realizado.
        if (resposta.ok) {

            localStorage.setItem("usuario", dados.id_utilizador);

            location.href = "./dashboard.html";

            return;

        } else {

            mostrarErro(
                campoSenha,
                erroSenha,
                dados.erro || "E-mail ou senha incorretos."
            );

        }

    } catch {

        mostrarErro(
            campoEmail,
            erroEmail,
            "Falha na comunicação com o servidor."
        );

    }

});
