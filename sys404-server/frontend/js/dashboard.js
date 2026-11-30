// AUTOR DO ARQUIVO: @Felipe7771
// =============================

// SECTION DE DEMANDAS
// criticas em andamento
const criticSect = document.querySelector("#critic-sect");
// próximas do prazo
const nearSect = document.querySelector("#near-sect");

const selectTipo = document.querySelector("#filtro_tipo");
const selectPrioridade = document.querySelector("#filtro_prioridade");

// dashboard
const conteudo = document.querySelector("#carregado");
// div de espera
const carregamento = document.querySelector("#aguardando");

const h1_data_filtro = document.querySelector("#data_filtro");
const numero_demandas = document.querySelector("#numero_demandas");

// div de erros
const erro400 = document.querySelector("#erro400");
const erro401 = document.querySelector("#erro401");
const erro404 = document.querySelector("#erro404");
const erro500 = document.querySelector("#erro500");

// DIV DE DEMANDAS
// criticas em andamento
const criticDiv = document.querySelector("#critic-demands");
// próximas do prazo
const nearDiv = document.querySelector("#near-demands");

// banco de dados para o Gráfico
var data = []

async function carregarDashboard() {
    const api = `http://localhost:3000/dashboard/${usuarioLogado}`;

    conteudo.style.display = "none";
    carregamento.style.display = "block";
    h1_data_filtro.innerText = "...";

    try {

        const resposta = await fetch(api);
        const dados    = await resposta.json();

        if (!resposta.ok) {

            carregamento.style.display = "none"

            switch (resposta.status) {
                case 400:
                    erro400.style.display = "flex";
                    break;

                case 401:
                    erro401.style.display = "block";
                    break;

                case 404:
                    erro404.style.display = "block";
                    break;

                default:
                    erro500.style.display = "block";
                    break;
            }

            console.log(`dashboard: (erro: ${resposta.status}): ${dados.mensagem}`);
            return;
        }

        numero_demandas.innerText = Number(dados.numeroDemandas);
        h1_data_filtro.innerText = Number(dados.numeroDemandas);

        // data para o gráfico
        data = [
            Number(dados.numeroAbertas),
            Number(dados.numeroAndamento),
            Number(dados.numeroRevisao),
            Number(dados.numeroConcluidas),
            Number(dados.numeroCancelamento)
        ];

        setarGrafico(data);

        // EXIBIÇÃO DE DEMANDAS
        // se vazio - mostrar algo no lugar
        if (dados.demandasCriticas.length !== 0) dados.demandasCriticas.forEach(demanda => visualizarDemanda(criticDiv, demanda));
        else visualizarVazioDemanda(criticSect, "not-critic-demands", "NÃO HÁ DEMANDAS CRITICAS PENDENTES");

        if (dados.demandasProximas.length !== 0) dados.demandasProximas.forEach(demanda => visualizarDemanda(nearDiv, demanda));
        else visualizarVazioDemanda(nearSect, "not-near-demands", "NÃO HÁ DEMANDAS PENDENTES HOJE");

        carregamento.style.display = "none";
        conteudo.style.display = "block";

    } catch (erro) {
        carregamento.style.display = "none"
        erro500.style.display = "flex";
        console.log(`dashboard: (FALHA NO SERVIDOR): ${erro.message}`);

    }
}

async function filtrarNumeroDemandas() {
    const vTipo = selectTipo.value;
    const vPrioridade = selectPrioridade.value;

    if (!vTipo && !vPrioridade) return;

    const pacote = {
        id: usuarioLogado,
        tipo: vTipo,
        prioridade: vPrioridade,
    }
    
    h1_data_filtro.innerText = "...";

    const apiTipo = vTipo? `tipo=${vTipo}`:'';
    const apiPrioridade = vPrioridade? `${vTipo? '&':''}prioridade=${vPrioridade}`:'';
    
    
    const api = `http://localhost:3000/dashanalysis?id=${usuarioLogado}&${apiTipo}${apiPrioridade}`;
    const resposta = await fetch(api);

    const dados = await resposta.json();

    if (!resposta.ok) {
        console.log(api)
        h1_data_filtro.innerText = `sys${resposta.status}`;
        return;
    }

    h1_data_filtro.innerText = Number(dados.numeroDemandas);
}

/**
 * Criação de card de demanda na tela
 * @param {object} divbase div linha aonde será implantada
 * @param {dict} demanda dicionario das informações sobre a demanda
 */
function visualizarDemanda(divbase, demanda) {

    const card = document.createElement("div");
    card.classList.add('card','sub-card','col-12','col-md-4');


    const btn = document.createElement("button");
    btn.classList.add("button-card");

    // Atualizar quando o banco entrar em ação
    btn.addEventListener("click", () => {
        window.location.href = `details-demand.html?id_demanda=${demanda.id_demanda}`;
    });

    const header = document.createElement("div");
    if (demanda.prioridade) header.classList.add("card-header",demanda.prioridade);
    header.textContent = demanda.prioridade?.toUpperCase();

    const cardDemand = document.createElement("div");
    cardDemand.classList.add("card-demand");

    const typeDemand = document.createElement("div");
    typeDemand.classList.add("type-demand");

    const icon = document.createElement("i");
    var iclass = ''

    switch (demanda.tipo) {
        case 'tarefa': iclass = 'bi-list-task'; break;
        case 'documentacao': iclass = 'bi-file-earmark-text-fill'; break;
        case 'defeito': iclass = 'bi-exclamation-diamond-fill'; break;
        case 'melhoria': iclass = 'bi-gear-wide-connected'; break;
    }

    icon.classList.add("bi", iclass);

    const type = document.createElement("span");
    const texto_tipo = demanda.tipo?.toUpperCase()
    type.textContent = texto_tipo === "DOCUMENTACAO" ? "DOCUMENTO": texto_tipo;

    const cardInfo = document.createElement("div");
    cardInfo.classList.add("card-info-demand");

    const title = document.createElement("h1");
    title.textContent = demanda.titulo?.toUpperCase();

    // Calculando pendencia
    const prazo = new Date(demanda.prazo_finalizacao);
    const hoje  = new Date();

    const pendencia = prazo < hoje;

    console.log(demanda.id_demanda, prazo, hoje, pendencia)

    const status = document.createElement("span");
    status.innerHTML = `${demanda.status?.toUpperCase()} <b>• PARA: <i>${new Date(demanda.prazo_finalizacao).toLocaleDateString('pt-BR')}</i></b>`;

    if (pendencia) {
        const texto_prazo = status.querySelector(`b`);
        texto_prazo.style.color = "var(--critica)";
    }

    typeDemand.appendChild(icon);
    typeDemand.appendChild(type);

    cardInfo.appendChild(title);
    cardInfo.appendChild(status);

    cardDemand.appendChild(typeDemand);
    cardDemand.appendChild(cardInfo);

    btn.appendChild(header);
    btn.appendChild(cardDemand);

    card.appendChild(btn)

    divbase.appendChild(card);
}

/**
 * Criação de card de ausencia de demanda na tela
 * @param {*} sectionbase seção linha aonde será implantada
 * @param {*} classNotDemand classe complementar de design
 * @param {*} text texto de mensagem
 */
function visualizarVazioDemanda(sectionbase, classNotDemand, text) {
    const card = document.createElement('div');
    card.classList.add(classNotDemand,'card','col-12','col-md-12');

    const title = document.createElement("h2");
    title.textContent = text;

    card.appendChild(title)
    sectionbase.appendChild(card);
}

// quando o usuário altera o filtro, altere o valor
selectTipo.addEventListener('change', filtrarNumeroDemandas)
selectPrioridade.addEventListener('change', filtrarNumeroDemandas)

window.addEventListener("DOMContentLoaded", carregarDashboard);