// Este arquivo está compartilhando todas as APIs em um arquivo só para funcionamento global
// Cada Parte do arquivo ainda continuará autoral, nenhum outro desenvolvedor mexeu e não irá mexer nas APIs dos outros

import "dotenv/config";
import { initPool, getConn, closePool } from "./db";
import express, { Request, Response } from "express";
import data from '../database.json';

import fs from "fs";
import path from "path";
import cors from "cors";


const app = express();

app.use(express.json());
app.use(cors());
iniciarServidor();

const PORT = Number(process.env.PORT ?? 3000); // ou a porta programada na .env OU padrão 3000

async function iniciarServidor() {
    try {

        await initPool();
        app.listen(PORT, () => {
            console.log(`Servidor está sendo ativado na porta ${PORT}`);
        });
        process.on("SIGINT", encerrarServidor); // trata finalização do servidor (CTRL+C)
        process.on("SIGTERM", encerrarServidor); // trata finalização do ambiente
    }
    catch (erro) {
        console.error("Falha ao iniciar o servidor: ", erro);
        process.exit(1);
    }
}

async function encerrarServidor() {
    try {
        await closePool();
        console.log("Servidor encerrado com sucesso.");
        process.exit(0);
    } 
    catch (erro) {
        console.error("Falha ao encerrar o servidor: ", erro);
        process.exit(1);
    }
}

// Erick Kitamura
// LOGIN
// Formato de um usuário na tabela Utilizador do banco Oracle
// (no Oracle, "ativo" é NUMBER: 0 = inativo, 1 = ativo)
interface Usuario {
    id_utilizador: number;
    nome_uti: string;
    email: string;
    senha_uti: string;
    cargo: string;
    ativo: number;
}

// Tira a senha antes de mandar o usuário para o front-end (nunca enviar senha!)
// e converte "ativo" (0/1) para boolean, mantendo o mesmo formato de antes para o front.
function semSenha(usuario: Usuario) {
    const { senha_uti, ...dados } = usuario;
    return { ...dados, ativo: usuario.ativo === 1, perfil: usuario.cargo };
}

// POST /login
// Recebe { email, senha }, busca o usuário direto no Oracle e devolve os dados (sem senha).
// O front (login1.js) salva id_utilizador no localStorage.
app.post("/login", async (req: Request, res: Response): Promise<void> => {
    let conn;
    try {
        const email = String(req.body?.email ?? "").trim().toLowerCase();
        const senha = String(req.body?.senha ?? "");

        // 1) Campos vazios -> 400
        if (!email || !senha) {
            res.status(400).json({ mensagem: "E-mail e senha são obrigatórios." });
            return;
        }

        conn = await getConn();

        // 2) Busca o usuário pelo e-mail
        // (Oracle devolve os campos em MAIÚSCULO, por isso o AS "nome_minusculo")
        const sql = `
            SELECT
                u.id_utilizador AS "id_utilizador",
                u.nome_uti      AS "nome_uti",
                u.email         AS "email",
                u.senha_uti     AS "senha_uti",
                u.cargo         AS "cargo",
                u.ativo         AS "ativo"
            FROM Utilizador u
            WHERE LOWER(u.email) = :email
        `;

        const result = await conn.execute<any>(sql, { email });
        const usuario = result.rows?.[0];

        // 3) E-mail inexistente ou senha errada -> 401 (mesma mensagem, não revela qual falhou)
        if (!usuario || usuario.senha_uti !== senha) {
            res.status(401).json({ mensagem: "E-mail ou senha inválidos." });
            return;
        }

        // 4) Usuário inativo (ativo = 0) -> 403
        if (usuario.ativo !== 1) {
            res.status(403).json({ mensagem: "Usuário inativo. Fale com o administrador." });
            return;
        }

        // 5) Deu certo -> 200 (nunca devolver a senha)
        res.status(200).json({
            id_utilizador: usuario.id_utilizador,
            nome_uti: usuario.nome_uti,
            email: usuario.email,
            cargo: usuario.cargo,
            perfil: usuario.cargo,
            ativo: true
        });
    } catch (erro) {
        console.error("Erro ao realizar login:", erro);
        res.status(500).json({ mensagem: "Erro ao realizar login." });
    } finally {
        if (conn) await conn.close();
    }
});

// GET /usuarios
// Lista todos os usuários (sem senha)
app.get("/usuarios", async (_req: Request, res: Response) => {
    let conn;
    try {
        conn = await getConn();

        const result = await conn.execute<Usuario>(
            `SELECT id_utilizador AS "id_utilizador", nome_uti AS "nome_uti",
                    email AS "email", senha_uti AS "senha_uti",
                    cargo AS "cargo", ativo AS "ativo"
               FROM utilizador
              ORDER BY id_utilizador`
        );

        return res.status(200).json((result.rows ?? []).map(semSenha));

    } catch (erro) {
        console.error(erro);
        return res.status(500).json({ mensagem: "Erro ao listar usuários!" });
    } finally {
        if (conn) await conn.close();
    }
});




// Felipe Capelletti Andrea
// DASHBOARD

type Cargo = "membro" | "lider" | "administrador";
const CargosValidos: Cargo[] = ["membro", "lider", "administrador"];

interface Demanda {
    id_demanda: number,
    titulo: string,
    descricao_dem: string,
    tipo: string,
    prioridade: string,
    status: string,
    prazo_finalizacao: string,
    criado_em: string,
    atualizado_em: string,
    id_projeto: number,
    id_utilizador: number
}

function pegar_DadosPadraoDashboard(demandas:Demanda[]) {
    // 1. Pegar o número de demandas em aberto
    // 2. Pegar o número de demandas por status
    // 3. Pegar tres demandas criticas mais proximas do prazo
    let toJson = {}

    // numero de Demandas NÃO canceladas
    const dem_pendentes = demandas.filter(dem => !["cancelado","concluido"].includes(dem.status)).length;

    const dem_abertas = demandas.filter(dem => dem.status === "aberto").length;
    const dem_andamento = demandas.filter(dem => dem.status === "andamento").length;
    const dem_revisao = demandas.filter(dem => dem.status === "revisao").length;
    const dem_concluida = demandas.filter(dem => dem.status === "concluido").length;
    const dem_cancelamento = demandas.filter(dem => dem.status === "cancelado").length;

    const dem_criticas = demandas.filter(dem => dem.prioridade === "critica" && !["cancelado","concluido"].includes(dem.status));

    // ordena de menor para maior a diferença de prazos
    // (prazoA - hoje) - (prazoB - hoje) = (prazoA - prazoB)
                            // lista nova           
    const criticas_proximas = [...dem_criticas].sort(
        // entre os elementos da lista
        (a:Demanda, b:Demanda): number => {
                return new Date(a.prazo_finalizacao).getTime() - new Date(b.prazo_finalizacao).getTime();
        }
    );

    const tres_principais_criticas = criticas_proximas.slice(0, 3);

    const dem_pendencia = demandas.filter(dem => !["cancelado","concluido"].includes(dem.status) && !tres_principais_criticas.includes(dem));
    const demandas_proximas = [...dem_pendencia].sort(
        // entre os elementos da lista
        (a:Demanda, b:Demanda): number => {
                return new Date(a.prazo_finalizacao).getTime() - new Date(b.prazo_finalizacao).getTime();
        }
    );

    const tres_principais_demandas = demandas_proximas.slice(0, 3);
    

    toJson = {...toJson,
        numeroDemandas: dem_pendentes,
        numeroAbertas: dem_abertas,
        numeroAndamento: dem_andamento,
        numeroRevisao: dem_revisao,
        numeroConcluidas: dem_concluida,
        numeroCancelamento: dem_cancelamento,
        demandasCriticas: tres_principais_criticas,
        demandasProximas: tres_principais_demandas
    }

    return toJson;

}

app.get("/dashboard/:id", (req: Request, res: Response) => {

    // Lógica:
    // pegar id do usuário atual e verificar o cargo
    // membro: analise quantidade de demandas, criticas e próximas a partir do projeto que está
    // lider: analise quantidade de demandas, criticas e próximas a partir dos projetos que está
    // administrativo: analise quantidade de demandas, criticas e próximas de todos os projetos

    const id = Number(req.params.id);
    if (!id) { return res.status(401).json({mensagem: "Ausencia de ID"});}

    const user = data.tables.Utilizador.find(registro => registro.id_utilizador === id);
    if (!user) { return res.status(404).json({mensagem: "Utilizador inexistente"});}

    const cargo = user.cargo;

    if (!CargosValidos.includes(cargo as Cargo)) {return res.status(400).json({mensagem: "Cargo inválido"});}

    let toJson = {}

    switch (cargo) {
        case "membro":
            const proj = data.tables.Pertencimento.find(registro => registro.id_utilizador === id);
            const demandas = data.tables.Demanda.filter(registro => registro.id_projeto === proj?.id_projeto);

            toJson = pegar_DadosPadraoDashboard(demandas);
            return res.status(200).json(toJson);

        case "lider":
            const projs = data.tables.Pertencimento.filter(registro => registro.id_utilizador === id);
            const id_projs = projs.map(proj => proj?.id_projeto);
            const demandas_lider = data.tables.Demanda.filter(registro => id_projs.includes(registro.id_projeto));

            toJson = pegar_DadosPadraoDashboard(demandas_lider);
            return res.status(200).json(toJson);

        case "administrador":
            toJson = pegar_DadosPadraoDashboard(data.tables.Demanda);
            return res.status(200).json(toJson);
    }

    return res.status(200).json(toJson);
});

// 3 horas
app.get("/dashanalysis", (req: Request, res: Response) => {
    const {tipo, prioridade} = req.query;
    const id = Number(req.query.id);

    if (!id) { return res.status(401).json({mensagem: "Ausencia de ID"});}

    const tipoFiltro        = typeof tipo === "string" && tipo !== "" ? tipo : undefined;
    const prioridadeFiltro  = typeof prioridade === "string" && prioridade !== "" ? prioridade : undefined;

    if (!tipoFiltro && !prioridadeFiltro) { res.status(400).json({mensagem: "Filtros inválidos."}); }

    const user = data.tables.Utilizador.find(registro => registro.id_utilizador === id);
    if (!user) { return res.status(404).json({mensagem: "Utilizador inexistente"});}

    const cargo = user.cargo;
    if (!CargosValidos.includes(cargo as Cargo)) {return res.status(400).json({mensagem: "Cargo inválido"});}

    let demandas = data.tables.Demanda;

    // Administrador já inclui todos as Demandas, não eh necessário estar no switch para filtrar
    switch (cargo) {
        case "membro":
            const proj = data.tables.Pertencimento.find(registro => registro.id_utilizador === id);
            demandas = demandas.filter(registro => registro.id_projeto === proj?.id_projeto);
            break;

        case "lider":
            const projs = data.tables.Pertencimento.filter(registro => registro.id_utilizador === id);
            const id_projs = projs.map(proj => proj?.id_projeto);
            demandas = demandas.filter(registro => id_projs.includes(registro.id_projeto));
            break;
    }

    const dem_pendentes = demandas.filter(dem => !["cancelado","concluido"].includes(dem.status));
    let demandasFiltradas = [...dem_pendentes];
    let num_demandas;

    if (tipo) {
        demandasFiltradas = demandasFiltradas.filter(dem => dem.tipo === tipoFiltro);
    }
    if (prioridade) {
        demandasFiltradas = demandasFiltradas.filter(dem => dem.prioridade === prioridadeFiltro);
    }

    num_demandas = demandasFiltradas.length;

    return res.status(200).json({numeroDemandas: num_demandas});
})

// Felipe Capelletti Andrea
// HISTÓRICO

app.get("/historical/:id_demanda", (req: Request, res: Response) => {

    // Lógica:
    // pegar nome da demanda
    // pegar nome do responsável, data e conteudo

    const id_demanda = Number(req.params.id_demanda);
    if (!id_demanda) { return res.status(404).json({mensagem: "Ausencia de ID da demanda"});}
    
    const demanda = data.tables.Demanda.find(registro => registro.id_demanda === id_demanda);
    if (!demanda) { return res.status(401).json({mensagem: "Demanda inexistente"});}

    const nome_demanda = demanda.titulo;

    const data_historico = data.tables.Historico.filter(registro => registro.id_demanda === id_demanda);

    // filtragem dos dados
    const historico = data_historico.map(alteracao => {
        return {
            responsavel: data.tables.Utilizador.find(user => user.id_utilizador === alteracao.id_utilizador)?.nome_uti,
            data: new Date(alteracao.data_historico),
            alteracao: alteracao.descricao_historico
        };
    });

    return res.status(200).json({nome_demanda, historico});
});

// Felipe Capelletti Andrea
// NAVEGADOR
app.get("/sidebar/:id", (req: Request, res: Response) => {

    const id = Number(req.params.id);
    if (!id) { return res.status(401).json({mensagem: "Ausencia de ID"});}

    const user = data.tables.Utilizador.find(registro => registro.id_utilizador === id);
    if (!user) { return res.status(404).json({mensagem: "Utilizador inexistente"});}

    const cargo = user.cargo;

    if (!CargosValidos.includes(cargo as Cargo)) {return res.status(400).json({mensagem: "Cargo inválido"});}

    // para membro, identificar qual projeto está
    // para demais, será vazio por inutilidade
    let id_projeto;
    if (cargo === "membro") id_projeto = data.tables.Pertencimento.find(registro => registro.id_utilizador === id)?.id_projeto;

    return res.status(200).json({id, nome: user.nome_uti, cargo, id_projeto});
});

// Yago Marotta Diniz
// DEMANDAS

const DB_PATH = path.join(__dirname, "../database.json");

interface Projeto {
    id_projeto: number;
    nome?: string;
    tipo?: string;
    responsavel?: string;
    status?: string;
    prazo?: string;
    prioridade?: string;
    [key: string]: any;
}

interface Database {
    database: string;
    tables: {
        Projeto: Projeto[];
        [key: string]: any;
    };
}

function readDatabase(): Database {
    try {
        const data = fs.readFileSync(DB_PATH, "utf8");
        return JSON.parse(data);
    } catch (error) {
        console.error("Erro ao ler o ficheiro database.json:", error);
        return { database: "sys404", tables: { Projeto: [] } };
    }
}

function writeDatabase(data: Database): void {
    fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2), "utf8");
}

app.get("/", (req: Request, res: Response): void => {
    res.send("API Sys404 a funcionar!");
});

// 1. LISTAR DEMANDAS
app.get("/api/projects", (req: Request, res: Response): void => {
    try {
        const db = readDatabase();
        let projetos = db.tables.Projeto || [];

        const search = typeof req.query.search === 'string' ? req.query.search : '';
        const prioridade = typeof req.query.prioridade === 'string' ? req.query.prioridade : '';

        if (search) {
            const term = search.toLowerCase();
            projetos = projetos.filter(p =>
                (p.nome && p.nome.toLowerCase().includes(term)) ||
                (p.responsavel && p.responsavel.toLowerCase().includes(term)) ||
                (p.tipo && p.tipo.toLowerCase().includes(term)) ||
                (p.prioridade && p.prioridade.toLowerCase().includes(term))
            );
        }

        if (prioridade && prioridade !== "Todas as Prioridades") {
            projetos = projetos.filter(p => p.prioridade?.toLowerCase() === prioridade.toLowerCase());
        }

        res.json(projetos);
    } catch (error) {
        res.status(500).json({ error: "Erro ao listar projetos." });
    }
});

// 2. BUSCAR POR ID
app.get("/api/projects/:id", (req: Request, res: Response): void => {
    try {
        const rawId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
        const id = parseInt(rawId, 10);
        const db = readDatabase();
        const projeto = db.tables.Projeto.find(p => p.id_projeto === id);

        if (!projeto) {
            res.status(404).json({ error: "Projeto não encontrado." });
            return;
        }

        res.json(projeto);
    } catch (error) {
        res.status(500).json({ error: "Erro ao procurar projeto." });
    }
});

// 3. CRIAR NOVA DEMANDA
app.post("/api/projects", (req: Request, res: Response): void => {
    try {
        const db = readDatabase();
        const projetos = db.tables.Projeto || [];

        const novoId = projetos.length > 0 
            ? Math.max(...projetos.map(p => p.id_projeto || 0)) + 1 
            : 1;

        const novoProjeto: Projeto = {
            id_projeto: novoId,
            nome: req.body.nome || "",
            tipo: req.body.tipo || "Tarefa",
            responsavel: req.body.responsavel || "",
            status: req.body.status || "Em aberto",
            prazo: req.body.prazo || "30 dias",
            prioridade: req.body.prioridade || "Média",
            ...req.body
        };

        projetos.push(novoProjeto);
        db.tables.Projeto = projetos;

        writeDatabase(db);

        res.status(201).json(novoProjeto);
    } catch (error) {
        res.status(500).json({ error: "Erro ao criar novo projeto." });
    }
});

// 4. EDITAR DEMANDA
app.put("/api/projects/:id", (req: Request, res: Response): void => {
    try {
        const rawId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
        const id = parseInt(rawId, 10);
        const db = readDatabase();
        const index = db.tables.Projeto.findIndex(p => p.id_projeto === id);

        if (index === -1) {
            res.status(404).json({ error: "Projeto não encontrado." });
            return;
        }

        db.tables.Projeto[index] = {
            ...db.tables.Projeto[index],
            ...req.body,
            id_projeto: id
        };

        writeDatabase(db);

        res.json(db.tables.Projeto[index]);
    } catch (error) {
        res.status(500).json({ error: "Erro ao editar o projeto." });
    }
});

// app.listen(PORT, () => {
//     console.log(`Servidor está sendo ativado na porta ${PORT}`);
// });

// Gabriel Thomaz Gambaroni
// DETALHES DA DEMANDA, COMENTÁRIOS E HISTÓRICO

// --- 1. BUSCAR DETALHES DA DEMANDA POR ID --- 
app.get('/api/demandas/:id', (req: Request, res: Response): void => {
    try {
        const id = Number(req.params.id);
        const demandas = data.tables.Demanda || [];
        
        const demanda = demandas.find(d => d.id_demanda === id);

        if (!demanda) {
            res.status(404).json({ erro: "Demanda não encontrada." });
            return;
        }
       const nome_responsavel = {...demanda, responsavel: data.tables.Utilizador.find(user => user.id_utilizador === demanda.id_utilizador)?.nome_uti || "Não tem Responsavel"}

        res.json(nome_responsavel);
    } catch (error) {
        res.status(500).json({ error: "Erro ao buscar detalhes da demanda." });
    }
});

// --- 2. ROTAS PARA COMENTÁRIOS DA DEMANDA (Tela de Detalhes) ---

// Listar comentários
app.get('/api/demandas/:id/comentarios', (req: Request, res: Response): void => {
    try {
        const id = Number(req.params.id);
        const comentarios = data.tables.Comentario || [];
        const comentariosDemanda = comentarios.filter(c => c.id_demanda === id);

        const historico_comentarios = comentariosDemanda.map(comentario => {
        return {
                texto: comentario.texto,
                data: new Date(comentario.data_comentario),
                responsavel: data.tables.Utilizador.find(user => user.id_utilizador === comentario.id_utilizador)?.nome_uti || "Desconhecido"
            };
        });


        
        res.status(200).json(historico_comentarios);
    } catch (error) {
        res.status(500).json({ error: "Erro ao buscar os comentários." });
    }
});

// Adicionar comentário
app.post('/api/demandas/:id/comentarios', (req: Request, res: Response): void => {
    try {
        const id = Number(req.params.id);

        if (!data.tables.Comentario) {
            data.tables.Comentario = [];
        }

        const comentarios = data.tables.Comentario;
        const novoId = comentarios.length > 0
            ? Math.max(...comentarios.map(c => c.id_comentario || 0)) + 1
            : 1;

        const novoComentario = {
            id_utilizador: Number(req.body.id_utilizador),
            id_comentario: novoId,
            id_demanda: id,
            texto: req.body.texto || req.body.descricao_historico || "",
            data_comentario: new Date().toISOString().split('T')[0]
        };

        comentarios.push(novoComentario);
        data.tables.Comentario = comentarios; 
        writeDatabase(data);

        res.status(201).json(novoComentario);
    } catch (error) {
        res.status(500).json({ error: "Erro ao guardar o comentário." });
    }
});

// --- 3. ROTA PARA O HISTÓRICO DE AUDITORIA (Página historical.html) ---

app.get("/historical/:id_demanda", (req: Request, res: Response): void => {
    try {
        const id_demanda = Number(req.params.id_demanda);
        if (!id_demanda) { 
            res.status(404).json({ mensagem: "Ausência de ID da demanda" });
            return;
        }
        
        const demanda = (data.tables.Demanda || []).find(registro => registro.id_demanda === id_demanda);
        if (!demanda) { 
            res.status(401).json({ mensagem: "Demanda inexistente" });
            return;
        }

        const nome_demanda = demanda.titulo;
        const data_historico = (data.tables.Historico || []).filter(registro => registro.id_demanda === id_demanda);

        const historico = data_historico.map(alteracao => {
            const user = (data.tables.Utilizador || []).find(u => u.id_utilizador === alteracao.id_utilizador);
            return {
                responsavel: user ? user.nome_uti : "Desconhecido",
                data: new Date(alteracao.data_historico),
                alteracao: alteracao.descricao_historico
            };
        });

        res.status(200).json({ nome_demanda, historico });
    } catch (error) {
        res.status(500).json({ error: "Erro ao buscar o histórico da demanda." });
    }
});

// Vitor Leme Corrêa
// CRIAÇÃO DE DEMANDA

// Vitor Leme Corrêa
// PROJETOS
