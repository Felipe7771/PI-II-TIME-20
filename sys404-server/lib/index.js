"use strict";
// Este arquivo está compartilhando todas as APIs em um arquivo só para funcionamento global
// Cada Parte do arquivo ainda continuará autoral, nenhum outro desenvolvedor mexeu e não irá mexer nas APIs dos outros
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __rest = (this && this.__rest) || function (s, e) {
    var t = {};
    for (var p in s) if (Object.prototype.hasOwnProperty.call(s, p) && e.indexOf(p) < 0)
        t[p] = s[p];
    if (s != null && typeof Object.getOwnPropertySymbols === "function")
        for (var i = 0, p = Object.getOwnPropertySymbols(s); i < p.length; i++) {
            if (e.indexOf(p[i]) < 0 && Object.prototype.propertyIsEnumerable.call(s, p[i]))
                t[p[i]] = s[p[i]];
        }
    return t;
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
var _a;
Object.defineProperty(exports, "__esModule", { value: true });
require("dotenv/config");
const db_1 = require("./db");
const express_1 = __importDefault(require("express"));
// import data from '../database.json';
// import fs from "fs";
// import path from "path";
const cors_1 = __importDefault(require("cors"));
const app = (0, express_1.default)();
app.use(express_1.default.json());
app.use((0, cors_1.default)());
iniciarServidor();
const PORT = Number((_a = process.env.PORT) !== null && _a !== void 0 ? _a : 3000); // ou a porta programada na .env OU padrão 3000
function iniciarServidor() {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            yield (0, db_1.initPool)();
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
    });
}
function encerrarServidor() {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            yield (0, db_1.closePool)();
            console.log("Servidor encerrado com sucesso.");
            process.exit(0);
        }
        catch (erro) {
            console.error("Falha ao encerrar o servidor: ", erro);
            process.exit(1);
        }
    });
}
// Lista de usuários carregada do database.json
const usuarios = database_json_1.default.tables.Utilizador;
// Tira a senha antes de mandar o usuário para o front-end (nunca enviar senha!)
// e converte "ativo" (0/1) para boolean, mantendo o mesmo formato de antes para o front.
function semSenha(usuario) {
    const { senha_uti } = usuario, dados = __rest(usuario, ["senha_uti"]);
    return Object.assign(Object.assign({}, dados), { ativo: usuario.ativo === 1, perfil: usuario.cargo });
}
// POST /login
// Recebe { email, senha }, busca o usuário direto no Oracle e devolve os dados (sem senha).
// O front (login1.js) salva id_utilizador no localStorage.
app.post("/login", (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    var _a, _b, _c;
    var _d, _e;
    let conn;
    try {
        const email = String((_d = (_a = req.body) === null || _a === void 0 ? void 0 : _a.email) !== null && _d !== void 0 ? _d : "").trim().toLowerCase();
        const senha = String((_e = (_b = req.body) === null || _b === void 0 ? void 0 : _b.senha) !== null && _e !== void 0 ? _e : "");
        // 1) Campos vazios -> 400
        if (!email || !senha) {
            res.status(400).json({ mensagem: "E-mail e senha são obrigatórios." });
            return;
        }
        conn = yield (0, db_1.getConn)();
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
        const result = yield conn.execute(sql, { email });
        const usuario = (_c = result.rows) === null || _c === void 0 ? void 0 : _c[0];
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
    }
    catch (erro) {
        console.error("Erro ao realizar login:", erro);
        res.status(500).json({ mensagem: "Erro ao realizar login." });
    }
    finally {
        if (conn)
            yield conn.close();
    }
}));
// GET /usuarios
// Lista todos os usuários (sem senha)
app.get("/usuarios", (_req, res) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    let conn;
    try {
        conn = yield (0, db_1.getConn)();
        const result = yield conn.execute(`SELECT id_utilizador AS "id_utilizador", nome_uti AS "nome_uti",
                    email AS "email", senha_uti AS "senha_uti",
                    cargo AS "cargo", ativo AS "ativo"
               FROM utilizador
              ORDER BY id_utilizador`);
        return res.status(200).json(((_a = result.rows) !== null && _a !== void 0 ? _a : []).map(semSenha));
    }
    catch (erro) {
        console.error(erro);
        return res.status(500).json({ mensagem: "Erro ao listar usuários!" });
    }
    finally {
        if (conn)
            yield conn.close();
    }
}));
const CargosValidos = ["membro", "lider", "administrador"];
const sql_demandas_DASHBOARD = `SELECT 
d.id_demanda as "id_demanda", d.titulo as "titulo", 
d.tipo as "tipo", d.prioridade as "prioridade", d.status as "status", 
d.prazo_finalizacao as "prazo_finalizacao", d.id_projeto as "id_projeto"
FROM Demanda d`; // base de exibição para ambos cargos, mas com filtros diferentes
function pegar_DadosPadraoDashboard(demandas) {
    // 1. Pegar o número de demandas em aberto
    // 2. Pegar o número de demandas por status
    // 3. Pegar tres demandas criticas mais proximas do prazo
    let toJson = {};
    // numero de Demandas NÃO canceladas
    const dem_pendentes = demandas.filter(dem => !["cancelado", "concluido"].includes(dem.status)).length;
    const dem_abertas = demandas.filter(dem => dem.status === "aberto").length;
    const dem_andamento = demandas.filter(dem => dem.status === "andamento").length;
    const dem_revisao = demandas.filter(dem => dem.status === "revisao").length;
    const dem_concluida = demandas.filter(dem => dem.status === "concluido").length;
    const dem_cancelamento = demandas.filter(dem => dem.status === "cancelado").length;
    const dem_criticas = demandas.filter(dem => dem.prioridade === "critica" && !["cancelado", "concluido"].includes(dem.status));
    // ordena as demandas de prazo mais recente para a mais antiga
    // negativo: a vem primeiro
    // positivo: b vem primeiro
    const criticas_proximas = [...dem_criticas].sort(
    // entre os elementos da lista
    (a, b) => {
        return new Date(a.prazo_finalizacao).getTime() - new Date(b.prazo_finalizacao).getTime();
    });
    const tres_principais_criticas = criticas_proximas.slice(0, 3); // pegar 3
    // apenas demandas não concluidas e não repetidas
    const dem_pendencia = demandas.filter(dem => !["cancelado", "concluido"].includes(dem.status) && !tres_principais_criticas.includes(dem));
    // ordena as demandas de prazo mais recente para a mais antiga
    // negativo: a vem primeiro
    // positivo: b vem primeiro
    const demandas_proximas = [...dem_pendencia].sort(
    // entre os elementos da lista
    (a, b) => {
        return new Date(a.prazo_finalizacao).getTime() - new Date(b.prazo_finalizacao).getTime();
    });
    const tres_principais_demandas = demandas_proximas.slice(0, 3); // pegar 3
    toJson = Object.assign(Object.assign({}, toJson), { numeroDemandas: dem_pendentes, numeroAbertas: dem_abertas, numeroAndamento: dem_andamento, numeroRevisao: dem_revisao, numeroConcluidas: dem_concluida, numeroCancelamento: dem_cancelamento, demandasCriticas: tres_principais_criticas, demandasProximas: tres_principais_demandas });
    return toJson; // retornar dados
}
app.get("/dashboard/:id", (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    // Lógica:
    // pegar id do usuário atual e verificar o cargo
    // membro: analise quantidade de demandas, criticas e próximas a partir do projeto que está
    // lider: analise quantidade de demandas, criticas e próximas a partir dos projetos que está
    // administrativo: analise quantidade de demandas, criticas e próximas de todos os projetos
    var _a;
    const id = Number(req.params.id);
    if (!id) {
        return res.status(401).json({ mensagem: "Ausencia de ID" });
    }
    let conn;
    try {
        // =============== VERIFICANDO SE O USUÁRIO EXISTE E PEGANDO O CARGO ===============
        conn = yield (0, db_1.getConn)();
        let sql = `SELECT cargo as "cargo" FROM Utilizador WHERE id_utilizador = :id`;
        const userdb = yield conn.execute(sql, { id });
        const user = (_a = userdb.rows) === null || _a === void 0 ? void 0 : _a[0]; // define resultado como um objeto com a propriedade cargo, ou undefined se não houver resultado
        if (!user) {
            return res.status(404).json({ mensagem: "Utilizador inexistente" });
        }
        const cargo = user.cargo;
        if (!CargosValidos.includes(cargo)) {
            return res.status(400).json({ mensagem: "Cargo inválido" });
        }
        // ================ PEGANDO DADOS DE DEMANDAS PARA O DASHBOARD ================
        let toJson = {};
        let demandas;
        let sql_demandas = "";
        switch (cargo) {
            case "membro":
            case "lider":
                sql_demandas = sql_demandas_DASHBOARD + `, Projeto p, Pertencimento prt 
                WHERE prt.id_utilizador = :id AND prt.id_projeto = p.id_projeto AND p.id_projeto = d.id_projeto`; // pegar demandas do projeto que está vinculado com o usuário
                break;
            case "administrador":
                sql_demandas = sql_demandas_DASHBOARD; // adiministrador vê todas as demandas, sem filtro de projeto
        }
        let projsdb;
        if (cargo === "administrador") {
            projsdb = yield conn.execute(sql_demandas);
        }
        else {
            projsdb = yield conn.execute(sql_demandas, { id });
        }
        demandas = projsdb.rows;
        toJson = pegar_DadosPadraoDashboard(demandas);
        return res.status(200).json(toJson);
    }
    catch (error) {
        return res.status(500).json({ mensagem: `Erro interno do servidor: ${error}` });
    }
    finally {
        if (conn)
            yield conn.close();
    }
}));
// 3 horas
app.get("/dashanalysis", (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    const { tipo, prioridade } = req.query;
    const id = Number(req.query.id);
    if (!id) {
        return res.status(401).json({ mensagem: "Ausencia de ID" });
    }
    const tipoFiltro = typeof tipo === "string" && tipo !== "" ? tipo : undefined;
    const prioridadeFiltro = typeof prioridade === "string" && prioridade !== "" ? prioridade : undefined;
    if (!tipoFiltro && !prioridadeFiltro) {
        res.status(400).json({ mensagem: "Filtros inválidos." });
    }
    let conn;
    try {
        // =============== VERIFICANDO SE O USUÁRIO EXISTE E PEGANDO O CARGO ===============
        conn = yield (0, db_1.getConn)();
        let sql = `SELECT cargo as "cargo" FROM Utilizador WHERE id_utilizador = :id`;
        const userdb = yield conn.execute(sql, { id });
        const user = (_a = userdb.rows) === null || _a === void 0 ? void 0 : _a[0]; // define resultado como um objeto com a propriedade cargo, ou undefined se não houver resultado
        if (!user) {
            return res.status(404).json({ mensagem: "Utilizador inexistente" });
        }
        const cargo = user.cargo;
        if (!CargosValidos.includes(cargo)) {
            return res.status(400).json({ mensagem: "Cargo inválido" });
        }
        // ============= PEGANDO NUMERO DE DEMANDAS COM FILTROS =============
        let demandas;
        let sql_demandas = "";
        // não contar demandas canceladas ou concluídas (encerradas)
        const demandasValidas = ` WHERE d.status NOT IN ('cancelado', 'concluido') `;
        switch (cargo) {
            case "administrador":
                sql_demandas = sql_demandas_DASHBOARD + demandasValidas; // adiministrador vê todas as demandas, sem filtro de projeto
                break;
            case "membro":
            case "lider":
                sql_demandas = sql_demandas_DASHBOARD + `, Projeto p, Pertencimento prt 
                ` + demandasValidas + `AND prt.id_utilizador = :id AND prt.id_projeto = p.id_projeto AND p.id_projeto = d.id_projeto`; // pegar demandas do projeto que está vinculado com o usuário
                break;
        }
        let projsdb;
        if (cargo === "administrador") {
            projsdb = yield conn.execute(sql_demandas);
        }
        else {
            projsdb = yield conn.execute(sql_demandas, { id });
        }
        demandas = projsdb.rows;
        let demandasFiltradas = [...demandas];
        let num_demandas;
        if (tipo) {
            demandasFiltradas = demandasFiltradas.filter(dem => dem.tipo === tipoFiltro);
        }
        if (prioridade) {
            demandasFiltradas = demandasFiltradas.filter(dem => dem.prioridade === prioridadeFiltro);
        }
        num_demandas = demandasFiltradas.length;
        return res.status(200).json({ numeroDemandas: num_demandas });
    }
    catch (error) {
        return res.status(500).json({ mensagem: `Erro interno do servidor: ${error}` });
    }
    finally {
        if (conn)
            yield conn.close();
    }
}));
app.get("/historical/:id_demanda", (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    // Lógica:
    // pegar nome da demanda
    // pegar nome do responsável, data e conteudo
    var _a;
    const id_demanda = Number(req.params.id_demanda);
    if (!id_demanda) {
        return res.status(404).json({ mensagem: "Ausencia de ID da demanda" });
    }
    let conn;
    try {
        // ============ VERIFICANDO SE A DEMANDA REALMENTE EXISTE =============
        conn = yield (0, db_1.getConn)();
        let sql = `SELECT titulo as "titulo" FROM Demanda WHERE id_demanda = :id`;
        const demandadb = yield conn.execute(sql, { id: id_demanda });
        const demanda = (_a = demandadb.rows) === null || _a === void 0 ? void 0 : _a[0]; // define resultado como um objeto com a propriedade titulo, ou undefined se não houver resultado
        if (!demanda) {
            return res.status(401).json({ mensagem: "Demanda inexistente" });
        }
        // ============ PEGANDO O NOME DA DEMANDA E O HISTÓRICO DE ALTERAÇÕES =============
        const nome_demanda = demanda.titulo;
        // LEFT JOIN: garantir que toda alteração apareça mesmo não tendo nome do utilizador
        let sql_historico = `SELECT
        u.nome_uti AS "nome_utilizador",
        h.data_historico AS "data_historico",
        h.descricao_historico AS "descricao_historico"
        FROM Historico h
        LEFT JOIN Utilizador u
        ON h.id_utilizador = u.id_utilizador
        WHERE h.id_demanda = :id`;
        const historicodb = yield conn.execute(sql_historico, { id: id_demanda });
        const data_historico = historicodb.rows;
        // filtragem dos dados
        // para cada alterção, retornar um dicionario de {responsavel, data, alteração}
        const historico = data_historico.map(alteracao => {
            var _a;
            return {
                responsavel: (_a = alteracao.nome_utilizador) !== null && _a !== void 0 ? _a : 'Usuario Removido',
                data: new Date(alteracao.data_historico),
                alteracao: alteracao.descricao_historico
            };
        });
        return res.status(200).json({ nome_demanda, historico });
    }
    catch (error) {
        return res.status(500).json({ mensagem: `Erro interno do servidor: ${error}` });
    }
    finally {
        if (conn)
            yield conn.close();
    }
}));
// Felipe Capelletti Andrea
// NAVEGADOR
app.get("/sidebar/:id", (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    var _a, _b;
    const id = Number(req.params.id);
    if (!id) {
        return res.status(401).json({ mensagem: "Ausencia de ID" });
    }
    let conn;
    try {
        // =============== VERIFICANDO SE O USUÁRIO EXISTE E PEGANDO O CARGO ===============
        conn = yield (0, db_1.getConn)();
        let sql = `SELECT cargo as "cargo", nome_uti as "nome_uti" FROM Utilizador WHERE id_utilizador = :id`;
        const userdb = yield conn.execute(sql, { id });
        const user = (_a = userdb.rows) === null || _a === void 0 ? void 0 : _a[0]; // define resultado como um objeto com a propriedade cargo, ou undefined se não houver resultado
        if (!user) {
            return res.status(404).json({ mensagem: "Utilizador inexistente" });
        }
        const cargo = user.cargo;
        if (!CargosValidos.includes(cargo)) {
            return res.status(400).json({ mensagem: "Cargo inválido" });
        }
        // ============= PEGANDO NUMERO DE DEMANDAS COM FILTROS =============
        // para membro, identificar qual projeto está
        // para demais, será vazio por inutilidade
        let id_projeto;
        if (cargo === "membro") {
            let sql = `SELECT id_projeto as "id_projeto" FROM Pertencimento WHERE id_utilizador = :id`;
            const pertencimentodb = yield conn.execute(sql, { id });
            const line = (_b = pertencimentodb.rows) === null || _b === void 0 ? void 0 : _b[0];
            id_projeto = line === null || line === void 0 ? void 0 : line.id_projeto;
        }
        return res.status(200).json({ id, nome: user.nome_uti, cargo, id_projeto });
    }
    catch (error) {
        return res.status(500).json({ mensagem: `Erro interno do servidor: ${error}` });
    }
    finally {
        if (conn)
            yield conn.close();
    }
}));
app.get("/demandas/alteracao/:id", (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    const id = Number(req.params.id);
    if (!id) {
        return res.status(401).json({ mensagem: "Ausencia de ID" });
    }
    let conn;
    try {
        conn = yield (0, db_1.getConn)();
        let sql = `SELECT nome_uti as "nome_uti", id_utilizador as "id_utilizador" FROM utilizador WHERE ativo = 1`;
        const utilizadordb = yield conn.execute(sql);
        const utilizadores = utilizadordb.rows;
        sql = `SELECT cargo as "cargo" FROM utilizador WHERE id_utilizador = :id AND ativo = 1`;
        const userdb = yield conn.execute(sql, { id });
        const user = (_a = userdb.rows) === null || _a === void 0 ? void 0 : _a[0];
        const cargo = user === null || user === void 0 ? void 0 : user.cargo;
        if (!cargo)
            return res.status(403).json({ mensagem: "Usuário inválido" });
        return res.status(200).json({ cargo, utilizadores });
    }
    catch (error) {
        return res.status(500).json({ mensagem: `Erro interno do servidor: ${error}` });
    }
    finally {
        if (conn)
            yield conn.close();
    }
}));
app.put("/demandas/alteracao/:id_demanda", (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    const id_demanda = Number(req.params.id_demanda);
    const { titulo, tipo, descricao_dem, prioridade, status, prazo_finalizacao, responsavel, id_utilizador, texto_alteracao, } = req.body;
    let conn;
    try {
        conn = yield (0, db_1.getConn)();
        const agora = new Date();
        const cargodb = yield conn.execute(`SELECT cargo as "cargo" FROM utilizador WHERE id_utilizador = :id AND ativo = 1`, { id: id_utilizador });
        const user = (_a = cargodb.rows) === null || _a === void 0 ? void 0 : _a[0];
        const cargo = user === null || user === void 0 ? void 0 : user.cargo;
        if (!cargo)
            return res.status(403).json({ mensagem: "Usuário inválido" });
        let result;
        if (cargo === 'membro') {
            result = yield conn.execute(`UPDATE demanda
                SET status = :status,
                    atualizado_em = :agora
                WHERE id_demanda = :id_demanda`, { status, agora, id_demanda });
        }
        else {
            result = yield conn.execute(`UPDATE demanda
                SET titulo = :titulo,
                    tipo = :tipo,
                    descricao_dem = :descricao_dem,
                    prioridade = :prioridade,
                    status = :status,
                    prazo_finalizacao = TO_DATE(:prazo_finalizacao, 'YYYY-MM-DD'),
                    atualizado_em = :agora,
                    id_utilizador = :responsavel
                WHERE id_demanda = :id_demanda`, { titulo, tipo, descricao_dem, prioridade, status, prazo_finalizacao, agora, responsavel, id_demanda });
        }
        if (result.rowsAffected === 0) {
            return res.status(404).json({ mensagem: "Demanda Não Encontrada" });
        }
        yield conn.execute(`INSERT INTO Historico (id_demanda, id_utilizador, data_historico, descricao_historico) VALUES (:id_demanda, :id_utilizador, :agora, :texto_alteracao)`, { id_demanda, id_utilizador, agora, texto_alteracao });
        yield conn.commit(); // garantir que ambas as mudanças ocorram juntas
        return res.status(200).json({ mensagem: "Alteração feita com sucesso" });
    }
    catch (erro) {
        console.error(erro);
        return res.status(500).json({ mensagem: `Erro ao atualizar ${erro}` });
    }
    finally {
        if (conn)
            yield conn.close();
    }
}));
app.get("/demandas", (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    const { tipo, status, prioridade, conteudo } = req.query;
    const id_projeto = Number(req.query.id_projeto);
    const id_utilizador = Number(req.query.id_usuario);
    if (!id_projeto) {
        return res.status(401).json({ mensagem: "Ausencia de ID" });
    }
    if (!id_utilizador) {
        return res.status(403).json({ mensagem: "Ausencia de ID" });
    }
    let conn;
    try {
        // =============== VERIFICANDO SE O PROJETO EXISTE ===============
        conn = yield (0, db_1.getConn)();
        let sql = `SELECT titulo_pro as "titulo_pro" FROM projeto WHERE id_projeto = :id`;
        const projetodb = yield conn.execute(sql, { id: id_projeto });
        const projeto = (_a = projetodb.rows) === null || _a === void 0 ? void 0 : _a[0]; // define resultado como um objeto com a propriedade cargo, ou undefined se não houver resultado
        if (!projeto) {
            return res.status(404).json({ mensagem: "Projeto inexistente" });
        }
        const nome_projeto = projeto.titulo_pro;
        // ================ PEGANDO DADOS DE DEMANDAS PARA O DASHBOARD ================
        const sql_PROJETOS = `SELECT 
        d.id_demanda as "id_demanda", d.titulo as "titulo", d.descricao_dem as "descricao_dem",
        d.tipo as "tipo", d.prioridade as "prioridade", d.status as "status", 
        d.prazo_finalizacao as "prazo_finalizacao", d.id_projeto as "id_projeto", u.nome_uti as "nome_uti", u.id_utilizador as "id_utilizador"
        FROM Demanda d, Projeto p, Utilizador u WHERE p.id_projeto = d.id_projeto AND p.id_projeto = :id AND d.id_utilizador = u.id_utilizador`;
        // pegar demandas vinculadas ao projeto selecionado
        let sql_final = `${sql_PROJETOS}`;
        let parametros = { id: id_projeto, id_foco: id_utilizador };
        // incrementar filtros dado ao SQL se o usuário selecionou um deles
        if (tipo) {
            sql_final += ` AND d.tipo = :tipo`;
            parametros.tipo = tipo;
        }
        if (status) {
            sql_final += ` AND d.status = :status`;
            parametros.status = status;
        }
        if (prioridade) {
            sql_final += ` AND d.prioridade = :prioridade`;
            parametros.prioridade = prioridade;
        }
        if (conteudo) {
            sql_final += ` AND (UPPER(d.titulo) LIKE :conteudo OR UPPER(d.descricao_dem) LIKE :conteudo)`;
            parametros.conteudo = `%${String(conteudo).toUpperCase()}%`;
        }
        // colocar como em evidencia as demandas marcada como usuário em foco (atividades não concluidas)
        // ordenamento crescente: 0: foco, 1: restante, 2: concluidas e canceladas
        sql_final +=
            ` ORDER BY
        CASE 
        WHEN d.id_utilizador = :id_foco AND d.status NOT IN ('concluido','cancelado') THEN 0
        WHEN d.status NOT IN ('concluido','cancelado') THEN 1 ELSE 2
        END,`;
        // ordenar por prazo de entrega
        sql_final += ` d.prazo_finalizacao ASC`;
        const demandasdb = yield conn.execute(sql_final, parametros);
        const demandas = demandasdb.rows;
        return res.status(200).json({ nome_projeto, demandas });
    }
    catch (error) {
        return res.status(500).json({ mensagem: `Erro interno do servidor: ${error}` });
    }
    finally {
        if (conn)
            yield conn.close();
    }
}));
// Yago Marotta Diniz
// DEMANDAS
// const DB_PATH = path.join(__dirname, "../database.json");
// interface Projeto {
//     id_projeto: number;
//     nome?: string;
//     tipo?: string;
//     responsavel?: string;
//     status?: string;
//     prazo?: string;
//     prioridade?: string;
//     [key: string]: any;
// }
// interface Database {
//     database: string;
//     tables: {
//         Projeto: Projeto[];
//         [key: string]: any;
//     };
// }
/*
function readDatabase(): Database {
    try {
        const data = fs.readFileSync(DB_PATH, "utf8");
        return JSON.parse(data);
    } catch (error) {
        console.error("Erro ao ler o ficheiro database.json:", error);
        return { database: "sys404", tables: { Projeto: [] } };
    }
}
*/
// function writeDatabase(data: Database): void {
//     fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2), "utf8");
// }
/*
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
// import { Request, Response } from "express";
// import { getConn } from "./db"; 
// --- 1. BUSCAR DETALHES DA DEMANDA POR ID ---
app.get('/api/demandas/:id', (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    let conn;
    try {
        const id = Number(req.params.id);
        conn = yield (0, db_1.getConn)();
        const sql = `
            SELECT 
                d.id_demanda AS "id_demanda",
                d.id_projeto AS "id_projeto",
                d.id_utilizador AS "id_utilizador",
                d.titulo AS "titulo",
                d.descricao_dem AS "descricao_dem",
                d.status AS "status",
                d.tipo AS "tipo",
                d.prioridade AS "prioridade",
                d.atualizado_em AS "atualizado_em",
                d.prazo_finalizacao AS "prazo_finalizacao",
                NVL(u.nome_uti, 'Não tem Responsavel') AS "responsavel"
            FROM Demanda d
            LEFT JOIN Utilizador u ON d.id_utilizador = u.id_utilizador
            WHERE d.id_demanda = :id
        `;
        const result = yield conn.execute(sql, { id });
        const demanda = (_a = result.rows) === null || _a === void 0 ? void 0 : _a[0];
        if (!demanda) {
            res.status(404).json({ erro: "Demanda não encontrada." });
            return;
        }
        res.json(demanda);
    }
    catch (error) {
        console.error("Erro ao buscar detalhes da demanda:", error);
        res.status(500).json({ error: "Erro ao buscar detalhes da demanda." });
    }
    finally {
        if (conn)
            yield conn.close();
    }
}));
// --- 2. ROTAS PARA COMENTÁRIOS DA DEMANDA (Tela de Detalhes) ---
// Listar comentários
app.get('/api/demandas/:id/comentarios', (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    let conn;
    try {
        const id = Number(req.params.id);
        conn = yield (0, db_1.getConn)();
        const sql = `
            SELECT 
                c.texto AS "texto",
                c.data_comentario AS "data",
                NVL(u.nome_uti, 'Desconhecido') AS "responsavel"
            FROM Comentario c
            LEFT JOIN Utilizador u ON c.id_utilizador = u.id_utilizador
            WHERE c.id_demanda = :id
            ORDER BY c.id_comentario ASC
        `;
        const result = yield conn.execute(sql, { id });
        res.status(200).json(result.rows || []);
    }
    catch (error) {
        console.error("Erro ao buscar comentários:", error);
        res.status(500).json({ error: "Erro ao buscar os comentários." });
    }
    finally {
        if (conn)
            yield conn.close();
    }
}));
// Adicionar comentário
app.post('/api/demandas/:id/comentarios', (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    var _a, _b, _c, _d;
    let conn;
    try {
        const id_demanda = Number(req.params.id);
        const id_utilizador = Number(req.body.id_utilizador) || 1;
        const texto = req.body.texto || req.body.descricao_historico || "";
        conn = yield (0, db_1.getConn)();
        // Calcula o próximo ID caso a tabela não use IDENTITY/TRIGGER no Oracle
        const resMaxId = yield conn.execute(`SELECT NVL(MAX(id_comentario), 0) + 1 AS "novoId" FROM Comentario`);
        const novoId = ((_b = (_a = resMaxId.rows) === null || _a === void 0 ? void 0 : _a[0]) === null || _b === void 0 ? void 0 : _b.novoId) || 1;
        const sqlInsert = `
            INSERT INTO Comentario (id_comentario, id_utilizador, id_demanda, texto, data_comentario)
            VALUES (:novoId, :id_utilizador, :id_demanda, :texto, SYSDATE)
        `;
        yield conn.execute(sqlInsert, { novoId, id_utilizador, id_demanda, texto }, { autoCommit: true });
        // Busca o nome do utilizador para devolver o card completo para o front-end
        const resUser = yield conn.execute(`SELECT nome_uti AS "nome_uti" FROM Utilizador WHERE id_utilizador = :id_utilizador`, { id_utilizador });
        const responsavel = ((_d = (_c = resUser.rows) === null || _c === void 0 ? void 0 : _c[0]) === null || _d === void 0 ? void 0 : _d.nome_uti) || "Desconhecido";
        res.status(201).json({
            id_comentario: novoId,
            id_utilizador,
            id_demanda,
            texto,
            data: new Date().toISOString().split('T')[0],
            responsavel
        });
    }
    catch (error) {
        console.error("Erro ao guardar comentário:", error);
        res.status(500).json({ error: "Erro ao guardar o comentário." });
    }
    finally {
        if (conn)
            yield conn.close();
    }
}));
// Vitor Leme Corrêa
// CRIAÇÃO DE DEMANDA
// Vitor Leme Corrêa
// PROJETOS
// AUTORES DO ARQUIVO: @Felipe7771 e Vitor Leme
// ==========================================
app.use(express_1.default.json());
const dbPath = path_1.default.join(__dirname, '..', 'database.json');
const readDB = () => {
    const fileData = fs_1.default.readFileSync(dbPath, 'utf-8');
    return JSON.parse(fileData);
};
const writeDB = (dbData) => {
    fs_1.default.writeFileSync(dbPath, JSON.stringify(dbData, null, 2), 'utf-8');
};
// Função auxiliar para calcular os contadores das barras de progresso de cada projeto
const formatarProjetosComEstatisticas = (projetos, demandas) => {
    return projetos.map((p) => {
        const demandasDoProjeto = demandas.filter((d) => d.id_projeto === p.id_projeto);
        return Object.assign(Object.assign({}, p), { demandas: demandasDoProjeto.length, baixo: demandasDoProjeto.filter((d) => d.prioridade === "baixa").length, media: demandasDoProjeto.filter((d) => d.prioridade === "media").length, alta: demandasDoProjeto.filter((d) => d.prioridade === "alta").length, critica: demandasDoProjeto.filter((d) => d.prioridade === "critica").length, aberto: demandasDoProjeto.filter((d) => d.status === "aberto").length, andamento: demandasDoProjeto.filter((d) => d.status === "andamento").length, encerrado: demandasDoProjeto.filter((d) => d.status === "concluido" || d.status === "cancelado").length });
    });
};
// GET /projetos -> Retornar todos os projetos pré-cadastrados
app.get("/projetos", (req, res) => {
    try {
        const db = readDB();
        res.status(200).json(db.tables.Projeto);
    }
    catch (error) {
        res.status(500).json({ erro: "Erro ao ler o banco de dados de projetos." });
    }
});
// POST /demandas -> Criar nova demanda
app.post("/demandas", (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    var _a, _b;
    let conn;
    try {
        conn = yield (0, db_1.getConn)();
        const { titulo, descricao_dem, tipo, prioridade, status, id_projeto, id_utilizador, prazo_finalizacao } = req.body;
        const id_pessoalogada = Number(req.body.id_pessoalogada);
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
            return res.status(400).json({ erro: "Usuario não encontrado" });
        }
        const cargodb = yield conn.execute(`SELECT cargo as "cargo" FROM utilizador WHERE id_utilizador = :id AND ativo = 1`, { id: id_pessoalogada });
        const cargo = (_a = cargodb.rows) === null || _a === void 0 ? void 0 : _a[0];
        const id_cargo = cargo === null || cargo === void 0 ? void 0 : cargo.cargo;
        if (!id_cargo || id_cargo === "membro") {
            return res.status(400).json({ erro: "Cargo invalido" });
        }
        // VALIDAÇÃO 4: Formato do prazo finalização
        if (prazo_finalizacao && !/^\d{4}-\d{2}-\d{2}$/.test(prazo_finalizacao)) {
            return res.status(400).json({ erro: "Formato de prazo inválido. Use AAAA-MM-DD." });
        }
        // GERAÇÃO AUTOMÁTICA NO SERVIDOR
        const hoje = new Date();
        const result = yield conn.execute(`INSERT INTO demanda (titulo, descricao_dem, tipo, prioridade, status, prazo_finalizacao, criado_em, atualizado_em, id_projeto, id_utilizador)
             VALUES (:titulo, :descricao_dem, :tipoNormalizado, :prioridadeNormalizada, :status, TO_DATE(:prazo_finalizacao, 'YYYY-MM-DD'), :hoje, :hoje_atualizado, :id_projeto, :id_utilizador)`, { titulo, descricao_dem, tipoNormalizado, prioridadeNormalizada, status, prazo_finalizacao, hoje, hoje_atualizado: hoje, id_projeto, id_utilizador });
        if (result.rowsAffected === 0) {
            return res.status(404).json({ mensagem: "Demanda Não Encontrada" });
        }
        const demandadb = yield conn.execute(`SELECT max(id_demanda) as "id_demanda" FROM demanda`);
        const resultado = (_b = demandadb.rows) === null || _b === void 0 ? void 0 : _b[0];
        const guardar_id_demanda = resultado === null || resultado === void 0 ? void 0 : resultado.id_demanda;
        yield conn.execute(`INSERT INTO Historico (id_demanda, id_utilizador, data_historico, descricao_historico) VALUES (:guardar_id_demanda, :id_pessoalogada, :hoje, :texto_alteracao)`, { guardar_id_demanda, id_pessoalogada, hoje, texto_alteracao: "Demanda Criada!" });
        yield conn.commit(); // garantir que ambas as mudanças ocorram juntas
        return res.status(201).json({
            mensagem: "Demanda cadastrada com sucesso!"
        });
    }
    catch (error) {
        console.error("Erro na rota POST /demandas:", error);
        return res.status(500).json({ erro: error });
    }
    finally {
        if (conn)
            yield conn.close();
    }
}));
// POST /projetos -> Criar novo projeto
app.post("/projetos", (req, res) => {
    try {
        const db = readDB();
        const { titulo_pro, descricao_pro } = req.body;
        if (!titulo_pro || !descricao_pro) {
            return res.status(400).json({ erro: "Campos obrigatórios ausentes: titulo_pro e descricao_pro." });
        }
        const projetos = db.tables.Projeto;
        const novoId = projetos.length > 0 ? Math.max(...projetos.map((p) => p.id_projeto)) + 1 : 1;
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
    }
    catch (error) {
        return res.status(500).json({ erro: "Erro interno ao criar projeto." });
    }
});
// PUT /projetos/:id/finalizar -> Mudar status para finalizado
app.put("/projetos/:id/finalizar", (req, res) => {
    try {
        const db = readDB();
        const id = parseInt(req.params.id);
        const projeto = db.tables.Projeto.find((p) => p.id_projeto === id);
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
    }
    catch (error) {
        return res.status(500).json({ erro: "Erro interno ao finalizar projeto." });
    }
});
// GET /projetos/:id -> Retorna projetos filtrados por cargo (administrador ou líder/membro)
app.get("/projetos/:id", (req, res) => {
    try {
        const db = readDB(); // Agora lê sempre os dados atualizados do arquivo
        const id = parseInt(req.params.id);
        const usuario = db.tables.Utilizador.find((p) => p.id_utilizador === id);
        if (!usuario) {
            return res.status(404).json({ erro: "Usuário não encontrado." });
        }
        if (usuario.cargo === "administrador") {
            const barraprojetos = formatarProjetosComEstatisticas(db.tables.Projeto, db.tables.Demanda);
            return res.status(200).json(barraprojetos);
        }
        else {
            const projetosDoUsuario = db.tables.Pertencimento
                .filter((p) => p.id_utilizador === id)
                .map((p) => db.tables.Projeto.find((proj) => proj.id_projeto === p.id_projeto))
                .filter((proj) => proj !== undefined);
            const barraprojetos = formatarProjetosComEstatisticas(projetosDoUsuario, db.tables.Demanda);
            return res.status(200).json(barraprojetos);
        }
    }
    catch (error) {
        console.error("Erro ao carregar projetos do usuário:", error);
        return res.status(500).json({ erro: "Erro interno ao buscar projetos." });
    }
});
// GET /projetos/:id/demandas -> Retorna todas as demandas vinculadas a um projeto específico
app.get("/projetos/:id/demandas", (req, res) => {
    try {
        const db = readDB();
        const idProjeto = parseInt(req.params.id);
        const demandasDoProjeto = db.tables.Demanda.filter((d) => d.id_projeto === idProjeto);
        return res.status(200).json(demandasDoProjeto);
    }
    catch (error) {
        console.error("Erro ao buscar demandas do projeto:", error);
        return res.status(500).json({ erro: "Erro interno ao buscar demandas." });
    }
});
// GET /utilizadores -> Retorna todos os utilizadores
app.get("/utilizadores", (req, res) => {
    try {
        const db = readDB();
        return res.status(200).json(db.tables.Utilizador);
    }
    catch (error) {
        console.error("Erro ao buscar utilizadores:", error);
        return res.status(500).json({ erro: "Erro interno ao buscar utilizadores." });
    }
});
//# sourceMappingURL=index.js.map