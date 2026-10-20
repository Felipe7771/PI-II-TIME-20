"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
// AUTOR DO ARQUIVO: @Felipe7771
// =============================
const express_1 = __importDefault(require("express"));
const database_json_1 = __importDefault(require("../database.json"));
const app = (0, express_1.default)();
const PORT = 3000;
app.use(express_1.default.json()); // Para comportar requisições e respostas em JSON
app.listen(PORT, () => {
    console.log(`Servidor está sendo ativado na porta ${PORT}`);
});
const CargosValidos = ["membro", "lider", "administrador"];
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
    // ordena de menor para maior a diferença de prazos
    // (prazoA - hoje) - (prazoB - hoje) = (prazoA - prazoB)
    // lista nova           
    const criticas_proximas = [...dem_criticas].sort(
    // entre os elementos da lista
    (a, b) => {
        return new Date(a.prazo_finalizacao).getTime() - new Date(b.prazo_finalizacao).getTime();
    });
    const tres_principais_criticas = criticas_proximas.slice(0, 3);
    const dem_pendencia = demandas.filter(dem => !["cancelado", "concluido"].includes(dem.status) && !tres_principais_criticas.includes(dem));
    const demandas_proximas = [...dem_pendencia].sort(
    // entre os elementos da lista
    (a, b) => {
        return new Date(a.prazo_finalizacao).getTime() - new Date(b.prazo_finalizacao).getTime();
    });
    const tres_principais_demandas = demandas_proximas.slice(0, 3);
    toJson = Object.assign(Object.assign({}, toJson), { numeroDemandas: dem_pendentes, numeroAbertas: dem_abertas, numeroAndamento: dem_andamento, numeroRevisao: dem_revisao, numeroConcluidas: dem_concluida, numeroCancelamento: dem_cancelamento, demandasCriticas: tres_principais_criticas, demandasProximas: tres_principais_demandas });
    return toJson;
}
app.get("/dashboard/:id", (req, res) => {
    // Lógica:
    // pegar id do usuário atual e verificar o cargo
    // membro: analise quantidade de demandas, criticas e próximas a partir do projeto que está
    // lider: analise quantidade de demandas, criticas e próximas a partir dos projetos que está
    // administrativo: analise quantidade de demandas, criticas e próximas de todos os projetos
    const id = Number(req.params.id);
    if (!id) {
        return res.status(401).json({ mensagem: "Ausencia de ID" });
    }
    const user = database_json_1.default.tables.Utilizador.find(registro => registro.id_utilizador === id);
    if (!user) {
        return res.status(404).json({ mensagem: "Utilizador inexistente" });
    }
    const cargo = user.cargo;
    if (!CargosValidos.includes(cargo)) {
        return res.status(400).json({ mensagem: "Cargo inválido" });
    }
    let toJson = {};
    switch (cargo) {
        case "membro":
            const proj = database_json_1.default.tables.Pertencimento.find(registro => registro.id_utilizador === id);
            const demandas = database_json_1.default.tables.Demanda.filter(registro => registro.id_projeto === (proj === null || proj === void 0 ? void 0 : proj.id_projeto));
            toJson = pegar_DadosPadraoDashboard(demandas);
            return res.status(200).json(toJson);
        case "lider":
            const projs = database_json_1.default.tables.Pertencimento.filter(registro => registro.id_utilizador === id);
            const id_projs = projs.map(proj => proj === null || proj === void 0 ? void 0 : proj.id_projeto);
            const demandas_lider = database_json_1.default.tables.Demanda.filter(registro => id_projs.includes(registro.id_projeto));
            toJson = pegar_DadosPadraoDashboard(demandas_lider);
            return res.status(200).json(toJson);
        case "administrador":
            toJson = pegar_DadosPadraoDashboard(database_json_1.default.tables.Demanda);
            return res.status(200).json(toJson);
    }
    return res.status(200).json(toJson);
});
// 3 horas
app.get("/dashanalysis", (req, res) => {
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
    const user = database_json_1.default.tables.Utilizador.find(registro => registro.id_utilizador === id);
    if (!user) {
        return res.status(404).json({ mensagem: "Utilizador inexistente" });
    }
    const cargo = user.cargo;
    if (!CargosValidos.includes(cargo)) {
        return res.status(400).json({ mensagem: "Cargo inválido" });
    }
    let demandas = database_json_1.default.tables.Demanda;
    // Administrador já inclui todos as Demandas, não eh necessário estar no switch para filtrar
    switch (cargo) {
        case "membro":
            const proj = database_json_1.default.tables.Pertencimento.find(registro => registro.id_utilizador === id);
            demandas = demandas.filter(registro => registro.id_projeto === (proj === null || proj === void 0 ? void 0 : proj.id_projeto));
            break;
        case "lider":
            const projs = database_json_1.default.tables.Pertencimento.filter(registro => registro.id_utilizador === id);
            const id_projs = projs.map(proj => proj === null || proj === void 0 ? void 0 : proj.id_projeto);
            demandas = demandas.filter(registro => id_projs.includes(registro.id_projeto));
            break;
    }
    const dem_pendentes = demandas.filter(dem => !["cancelado", "concluido"].includes(dem.status));
    let demandasFiltradas = [...dem_pendentes];
    let num_demandas;
    if (tipo) {
        demandasFiltradas = demandasFiltradas.filter(dem => dem.tipo === tipoFiltro);
    }
    if (prioridade) {
        demandasFiltradas = demandasFiltradas.filter(dem => dem.prioridade === prioridadeFiltro);
    }
    num_demandas = demandasFiltradas.length;
    return res.status(200).json({ numeroDemandas: num_demandas });
});
//# sourceMappingURL=dashboard.js.map