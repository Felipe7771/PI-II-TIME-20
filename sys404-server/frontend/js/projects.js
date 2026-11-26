// Vitor Leme Corrêa 26013898


const projetosContainer = document.getElementsByClassName('projetos')[0];
let listaProjetosGlobal = []; // Armazena todos os projetos vindos da API

window.addEventListener("DOMContentLoaded", loading);

async function loading() {
    try {
        const resposta = await fetch(`http://localhost:3000/projetos/${usuarioLogado}`);
        const dados = await resposta.json();

        if (!resposta.ok) return;

        listaProjetosGlobal = dados; // Salva os dados globalmente
        renderizarProjetos(listaProjetosGlobal); // Exibe todos inicialmente
    } catch (error) {
        console.error("Erro ao carregar projetos:", error);
    }
}

// Função responsável por desenhar os cards na tela
function renderizarProjetos(projetos) {
    projetosContainer.innerHTML = ''; // Limpa a listagem anterior

    if (projetos.length === 0) {
        projetosContainer.innerHTML = `
            <div style="text-align: center; margin-top: 40px; color: #555; font-family: 'League Spartan', sans-serif;">
                <h4>Nenhum projeto encontrado.</h4>
            </div>`;
        return;
    }

    projetos.forEach(projeto => {
        const totalDemandas = projeto.demandas > 0 ? projeto.demandas : 1;

        // Cálculo das porcentagens para as barras de progresso
        const pCritica = (projeto.critica / totalDemandas) * 100;
        const pAlta = (projeto.alta / totalDemandas) * 100;
        const pMedia = (projeto.media / totalDemandas) * 100;
        const pBaixa = (projeto.baixo / totalDemandas) * 100;

        // 1. Cria a div principal do card do projeto
        const divProjeto = document.createElement('div');
        divProjeto.classList.add('projeto');
        divProjeto.style.cursor = 'pointer'; // Deixa o cursor com ícone de clique

        // 2. Insere o HTML interno do projeto
        divProjeto.innerHTML = `
            <div class="faixa-vermelha"></div>
            <p class="titulo">${projeto.titulo_pro}</p>

            <details class="painel">
                <summary>Demandas ligadas a esse projeto: ${projeto.demandas}</summary>
                
                <div class="prioridades">
                    <span>Critica</span>
                    <div class="barra">
                        <div class="progresso critica" style="width: ${pCritica}%"></div>
                    </div>
                    <span class="valor">${projeto.critica}</span>
                </div>

                <div class="prioridades">
                    <span>Alta</span>
                    <div class="barra">
                        <div class="progresso alta" style="width: ${pAlta}%"></div>
                    </div>
                    <span class="valor">${projeto.alta}</span>
                </div>

                <div class="prioridades">
                    <span>Media</span>
                    <div class="barra">
                        <div class="progresso media" style="width: ${pMedia}%"></div>
                    </div>
                    <span class="valor">${projeto.media}</span>
                </div>

                <div class="prioridades">
                    <span>Baixa</span>
                    <div class="barra">
                        <div class="progresso baixa" style="width: ${pBaixa}%"></div>
                    </div>
                    <span class="valor">${projeto.baixo}</span>
                </div>

            </details>

            <p class="status">Em aberto: ${projeto.aberto} / Em andamento: ${projeto.andamento} / Encerradas: ${projeto.encerrado}</p>
        `;

        // 3. Evita que ao abrir/fechar o <details> (as barrinhas) a página mude sem querer
        const detailsElement = divProjeto.querySelector('details');
        detailsElement.addEventListener('click', (evento) => {
            evento.stopPropagation();
        });

        // 4. Evento de clique no card inteiro para ir para a tela de demandas
        divProjeto.addEventListener('click', () => {
            // Salva o ID do projeto selecionado no navegador
            localStorage.setItem("projetoSelecionado", projeto.id_projeto);
            // Redireciona para a página de demandas
            window.location.href = "demands.html";
        });

        // Adiciona o card pronto na tela
        projetosContainer.appendChild(divProjeto);
    });
}

const inputBusca = document.getElementById('campo-busca');

if (inputBusca) {
    inputBusca.addEventListener('input', function() {
        const termoBusca = this.value.toLowerCase().trim();

        const projetosFiltrados = listaProjetosGlobal.filter(projeto => 
            projeto.titulo_pro.toLowerCase().includes(termoBusca)
        );

        renderizarProjetos(projetosFiltrados);
    });
}