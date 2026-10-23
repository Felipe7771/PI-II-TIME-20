//Erick Kitamura

// Rota de login: recebe um pedido POST em /login

app.post("/login", (req, res) => {
    // Pega e-mail e senha enviados no corpo 
    const { email, senha } = req.body;

    // Validação
    if (!email || !senha) {
        return res.status(400).json({
            mensagem: "E-mail e senha são obrigatórios"
        });
    }

    // Procura na lista de usuários email e senha iguais
    const usuario = usuarios.find(
        u => u.email === email && u.senha === senha
    );

    // Se não encontrou ninguém, responde 94010 
    if (!usuario) {
        return res.status(401).json({
            mensagem: "Credenciais inválidas"
        });
    }

    // Separa a senha dos demais dados, para nunca devolvê-la na resposta
    const { senha: senhaOculta, ...dadosUsuario } = usuario;

    // Sucesso:
    return res.status(200).json(dadosUsuario);
});