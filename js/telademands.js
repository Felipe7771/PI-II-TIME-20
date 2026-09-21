/* AUTOR: YAGO MAROTTA DINIZ */
document.addEventListener("DOMContentLoaded", () => {
    // Aqui criei uma lista de objetos para simular os dados das demandas enquanto não temos base de dados
    let demandas = [
        { id: 1, nome: "Demanda de melhoria", tipo: "Melhoria", responsavel: "Eduardo", status: "Em Espera", prazo: 70, prioridade: "Baixa" },
        { id: 2, nome: "Demanda de defeito", tipo: "Defeito", responsavel: "Sérgio", status: "Em aberto", prazo: 42, prioridade: "Média" },
        { id: 3, nome: "Demanda de do", tipo: "Documentação", responsavel: "Larissa", status: "Em aberto", prazo: 20, prioridade: "Alto" },
        { id: 4, nome: "Demanda de tarefa", tipo: "Tarefa", responsavel: "Edmundo", status: "Em aberto", prazo: 55, prioridade: "Crítica" },
        { id: 5, nome: "Demanda de melhoria", tipo: "Melhoria", responsavel: "Vitória", status: "Encerrado", prazo: "Entregue", prioridade: "" }
    ];

    // Peguei os elementos da tabela e da busca pelo ID para conseguir mexer neles depois
    const corpoTabela = document.getElementById("corpoTabela");
    const campoPesquisa = document.getElementById("campoPesquisa");
    const filtroPrioridade = document.getElementById("filtroPrioridade");

    // Peguei as partes do modal (a janelinha que abre para criar/editar)
    const modalDemanda = document.getElementById("modalDemanda");
    const formDemanda = document.getElementById("formDemanda");
    const btnNovaDemanda = document.getElementById("btnNovaDemanda");
    const btnCancelar = document.getElementById("btnCancelar");
    const btnFecharModal = document.getElementById("btnFecharModal");

    // Peguei todos os campos do formulário para ler e preencher os valores
    const inputId = document.getElementById("demandaId");
    const inputNome = document.getElementById("nomeDemanda");
    const inputTipo = document.getElementById("tipoDemanda");
    const inputResponsavel = document.getElementById("responsavelDemanda");
    const inputStatus = document.getElementById("statusDemanda");
    const inputPrazo = document.getElementById("prazoDemanda");
    const inputPrioridade = document.getElementById("prioridadeDemanda");

    // --- FUNÇÃO PARA DESENHAR A TABELA NA TELA ---
    function renderizarTabela() {
        if (!corpoTabela) return;
        
        // Limpo a tabela antes de desenhar para não duplicar linhas
        corpoTabela.innerHTML = "";

        // Guardo o que o utilizador digitou e selecionou no filtro
        const termoPesquisa = campoPesquisa ? campoPesquisa.value.toLowerCase().trim() : "";
        const prioridadeSelecionada = filtroPrioridade ? filtroPrioridade.value : "Todas";

        // Filtro a lista de demandas com base na pesquisa e na prioridade
        const demandasFiltradas = demandas.filter(item => {
            const atendePesquisa = 
                item.nome.toLowerCase().includes(termoPesquisa) ||
                item.responsavel.toLowerCase().includes(termoPesquisa) ||
                item.tipo.toLowerCase().includes(termoPesquisa) ||
                item.prioridade.toLowerCase().includes(termoPesquisa);

            const atendePrioridade = (prioridadeSelecionada === "Todas") || (item.prioridade === prioridadeSelecionada);

            return atendePesquisa && atendePrioridade;
        });

        // Se não encontrar nada, mostro uma mensagem avisando
        if (demandasFiltradas.length === 0) {
            corpoTabela.innerHTML = `<tr><td colspan="7" style="text-align:center; padding: 20px;">Nenhuma demanda encontrada.</td></tr>`;
            return;
        }

        // Crio as linhas (tr) e colunas (td) para cada demanda
        demandasFiltradas.forEach(item => {
            const tr = document.createElement("tr");

            // Se o prazo for número, adiciono a palavra 'dias' do lado
            const textoPrazo = typeof item.prazo === 'number' ? `${item.prazo} dias` : item.prazo;

            tr.innerHTML = `
                <td>${item.nome}</td>
                <td>${item.tipo}</td>
                <td>${item.responsavel}</td>
                <td>${item.status}</td>
                <td>${textoPrazo}</td>
                <td><span class="badge ${obterClasseBadge(item.prioridade)}">${item.prioridade || '-'}</span></td>
                <td>
                    <button class="btn-editar" data-id="${item.id}" style="padding: 4px 8px; cursor: pointer; border-radius: 4px; border: 1px solid #ccc; background: #fff;">Editar</button>
                </td>
            `;
            corpoTabela.appendChild(tr);
        });

        // Adiciono o evento de clique nos botões "Editar" que acabei de criar
        document.querySelectorAll(".btn-editar").forEach(btn => {
            btn.addEventListener("click", (e) => {
                const id = parseInt(e.target.getAttribute("data-id"));
                abrirEdicao(id);
            });
        });
    }

    // Função simples só para devolver a classe CSS da cor da tag
    function obterClasseBadge(prioridade) {
        switch (prioridade) {
            case "Baixa": return "badge-baixo";
            case "Média": return "badge-orange";
            case "Alto": return "badge-red";
            case "Crítica": return "badge-urgente";
            default: return "badge-normal";
        }
    }

    // Atualizo a tabela na hora sempre que digito no campo de busca ou mudo o select
    if (campoPesquisa) campoPesquisa.addEventListener("input", renderizarTabela);
    if (filtroPrioridade) filtroPrioridade.addEventListener("change", renderizarTabela);

    // --- AÇÕES DO MODAL (ABRIR E FECHAR) ---
    function abrirModal() {
        limparErros();
        if (modalDemanda) modalDemanda.style.display = "block";
    }

    function fecharModal() {
        if (modalDemanda) modalDemanda.style.display = "none";
        formDemanda.reset(); // Limpo os campos do formulário
        inputId.value = "";  // Reseto o ID para não confundir criação com edição
    }

    // Quando clico no botão "+ Nova Demanda"
    if (btnNovaDemanda) {
        btnNovaDemanda.addEventListener("click", () => {
            formDemanda.reset();
            inputId.value = "";
            abrirModal();
        });
    }

    if (btnCancelar) btnCancelar.addEventListener("click", fecharModal);
    if (btnFecharModal) btnFecharModal.addEventListener("click", fecharModal);

    // Se clicar no fundo escuro fora da caixinha, fecho o modal também
    window.addEventListener("click", (e) => {
        if (e.target === modalDemanda) fecharModal();
    });

    // Pego os dados da demanda escolhida e coloco dentro dos inputs do modal para editar
    function abrirEdicao(id) {
        const demanda = demandas.find(d => d.id === id);
        if (demanda) {
            inputId.value = demanda.id;
            inputNome.value = demanda.nome;
            inputTipo.value = demanda.tipo;
            inputResponsavel.value = demanda.responsavel;
            inputStatus.value = demanda.status;
            inputPrazo.value = typeof demanda.prazo === 'number' ? demanda.prazo : 0;
            inputPrioridade.value = demanda.prioridade;
            abrirModal();
        }
    }

    // --- VALIDAÇÃO E SALVAMENTO DOS DADOS ---
    formDemanda.addEventListener("submit", (e) => {
        e.preventDefault(); // Impede a página de recarregar
        limparErros();

        let valido = true;

        // Validando se o nome foi preenchido e tem tamanho mínimo
        if (!inputNome.value.trim()) {
            mostrarErro("erroNome", "O nome da demanda é obrigatório.");
            valido = false;
        } else if (inputNome.value.trim().length < 5) {
            mostrarErro("erroNome", "O nome deve conter pelo menos 5 caracteres.");
            valido = false;
        }

        // Validando se selecionou o tipo
        if (!inputTipo.value) {
            mostrarErro("erroTipo", "Selecione o tipo de demanda.");
            valido = false;
        }

        // Validando se colocou o responsável
        if (!inputResponsavel.value.trim()) {
            mostrarErro("erroResponsavel", "Informe o nome do responsável.");
            valido = false;
        }

        // Validando se o prazo é um número válido maior que zero
        const prazoNum = parseInt(inputPrazo.value);
        if (isNaN(prazoNum) || prazoNum <= 0) {
            mostrarErro("erroPrazo", "Informe um prazo válido em dias (mínimo 1).");
            valido = false;
        }

        // Validando a prioridade
        if (!inputPrioridade.value) {
            mostrarErro("erroPrioridade", "Selecione a prioridade.");
            valido = false;
        }

        // Se passar por todas as verificações acima, posso salvar!
        if (valido) {
            const idAtual = inputId.value ? parseInt(inputId.value) : null;

            if (idAtual) {
                // Se já tinha ID, estou a EDITAR uma demanda existente
                const index = demandas.findIndex(d => d.id === idAtual);
                if (index !== -1) {
                    demandas[index] = {
                        id: idAtual,
                        nome: inputNome.value.trim(),
                        tipo: inputTipo.value,
                        responsavel: inputResponsavel.value.trim(),
                        status: inputStatus.value,
                        prazo: prazoNum,
                        prioridade: inputPrioridade.value
                    };
                }
            } else {
                // Se não tinha ID, estou a CRIAR uma nova demanda
                const novoId = demandas.length > 0 ? Math.max(...demandas.map(d => d.id)) + 1 : 1;
                demandas.push({
                    id: novoId,
                    nome: inputNome.value.trim(),
                    tipo: inputTipo.value,
                    responsavel: inputResponsavel.value.trim(),
                    status: inputStatus.value,
                    prazo: prazoNum,
                    prioridade: inputPrioridade.value
                });
            }

            fecharModal();
            renderizarTabela(); // Redesenho a tabela com os novos dados
        }
    });

    // Funções auxiliares que criei para colocar e tirar mensagens de erro da tela
    function mostrarErro(idElemento, mensagem) {
        const el = document.getElementById(idElemento);
        if (el) el.innerText = mensagem;
    }

    function limparErros() {
        document.querySelectorAll(".msg-erro").forEach(el => el.innerText = "");
    }

    // Chamo a função para desenhar a tabela assim que a página carrega
    renderizarTabela();
});