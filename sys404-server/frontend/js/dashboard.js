// AUTOR DO ARQUIVO: @Felipe7771
// =============================

// SECTION DE DEMANDAS
// criticas em andamento
const criticSect = document.querySelector("#critic-sect");
// próximas do prazo
const nearSect = document.querySelector("#near-sect");


// DIV DE DEMANDAS
// criticas em andamento
const criticDiv = document.querySelector("#critic-demands");
// próximas do prazo
const nearDiv = document.querySelector("#near-demands");

// PACOTE DE DEMANDAS IDEAIS NO RETORNO DO BANCO DE DADOS
const pacoteDemandasCriticas = [
    {id: 1, nome: 'NOME DA DEMANDA', tipo: 'documento', prioridade:'critica', status:'em andamento'},
    {id: 2, nome: 'NOME DA DEMANDA EXTREMAMENTE GIGANTE DEMAIS', tipo: 'defeito', prioridade:'critica', status:'em andamento'},
    {id: 3, nome: 'NOME DA DEMANDA', tipo: 'melhoria', prioridade:'critica', status:'em andamento'},
]
const pacoteDemandasProximas = [
    {id: 4, nome: 'NOME DA DEMANDA', tipo: 'tarefa', prioridade:'alta', status:'em andamento'},
    {id: 5, nome: 'NOME DA DEMANDA', tipo: 'tarefa', prioridade:'media', status:'em andamento'},
    {id: 6, nome: 'NOME DA DEMANDA', tipo: 'tarefa', prioridade:'baixa', status:'em andamento'},
]

// EXIBIÇÃO DE DEMANDAS
// se vazio - mostrar algo no lugar
if (pacoteDemandasCriticas.length !== 0) pacoteDemandasCriticas.forEach(demanda => visualizarDemanda(criticDiv, demanda));
else visualizarVazioDemanda(criticSect, "not-critic-demands", "NÃO HÁ DEMANDAS CRITICAS PENDENTES");

if (pacoteDemandasProximas.length !== 0) pacoteDemandasProximas.forEach(demanda => visualizarDemanda(nearDiv, demanda));
else visualizarVazioDemanda(nearSect, "not-near-demands", "NÃO HÁ DEMANDAS PENDENTES HOJE");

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
        window.location.href = `details-demand.html`;
    });

    const header = document.createElement("div");
    header.classList.add("card-header",demanda.prioridade);
    header.textContent = demanda.prioridade.toUpperCase();

    const cardDemand = document.createElement("div");
    cardDemand.classList.add("card-demand");

    const typeDemand = document.createElement("div");
    typeDemand.classList.add("type-demand");

    const icon = document.createElement("i");
    var iclass = ''

    switch (demanda.tipo) {
        case 'tarefa': iclass = 'bi-list-task'; break;
        case 'documento': iclass = 'bi-file-earmark-text-fill'; break;
        case 'defeito': iclass = 'bi-exclamation-diamond-fill'; break;
        case 'melhoria': iclass = 'bi-gear-wide-connected'; break;
    }

    icon.classList.add("bi", iclass);

    const type = document.createElement("span");
    type.textContent = demanda.tipo.toUpperCase();

    const cardInfo = document.createElement("div");
    cardInfo.classList.add("card-info-demand");

    const title = document.createElement("h1");
    title.textContent = demanda.nome.toUpperCase();

    const status = document.createElement("span");
    status.textContent = demanda.status.toUpperCase();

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