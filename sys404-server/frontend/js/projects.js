const projetos = document.getElementsByClassName('projetos')[0];

window.addEventListener("DOMContentLoaded", loading);

async function loading () {
    try {
        const resposta = await fetch(`http://localhost:3000/projetos/${usuarioLogado}`);
        const dados = await resposta.json();

        if (!resposta.ok) {}

        dados.forEach(projeto => {
            projetos.innerHTML += `
            <div class="projeto">
            <div class="faixa-vermelha"></div>
            <p class="titulo">${projeto.titulo_pro}</p>

            <details class="painel"><!-- elemento que cria a seta de opções, de padrão vem com "saiba mais"-->
                <summary>Demandas ligadas a esse projeto: 22</summary><!--altera o padrão "saiba mais para o texto que você passar"-->
                
                <div class="prioridades">
                    <span>Critica</span>
                        <div class="barra">
                            <div class="progresso critica"></div>
                        </div>
                    <span class="valor">${projeto.critica}</span>
                </div>

                <div class="prioridades">
                    <span>Alta</span>
                        <div class="barra">
                            <div class="progresso alta"></div>
                        </div>
                    <span class="valor">${projeto.alta}</span>
                </div>

                <div class="prioridades">
                    <span>Media</span>
                        <div class="barra">
                            <div class="progresso media"></div>
                        </div>
                    <span class="valor">${projeto.media}</span>
                </div>

                <div class="prioridades">
                    <span>Baixa</span>
                        <div class="barra">
                            <div class="progresso baixa"></div>
                        </div>
                    <span class="valor">${projeto.baixo}</span>
                </div>

            </details>

            <p class="status">Em aberto: ${projeto.aberto} / Em andamento: ${projeto.andamento} / Encerradas: ${projeto.encerrado}</p>

            

        </div>`
        })
    }
    catch (error) {}
}