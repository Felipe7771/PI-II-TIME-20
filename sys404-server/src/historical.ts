// AUTOR DO ARQUIVO: @Felipe7771
// =============================
import express, {Request, Response} from "express";
import data from '../database.json';

const app = express();
const PORT = 3000;

app.use(express.json()); // Para comportar requisições e respostas em JSON

app.listen(PORT, () => {
    console.log(`Servidor está sendo ativado na porta ${PORT}`);
});

app.get("/", (req: Request, res: Response) => {
    res.send("Hello World!");
});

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

// 30 min