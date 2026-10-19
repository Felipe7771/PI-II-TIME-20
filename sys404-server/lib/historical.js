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
app.get("/", (req, res) => {
    res.send("Hello World!");
});
app.get("/historical/:id_demanda", (req, res) => {
    // Lógica:
    // pegar nome da demanda
    // pegar nome do responsável, data e conteudo
    const id_demanda = Number(req.params.id_demanda);
    if (!id_demanda) {
        return res.status(404).json({ mensagem: "Ausencia de ID da demanda" });
    }
    const demanda = database_json_1.default.tables.Demanda.find(registro => registro.id_demanda === id_demanda);
    if (!demanda) {
        return res.status(401).json({ mensagem: "Demanda inexistente" });
    }
    const nome_demanda = demanda.titulo;
    const data_historico = database_json_1.default.tables.Historico.filter(registro => registro.id_demanda === id_demanda);
    // filtragem dos dados
    const historico = data_historico.map(alteracao => {
        var _a;
        return {
            responsavel: (_a = database_json_1.default.tables.Utilizador.find(user => user.id_utilizador === alteracao.id_utilizador)) === null || _a === void 0 ? void 0 : _a.nome_uti,
            data: new Date(alteracao.data_historico),
            alteracao: alteracao.descricao_historico
        };
    });
    return res.status(200).json({ nome_demanda, historico });
});
// 30 min
//# sourceMappingURL=historical.js.map