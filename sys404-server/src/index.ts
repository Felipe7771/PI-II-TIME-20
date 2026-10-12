// AUTOR DO ARQUIVO: @Felipe7771
// =============================
import express, {Request, Response} from "express";

const app = express();
const PORT = 3000;

app.use(express.json()); // Para comportar requisições e respostas em JSON

app.listen(PORT, () => {
    console.log(`Servidor está sendo ativado na porta ${PORT}`);
});

app.get("/", (req: Request, res: Response) => {
    res.send("Hello World!");
});