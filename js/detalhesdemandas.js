/* Autor Gabriel Thomaz Gambaroni */
import data from '../database.json';

document.addEventListener("DOMContentLoaded", () => {
    // 1. Capturar parâmetros da URL (ex: ?ra=123 ou ?id_demanda=123)
    const parametros = new URLSearchParams(window.location.search);
    const ra = parametros.get("ra") || parametros.get("id_demanda");

    // 2. Função assíncrona para buscar os dados da demanda usando fetch
    async function carregarDemandaDaApi() {
        if (!ra) {
            console.warn("Nenhum identificador encontrado na URL.");
            return;
        }

        try {
            const url = `http://localhost:3000/api/demandas/${ra}`;
            const resposta = await fetch(url);

            // Verificação de erro solicitada
            if (!resposta.ok) {
                throw new Error(`Erro HTTP! Status: ${resposta.status}`);
            }

            const dadosDemanda = await resposta.json();
            
            // Exemplo: preencher elementos da tela com os dados vindos da API
            const tituloDemanda = document.querySelector(".titulo-demanda");
            if (tituloDemanda && dadosDemanda.titulo) {
                tituloDemanda.textContent = dadosDemanda.titulo;
            }

        } catch (error) {
            console.error("Erro ao carregar os dados:", error);
        }
    }

    // Executa a busca ao carregar a página
    carregarDemandaDaApi();

    // Mapeamento dos campos de formulário do comentário
    const formComentario = document.querySelector(".comment-input-group");
    const inputComentario = document.querySelector(".comment-input-group input");
    const btnEnviar = document.querySelector(".btn-send");
    const containerLista = document.querySelector(".comments-list");

    // Lista de campos com validação 
    const camposComErro = [inputComentario];

    // Exibição e limpeza de erros
    function mostrarErro(campo, mensagem) {
        if (!campo) return;
        campo.classList.add("is-invalid");

        let elementoErro = campo.parentElement.querySelector(".invalid-feedback");
        if (!elementoErro) {
            elementoErro = document.createElement("span");
            elementoErro.className = "invalid-feedback";
            elementoErro.style.color = "var(--title1)";
            elementoErro.style.fontSize = "0.75rem";
            elementoErro.style.marginTop = "4px";
            elementoErro.style.display = "block";
            campo.parentElement.appendChild(elementoErro);
        }
        elementoErro.innerText = mensagem;
    }

    function limparErros() {
        camposComErro.forEach((campo) => {
            if (campo) {
                campo.classList.remove("is-invalid");
                const elementoErro = campo.parentElement.querySelector(".invalid-feedback");
                if (elementoErro) {
                    elementoErro.innerText = "";
                }
            }
        });
    }

    // Regras de validação
    function validarFormulario() {
        limparErros();
        let formularioValido = true;

        if (!inputComentario) return false;

        const valor = inputComentario.value.trim();

        // Impedir o envio de campos obrigatórios vazios
        if (valor === "") {
            mostrarErro(inputComentario, "O comentário é obrigatório e não pode ficar vazio.");
            formularioValido = false;
        } 
        // Validar quantidade mínima e máxima de caracteres
        else if (valor.length < 3) {
            mostrarErro(inputComentario, "O comentário deve conter no mínimo 3 caracteres.");
            formularioValido = false;
        } 
        else if (valor.length > 250) {
            mostrarErro(inputComentario, "O comentário não pode exceder 250 caracteres.");
            formularioValido = false;
        }

        return formularioValido;
    }

    // Execução do envio (com processo de validade)
    async function processarEnvio(e) {
        if (e) e.preventDefault(); // Impede o envio do formulário se existir dados inválidos

        if (validarFormulario()) {
            const texto = inputComentario.value.trim();

            try {
                // Opcional: Enviar o comentário via fetch POST para a API
                const urlPost = "http://localhost:3000/api/comentarios";
                const resposta = await fetch(urlPost, {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ texto, id_demanda: ra })
                });

                if (!resposta.ok) {
                    throw new Error("Erro ao salvar o comentário no servidor.");
                }

                // Remove a mensagem de "Nenhum comentário ainda"
                const mensagemVazia = containerLista ? containerLista.querySelector(".empty-message") : null;
                if (mensagemVazia) mensagemVazia.remove();

                // Adiciona o comentário à interface
                const novoComentario = document.createElement("p");
                novoComentario.style.fontSize = "0.85rem";
                novoComentario.style.color = "#222222";
                novoComentario.style.marginBottom = "8px";
                novoComentario.style.padding = "6px 10px";
                novoComentario.style.backgroundColor = "rgba(255, 255, 255, 0.6)";
                novoComentario.style.borderRadius = "4px";
                novoComentario.style.border = "1px solid rgba(0,0,0,0.1)";
                novoComentario.textContent = texto;

                if (containerLista) {
                    containerLista.appendChild(novoComentario);
                }

                inputComentario.value = "";
                limparErros();

            } catch (error) {
                console.error("Erro ao enviar comentário:", error);
            }
        }
    }

    // Eventos do usuário
    if (btnEnviar) {
        btnEnviar.addEventListener("click", processarEnvio);
    }

    if (inputComentario) {
        // Limpa mensagens de erro à medida que o utilizador digita
        inputComentario.addEventListener("input", () => {
            if (inputComentario.classList.contains("is-invalid")) {
                limparErros();
            }
        });

        inputComentario.addEventListener("keypress", (e) => {
            if (e.key === "Enter") processarEnvio(e);
        });
    }

    // Outras interações de demanda
    const statusTag = document.querySelector(".status-tag");
    if (statusTag) {
        statusTag.style.cursor = "pointer";
        statusTag.addEventListener("click", () => {
            const novoStatus = prompt("Digite o novo status da demanda:", "EM ANDAMENTO");
            if (novoStatus && novoStatus.trim() !== "") {
                statusTag.childNodes[0].textContent = novoStatus.toUpperCase() + " ";
            }
        });
    }
});
