// AUTOR DO ARQUIVO: @Felipe7771
// =============================

/**
 * Para o HTML no <head>
 * <script src="js/navegation.js" defer></script>
 */

const bottom_sidebar = document.getElementsByClassName('dash')[0]

const dashboard = bottom_sidebar.children[0]; // pegar primeiro <a>
dashboard.href = 'dashboard.html';

const demands = bottom_sidebar.children[1]; // pegar segundo <a>
demands.href = 'telademandas2.html';

const create_demands = bottom_sidebar.children[2]; // pegar terceiro <a>
create_demands.href = 'create-demand.html';