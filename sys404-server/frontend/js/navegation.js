// AUTOR DO ARQUIVO: @Felipe7771
// =============================
/**
 * Para o HTML no <head>
 * <script src="js/navegation.js" defer></script>
 */

// SETAMENTO DE CARGO NA SIDEBAR
const sidebar_nome = document.getElementsByClassName('nome')[0];
const texto_nome = sidebar_nome.querySelector('h1');

const sidebar_user = document.getElementsByClassName('user')[0];
const icon_user = sidebar_user.querySelector('i');
const sidebar_cargo = sidebar_nome.querySelector('p');

// OPÇÕES DA SIDEBAR
const bottom_sidebar = document.getElementsByClassName('dash')[0];

const dashboard = bottom_sidebar.children[0]; // pegar primeiro <a>
const create_demands = bottom_sidebar.children[2]; // pegar terceiro <a>
const demands = bottom_sidebar.children[1]; // pegar segundo <a>

const botao_sair = document.getElementsByClassName('exit')[0];

async function carregarNavegador() {

    // por padrão, dashboard fica ativo
    dashboard.href = 'dashboard.html';
    create_demands.setAttribute("hidden","true");
    demands.setAttribute("hidden","true");

    texto_nome.innerText = "Usuario";
    sidebar_cargo.innerText = "CARGO";

    // se já tiver salvo, verificar se os ids batem (caso o usuario mudar de conta, trocar)
    const existe_sidebarNome = localStorage.getItem('sidebarNome') !== null;
    const existe_sidebarCargo = localStorage.getItem('sidebarCargo') !== null;
    const existe_sidebarIdProjeto = localStorage.getItem('sidebarIdProjeto') !== null;
    const existe_sidebarIdUsuario = localStorage.getItem('sidebarIdUsuario') !== null;

    const consistente_Ids = !existe_sidebarIdUsuario ? false : localStorage.getItem('sidebarIdUsuario') === localStorage.getItem('usuario');

    if (!existe_sidebarNome || !existe_sidebarCargo || !existe_sidebarIdProjeto || !existe_sidebarIdUsuario || !consistente_Ids) {
        console.log("Procurando...")
        await buscarDados();
    } else {
        console.log("Já existe")
        exibirConfiguracoes();

    }
}

async function buscarDados() {

    try {
        const api = `http://localhost:3000/sidebar/${usuarioLogado}`;
        const resposta = await fetch(api);

        const dados = await resposta.json();

        if (!resposta.ok) {

            console.log(`navigation: ( ERRO ${resposta.status}): ${dados.messagem}`);

            switch (resposta.status) {
                case 401:
                texto_nome.innerText = "USUARIO";
                sidebar_cargo.innerText = "SEM CARGO";
                break;
                case 400:
                case 404:
                default:
                    sair(); 
            }
            return;
        }

        console.log(dados);
        // salvar no localStorage
        localStorage.setItem('sidebarNome', dados.nome);
        localStorage.setItem('sidebarCargo', dados.cargo);
        localStorage.setItem('sidebarIdProjeto', dados.id_projeto);
        localStorage.setItem('sidebarIdUsuario', dados.id);

        exibirConfiguracoes();

    } catch (erro) {
        console.log(`navigation: (FALHA NO SERVIDOR): ${erro.message}`);

        texto_nome.innerText = "USUARIO";
        sidebar_cargo.innerText = "SEM CARGO";
        
        if (!usuarioLogado) sair();
    }
}

function exibirConfiguracoes() {
    console.log("A");
    const sidebarNome =      localStorage.getItem('sidebarNome');
    const sidebarCargo =     localStorage.getItem('sidebarCargo');
    const sidebarIdProjeto = localStorage.getItem('sidebarIdProjeto');

    texto_nome.innerText = sidebarNome;
    sidebar_cargo.innerText = sidebarCargo.toUpperCase();

    if (sidebarCargo !== "membro") {

        demands.querySelector('span').innerText = 'Projetos';
        demands.href = 'projects.html';

        create_demands.href = 'create-demand.html';
        create_demands.removeAttribute("hidden");
    } else {

        demands.querySelector('span').innerText = 'Demandas';
        demands.href = `demands.html?id_projeto=${sidebarIdProjeto}`;

    }

    demands.removeAttribute("hidden");

    switch (sidebarCargo) {
        case 'administrador':
            icon_user.className = 'bi bi-person-fill-gear';
            break;

        case 'lider':
            icon_user.className = 'bi bi-person-workspace';
            break;

        case 'membro':
            icon_user.className = 'bi bi-person-circle';
            break;
    }
}

function logout() {
    localStorage.removeItem("sidebarNome");
    localStorage.removeItem("sidebarCargo");
    localStorage.removeItem("sidebarIdProjeto");
    localStorage.removeItem("sidebarIdUsuario");

    sair();
}

botao_sair.addEventListener('click', function(evento) {logout();});
window.addEventListener("DOMContentLoaded", carregarNavegador);