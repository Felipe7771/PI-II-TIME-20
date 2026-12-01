let projeto;
document.addEventListener("DOMContentLoaded", () => {
    const parametros = new URLSearchParams(window.location.search);
    const idDemanda = parametros.get("id_demanda") || parametros.get("ra");
    const tipoDemanda = document.querySelector("#tipo-demanda");
    const nivelDemanda = document.querySelector("#nivel-demanda");
    const atualizarPrazo = document.querySelector("#atualizar-prazo");
    const atualizarPrazo2 = document.querySelector("#atualizar-prazo2");
    const voltarDemanda = document.querySelector("#voltar-demandas");
    const nomeResponsavel = document.querySelector("#nome-responsavel");
    const inputComentario = document.querySelector("#comentario-input");
    const btnEnviar = document.querySelector(".btn-send");
    const containerLista = document.querySelector("#container-lista");
    const tituloDemanda = document.querySelector("#Nome");
    const descricaoDemanda = document.querySelector("#descricao-demanda");
    const statusTag = document.querySelector(".status-tag");
    const btnHistorico = document.querySelector(".btn-history");
    // 1. Capturar o ID da demanda a partir da URL

    // Mapeamento dos elementos da interface

    // 2. Carregar dados da demanda e histórico ao iniciar a página
    if (idDemanda) {
        carregarDetalhesDemanda(idDemanda);
        carregarHistoricoComentarios(idDemanda);
    } else {
        console.warn("Nenhum ID de demanda encontrado na URL.");
    }

    // --- FUNÇÕES DE BUSCA (GET) ---
    async function carregarDetalhesDemanda(id) {
        try {
            const resposta = await fetch(`http://localhost:3000/api/demandas/${id}`);
            if (!resposta.ok) throw new Error("Erro ao buscar dados da demanda.");

            const demanda = await resposta.json();
            projeto = demanda.id_projeto;
             voltarDemanda.href = `demands.html?id_projeto=${projeto}`

            if (tituloDemanda) tituloDemanda.textContent = demanda.titulo;
            if (descricaoDemanda) descricaoDemanda.textContent = demanda.descricao_dem;
            if (statusTag && demanda["status"]) {
                statusTag.childNodes[0].textContent = demanda["status"].toUpperCase() + " ";
            }
            if (tipoDemanda) tipoDemanda.textContent = demanda.tipo;
            if (nivelDemanda) nivelDemanda.textContent = demanda.prioridade;
            if (atualizarPrazo) atualizarPrazo.textContent = new Date (demanda.atualizado_em).toLocaleDateString('pt-BR');
            if (atualizarPrazo2) atualizarPrazo2.textContent = new Date (demanda.prazo_finalizacao).toLocaleDateString('pt-BR');
            if (nomeResponsavel) nomeResponsavel.textContent = demanda.responsavel;
        } catch (error) {
            console.error("Erro ao carregar detalhes:", error);
        }
    }

    async function carregarHistoricoComentarios(id) {
        try {
            const resposta = await fetch(`http://localhost:3000/api/demandas/${id}/comentarios`);
            if (!resposta.ok) return;

            const historicoList = await resposta.json();

            if (historicoList.length > 0 && containerLista) {
                const mensagemVazia = containerLista.querySelector(".empty-message");
                if (mensagemVazia) mensagemVazia.remove();

                historicoList.forEach(h => renderizarComentarioNaTela(h.texto, h.data, h.responsavel));
                
            }
        } catch (error) {
            console.error("Erro ao listar histórico:", error);
        }
    }

    // --- VALIDAÇÃO E REGISTRO DE HISTÓRICO (POST) ---
    const camposComErro = [inputComentario];
    function obterContainerErro(campo) {
    return campo.closest(".comments-box") || campo.parentElement;
}

    function mostrarErro(campo, mensagem) {
        if (!campo) return;
        campo.classList.add("is-invalid");
        
        const wrapper = obterContainerErro(campo);
        let elementoErro = campo.parentElement.querySelector(".invalid-feedback");
        if (!elementoErro) {
            elementoErro = document.createElement("span");
            elementoErro.className = "invalid-feedback";
            elementoErro.style.color = "var(--title1)";
            elementoErro.style.fontSize = "0.75rem";
            elementoErro.style.marginTop = "4px";
            elementoErro.style.display = "block";
            wrapper.appendChild(elementoErro);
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
    
function formatarDataCurta(dataRaw) {
    if (!dataRaw) {
        const hoje = new Date();
        const d = String(hoje.getDate()).padStart(2, "0");
        const m = String(hoje.getMonth() + 1).padStart(2, "0");
        const a = String(hoje.getFullYear()).slice(-2);
        return `${d}/${m}/${a}`;
    }

    const data = new Date(dataRaw);
    if (Number.isNaN(data.getTime())) return String(dataRaw);

    const dia = String(data.getUTCDate()).padStart(2, "0");
    const mes = String(data.getUTCMonth() + 1).padStart(2, "0");
    const ano = String(data.getUTCFullYear()).slice(-2);
    return `${dia}/${mes}/${ano}`;
}
    
    
    function renderizarComentarioNaTela(texto, data, responsavel) {
    if (!containerLista) return;

    const item = document.createElement("div");
    item.className = "comment-item";

    const spanAutor = document.createElement("span");
    spanAutor.className = "comment-author";
    spanAutor.textContent = responsavel || "Utilizador";

    const spanData = document.createElement("span");
    spanData.className = "comment-time";
    spanData.textContent = formatarDataCurta(data);

    const pTexto = document.createElement("p");
    pTexto.className = "comment-text";
    pTexto.textContent = texto;

    item.appendChild(spanAutor);
    item.appendChild(spanData);
    item.appendChild(pTexto);

    containerLista.appendChild(item);
    containerLista.scrollTop = containerLista.scrollHeight;
}
    async function processarEnvio(e = null) {
    if (e) e.preventDefault();

    if (!validarFormulario()) return; // Reativada a validação de forma limpa

    const texto = inputComentario.value.trim();

    // Extrai o id_utilizador com segurança do localStorage
    const dadosSalvos = localStorage.getItem("usuario");
    let idUtilizador = 1;
    if (dadosSalvos) {
        try {
            const parsed = JSON.parse(dadosSalvos);
            idUtilizador = parsed.id_utilizador || Number(dadosSalvos) || 1;
        } catch {
            idUtilizador = Number(dadosSalvos) || 1;
        }
    }

    try {
        const resposta = await fetch(`http://localhost:3000/api/demandas/${idDemanda}/comentarios`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                texto: texto,
                id_utilizador: idUtilizador
            })
        });

        if (!resposta.ok) {
            throw new Error("Erro ao salvar o registro no servidor.");
        }

        const comentarioSalvo = await resposta.json();

        const mensagemVazia = containerLista ? containerLista.querySelector('p') : null;
        if (mensagemVazia) mensagemVazia.remove();

        // Passa o objeto completo (com responsável e data) para desenhar o card
        renderizarComentarioNaTela(
    comentarioSalvo.texto || texto,
    comentarioSalvo.data || new Date().toISOString(),
    comentarioSalvo.responsavel || "Utilizador"
);


        inputComentario.value = "";
        limparErros();

    } catch (error) {
        console.error("Erro no envio:", error);
        alert("Não foi possível registrar.");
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
