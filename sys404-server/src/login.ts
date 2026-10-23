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


function semSenha(usuario: Usuario) {
    const { senha_uti, ...dados } = usuario;
    return { ...dados, perfil: usuario.cargo };
}


app.post("/login", (req: Request, res: Response) => {
    const { email, senha } = req.body ?? {};


    if (!email || !senha) {
        res.status(400).json({
            mensagem: "E-mail e senha são obrigatórios."
        });
        return;
    }

    const usuario = usuarios.find(
        (u) => u.email === email && u.senha_uti === senha
    );

    if (!usuario) {
        res.status(401).json({
            mensagem: "E-mail ou senha inválidos."
        });
        return;
    }

    res.status(200).json(semSenha(usuario));
});

app.get("/usuarios", (_req: Request, res: Response) => {
    res.status(200).json(usuarios.map(semSenha));
});

const PORT = 3000;
app.listen(PORT, () => {
    console.log(`Servidor rodando em http://localhost:${PORT}`);
});