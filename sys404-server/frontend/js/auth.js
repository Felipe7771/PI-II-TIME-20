// Erick Kitamura
// Lê o nome e o cargo salvos no login (login1.js)
// =============================
/**
 * Para o HTML no <head> das páginas que precisam de login:
 * <script src="js/auth.js"></script>
 */
localStorage.setItem('usuario',2)
// Pega o usuário que foi salvo no login
const usuarioLogado = JSON.parse(localStorage.getItem("usuario"));

// Se não tem ninguém logado, volta para a tela de login
if (usuarioLogado == null) {
    window.location.href = "index.html";
}

// Função do botão de sair (no HTML: <div class="exit" onclick="sair()">)
function sair() {
    localStorage.removeItem("usuario");
    window.location.href = "index.html";
}


