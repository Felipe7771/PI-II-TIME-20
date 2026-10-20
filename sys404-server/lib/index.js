"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
// AUTOR DO ARQUIVO: @Felipe7771
// ===================================
const express_1 = __importDefault(require("express"));
const fs_1 = __importDefault(require("fs"));
const path_1 = __importDefault(require("path"));
const cors_1 = __importDefault(require("cors"));
const app = (0, express_1.default)();
const PORT = 3000;
app.use(express_1.default.json());
app.use((0, cors_1.default)());
const DB_PATH = path_1.default.join(__dirname, "../database.json");
function readDatabase() {
    try {
        const data = fs_1.default.readFileSync(DB_PATH, "utf8");
        return JSON.parse(data);
    }
    catch (error) {
        console.error("Erro ao ler o ficheiro database.json:", error);
        return { database: "sys404", tables: { Projeto: [] } };
    }
}
function writeDatabase(data) {
    fs_1.default.writeFileSync(DB_PATH, JSON.stringify(data, null, 2), "utf8");
}
app.get("/", (req, res) => {
    res.send("API Sys404 a funcionar!");
});
// 1. LISTAR DEMANDAS
app.get("/api/projects", (req, res) => {
    try {
        const db = readDatabase();
        let projetos = db.tables.Projeto || [];
        const search = typeof req.query.search === 'string' ? req.query.search : '';
        const prioridade = typeof req.query.prioridade === 'string' ? req.query.prioridade : '';
        if (search) {
            const term = search.toLowerCase();
            projetos = projetos.filter(p => (p.nome && p.nome.toLowerCase().includes(term)) ||
                (p.responsavel && p.responsavel.toLowerCase().includes(term)) ||
                (p.tipo && p.tipo.toLowerCase().includes(term)) ||
                (p.prioridade && p.prioridade.toLowerCase().includes(term)));
        }
        if (prioridade && prioridade !== "Todas as Prioridades") {
            projetos = projetos.filter(p => { var _a; return ((_a = p.prioridade) === null || _a === void 0 ? void 0 : _a.toLowerCase()) === prioridade.toLowerCase(); });
        }
        res.json(projetos);
    }
    catch (error) {
        res.status(500).json({ error: "Erro ao listar projetos." });
    }
});
// 2. BUSCAR POR ID
app.get("/api/projects/:id", (req, res) => {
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
    }
    catch (error) {
        res.status(500).json({ error: "Erro ao procurar projeto." });
    }
});
// 3. CRIAR NOVA DEMANDA
app.post("/api/projects", (req, res) => {
    try {
        const db = readDatabase();
        const projetos = db.tables.Projeto || [];
        const novoId = projetos.length > 0
            ? Math.max(...projetos.map(p => p.id_projeto || 0)) + 1
            : 1;
        const novoProjeto = Object.assign({ id_projeto: novoId, nome: req.body.nome || "", tipo: req.body.tipo || "Tarefa", responsavel: req.body.responsavel || "", status: req.body.status || "Em aberto", prazo: req.body.prazo || "30 dias", prioridade: req.body.prioridade || "Média" }, req.body);
        projetos.push(novoProjeto);
        db.tables.Projeto = projetos;
        writeDatabase(db);
        res.status(201).json(novoProjeto);
    }
    catch (error) {
        res.status(500).json({ error: "Erro ao criar novo projeto." });
    }
});
// 4. EDITAR DEMANDA
app.put("/api/projects/:id", (req, res) => {
    try {
        const rawId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
        const id = parseInt(rawId, 10);
        const db = readDatabase();
        const index = db.tables.Projeto.findIndex(p => p.id_projeto === id);
        if (index === -1) {
            res.status(404).json({ error: "Projeto não encontrado." });
            return;
        }
        db.tables.Projeto[index] = Object.assign(Object.assign(Object.assign({}, db.tables.Projeto[index]), req.body), { id_projeto: id });
        writeDatabase(db);
        res.json(db.tables.Projeto[index]);
    }
    catch (error) {
        res.status(500).json({ error: "Erro ao editar o projeto." });
    }
});
app.listen(PORT, () => {
    console.log(`Servidor está sendo ativado na porta ${PORT}`);
});
//# sourceMappingURL=index.js.map