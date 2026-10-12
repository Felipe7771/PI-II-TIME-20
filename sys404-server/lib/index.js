"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
// AUTOR DO ARQUIVO: @Felipe7771
// =============================
const express_1 = __importDefault(require("express"));
const app = (0, express_1.default)();
const PORT = 3000;
app.use(express_1.default.json()); // Para comportar requisições e respostas em JSON
app.listen(PORT, () => {
    console.log(`Servidor está sendo ativado na porta ${PORT}`);
});
app.get("/", (req, res) => {
    res.send("Hello World!");
});
//# sourceMappingURL=index.js.map