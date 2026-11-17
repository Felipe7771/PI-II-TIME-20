// Este arquivo está compartilhando todas as APIs em um arquivo só para funcionamento global
// Cada Parte do arquivo ainda continuará autoral, nenhum outro desenvolvedor mexeu e não irá mexer nas APIs dos outros

import express, { Request, Response } from "express";
import data from '../database.json';

import fs from "fs";
import path from "path";
import cors from "cors";

const app = express();
const PORT = 3000;

app.use(express.json());
app.use(cors());

// Erick KItamura
// LOGIN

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

app.listen(PORT, () => {
    console.log(`Servidor está sendo ativado na porta ${PORT}`);
});

// Gabriel Thomaz Gambaroni
// DETALHES DEMANDA

// Simulação de base de dados em memória estruturada 
let db = {
  projetos: [
    { id_projeto: 1, titulo_pro: "Sistema de Gestão", descricao_pro: "Portal interno", criado_em: "2026-10-01" }
  ],
  utilizadores: [
    { id_utilizador: 1, nome_uti: "Colaborador", email: "colaborador@email.com", senha_uti: "123456", cargo: "Desenvolvedor", ativo: true }
  ],
  desenvolve: [
    { id_projeto: 1, id_utilizador: 1 }
  ],
  demandas: [
    { id_demanda: 1, titulo: "Criar tela de login", descricao_dem: "Implementar autenticação JWT", tipo: "Feature", prioridade: "Alta", status1: "Em Progresso", prazo_finalizacao: "2026-10-30", criado_em: "2026-10-10", atualizado_em: "2026-10-12", id_projeto: 1, id_utilizador: 1 }
  ],
  historico: [
    { id_historico: 1, id_demanda: 1, id_utilizador: 1, data_historico: "2026-10-10T10:00:00", descricao_historico: "Demanda criada" }
  ]
};

// --- ROTAS PARA PROJETO ---
app.get('/api/projetos', (req, res) => {
  res.json(db.projetos);
});

app.post('/api/projetos', (req, res) => {
  const novoProjeto = { id_projeto: db.projetos.length + 1, ...req.body };
  db.projetos.push(novoProjeto);
  res.status(201).json(novoProjeto);
});

// --- ROTAS PARA UTILIZADOR ---
app.get('/api/utilizadores', (req, res) => {
  res.json(db.utilizadores);
});

app.post('/api/utilizadores', (req, res) => {
  const novoUtilizador = { id_utilizador: db.utilizadores.length + 1, ativo: true, ...req.body };
  db.utilizadores.push(novoUtilizador);
  res.status(201).json(novoUtilizador);
});

// --- ROTAS PARA DEMANDA ---
app.get('/api/demandas', (req, res) => {
  res.json(db.demandas);
});

app.post('/api/demandas', (req, res) => {
  const novaDemanda = { id_demanda: db.demandas.length + 1, ...req.body };
  db.demandas.push(novaDemanda);
  res.status(201).json(novaDemanda);
});

// --- ROTAS PARA HISTÓRICO ---
app.get('/api/historico', (req, res) => {
  res.json(db.historico);
});

app.post('/api/historico', (req, res) => {
  const novoHistorico = { id_historico: db.historico.length + 1, data_historico: new Date().toISOString(), ...req.body };
  db.historico.push(novoHistorico);
  res.status(201).json(novoHistorico);
});

app.listen(PORT, () => {
  console.log(`API a correr em http://localhost:${PORT}`);
});

// Vitor Leme Corrêa
// CRIAÇÃO DE DEMANDA

// Vitor Leme Corrêa
// PROJETOS

// AUTORES DO ARQUIVO: @Felipe7771 e Vitor Leme
// ==========================================

app.use(express.json()); // Para comportar requisições e respostas em JSON

// Caminho absoluto para o banco de dados (voltar uma pasta a partir de src)
const dbPath = path.join(__dirname, '..', 'database.json');

// Função auxiliar para ler o banco de dados atualizado
const readDB = () => {
    const data = fs.readFileSync(dbPath, 'utf-8');
    return JSON.parse(data);
};

// Função auxiliar para salvar no banco de dados
const writeDB = (data: any) => {
    fs.writeFileSync(dbPath, JSON.stringify(data, null, 2), 'utf-8');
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

// 2. POST /demandas -> Criar nova demanda com regras estritas
app.post("/demandas", (req: Request, res: Response): any => {
    try {
        const db = readDB();
        const { titulo, descricao_dem, tipo, prioridade, id_projeto, id_utilizador, prazo_finalizacao } = req.body;

        // VALIDAÇÃO 1: Campos obrigatórios
        if (!titulo || !descricao_dem || !tipo || !prioridade || !id_projeto) {
            return res.status(400).json({ erro: "Campos obrigatórios ausentes: titulo, descricao_dem, tipo, prioridade ou id_projeto." });
        }

        // VALIDAÇÃO 2: Tipos permitidos (Regra da professora)
        const tiposPermitidos = ["Tarefa", "Defeito", "Melhoria", "Documentação"];
        if (!tiposPermitidos.includes(tipo)) {
            return res.status(400).json({ erro: `Tipo inválido. Permitidos: ${tiposPermitidos.join(", ")}` });
        }

        // VALIDAÇÃO 3: Prioridades permitidas (Regra da professora)
        const prioridadesPermitidas = ["Crítica", "Alta", "Média", "Baixa"];
        if (!prioridadesPermitidas.includes(prioridade)) {
            return res.status(400).json({ erro: `Prioridade inválida. Permitidas: ${prioridadesPermitidas.join(", ")}` });
        }

        // VALIDAÇÃO 4: Verificar se o projeto existe
        const projetoExiste = db.tables.Projeto.find((p: any) => p.id_projeto === id_projeto);
        if (!projetoExiste) {
            return res.status(400).json({ erro: "O id_projeto informado não existe no banco de dados." });
        }

        // VALIDAÇÃO 5: Verificar se utilizador existe (se for enviado)
        if (id_utilizador) {
            const userExiste = db.tables.Utilizador.find((u: any) => u.id_utilizador === id_utilizador);
            if (!userExiste) {
                return res.status(400).json({ erro: "O id_utilizador informado não existe no banco de dados." });
            }
        }

        // VALIDAÇÃO 6: Formato do prazo finalização (se for enviado, deve ser YYYY-MM-DD)
        if (prazo_finalizacao && !/^\d{4}-\d{2}-\d{2}$/.test(prazo_finalizacao)) {
            return res.status(400).json({ erro: "Formato de prazo inválido. Use AAAA-MM-DD." });
        }

        // GERAÇÃO AUTOMÁTICA NO SERVIDOR
        const hoje = new Date().toISOString().split('T')[0]; 
        const demandas = db.tables.Demanda;
        const novoId = demandas.length > 0 ? Math.max(...demandas.map((d: any) => d.id_demanda)) + 1 : 1;

        // Montar a demanda a ser salva
        const novaDemanda = {
            id_demanda: novoId,
            titulo,
            descricao_dem,
            tipo,
            prioridade,
            status: "aberto", // Definido automaticamente pelo servidor (conforme acordo da equipe)
            prazo_finalizacao: prazo_finalizacao || null,
            criado_em: hoje,       // Automático
            atualizado_em: hoje,   // Automático
            id_projeto,
            id_utilizador: id_utilizador || null
        };

        // Salvar e persistir no JSON
        db.tables.Demanda.push(novaDemanda);
        writeDB(db);

        // Sucesso
        return res.status(201).json(novaDemanda);

    } catch (error) {
        console.error("Erro na rota POST /demandas:", error);
        return res.status(500).json({ erro: "Erro interno no servidor." });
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
            status_pro: "ativo" // Nasce automaticamente como ativo
        };

        db.tables.Projeto.push(novoProjeto);
        writeDB(db);

        return res.status(201).json(novoProjeto);
    } catch (error) {
        return res.status(500).json({ erro: "Erro interno ao criar projeto." });
    }
});

// PUT /projetos/:id/finalizar -> "Deletar" (Mudar status para finalizado)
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

        // Altera apenas o status em vez de apagar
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

app.get("/projetos/:id", (req: Request, res: Response) => {
    //const db = readDB();
    const id = parseInt(req.params.id as string);
    const usuario = data.tables.Utilizador.find((p: any) => p.id_utilizador === id);

    if (!usuario) {
        return res.status(404).json({ erro: "Usuário não encontrado." });
    }

    const cargo = usuario.cargo;

    if (cargo === "administrador") {
        const guardar_projetos = data.tables.Projeto; //verifica o cargo do susuario, caso seja adm mostra todos, caso seja lider ele compara o ID do utilizados com ID do projeto para saber qual mostrar na tela.
        const barraprojetos = guardar_projetos.map(p => {
            return {
                ...p,
                demandas: data.tables.Demanda.filter(d => d.id_projeto === p.id_projeto).length,
                baixo: data.tables.Demanda.filter(d => d.id_projeto === p.id_projeto && d.prioridade === "baixa").length,
                media: data.tables.Demanda.filter(d => d.id_projeto === p.id_projeto && d.prioridade === "media").length,
                alta: data.tables.Demanda.filter(d => d.id_projeto === p.id_projeto && d.prioridade === "alta").length,
                critica: data.tables.Demanda.filter(d => d.id_projeto === p.id_projeto && d.prioridade === "critica").length,
                aberto: data.tables.Demanda.filter(d => d.id_projeto === p.id_projeto && d.status === "aberto").length,
                andamento: data.tables.Demanda.filter(d => d.id_projeto === p.id_projeto && d.status === "andamento").length,
                encerrado: data.tables.Demanda.filter(d => d.id_projeto === p.id_projeto && (d.status === "concluido" || d.status === "cancelado")).length,
            }
        });
        return res.status(200).json(barraprojetos);
    } else { 
        data.tables.Pertencimento.filter((p: any) => p.id_utilizador === id);
        const projetosDoUsuario = data.tables.Pertencimento
            .filter((p: any) => p.id_utilizador === id)
            .map((p: any) => data.tables.Projeto.find((proj: any) => proj.id_projeto === p.id_projeto))
            .filter((proj: any) => proj !== undefined); 

            const barraprojetos = projetosDoUsuario.map((p: any) => {
            return {
                ...p,
                demandas: data.tables.Demanda.filter(d => d.id_projeto === p.id_projeto).length,
                baixo: data.tables.Demanda.filter(d => d.id_projeto === p.id_projeto && d.prioridade === "baixa").length,
                media: data.tables.Demanda.filter(d => d.id_projeto === p.id_projeto && d.prioridade === "media").length,
                alta: data.tables.Demanda.filter(d => d.id_projeto === p.id_projeto && d.prioridade === "alta").length,
                critica: data.tables.Demanda.filter(d => d.id_projeto === p.id_projeto && d.prioridade === "critica").length,
                aberto: data.tables.Demanda.filter(d => d.id_projeto === p.id_projeto && d.status === "aberto").length,
                andamento: data.tables.Demanda.filter(d => d.id_projeto === p.id_projeto && d.status === "andamento").length,
                encerrado: data.tables.Demanda.filter(d => d.id_projeto === p.id_projeto && (d.status === "concluido" || d.status === "cancelado")).length,
            }
        });

        return res.status(200).json(barraprojetos);
    }
});

// GET /projetos/:id/demandas -> Retorna todas as demandas vinculadas a um projeto específico
app.get("/projetos/:id/demandas", (req: Request, res: Response): any => {
    try {
        const idProjeto = parseInt(req.params.id as string);

        // Filtra na tabela Demanda quais possuem o id_projeto igual ao parâmetro da URL
        const demandasDoProjeto = data.tables.Demanda.filter(
            (d: any) => d.id_projeto === idProjeto
        );

        return res.status(200).json(demandasDoProjeto);
    } catch (error) {
        console.error("Erro ao buscar demandas do projeto:", error);
        return res.status(500).json({ erro: "Erro interno ao buscar demandas." });
    }
});

app.get("/utilizadores", (req: Request, res: Response): any => {
    try {
        return res.status(200).json(data.tables.Utilizador);
    } catch (error) {
        console.error("Erro ao buscar utilizadores:", error);
        return res.status(500).json({ erro: "Erro interno ao buscar utilizadores." });
    }
});