document.addEventListener("DOMContentLoaded", () => {
    // 1. Capturar o ID da demanda a partir da URL
    const parametros = new URLSearchParams(window.location.search);
    const idDemanda = parametros.get("id_demanda") || parametros.get("ra");

    // Mapeamento dos elementos da interface
    const inputComentario = document.querySelector(".comment-input-group input");
    const btnEnviar = document.querySelector(".btn-send");
    const containerLista = document.querySelector(".comments-list");
    const tituloDemanda = document.querySelector(".titulo-demanda");
    const descricaoDemanda = document.querySelector(".descricao-demanda");
    const statusTag = document.querySelector(".status-tag");
    const btnHistorico = document.querySelector("#btn-historico");

    // 2. Carregar dados da demanda e histórico ao iniciar a página
    if (idDemanda) {
        carregarDetalhesDemanda(idDemanda);
        carregarHistoricoDemanda(idDemanda);
    } else {
        console.warn("Nenhum ID de demanda encontrado na URL.");
    }

    // --- FUNÇÕES DE BUSCA (GET) ---
    async function carregarDetalhesDemanda(id) {
        try {
            const resposta = await fetch(`http://localhost:3000/api/demandas/${id}`);
            if (!resposta.ok) throw new Error("Erro ao buscar dados da demanda.");

            const demanda = await resposta.json();

            if (tituloDemanda) tituloDemanda.textContent = demanda.titulo;
            if (descricaoDemanda) descricaoDemanda.textContent = demanda.descricao_dem;
            if (statusTag && demanda.status1) {
                statusTag.childNodes[0].textContent = demanda.status1.toUpperCase() + " ";
            }
        } catch (error) {
            console.error("Erro ao carregar detalhes:", error);
        }
    }

    async function carregarHistoricoDemanda(id) {
        try {
            const resposta = await fetch(`http://localhost:3000/api/demandas/${id}/historico`);
            if (!resposta.ok) return;

            const historicoList = await resposta.json();

            if (historicoList.length > 0 && containerLista) {
                const mensagemVazia = containerLista.querySelector(".empty-message");
                if (mensagemVazia) mensagemVazia.remove();

                historicoList.forEach(h => renderizarComentarioNaTela(h.descricao_historico));
            }
        } catch (error) {
            console.error("Erro ao listar histórico:", error);
        }
    }

    // --- VALIDAÇÃO E REGISTRO DE HISTÓRICO (POST) ---
    const camposComErro = [inputComentario];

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

    function validarFormulario() {
        limparErros();
        let formularioValido = true;
        if (!inputComentario) return false;

        const valor = inputComentario.value.trim();

        if (valor === "") {
            mostrarErro(inputComentario, "O registro é obrigatório e não pode ficar vazio.");
            formularioValido = false;
        } else if (valor.length < 3) {
            mostrarErro(inputComentario, "Deve conter no mínimo 3 caracteres.");
            formularioValido = false;
        } else if (valor.length > 250) {
            mostrarErro(inputComentario, "Não pode exceder 250 caracteres.");
            formularioValido = false;
        }

        return formularioValido;
    }

    function renderizarComentarioNaTela(texto) {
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
    }

    async function processarEnvio(e) {
        if (e) e.preventDefault();

        if (validarFormulario()) {
            const texto = inputComentario.value.trim();

            try {
                // Envia para a rota de histórico mapeando para descricao_historico
                const resposta = await fetch(`http://localhost:3000/api/demandas/${idDemanda}/historico`, {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ descricao_historico: texto })
                });

                if (!resposta.ok) {
                    throw new Error("Erro ao salvar o registro no servidor.");
                }

                const mensagemVazia = containerLista ? containerLista.querySelector(".empty-message") : null;
                if (mensagemVazia) mensagemVazia.remove();

                renderizarComentarioNaTela(texto);

                inputComentario.value = "";
                limparErros();

            } catch (error) {
                console.error("Erro no envio:", error);
                alert("Não foi possível registrar.");
            }
        }
    }

    // --- EVENTOS DO UTILIZADOR ---
    if (btnEnviar) {
        btnEnviar.addEventListener("click", processarEnvio);
    }

    if (inputComentario) {
        inputComentario.addEventListener("input", () => {
            if (inputComentario.classList.contains("is-invalid")) limparErros();
        });

        inputComentario.addEventListener("keypress", (e) => {
            if (e.key === "Enter") processarEnvio(e);
        });
    }

    // Redirecionamento correto para o histórico usando a variável idDemanda
    if (btnHistorico && idDemanda) {
        btnHistorico.addEventListener("click", () => {
            window.location.href = `historical.html?id_demanda=${idDemanda}`;
        });
    }
});
