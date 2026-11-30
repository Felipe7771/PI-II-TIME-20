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
// LOGIN (rotas no arquivo src/login.ts)
// Formato de um usuário na tabela Utilizador do database.json
interface Usuario {
    id_utilizador: number;
    nome_uti: string;
    email: string;
    senha_uti: string;
    cargo: string; 
    ativo: boolean;  
}

// Lista de usuários carregada do database.json
const usuarios: Usuario[] = data.tables.Utilizador;

// Tira a senha antes de mandar o usuário para o front-end (nunca enviar senha!)
function semSenha(usuario: Usuario) {
    const { senha_uti, ...dados } = usuario;
    return { ...dados, perfil: usuario.cargo };
}

// POST /login
// Recebe { email, senha } e devolve os dados do usuário (sem senha).
// O front (login1.js) salva nome_uti e cargo no localStorage.
app.post("/login", (req: Request, res: Response) => {
    const { email, senha } = req.body ?? {};

    // 1) Campos vazios -> 400 (requisição inválida)
    if (!email || !senha) {
        res.status(400).json({
            mensagem: "E-mail e senha são obrigatórios."
        });
        return;
    }

    // 2) Procura alguém com esse e-mail E essa senha
    const usuario = usuarios.find(
        (u) => u.email === email && u.senha_uti === senha
    );

    // 3) Não achou -> 401 (não autorizado)
    if (!usuario) {
        res.status(401).json({
            mensagem: "E-mail ou senha inválidos."
        });
        return;
    }

    // 4) Achou, mas está desativado -> 403 (proibido)
    if (!usuario.ativo) {
        res.status(403).json({
            mensagem: "Usuário inativo. Fale com o administrador."
        });
        return;
    }

    // 5) Deu tudo certo -> 200 com os dados do usuário
    res.status(200).json(semSenha(usuario));
});

// GET /usuarios
// Lista todos os usuários (sem senha)
app.get("/usuarios", (_req: Request, res: Response) => {
    res.status(200).json(usuarios.map(semSenha));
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

// AUTORES DO ARQUIVO: @Felipe7771 e Vitor Leme
// ==========================================

app.use(express.json());

const dbPath = path.join(__dirname, '..', 'database.json');

const readDB = () => {
    const fileData = fs.readFileSync(dbPath, 'utf-8');
    return JSON.parse(fileData);
};

const writeDB = (dbData: any) => {
    fs.writeFileSync(dbPath, JSON.stringify(dbData, null, 2), 'utf-8');
};

// Função auxiliar para calcular os contadores das barras de progresso de cada projeto
const formatarProjetosComEstatisticas = (projetos: any[], demandas: any[]) => {
    return projetos.map((p: any) => {
        const demandasDoProjeto = demandas.filter((d: any) => d.id_projeto === p.id_projeto);
        return {
            ...p,
            demandas: demandasDoProjeto.length,
            baixo: demandasDoProjeto.filter((d: any) => d.prioridade === "baixa").length,
            media: demandasDoProjeto.filter((d: any) => d.prioridade === "media").length,
            alta: demandasDoProjeto.filter((d: any) => d.prioridade === "alta").length,
            critica: demandasDoProjeto.filter((d: any) => d.prioridade === "critica").length,
            aberto: demandasDoProjeto.filter((d: any) => d.status === "aberto").length,
            andamento: demandasDoProjeto.filter((d: any) => d.status === "andamento").length,
            encerrado: demandasDoProjeto.filter((d: any) => d.status === "concluido" || d.status === "cancelado").length,
        };
    });
};

// GET /projetos -> Retornar todos os projetos pré-cadastrados
app.get("/projetos", (req: Request, res: Response) => {
    try {
        const db = readDB();
        res.status(200).json(db.tables.Projeto);
    } catch (error) {
        res.status(500).json({ erro: "Erro ao ler o banco de dados de projetos." });
    }
});

// POST /demandas -> Criar nova demanda
app.post("/demandas", async (req: Request, res: Response) => {

    let conn;

    try {
        conn = await getConn();
        const { titulo, descricao_dem, tipo, prioridade, status, id_projeto, id_utilizador, prazo_finalizacao } = req.body;

        const id_pessoalogada = Number (req.body.id_pessoalogada) 

        // VALIDAÇÃO 1: Campos obrigatórios
        if (!titulo || !descricao_dem || !tipo || !prioridade || !id_projeto) {
            return res.status(400).json({ erro: "Campos obrigatórios ausentes: titulo, descricao_dem, tipo, prioridade ou id_projeto." });
        }

        // Normaliza para minúsculo para evitar conflito com o front-end
        const tipoNormalizado = tipo.toLowerCase();
        const prioridadeNormalizada = prioridade.toLowerCase();

        // VALIDAÇÃO 2: Tipos permitidos
        const tiposPermitidos = ["tarefa", "defeito", "melhoria", "documentacao",];
        if (!tiposPermitidos.includes(tipoNormalizado)) {
            return res.status(400).json({ erro: `Tipo inválido. Permitidos: ${tiposPermitidos.join(", ")}` });
        }

        // VALIDAÇÃO 3: Prioridades permitidas
        const prioridadesPermitidas = ["critica", "alta", "media", "baixa"];
        if (!prioridadesPermitidas.includes(prioridadeNormalizada)) {
            return res.status(400).json({ erro: `Prioridade inválida. Permitidas: ${prioridadesPermitidas.join(", ")}` });
        }

        // Permite somente status de aberto ou andamento
        const statusNormalizado = status ? status.toLowerCase() : "aberto";
        const statusPermitidos = ["aberto", "andamento"];
        if (!statusPermitidos.includes(statusNormalizado)) {
            return res.status(400).json({ erro: `Status inválido para criação. Permitidos: ${statusPermitidos.join(", ")}` });
        }


        if (!id_pessoalogada) {
            return res.status(400).json({ erro: "Usuario não encontrado"});
        }

        const cargodb = await conn.execute(
            `SELECT cargo as "cargo" FROM utilizador WHERE id_utilizador = :id AND ativo = 1`,
            { id: id_pessoalogada}
        );
        const cargo = cargodb.rows?.[0] as { cargo: string } | undefined;

        const id_cargo = cargo?.cargo

        if (!id_cargo || id_cargo === "membro") {
            return res.status(400).json({ erro: "Cargo invalido"});
        }


        // VALIDAÇÃO 4: Formato do prazo finalização
        if (prazo_finalizacao && !/^\d{4}-\d{2}-\d{2}$/.test(prazo_finalizacao)) {
            return res.status(400).json({ erro: "Formato de prazo inválido. Use AAAA-MM-DD." });
        }

        // GERAÇÃO AUTOMÁTICA NO SERVIDOR
        const hoje = new Date(); 


        const result = await conn.execute(
            `INSERT INTO demanda (titulo, descricao_dem, tipo, prioridade, status, prazo_finalizacao, criado_em, atualizado_em, id_projeto, id_utilizador)
             VALUES (:titulo, :descricao_dem, :tipoNormalizado, :prioridadeNormalizada, :status, TO_DATE(:prazo_finalizacao, 'YYYY-MM-DD'), :hoje, :hoje_atualizado, :id_projeto, :id_utilizador)`,
            { titulo, descricao_dem, tipoNormalizado, prioridadeNormalizada, status, prazo_finalizacao, hoje, hoje_atualizado: hoje, id_projeto, id_utilizador  },
        );

        if (result.rowsAffected === 0) {
            return res.status(404).json({ mensagem: "Demanda Não Encontrada" });
        }


        const demandadb = await conn.execute(
            `SELECT max(id_demanda) as "id_demanda" FROM demanda`
        );

        const resultado = demandadb.rows?.[0] as { id_demanda: number } | undefined;

        const guardar_id_demanda = resultado?.id_demanda 


        await conn.execute(
            `INSERT INTO Historico (id_demanda, id_utilizador, data_historico, descricao_historico) VALUES (:guardar_id_demanda, :id_pessoalogada, :hoje, :texto_alteracao)`,
            { guardar_id_demanda, id_pessoalogada, hoje, texto_alteracao: "Demanda Criada!" }
        );

        await conn.commit(); // garantir que ambas as mudanças ocorram juntas


        return res.status(201).json({
            mensagem: "Demanda cadastrada com sucesso!"
        });


        



    } catch (error) {
        console.error("Erro na rota POST /demandas:", error);
        return res.status(500).json({ erro: error });
    }
    finally {
        if (conn) await conn.close();
    }
});

// POST /projetos -> Criar novo projeto
app.post("/projetos", (req: Request, res: Response): any => {
    try {
        const db = readDB();
        const { titulo_pro, descricao_pro } = req.body;

        if (!titulo_pro || !descricao_pro) {
            return res.status(400).json({ erro: "Campos obrigatórios ausentes: titulo_pro e descricao_pro." });
        }

        const projetos = db.tables.Projeto;
        const novoId = projetos.length > 0 ? Math.max(...projetos.map((p: any) => p.id_projeto)) + 1 : 1;
        const hoje = new Date().toISOString().split('T')[0];

        const novoProjeto = {
            id_projeto: novoId,
            titulo_pro,
            descricao_pro,
            criado_em: hoje,
            status_pro: "ativo"
        };

        db.tables.Projeto.push(novoProjeto);
        writeDB(db);

        return res.status(201).json(novoProjeto);
    } catch (error) {
        return res.status(500).json({ erro: "Erro interno ao criar projeto." });
    }
});

// PUT /projetos/:id/finalizar -> Mudar status para finalizado
app.put("/projetos/:id/finalizar", (req: Request, res: Response): any => {
    try {
        const db = readDB();
        const id = parseInt(req.params.id as string);

        const projeto = db.tables.Projeto.find((p: any) => p.id_projeto === id);
        
        if (!projeto) {
            return res.status(404).json({ erro: "Projeto não encontrado." });
        }

        if (projeto.status_pro === "finalizado") {
            return res.status(400).json({ erro: "Este projeto já está finalizado." });
        }

        projeto.status_pro = "finalizado";
        writeDB(db);

        return res.status(200).json({ 
            mensagem: "Projeto finalizado com sucesso.",
            projeto: projeto 
        });
    } catch (error) {
        return res.status(500).json({ erro: "Erro interno ao finalizar projeto." });
    }
});

// GET /projetos/:id -> Retorna projetos filtrados por cargo (administrador ou líder/membro)
app.get("/projetos/:id", (req: Request, res: Response): any => {
    try {
        const db = readDB(); // Agora lê sempre os dados atualizados do arquivo
        const id = parseInt(req.params.id as string);
        const usuario = db.tables.Utilizador.find((p: any) => p.id_utilizador === id);

        if (!usuario) {
            return res.status(404).json({ erro: "Usuário não encontrado." });
        }

        if (usuario.cargo === "administrador") {
            const barraprojetos = formatarProjetosComEstatisticas(db.tables.Projeto, db.tables.Demanda);
            return res.status(200).json(barraprojetos);
        } else { 
            const projetosDoUsuario = db.tables.Pertencimento
                .filter((p: any) => p.id_utilizador === id)
                .map((p: any) => db.tables.Projeto.find((proj: any) => proj.id_projeto === p.id_projeto))
                .filter((proj: any) => proj !== undefined); 

            const barraprojetos = formatarProjetosComEstatisticas(projetosDoUsuario, db.tables.Demanda);
            return res.status(200).json(barraprojetos);
        }
    } catch (error) {
        console.error("Erro ao carregar projetos do usuário:", error);
        return res.status(500).json({ erro: "Erro interno ao buscar projetos." });
    }
});

// GET /projetos/:id/demandas -> Retorna todas as demandas vinculadas a um projeto específico
app.get("/projetos/:id/demandas", (req: Request, res: Response): any => {
    try {
        const db = readDB();
        const idProjeto = parseInt(req.params.id as string);

        const demandasDoProjeto = db.tables.Demanda.filter(
            (d: any) => d.id_projeto === idProjeto
        );

        return res.status(200).json(demandasDoProjeto);
    } catch (error) {
        console.error("Erro ao buscar demandas do projeto:", error);
        return res.status(500).json({ erro: "Erro interno ao buscar demandas." });
    }
});

// GET /utilizadores -> Retorna todos os utilizadores
app.get("/utilizadores", (req: Request, res: Response): any => {
    try {
        const db = readDB();
        return res.status(200).json(db.tables.Utilizador);
    } catch (error) {
        console.error("Erro ao buscar utilizadores:", error);
        return res.status(500).json({ erro: "Erro interno ao buscar utilizadores." });
    }
});