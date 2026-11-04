// AUTORES DO ARQUIVO: @Felipe7771 e Vitor Leme
// ==========================================
import express, { Request, Response } from "express";
import fs from "fs";
import path from "path";

const app = express();
const PORT = 3000;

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

// Inicialização do servidor
app.listen(PORT, () => {
    console.log(`Servidor ativado e a rodar na porta ${PORT}`);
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