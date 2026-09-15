// AUTOR DO ARQUIVO: @Felipe7771
// =============================
/**
 * Para o HTML no <head>
 * <script src="js/navegation.js" defer></script>
 */

// PRÉ CONFIGURAÇÃO
const alto_cargo = ['administrador','lider'];
let cargo = 'lider' // futuramente será dado o cargo por uma busca no banco de dados


// SETAMENTO DE CARGO NA SIDEBAR
const sidebar_nome = document.getElementsByClassName('nome')[0];
const sidebar_user = document.getElementsByClassName('user')[0];
const icon_user    = sidebar_user.querySelector('i')

sidebar_nome.querySelector('p').textContent = cargo.toUpperCase();

switch (cargo) {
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


// OPÇÕES DA SIDEBAR
const bottom_sidebar = document.getElementsByClassName('dash')[0];

const dashboard = bottom_sidebar.children[0]; // pegar primeiro <a>
const create_demands = bottom_sidebar.children[2]; // pegar terceiro <a>
const demands = bottom_sidebar.children[1]; // pegar segundo <a>


// SETAMENTO DE LINKS AOS BOTÕES
dashboard.href = 'dashboard.html';

if (alto_cargo.includes(cargo)) {
    demands.querySelector('span').textContent = 'Projetos';
    demands.href = 'projects.html';
} else {
    demands.href = 'telademandas2.html';
}

create_demands.href = 'create-demand.html';