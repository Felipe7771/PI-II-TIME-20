"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
// AUTORES DO ARQUIVO: @Felipe7771 e Vitor Leme
// ==========================================
const express_1 = __importDefault(require("express"));
const fs_1 = __importDefault(require("fs"));
const path_1 = __importDefault(require("path"));
const app = (0, express_1.default)();
const PORT = 3000;
app.use(express_1.default.json()); // Para comportar requisições e respostas em JSON
// Caminho absoluto para o banco de dados (voltar uma pasta a partir de src)
const dbPath = path_1.default.join(__dirname, '..', 'database.json');
// Função auxiliar para ler o banco de dados atualizado
const readDB = () => {
    const data = fs_1.default.readFileSync(dbPath, 'utf-8');
    return JSON.parse(data);
};
// Função auxiliar para salvar no banco de dados
const writeDB = (data) => {
    fs_1.default.writeFileSync(dbPath, JSON.stringify(data, null, 2), 'utf-8');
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
// 2. POST /demandas -> Criar nova demanda com regras estritas
app.post("/demandas", (req, res) => {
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
        const projetoExiste = db.tables.Projeto.find((p) => p.id_projeto === id_projeto);
        if (!projetoExiste) {
            return res.status(400).json({ erro: "O id_projeto informado não existe no banco de dados." });
        }
        // VALIDAÇÃO 5: Verificar se utilizador existe (se for enviado)
        if (id_utilizador) {
            const userExiste = db.tables.Utilizador.find((u) => u.id_utilizador === id_utilizador);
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
        const novoId = demandas.length > 0 ? Math.max(...demandas.map((d) => d.id_demanda)) + 1 : 1;
        // Montar a demanda a ser salva
        const novaDemanda = {
            id_demanda: novoId,
            titulo,
            descricao_dem,
            tipo,
            prioridade,
            status: "aberto", // Definido automaticamente pelo servidor (conforme acordo da equipe)
            prazo_finalizacao: prazo_finalizacao || null,
            criado_em: hoje, // Automático
            atualizado_em: hoje, // Automático
            id_projeto,
            id_utilizador: id_utilizador || null
        };
        // Salvar e persistir no JSON
        db.tables.Demanda.push(novaDemanda);
        writeDB(db);
        // Sucesso
        return res.status(201).json(novaDemanda);
    }
    catch (error) {
        console.error("Erro na rota POST /demandas:", error);
        return res.status(500).json({ erro: "Erro interno no servidor." });
    }
});
// Inicialização do servidor
app.listen(PORT, () => {
    console.log(`Servidor ativado e a rodar na porta ${PORT}`);
});
//# sourceMappingURL=index.js.map