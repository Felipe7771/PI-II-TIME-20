/* ANTIGO AUTOR: YAGO MAROTTA DINIZ */
/* NOVO AUTOR: FELIPE CAPELLETTI ANDREA (@Felipe7771) */

let utilizadores = {};      // lista de utilizadores para responsável
let backup = {};            // registro antes da alteração
let texto_alteracao = [];   // blocos de mensagem de edicao
let listaFeriados;          // lista de dias inválidos
let demandas;               // lista de demandas

let cargo; // cargo do usuário
const cargoInferior = 'membro'; // cargo que apenas permite editar status

document.addEventListener("DOMContentLoaded", () => {

    // Peguei os elementos da tabela e da busca pelo ID para conseguir mexer neles depois
    const corpoTabela = document.getElementById("corpoTabela");
    const campoPesquisa = document.getElementById("Pesquisa");
    const filtroPrioridade = document.getElementById("filtroPrioridade");
    const filtroStatus = document.getElementById("filtroStatus");
    const filtroTipos = document.getElementById("filtroTipo");

    // div da tabela
    const TABELA = document.getElementById('carregado');

    // divs de exibição enquanto está sendo carregado
    const carregando = document.getElementById('aguardando');
    // div se tiver erros
    const erro401 = document.querySelector("#erro401");
    const Usererro401 = document.querySelector("#Usererro401");
    const erro500 = document.querySelector("#erro500");

    // titulo da demanda
    const PROJETO = document.querySelector('#nome_projeto');
    // titulo do modal
    const tituloModal = document.querySelector('#titulo_modal');

    // Peguei as partes do modal (a janelinha que abre para criar/editar)
    const modalDemanda = document.getElementById("modalDemanda");
    const formDemanda = document.getElementById("formDemanda");
    const btnEnviar = document.getElementById("btnSalvar");
    const btnCancelar = document.getElementById("btnCancelar");
    const btnFecharModal = document.getElementById("btnFecharModal");

    // campos do formulário
    // recriado a cada abertura
    var inputNome = document.getElementById("nomeDemanda");
    var inputTipo = document.getElementById("tipoDemanda");
    var inputResponsavel = document.querySelector('#responsavelDemanda')
    var inputStatus = document.getElementById("statusDemanda");
    var inputPrazo = document.getElementById("prazoDemanda");
    var inputPrioridade = document.getElementById("prioridadeDemanda");
    var inputDescricao = document.getElementById("descricaoDemanda");

    // Peguei todos os campos do formulário para ler e preencher os valores
    var inputId = document.getElementById("demandaId");

    // busca o cargo so usuário
    // se não for membro, pegar os utilizadores para a edição de responsável
    // renderizar tabela e as datas de Feriados
    async function CarregamentoPrevioParaAlteracao() {
        // exibir carregamento e escondendo as divs
        carregando.removeAttribute("hidden");

        TABELA.setAttribute("hidden","true");
        erro401.setAttribute("hidden","true");
        Usererro401.setAttribute("hidden","true");
        erro500.setAttribute("hidden","true");

        const api = `http://localhost:3000/demandas/alteracao/${usuarioLogado}`;
        
        try {
            console.log(api);

            const resposta = await fetch(api);
            const dados = await resposta.json();

            if (!resposta.ok) {

                carregando.setAttribute("hidden","true"); // esconder a div de carregamento

                switch (resposta.status) {
                    case 401:
                        Usererro401.removeAttribute("hidden");
                        break;
                    default:
                        erro500.removeAttribute("hidden");
                        break;
                }

                console.log(`demandas: (erro: ${resposta.status}): ${dados.mensagem}`);
                return;
            }

            erro401.setAttribute("hidden","true");
            Usererro401.setAttribute("hidden","true");
            erro500.setAttribute("hidden","true");

            cargo = dados.cargo;
            // inútil e para segurança se for membro
            if (cargo !== cargoInferior) utilizadores = dados.utilizadores;

        } catch (erro) {
            carregando.setAttribute("hidden","true");
            erro500.removeAttribute("hidden");
            console.log(`demandas: (FALHA NO SERVIDOR): ${erro.message}`);

            return;

        }

        buscarFeriados();
        renderizarTabela();
    }
    // --- FUNÇÃO PARA DESENHAR A TABELA NA TELA ---
    async function renderizarTabela() {
        if (!corpoTabela) return;
        
        // Limpo a tabela antes de desenhar para não duplicar linhas
        corpoTabela.innerHTML = "";

        // Guardo o que o utilizador digitou e selecionou no filtro
        const termoPesquisa = campoPesquisa ? campoPesquisa.value.toLowerCase().trim() : "";
        const prioridadeSelecionada = filtroPrioridade.value;
        const statusSelecionada = filtroStatus.value;
        const tipoSelecionado = filtroTipos.value;

        // Pegar o id do projeto pela URL
        const parametros = new URLSearchParams(window.location.search);
        const id_projeto = Number(parametros.get("id_projeto"));

        // incremento a API caso o usuário tenha escrito e selecionado campos de filtro
        const apiStatus = statusSelecionada? `&status=${statusSelecionada}`:'';
        const apiTipo = tipoSelecionado? `&tipo=${tipoSelecionado}`:'';
        const apiPrioridade = prioridadeSelecionada? `&prioridade=${prioridadeSelecionada}`:'';
        const apiConteudo = termoPesquisa? `&conteudo=${termoPesquisa}`:'';

        // exibir carregamento e escondendo as divs
        carregando.removeAttribute("hidden");

        TABELA.setAttribute("hidden","true");
        erro401.setAttribute("hidden","true");
        Usererro401.setAttribute("hidden","true");
        erro500.setAttribute("hidden","true");
        
        const api = `http://localhost:3000/demandas?id_usuario=${usuarioLogado}&id_projeto=${id_projeto}${apiStatus}${apiTipo}${apiPrioridade}${apiConteudo}`;

        
        try {
            console.log(api);

            const resposta = await fetch(api);
            const dados = await resposta.json();

            if (!resposta.ok) {

                carregando.setAttribute("hidden","true"); // esconder div de carregamento

                switch (resposta.status) {
                    case 401:
                        erro401.removeAttribute("hidden");
                        break;

                    case 403:
                        Usererro401.removeAttribute("hidden");
                        break;

                    default:
                        erro500.removeAttribute("hidden");
                        break;
                }

                console.log(`demandas: (erro: ${resposta.status}): ${dados.mensagem}`);
                return;
            }

            erro401.setAttribute("hidden","true");
            Usererro401.setAttribute("hidden","true");
            erro500.setAttribute("hidden","true");
            carregando.setAttribute("hidden","true");

            TABELA.removeAttribute("hidden");

            PROJETO.innerText = dados.nome_projeto; // exibir nome do projeto
            demandas = dados.demandas;

            // Se não encontrar nada, mostro uma mensagem avisando
            if (demandas.length === 0) {
                corpoTabela.innerHTML = `<tr><td colspan="7" style="text-align:center; padding: 20px;">Nenhuma demanda encontrada.</td></tr>`;
                return;
            }

            console.log(demandas)

            // Crio as linhas (tr) e colunas (td) para cada demanda
            demandas.forEach(item => {
                const tr = document.createElement("tr");
                // SUBSTITUTO - Felipe C. A.
                // ======================================
                tr.classList.add("demanda_encaminhar");
                tr.dataset.id_demanda = item.id_demanda; // adicionar id ao campo da demanda
                // ======================================

                const textoPrazo = new Date(item.prazo_finalizacao)

                const prazo = new Date(item.prazo_finalizacao);
                const hoje  = new Date();

                const finalizada = (item.status == 'concluido' || item.status == 'cancelado') // verificar se a demanda já finalizou. Se não estiver em pendencia, tira o negrito
                const pendencia = prazo < hoje && !finalizada; // se não foi finalizada e o prazo já passou, marcar em vermelho

                tr.innerHTML = `
                    <td><i><b>${item.titulo.toUpperCase()}</b></i></td> 
                    <td>${obterTextoTipoFormatado(item.tipo)}</td>
                    <td>${item.nome_uti === null ? 'Não tem Responsavel': item.nome_uti}</td>
                    <td><i>${obterTextoStatusFormatado(item.status)}</i></td>
                    <td><b ${pendencia? `style="color: red"`: finalizada? `style="font-weight: lighter"`: ''}>${textoPrazo.toLocaleDateString('pt-BR')}</b></td>
                    <td><span class="badge ${obterClasseBadge(item.prioridade)}">${item.prioridade.toUpperCase() || '-'}</span></td>
                    <td>
                        <button class="btn-editar" data-id="${item.id_demanda}" style="padding: 4px 8px; cursor: pointer; border-radius: 4px; border: 1px solid #ccc; background: #fff;">Editar</button>
                    </td>
                `;
                corpoTabela.appendChild(tr); // adicionar na tabela
            });

            // Adiciono o evento de clique nos botões "Editar" que acabei de criar
            document.querySelectorAll(".btn-editar").forEach(btn => {
                btn.addEventListener("click", (e) => {
                    const id = parseInt(e.target.getAttribute("data-id")); // pegar id
                    abrirEdicao(id);
                });
            });

        } catch (erro) {
            carregando.setAttribute("hidden","true");
            erro500.removeAttribute("hidden");
            console.log(`demandas: (FALHA NO SERVIDOR): ${erro.message}`);

        }

    }

    // SUBSTITUTO - Felipe C. A.
    // ======================================
      corpoTabela.addEventListener("click", (event) => {
        // Ignora o clique se o usuário clicou em um botão, link ou input dentro da linha
        if (event.target.closest("button, a, input")) {
        return;
        }

        // Encontra a linha mais próxima do local clicado
        const linha = event.target.closest("tr[data-id_demanda]");

        // 3. Se a linha existir e tiver um destino, redireciona
        if (linha) window.location.href = `details-demand.html?id_demanda=${linha.dataset.id_demanda}`;
    });
    // ======================================

    // formatar nome no frontend para tipagem
    function obterTextoTipoFormatado(tipo) {
        switch (tipo) {
            case 'documentacao':
                return 'Documentação';
            default:
                if (!tipo) return tipo
                return tipo.charAt(0).toUpperCase() + tipo.slice(1); // primeira letra em maiúscula
        }
    }

    // formatar nome no frontend para status
    function obterTextoStatusFormatado(status) {
        switch (status) {
            case 'aberto':
                return 'Aberta';
            case 'andamento':
                return 'em Andamento';
            case 'revisao':
                return 'em Revisão';
            case 'concluido':
                return 'Concluída';
            case 'cancelado':
                return 'Cancelada';
            default:
                return status.toUpperCase();
        }
    }

    // Função simples só para devolver a classe CSS da cor da tag
    function obterClasseBadge(prioridade) {
        switch (prioridade) {
            case "baixa": return "badge-baixo";
            case "media": return "badge-orange";
            case "alta": return "badge-red";
            case "critica": return "badge-urgente";
            default: return "badge-normal";
        }
    }

// --------------------------
// --------------------------
// BOTOES DE FILTROS

    // Atualizo a tabela na hora sempre que digito no campo de busca ou mudo o select 
    /*
    if (campoPesquisa) campoPesquisa.addEventListener("input", renderizarTabela); 
    */
    if (filtroPrioridade) filtroPrioridade.addEventListener("change", renderizarTabela);
    if (filtroStatus) filtroStatus.addEventListener("change", renderizarTabela);
    if (filtroTipos) filtroTipos.addEventListener("change", renderizarTabela);
    if (form) form.addEventListener("submit", function(event) { event.preventDefault(); renderizarTabela(); });


// Chamo a função para desenhar a tabela assim que a página carrega
CarregamentoPrevioParaAlteracao();

// --------------------------
// --------------------------
// ALTERAÇÃO DE DEMANDAS

// templates padrões para a edição de campos
// ----------------------------
const Nome_demanda= 
`<div class="form-group campo-largo">
    <label for="nomeDemanda">Editar Nome da Demanda</label>
    <input type="text" id="nomeDemanda">
    <span id="erroNome" class="msg-erro"></span>
</div>`;

const Tipo_demanda=
`                <div class="form-group">
                    <label for="tipoDemanda">Editar Tipo</label>
                    <select id="tipoDemanda">
                        <option value="melhoria">Melhoria</option>
                        <option value="defeito">Defeito</option>
                        <option value="documentacao">Documentação</option>
                        <option value="tarefa">Tarefa</option>
                    </select>
                    <span id="erroTipo" class="msg-erro"></span>
                </div>`;

// preenchido por AdicionarCampoResponsavel()
const Responsavel_demanda=
`                <div class="form-group campo-largo">
                    <label for="responsavelDemanda">Editar Responsável</label>
                    <input list="utilizadores" id="responsavelDemanda" autocomplete="off">
                        <datalist id="utilizadores">
                        </datalist>
                    <span id="erroResponsavel" class="msg-erro"></span>
                </div>`;

// preenchido por AdicionarCampoStatus()
const Status_demanda=
`                <div class="form-group">
                    <label for="statusDemanda">Editar Status</label>
                    <select id="statusDemanda">
                    </select>
                </div>`;

// opções de status
const opcoesStatus = {
    aberto: `<option value="aberto">Em aberto</option>`,
    andamento: `<option value="andamento">Em andamento</option>`,
    revisao: `<option value="revisao">Em revisão</option>`,
    concluido: `<option value="concluido">Concluído</option>`,
    cancelado: `<option value="cancelado">Cancelado</option>`
}

const Prazo_demanda=
`                <div class="form-group">
                    <label for="prazoDemanda">Editar Prazo</label>
                    <input type="date" id="prazoDemanda">
                    <span id="erroPrazo" class="msg-erro"></span>
                </div>`;

const Prioridade_demanda=
`                <div class="form-group">
                    <label for="prioridadeDemanda">Editar Prioridade</label>
                    <select id="prioridadeDemanda">
                        <option value="baixa">Baixa</option>
                        <option value="media">Média</option>
                        <option value="alta">Alta</option>
                        <option value="critica">Crítica</option>
                        </select>
                    <span id="erroPrioridade" class="msg-erro"></span>
                </div>`

const Descricao_demanda=
`               <div class="form-group campo-largo">
                    <label for="descricaoDemanda">Editar Descrição</label>
                    <textarea id="descricaoDemanda" rows="3" maxlength="255"></textarea>
                    <span id="erroDescricao" class="msg-erro"></span>
                </div>`
// ----------------------------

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

    if (btnCancelar) btnCancelar.addEventListener("click", fecharModal);
    if (btnFecharModal) btnFecharModal.addEventListener("click", fecharModal);

    // Se clicar no fundo escuro fora da caixinha, fecho o modal também
    window.addEventListener("click", (e) => {
        if (e.target === modalDemanda) fecharModal();
    });

    // Pego os dados da demanda escolhida e coloco dentro dos inputs do modal para editar
    function abrirEdicao(id) {
        const demanda = demandas.find(d => d.id_demanda === id); // pegar demanda
        if (!demanda) return;

        tituloModal.innerText = `"`+demanda.titulo+`"`;

        backup = {...demanda} // guardar dados
        inputId.value = demanda.id_demanda;

        const itensForm = document.querySelector('#itens');
        itensForm.innerHTML = ""; // apagar conteudo anterior

        if (cargo !== cargoInferior) {
            itensForm.insertAdjacentHTML('beforeend',Nome_demanda);
            inputNome = document.getElementById("nomeDemanda");
            inputNome.value = demanda.titulo;

            itensForm.insertAdjacentHTML('beforeend',Descricao_demanda);
            inputDescricao = document.getElementById("descricaoDemanda");
            inputDescricao.value = demanda.descricao_dem;
        
            AdicionarCampoResponsavel(itensForm, demanda);
            
            itensForm.insertAdjacentHTML('beforeend',Tipo_demanda);
            inputTipo = document.getElementById("tipoDemanda");
            inputTipo.value = demanda.tipo;
            
            itensForm.insertAdjacentHTML('beforeend',Prazo_demanda);
            inputPrazo = document.getElementById("prazoDemanda");

            // impedir que escolha uma data antes de hoje
            const hoje = new Date().toLocaleDateString('sv-SE');
            const prazoAtual = new Date(demanda.prazo_finalizacao).toLocaleDateString('sv-SE'); // converte para 'AAAA-MM-DD'
            // Permitir manter o prazo antigo, mesmo que esteja vencido
            inputPrazo.min = prazoAtual < hoje ? prazoAtual : hoje;

            inputPrazo.value = new Date(demanda.prazo_finalizacao).toLocaleDateString('sv-SE'); // converte para 'AAAA-MM-DD'
            
            itensForm.insertAdjacentHTML('beforeend',Prioridade_demanda);
            inputPrioridade = document.getElementById("prioridadeDemanda");
            inputPrioridade.value = demanda.prioridade;

        }

        AdicionarCampoStatus(itensForm, demanda);

        abrirModal();
        if (cargo !== cargoInferior) inputPrazo.addEventListener('change', checarDataValida);
    }

    //  STATUS      |          MEMBRO          |       ADM / LIDER
    // aberto       |   andamento              |    andamento, concluido, cancelado
    // andamento    |   revisao                |    revisao, concluido, cancelado
    // revisão      |   nada                   |    andamento, concluido, cancelado
    // concluido    |   nada                   |    nada
    // cancelado    |   nada                   |    nada
    function AdicionarCampoStatus(itensForm, demanda) {
        
        itensForm.insertAdjacentHTML('beforeend',Status_demanda);
        inputStatus = document.getElementById("statusDemanda");

        // adicionar status da própria demanda:
        inputStatus.insertAdjacentHTML('beforeend',opcoesStatus[demanda.status]);

        switch (demanda.status) {
            case 'aberto':
                inputStatus.insertAdjacentHTML('beforeend',opcoesStatus.andamento);
                if (cargo !== cargoInferior) {
                    inputStatus.insertAdjacentHTML('beforeend',opcoesStatus.concluido);
                    inputStatus.insertAdjacentHTML('beforeend',opcoesStatus.cancelado);
                }
                break;
            case 'andamento':
                inputStatus.insertAdjacentHTML('beforeend',opcoesStatus.revisao);
                if (cargo !== cargoInferior) {
                    inputStatus.insertAdjacentHTML('beforeend',opcoesStatus.concluido);
                    inputStatus.insertAdjacentHTML('beforeend',opcoesStatus.cancelado);
                }
                break;
            case 'revisao':
                if (cargo !== cargoInferior) {
                    inputStatus.insertAdjacentHTML('beforeend',opcoesStatus.andamento);
                    inputStatus.insertAdjacentHTML('beforeend',opcoesStatus.concluido);
                    inputStatus.insertAdjacentHTML('beforeend',opcoesStatus.cancelado);
                }
                break;
        }

        inputStatus.value = demanda.status;
    }

    function AdicionarCampoResponsavel(itensForm, demanda) {
        
        itensForm.insertAdjacentHTML('beforeend',Responsavel_demanda);
        
        const selectResponsavel = document.querySelector('#utilizadores');
        inputResponsavel = document.querySelector('#responsavelDemanda')

        // inserir preveamente a opção determinada pela demanda
        const option = document.createElement('option');
        option.dataset.valor = demanda.id_utilizador; option.value = demanda.nome_uti;
        inputResponsavel.value = option.value;

        selectResponsavel.appendChild(option);
        
        utilizadores.forEach(utilizador => {
            console.log(utilizador)
            if (utilizador.id_utilizador !== demanda.id_utilizador) {
                console.log("pode");
                const option = document.createElement('option');
                // value é o dado que eh exibido, então salvamos o real dado (o id) em um campo especial
                option.dataset.valor = utilizador.id_utilizador; option.value = utilizador.nome_uti;
                selectResponsavel.appendChild(option);
            }
        });

    }

    // --- VALIDAÇÃO E SALVAMENTO DOS DADOS ---
    formDemanda.addEventListener("submit", async (e) => {
        console.log("fui chamado tbm")
        e.preventDefault(); // Impede a página de recarregar
        limparErros();

        const botao = e.submitter;
        const somenteStatus = (cargo === cargoInferior);
        let envio;
        let texto;
        
        if (!somenteStatus) { // para lider e administrador, valida tudo
            let valido = true;
                
            // Validando se o nome foi preenchido e tem tamanho mínimo
            if (!inputNome.value.trim()) {
                mostrarErro("erroNome", "O nome da demanda é obrigatório.");
                valido = false;
            } else if (inputNome.value.trim().length < 5) {
                mostrarErro("erroNome", "O nome deve conter pelo menos 5 caracteres.");
                valido = false;
            }

            // Validando se a descricao foi preenchido e tem tamanho mínimo
            if (!inputDescricao.value.trim()) {
                mostrarErro("erroDescricao", "A descrição é obrigatória.");
                valido = false;
            } else if (inputDescricao.value.trim().length < 5) {
                mostrarErro("erroDescricao", "A descrição deve conter pelo menos 5 caracteres.");
                valido = false;
            } else if (inputDescricao.value.trim().length > 255) {
                mostrarErro("erroDescricao", "A descrição não pode ultrapassar 255 caracteres.");
                valido = false;
            }


            // Validando se selecionou o tipo
            if (!inputTipo.value) {
                mostrarErro("erroTipo", "Selecione o tipo de demanda.");
                valido = false;
            }

            let opcoes = [...document.querySelectorAll('#utilizadores option')].map(opt => opt.value);
            opcoes.push(""); // adicionar a opcao nulo

            // Validando se colocou o responsável
            if (!opcoes.includes(inputResponsavel.value)) {
                mostrarErro("erroResponsavel", "Insira um responsável ou nenhum.");
                valido = false;
            }
            
            // Validando a prioridade
            if (!inputPrioridade.value) {
                mostrarErro("erroPrioridade", "Selecione a prioridade.");
                valido = false;
            }


            if (!valido) return;
            texto = setarTextoEdicaoAoHistorico();

            const opt =
            [...document.querySelectorAll('#utilizadores option')].find(o => o.value === inputResponsavel.value); // pegar responsável

            envio = {
                    titulo: inputNome.value.trim(),
                    tipo: inputTipo.value,
                    descricao_dem: inputDescricao.value.trim(),
                    prioridade: inputPrioridade.value,
                    status: inputStatus.value,
                    prazo_finalizacao: inputPrazo.value,
                    responsavel: opt?.dataset.valor ? Number(opt.dataset.valor) : null
            };
        } else {
            // apenas é alterado status pelo membro
            texto = inputStatus.value !== backup.status ? `Alteração de Status: ${inputStatus.value.toUpperCase()}`: "";
            envio = {
                    titulo: backup.titulo,
                    tipo: backup.tipo,
                    descricao_dem: backup.descricao_dem,
                    prioridade: backup.prioridade,
                    status: inputStatus.value,
                    prazo_finalizacao: backup.prazo_finalizacao? new Date(backup.prazo_finalizacao).toLocaleDateString('sv-SE'): null,
                    responsavel: backup.id_utilizador ?? null
            };
        }

        if (!texto) { fecharModal(); return; }  // nada foi alterado
        if (botao) botao.disabled = true;       // garantir integridade durante a execução

        try {
            const resposta = await fetch(`http://localhost:3000/demandas/alteracao/${inputId.value}`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({...envio, id_utilizador: usuarioLogado, texto_alteracao: texto})
            });
            const pacote = await resposta.json();
            if (!resposta.ok) { console.log(pacote.mensagem); mostrarErro("erroServico",`SYS${resposta.status}. Tente mais tarde`); return;}
            fecharModal();
            renderizarTabela();

        } catch (e) {
            console.log(e.message);
            mostrarErro("erroServico",`SYS500. Tente mais tarde`);

        } finally {
            if (botao) botao.disabled = false;
        }
        
    });

    // setar texto para o histórico
    function setarTextoEdicaoAoHistorico() {

        if (cargo !== cargoInferior) {
            if (inputNome.value !== backup.titulo) 
                texto_alteracao.push("Título");

            if (inputDescricao.value !== backup.descricao_dem) 
                texto_alteracao.push("Descrição");

            if (inputTipo.value !== backup.tipo)   
                texto_alteracao.push(`Tipo: ${inputTipo.value.toUpperCase()}`);

            const nomeAntigo = backup.nome_uti ?? "";
            if (inputResponsavel.value !== nomeAntigo)   
                texto_alteracao.push(`Responsável: ${inputResponsavel.value? inputResponsavel.value.split(" ")[0]: "Ausente"}`);

            
            const prazoAntigo = new Date(backup.prazo_finalizacao).toLocaleDateString('sv-SE');
            if (inputPrazo.value !== prazoAntigo)            
                texto_alteracao.push(`Prazo: ${inputPrazo.value.split('-').reverse().join('/')}`);
            
            if (inputPrioridade.value !== backup.prioridade)            
                texto_alteracao.push(`Prioridade: ${inputPrioridade.value.toUpperCase()}`);
        }
        
        if (inputStatus.value !== backup.status)          
            texto_alteracao.push(`Status: ${inputStatus.value.toUpperCase()}`);

        const mudanca = texto_alteracao.join(", ");
        if (mudanca === "") return mudanca;
        
        const texto = ("Alteração de " + mudanca).slice(0, 255); // garantir que não ultrapasse 255 caeacteres
        texto_alteracao = [];
        return texto;
    }

    // Funções auxiliares que criei para colocar e tirar mensagens de erro da tela
    function mostrarErro(idElemento, mensagem) {
        const el = document.getElementById(idElemento);
        if (el) el.innerText = mensagem;
    }

    function limparErros() {
        document.querySelectorAll(".msg-erro").forEach(el => el.innerText = "");
    }

    // ===================

    async function buscarFeriados() {
        const anoAtual = new Date().getFullYear();
        try {
            const resposta = await fetch(`https://brasilapi.com.br/api/feriados/v1/${anoAtual}`);
            if (resposta.ok) {
                listaFeriados = await resposta.json();
            }
        } catch (erro) {
            console.log("Erro ao carregar feriados:", erro);
        }
    }

    function checarDataValida() {
        console.log("Fui chamado");
        const evento = document.getElementById("prazoDemanda");
        const dataEscolhida = evento.value;

        if (!dataEscolhida) return;

        const dataObj = new Date(dataEscolhida + 'T00:00:00');
        const diaDaSemana = dataObj.getDay(); 

        //Bloqueia Finais de Semana
        if (diaDaSemana === 0 || diaDaSemana === 6) {
            mostrarErro("erroPrazo", "Não é possível selecionar finais de semana.")
            btnEnviar.disabled = true;
            return;
        }

        if (!listaFeriados || !listaFeriados.length) {
            mostrarErro("erroPrazo", "Não será possivel alterar o prazo. Invalidez de detecção de dia invalido");
            btnEnviar.disabled = true;
            return;
        }

        //Bloqueia Feriados
        const feriado = listaFeriados.find(f => f.date === dataEscolhida);
        if (feriado) {
            mostrarErro("erroPrazo", "Este dia é feriado nacional. Escolha outro.")
            btnEnviar.disabled = true;
            return;
        }

        document.getElementById("erroPrazo").innerHTML = "";
        btnEnviar.disabled = false;
    }
    


});