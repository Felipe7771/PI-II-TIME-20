//Gabriel Gambaroni
import express from 'express';
import pool from './database.json';

const app = express();
const PORT = 3000;

app.use(express.json());

// Simulação de base de dados em memória estruturada 
let database.json = {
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
  database.json.projetos.push(novoProjeto);
  res.status(201).json(novoProjeto);
});

// --- ROTAS PARA UTILIZADOR ---
app.get('/api/utilizadores', (req, res) => {
  res.json(db.utilizadores);
});

app.post('/api/utilizadores', (req, res) => {
  const novoUtilizador = { id_utilizador: db.utilizadores.length + 1, ativo: true, ...req.body };
  database.json.utilizadores.push(novoUtilizador);
  res.status(201).json(novoUtilizador);
});

// --- ROTAS PARA DEMANDA ---
app.get('/api/demandas', (req, res) => {
  res.json(db.demandas);
});

app.post('/api/demandas', (req, res) => {
  const novaDemanda = { id_demanda: db.demandas.length + 1, ...req.body };
  database.json.demandas.push(novaDemanda);
  res.status(201).json(novaDemanda);
});

// --- ROTAS PARA HISTÓRICO ---
app.get('/api/historico', (req, res) => {
  res.json(db.historico);
});

app.post('/api/historico', (req, res) => {
  const novoHistorico = { id_historico: db.historico.length + 1, data_historico: new Date().toISOString(), ...req.body };
  database.json.historico.push(novoHistorico);
  res.status(201).json(novoHistorico);
});

app.listen(PORT, () => {
  console.log(`API a correr em http://localhost:${PORT}`);
});
