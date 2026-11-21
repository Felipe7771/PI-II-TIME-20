//Erick KItamura

import express, { Request, Response } from "express";
import data from "./database.json";

const app = express();
app.use(express.json());

interface Usuario {
    id_utilizador: number;
    nome_uti: string;
    email: string;
    senha_uti: string;
    cargo: string;
    ativo: boolean;
}

const usuarios: Usuario[] = data.tables.Utilizador;


// pega a constante usuarios e armazena todos os dados do utilizador dentro dela

function semSenha(usuario: Usuario) {
    const { senha_uti, ...dados } = usuario;
    return { ...dados, perfil: usuario.cargo };
}

// cria uma funcao com parametro de usuario, porem separa a senha_uti dos demais, assim dps retorna sem a senha


app.post("/login", (req: Request, res: Response) => {
    const { email, senha } = req.body ?? {};

    //cria a rota post, responsavel pela autentificacao


    if (!email || !senha) {
    // se email nao informado ou senha nao informado
        res.status(400).json({
            mensagem: "E-mail e senha são obrigatórios."
        });
        return;

        // retorna codigo 400
    }
    

    const usuario = usuarios.find(
        // cria uma variavel usuario e procura (find) por usuarios
        (u) => u.email === email && u.senha_uti === senha
    );
    if (!usuario) {
        res.status(401).json({
            mensagem: "E-mail ou senha inválidos."
        });
        return;

        // 401: e-mail ou senha inválidos.
    }

    res.status(200).json(semSenha(usuario));
      // se a senha e email informados forem iguais ao infornados retorna (200)
});

app.get("/usuarios", (_req: Request, res: Response) => {
    res.status(200).json(usuarios.map(semSenha));
});
// cria uma rota GET para consultar e retornar todos os usuários cadastrados
const PORT = 3000;
app.listen(PORT, () => {
    console.log(`Servidor rodando em http://localhost:${PORT}`);
});
