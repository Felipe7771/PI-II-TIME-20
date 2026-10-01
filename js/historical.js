// AUTOR DO ARQUIVO: @Felipe7771
// =============================

// NOME DA DEMANDA
const name_demand = document.querySelector("#name_demand");

// DIV CENTRAL PARA O HISÓRICO
const cards = document.querySelector("#cards");


// PACOTE DE HISTÓRICO IDEAL NO RETORNO DO BANCO DE DADOS
const pacote = {
        
    "nome_demanda": "Este Sprint Crítica",
    "historico": [
        {id: 1, responsavel: "jorge", data: new Date("2026-10-01T00:00:00"), alteracao: "ALTERADO STATUS DA DEMANDA PARA CANCELADO"},
        {id: 2, responsavel: "Simpson", data: new Date("2026-09-30T00:00:00"), alteracao: "ALTERADO STATUS DA DEMANDA PARA EM ANDAMENTO"},
        {id: 3, responsavel: "Hemilton", data: new Date("2026-09-28T00:00:00"), alteracao: "CRIAÇÃO DE DEMANDA"},
    ]
}
// atribuir nome da demanda
name_demand.innerText = pacote.nome_demanda;

// EXIBIÇÃO
if (pacote.historico.length !== 0) pacote.historico.forEach(historico => visualizarHistorico(cards, historico));
else visualizarVazioDemanda(cards, "null", "SEM HISTÓRICO DE ALTERAÇÕES");

/**
 * Criação de card de histórico na tela
 * @param {object} divbase div linha aonde será implantada
 * @param {dict} historico dicionario das informações sobre a historico
 */
function visualizarHistorico(divbase, historico) {

    divbase.classList.remove("null");

    const card = document.createElement("div");
    card.classList.add('card','col-12', 'col-md-12');

    const group_data = document.createElement("div");
    group_data.classList.add('group-data');

    const h3 = document.createElement("h3");
    h3.innerText = "ATUALIZADO EM";

    const h2 = document.createElement("h2");
    h2.innerText = historico.data.toLocaleDateString('pt-BR');

    const content = document.createElement("div");
    content.id = "all-demands";
    content.classList.add('card-content');

    const h1 = document.createElement("h1");
    h1.innerText = historico.alteracao;

    const span = document.createElement("span");
    span.innerHTML = "por: <b>" + historico.responsavel.toUpperCase() + "</b>";

    group_data.appendChild(h3);
    group_data.appendChild(h2);

    content.appendChild(h1);
    content.appendChild(span);

    card.appendChild(group_data);
    card.appendChild(content);

    divbase.appendChild(card);
}

/**
 * Criação de card de ausencia de histórico na tela
 * @param {*} divbase seção linha aonde será implantada
 * @param {*} classNotHistorical classe complementar de design
 * @param {*} text texto de mensagem
 */
function visualizarVazioDemanda(divbase, classNotHistorical, text) {

    divbase.classList.add("null");

    const card = document.createElement('div');
    card.classList.add('card', classNotHistorical,'col-12','col-md-12');

    const title = document.createElement("h2");
    title.textContent = text;

    card.appendChild(title)
    divbase.appendChild(card);
}