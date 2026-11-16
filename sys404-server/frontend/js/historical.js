// AUTOR DO ARQUIVO: @Felipe7771
// =============================

// NOME DA DEMANDA
const nome_demanda = document.querySelector("#name_demand");

// DIV CENTRAL PARA O HISÓRICO
const cards = document.querySelector("#cards");

const conteudo = document.querySelector("#carregado");
const carregamento = document.querySelector("#aguardando");

const h1_data_filtro = document.querySelector("#data_filtro");
const numero_demandas = document.querySelector("#numero_demandas");
const botao_voltar = document.querySelector("#voltar");

const erro401 = document.querySelector("#erro401");
const erro404 = document.querySelector("#erro404");
const erro500 = document.querySelector("#erro500");

async function carregarHistorico() {

    const parametros = new URLSearchParams(window.location.search);
    const id_demanda = Number(parametros.get("id_demanda"));

    if (!id_demanda) {
        carregamento.style.display = "none";

        console.log(`historico: Página sem parametros passados`);
        erro404.style.display = "block";
        return;
    }

    const api = `http://localhost:3000/historical/${id_demanda}`;

    try {

        const resposta = await fetch(api);
        const dados    = await resposta.json();

        if (!resposta.ok) {

            carregamento.style.display = "none";

            switch (resposta.status) {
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

            console.log(`historico: (erro: ${resposta.status}): ${dados.mensagem}`);
            return;
        }

        // atribuir nome da demanda
        nome_demanda.innerText = dados.nome_demanda;

        let historico = dados.historico;

        // Quando vier o Banco de dados, o proprio sql fará a ordenação por data
        // Enquanto isso, ficará como responsável a parte do Javascript
        historico = [...historico].sort((altera1, altera2) => 
            new Date(altera2.data) - new Date(altera1.data)
        );

        // EXIBIÇÃO
        if (historico.length !== 0) historico.forEach(alteracao => visualizarHistorico(cards, alteracao));
        else visualizarVazioDemanda(cards, "null", "SEM HISTÓRICO DE ALTERAÇÕES");

        carregamento.style.display = "none";
        conteudo.style.display = "block";

        botao_voltar.href = `details-demand.html?id_demanda=${id_demanda}`;

    } catch (erro) {
        carregamento.style.display = "none"
        erro500.style.display = "flex";
        console.log(`historico: (FALHA NO SERVIDOR): ${erro.message}`);

    }
}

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
    const data_alteracao = new Date(historico.data);
    h2.innerText = data_alteracao.toLocaleDateString('pt-BR');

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

window.addEventListener("DOMContentLoaded", carregarHistorico);