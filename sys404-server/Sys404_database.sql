-- Desenvolvido pro Gabriel Gambaroni
CREATE TABLE projeto 
( 
   id_projeto INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,   
   titulo_pro VARCHAR2(100) NOT NULL,   
   descricao_pro VARCHAR2(255),   
   criado_em DATE NOT NULL
); 

CREATE TABLE utilizador 
( 
   id_utilizador INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,   
   nome_uti VARCHAR2(100) NOT NULL,   
   email VARCHAR2(100) UNIQUE NOT NULL,   
   senha_uti VARCHAR2(100) NOT NULL,   
   cargo VARCHAR2(100) NOT NULL CHECK (cargo IN ('membro','lider','administrador')),   
   ativo NUMBER(1) DEFAULT 1 NOT NULL CHECK (ativo IN (0,1))
); 

-- 2. Tabelas Dependentes (Filhas)
CREATE TABLE pertencimento
(
    id_projeto INT NOT NULL,
    id_utilizador INT NOT NULL,
    PRIMARY KEY (id_projeto, id_utilizador),
    FOREIGN KEY (id_projeto) REFERENCES projeto(id_projeto) ON DELETE CASCADE,
    FOREIGN KEY (id_utilizador) REFERENCES utilizador(id_utilizador) ON DELETE CASCADE
);

CREATE TABLE demanda 
( 
   id_demanda INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,   
   titulo VARCHAR2(100) NOT NULL,   
   descricao_dem VARCHAR2(255),   
   tipo VARCHAR2(50) NOT NULL CHECK (tipo IN ('documentacao','defeito','melhoria','tarefa')), 
   prioridade VARCHAR2(50) NOT NULL CHECK (prioridade IN ('baixa','media','alta','critica')),   
   status VARCHAR2(50) NOT NULL CHECK (status IN ('aberto','andamento','revisao','concluido','cancelado')),   
   prazo_finalizacao DATE,   
   criado_em DATE NOT NULL,   
   atualizado_em DATE NOT NULL,   
   id_projeto INT NOT NULL,
   id_utilizador INT, 
   FOREIGN KEY (id_projeto) REFERENCES projeto(id_projeto) ON DELETE CASCADE,
   FOREIGN KEY (id_utilizador) REFERENCES utilizador(id_utilizador) ON DELETE SET NULL
); 

CREATE TABLE historico (
    id_historico INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY, 
    id_demanda INT NOT NULL,
    id_utilizador INT,
    data_historico DATE NOT NULL,
    descricao_historico VARCHAR2(255) NOT NULL,
    FOREIGN KEY (id_demanda) REFERENCES demanda(id_demanda) ON DELETE CASCADE,
    FOREIGN KEY (id_utilizador) REFERENCES utilizador(id_utilizador) ON DELETE SET NULL
);

CREATE TABLE comentario (
    id_comentario INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY, 
    id_demanda INT NOT NULL,
    id_utilizador INT,
    data_comentario DATE NOT NULL,
    texto VARCHAR2(255) NOT NULL,
    FOREIGN KEY (id_demanda) REFERENCES demanda(id_demanda) ON DELETE CASCADE,
    FOREIGN KEY (id_utilizador) REFERENCES utilizador(id_utilizador) ON DELETE SET NULL
);

-- ============ PROJETO ============
INSERT INTO Projeto (titulo_pro, descricao_pro, criado_em) VALUES ('Sistema de Gestão Acadêmica', 'Plataforma para matrícula, notas, frequência e emissão de documentos escolares.', DATE '2025-02-10');
INSERT INTO Projeto (titulo_pro, descricao_pro, criado_em) VALUES ('App de Delivery Local', 'Aplicativo móvel para pedidos de restaurantes e comércios do bairro, com rastreio de entregas.', DATE '2025-05-05');
INSERT INTO Projeto (titulo_pro, descricao_pro, criado_em) VALUES ('Portal de Transparência', 'Portal público com consulta a contratos, despesas e licitações municipais.', DATE '2025-08-18');
INSERT INTO Projeto (titulo_pro, descricao_pro, criado_em) VALUES ('Plataforma EAD', 'Ambiente virtual de aprendizagem com videoaulas, fóruns e avaliações online.', DATE '2025-11-03');
INSERT INTO Projeto (titulo_pro, descricao_pro, criado_em) VALUES ('ERP Financeiro', 'Módulos de contas a pagar, contas a receber, conciliação bancária e relatórios.', DATE '2026-01-12');
INSERT INTO Projeto (titulo_pro, descricao_pro, criado_em) VALUES ('Chatbot de Atendimento', 'Assistente virtual para triagem e resposta automática de chamados de suporte.', DATE '2026-04-20');

-- ============ UTILIZADOR ============
INSERT INTO Utilizador (nome_uti, email, senha_uti, cargo, ativo) VALUES ('Ana Beatriz Souza', 'ana.souza@email.com', 'Senha#2026', 'membro', 1);
INSERT INTO Utilizador (nome_uti, email, senha_uti, cargo, ativo) VALUES ('Carlos Eduardo Lima', 'carlos.lima@email.com', 'Dev@Pass01', 'lider', 1);
INSERT INTO Utilizador (nome_uti, email, senha_uti, cargo, ativo) VALUES ('Mariana Oliveira', 'mariana.oliveira@email.com', 'Qa#Teste99', 'administrador', 1);
INSERT INTO Utilizador (nome_uti, email, senha_uti, cargo, ativo) VALUES ('Rafael Almeida', 'rafael.almeida@email.com', 'Admin@2026', 'membro', 1);
INSERT INTO Utilizador (nome_uti, email, senha_uti, cargo, ativo) VALUES ('Juliana Ferreira', 'juliana.ferreira@email.com', 'Lider!4321', 'lider', 1);
INSERT INTO Utilizador (nome_uti, email, senha_uti, cargo, ativo) VALUES ('Lucas Pereira', 'lucas.pereira@email.com', 'Test@1234', 'membro', 1);
INSERT INTO Utilizador (nome_uti, email, senha_uti, cargo, ativo) VALUES ('Fernanda Costa', 'fernanda.costa@email.com', 'Senha#2026', 'membro', 1);
INSERT INTO Utilizador (nome_uti, email, senha_uti, cargo, ativo) VALUES ('Gabriel Santos', 'gabriel.santos@email.com', 'Dev@Pass01', 'lider', 1);
INSERT INTO Utilizador (nome_uti, email, senha_uti, cargo, ativo) VALUES ('Patrícia Ribeiro', 'patricia.ribeiro@email.com', 'Qa#Teste99', 'membro', 0);
INSERT INTO Utilizador (nome_uti, email, senha_uti, cargo, ativo) VALUES ('Thiago Martins', 'thiago.martins@email.com', 'Admin@2026', 'membro', 1);
INSERT INTO Utilizador (nome_uti, email, senha_uti, cargo, ativo) VALUES ('Camila Rocha', 'camila.rocha@email.com', 'Lider!4321', 'administrador', 1);
INSERT INTO Utilizador (nome_uti, email, senha_uti, cargo, ativo) VALUES ('Diego Carvalho', 'diego.carvalho@email.com', 'Test@1234', 'membro', 1);
INSERT INTO Utilizador (nome_uti, email, senha_uti, cargo, ativo) VALUES ('Larissa Araújo', 'larissa.araujo@email.com', 'Senha#2026', 'membro', 1);
INSERT INTO Utilizador (nome_uti, email, senha_uti, cargo, ativo) VALUES ('Bruno Gomes', 'bruno.gomes@email.com', 'Dev@Pass01', 'lider', 0);
INSERT INTO Utilizador (nome_uti, email, senha_uti, cargo, ativo) VALUES ('Isabela Nunes', 'isabela.nunes@email.com', 'Qa#Teste99', 'membro', 1);

-- ============ PERTENCIMENTO ============
INSERT INTO Pertencimento (id_projeto, id_utilizador) VALUES (1, 1);
INSERT INTO Pertencimento (id_projeto, id_utilizador) VALUES (1, 2);
INSERT INTO Pertencimento (id_projeto, id_utilizador) VALUES (1, 11);
INSERT INTO Pertencimento (id_projeto, id_utilizador) VALUES (1, 14);
INSERT INTO Pertencimento (id_projeto, id_utilizador) VALUES (2, 2);
INSERT INTO Pertencimento (id_projeto, id_utilizador) VALUES (2, 8);
INSERT INTO Pertencimento (id_projeto, id_utilizador) VALUES (2, 12);
INSERT INTO Pertencimento (id_projeto, id_utilizador) VALUES (2, 15);
INSERT INTO Pertencimento (id_projeto, id_utilizador) VALUES (3, 3);
INSERT INTO Pertencimento (id_projeto, id_utilizador) VALUES (3, 4);
INSERT INTO Pertencimento (id_projeto, id_utilizador) VALUES (3, 11);
INSERT INTO Pertencimento (id_projeto, id_utilizador) VALUES (3, 13);
INSERT INTO Pertencimento (id_projeto, id_utilizador) VALUES (4, 3);
INSERT INTO Pertencimento (id_projeto, id_utilizador) VALUES (4, 5);
INSERT INTO Pertencimento (id_projeto, id_utilizador) VALUES (4, 9);
INSERT INTO Pertencimento (id_projeto, id_utilizador) VALUES (4, 10);
INSERT INTO Pertencimento (id_projeto, id_utilizador) VALUES (5, 2);
INSERT INTO Pertencimento (id_projeto, id_utilizador) VALUES (5, 5);
INSERT INTO Pertencimento (id_projeto, id_utilizador) VALUES (5, 7);
INSERT INTO Pertencimento (id_projeto, id_utilizador) VALUES (5, 8);
INSERT INTO Pertencimento (id_projeto, id_utilizador) VALUES (6, 2);
INSERT INTO Pertencimento (id_projeto, id_utilizador) VALUES (6, 11);

-- ============ DEMANDA ============
INSERT INTO Demanda (titulo, descricao_dem, tipo, prioridade, status, prazo_finalizacao, criado_em, atualizado_em, id_projeto, id_utilizador) VALUES ('Escrever guia de instalação', 'Escrever guia de instalação. Demanda do projeto Sistema de Gestão Acadêmica com tipo documentacao e prioridade media.', 'documentacao', 'media', 'andamento', DATE '2026-11-15', DATE '2025-09-04', DATE '2025-09-17', 1, 11);
INSERT INTO Demanda (titulo, descricao_dem, tipo, prioridade, status, prazo_finalizacao, criado_em, atualizado_em, id_projeto, id_utilizador) VALUES ('Documentar API de pagamentos', 'Documentar API de pagamentos. Demanda do projeto Sistema de Gestão Acadêmica com tipo documentacao e prioridade media.', 'documentacao', 'media', 'andamento', DATE '2026-11-08', DATE '2026-05-06', DATE '2026-05-08', 1, 1);
INSERT INTO Demanda (titulo, descricao_dem, tipo, prioridade, status, prazo_finalizacao, criado_em, atualizado_em, id_projeto, id_utilizador) VALUES ('Notificações em tempo real', 'Notificações em tempo real. Demanda do projeto Sistema de Gestão Acadêmica com tipo melhoria e prioridade alta.', 'melhoria', 'alta', 'revisao', DATE '2026-11-29', DATE '2025-12-01', DATE '2025-12-10', 1, 2);
INSERT INTO Demanda (titulo, descricao_dem, tipo, prioridade, status, prazo_finalizacao, criado_em, atualizado_em, id_projeto, id_utilizador) VALUES ('Configurar pipeline de CI/CD', 'Configurar pipeline de CI/CD. Demanda do projeto Sistema de Gestão Acadêmica com tipo tarefa e prioridade baixa.', 'tarefa', 'baixa', 'andamento', DATE '2026-10-31', DATE '2025-06-18', DATE '2025-07-02', 1, 11);
INSERT INTO Demanda (titulo, descricao_dem, tipo, prioridade, status, prazo_finalizacao, criado_em, atualizado_em, id_projeto, id_utilizador) VALUES ('Adicionar exportação em PDF', 'Adicionar exportação em PDF. Demanda do projeto Sistema de Gestão Acadêmica com tipo melhoria e prioridade baixa.', 'melhoria', 'baixa', 'aberto', DATE '2026-12-06', DATE '2026-08-10', DATE '2026-08-10', 1, NULL);
INSERT INTO Demanda (titulo, descricao_dem, tipo, prioridade, status, prazo_finalizacao, criado_em, atualizado_em, id_projeto, id_utilizador) VALUES ('Timeout na listagem de notificações', 'Timeout na listagem de notificações. Demanda do projeto Sistema de Gestão Acadêmica com tipo defeito e prioridade baixa.', 'defeito', 'baixa', 'revisao', DATE '2026-10-30', DATE '2026-06-11', DATE '2026-07-04', 1, 11);
INSERT INTO Demanda (titulo, descricao_dem, tipo, prioridade, status, prazo_finalizacao, criado_em, atualizado_em, id_projeto, id_utilizador) VALUES ('Criar seeds de dados de teste', 'Criar seeds de dados de teste. Demanda do projeto Sistema de Gestão Acadêmica com tipo tarefa e prioridade baixa.', 'tarefa', 'baixa', 'concluido', DATE '2026-09-03', DATE '2026-07-24', DATE '2026-08-07', 1, 1);
INSERT INTO Demanda (titulo, descricao_dem, tipo, prioridade, status, prazo_finalizacao, criado_em, atualizado_em, id_projeto, id_utilizador) VALUES ('Erro 500 ao salvar notificações', 'Erro 500 ao salvar notificações. Demanda do projeto Sistema de Gestão Acadêmica com tipo defeito e prioridade alta.', 'defeito', 'alta', 'andamento', DATE '2026-11-01', DATE '2026-07-01', DATE '2026-07-13', 1, 11);
INSERT INTO Demanda (titulo, descricao_dem, tipo, prioridade, status, prazo_finalizacao, criado_em, atualizado_em, id_projeto, id_utilizador) VALUES ('Melhorar tempo de carregamento do dashboard', 'Melhorar tempo de carregamento do dashboard. Demanda do projeto Sistema de Gestão Acadêmica com tipo melhoria e prioridade alta.', 'melhoria', 'alta', 'andamento', DATE '2026-11-01', DATE '2026-06-03', DATE '2026-06-10', 1, NULL);
INSERT INTO Demanda (titulo, descricao_dem, tipo, prioridade, status, prazo_finalizacao, criado_em, atualizado_em, id_projeto, id_utilizador) VALUES ('Criar seeds de dados de teste', 'Criar seeds de dados de teste. Demanda do projeto Sistema de Gestão Acadêmica com tipo tarefa e prioridade media.', 'tarefa', 'media', 'revisao', DATE '2026-11-18', DATE '2026-04-26', DATE '2026-05-19', 1, 11);
INSERT INTO Demanda (titulo, descricao_dem, tipo, prioridade, status, prazo_finalizacao, criado_em, atualizado_em, id_projeto, id_utilizador) VALUES ('Escrever guia de instalação', 'Escrever guia de instalação. Demanda do projeto App de Delivery Local com tipo documentacao e prioridade alta.', 'documentacao', 'alta', 'aberto', DATE '2026-11-30', DATE '2026-08-03', DATE '2026-08-03', 2, 12);
INSERT INTO Demanda (titulo, descricao_dem, tipo, prioridade, status, prazo_finalizacao, criado_em, atualizado_em, id_projeto, id_utilizador) VALUES ('Criar dicionário de dados', 'Criar dicionário de dados. Demanda do projeto App de Delivery Local com tipo documentacao e prioridade media.', 'documentacao', 'media', 'andamento', DATE '2026-11-04', DATE '2025-05-30', DATE '2025-06-07', 2, 8);
INSERT INTO Demanda (titulo, descricao_dem, tipo, prioridade, status, prazo_finalizacao, criado_em, atualizado_em, id_projeto, id_utilizador) VALUES ('Configurar pipeline de CI/CD', 'Configurar pipeline de CI/CD. Demanda do projeto App de Delivery Local com tipo tarefa e prioridade media.', 'tarefa', 'media', 'andamento', DATE '2026-12-08', DATE '2025-11-02', DATE '2025-11-07', 2, 15);
INSERT INTO Demanda (titulo, descricao_dem, tipo, prioridade, status, prazo_finalizacao, criado_em, atualizado_em, id_projeto, id_utilizador) VALUES ('Tela quebra em dispositivos móveis', 'Tela quebra em dispositivos móveis. Demanda do projeto App de Delivery Local com tipo defeito e prioridade alta.', 'defeito', 'alta', 'andamento', DATE '2026-11-12', DATE '2026-03-26', DATE '2026-04-09', 2, 12);
INSERT INTO Demanda (titulo, descricao_dem, tipo, prioridade, status, prazo_finalizacao, criado_em, atualizado_em, id_projeto, id_utilizador) VALUES ('Escrever guia de instalação', 'Escrever guia de instalação. Demanda do projeto App de Delivery Local com tipo documentacao e prioridade media.', 'documentacao', 'media', 'andamento', DATE '2026-10-27', DATE '2025-12-30', DATE '2026-01-13', 2, 2);
INSERT INTO Demanda (titulo, descricao_dem, tipo, prioridade, status, prazo_finalizacao, criado_em, atualizado_em, id_projeto, id_utilizador) VALUES ('Configurar backup automático', 'Configurar backup automático. Demanda do projeto App de Delivery Local com tipo tarefa e prioridade baixa.', 'tarefa', 'baixa', 'concluido', DATE '2026-06-22', DATE '2026-05-23', DATE '2026-06-11', 2, 12);
INSERT INTO Demanda (titulo, descricao_dem, tipo, prioridade, status, prazo_finalizacao, criado_em, atualizado_em, id_projeto, id_utilizador) VALUES ('Refinar mensagens de validação dos formulários', 'Refinar mensagens de validação dos formulários. Demanda do projeto App de Delivery Local com tipo melhoria e prioridade media.', 'melhoria', 'media', 'concluido', DATE '2025-09-17', DATE '2025-09-01', DATE '2025-09-25', 2, 2);
INSERT INTO Demanda (titulo, descricao_dem, tipo, prioridade, status, prazo_finalizacao, criado_em, atualizado_em, id_projeto, id_utilizador) VALUES ('Melhorar tempo de carregamento do dashboard', 'Melhorar tempo de carregamento do dashboard. Demanda do projeto App de Delivery Local com tipo melhoria e prioridade media.', 'melhoria', 'media', 'andamento', DATE '2026-11-03', DATE '2025-05-24', DATE '2025-05-26', 2, 12);
INSERT INTO Demanda (titulo, descricao_dem, tipo, prioridade, status, prazo_finalizacao, criado_em, atualizado_em, id_projeto, id_utilizador) VALUES ('Revisar documentação de arquitetura', 'Revisar documentação de arquitetura. Demanda do projeto App de Delivery Local com tipo documentacao e prioridade media.', 'documentacao', 'media', 'revisao', DATE '2026-10-22', DATE '2025-08-04', DATE '2025-08-20', 2, 12);
INSERT INTO Demanda (titulo, descricao_dem, tipo, prioridade, status, prazo_finalizacao, criado_em, atualizado_em, id_projeto, id_utilizador) VALUES ('Atualizar dependências do projeto', 'Atualizar dependências do projeto. Demanda do projeto App de Delivery Local com tipo tarefa e prioridade media.', 'tarefa', 'media', 'andamento', DATE '2026-12-05', DATE '2025-07-07', DATE '2025-07-10', 2, 15);
INSERT INTO Demanda (titulo, descricao_dem, tipo, prioridade, status, prazo_finalizacao, criado_em, atualizado_em, id_projeto, id_utilizador) VALUES ('Filtro de busca retorna resultados duplicados', 'Filtro de busca retorna resultados duplicados. Demanda do projeto App de Delivery Local com tipo defeito e prioridade media.', 'defeito', 'media', 'cancelado', DATE '2025-11-16', DATE '2025-10-17', DATE '2025-11-05', 2, 12);
INSERT INTO Demanda (titulo, descricao_dem, tipo, prioridade, status, prazo_finalizacao, criado_em, atualizado_em, id_projeto, id_utilizador) VALUES ('Erro 500 ao salvar usuários', 'Erro 500 ao salvar usuários. Demanda do projeto Portal de Transparência com tipo defeito e prioridade alta.', 'defeito', 'alta', 'andamento', DATE '2026-11-16', DATE '2025-12-18', DATE '2025-12-28', 3, NULL);
INSERT INTO Demanda (titulo, descricao_dem, tipo, prioridade, status, prazo_finalizacao, criado_em, atualizado_em, id_projeto, id_utilizador) VALUES ('Preparar ambiente de homologação', 'Preparar ambiente de homologação. Demanda do projeto Portal de Transparência com tipo tarefa e prioridade alta.', 'tarefa', 'alta', 'concluido', DATE '2026-07-15', DATE '2026-06-06', DATE '2026-06-24', 3, 13);
INSERT INTO Demanda (titulo, descricao_dem, tipo, prioridade, status, prazo_finalizacao, criado_em, atualizado_em, id_projeto, id_utilizador) VALUES ('Revisar permissões de acesso', 'Revisar permissões de acesso. Demanda do projeto Portal de Transparência com tipo tarefa e prioridade alta.', 'tarefa', 'alta', 'concluido', DATE '2025-10-22', DATE '2025-10-01', DATE '2025-10-31', 3, 11);
INSERT INTO Demanda (titulo, descricao_dem, tipo, prioridade, status, prazo_finalizacao, criado_em, atualizado_em, id_projeto, id_utilizador) VALUES ('Timeout na listagem de relatórios', 'Timeout na listagem de relatórios. Demanda do projeto Portal de Transparência com tipo defeito e prioridade media.', 'defeito', 'media', 'concluido', DATE '2026-06-27', DATE '2026-06-04', DATE '2026-06-21', 3, NULL);
INSERT INTO Demanda (titulo, descricao_dem, tipo, prioridade, status, prazo_finalizacao, criado_em, atualizado_em, id_projeto, id_utilizador) VALUES ('Configurar backup automático', 'Configurar backup automático. Demanda do projeto Portal de Transparência com tipo tarefa e prioridade media.', 'tarefa', 'media', 'revisao', DATE '2026-10-22', DATE '2026-08-16', DATE '2026-09-05', 3, 11);
INSERT INTO Demanda (titulo, descricao_dem, tipo, prioridade, status, prazo_finalizacao, criado_em, atualizado_em, id_projeto, id_utilizador) VALUES ('Adicionar paginação em perfil', 'Adicionar paginação em perfil. Demanda do projeto Portal de Transparência com tipo melhoria e prioridade media.', 'melhoria', 'media', 'concluido', DATE '2026-06-27', DATE '2026-06-09', DATE '2026-07-06', 3, 4);
INSERT INTO Demanda (titulo, descricao_dem, tipo, prioridade, status, prazo_finalizacao, criado_em, atualizado_em, id_projeto, id_utilizador) VALUES ('Falha ao enviar e-mail de confirmação', 'Falha ao enviar e-mail de confirmação. Demanda do projeto Portal de Transparência com tipo defeito e prioridade alta.', 'defeito', 'alta', 'cancelado', DATE '2026-10-13', DATE '2026-09-05', DATE '2026-09-23', 3, NULL);
INSERT INTO Demanda (titulo, descricao_dem, tipo, prioridade, status, prazo_finalizacao, criado_em, atualizado_em, id_projeto, id_utilizador) VALUES ('Erro 500 ao salvar perfil', 'Erro 500 ao salvar perfil. Demanda do projeto Portal de Transparência com tipo defeito e prioridade media.', 'defeito', 'media', 'andamento', DATE '2026-11-21', DATE '2025-09-11', DATE '2025-09-20', 3, NULL);
INSERT INTO Demanda (titulo, descricao_dem, tipo, prioridade, status, prazo_finalizacao, criado_em, atualizado_em, id_projeto, id_utilizador) VALUES ('Migrar banco para nova instância', 'Migrar banco para nova instância. Demanda do projeto Plataforma EAD com tipo tarefa e prioridade critica.', 'tarefa', 'critica', 'concluido', DATE '2026-02-28', DATE '2026-02-10', DATE '2026-03-02', 4, 3);
INSERT INTO Demanda (titulo, descricao_dem, tipo, prioridade, status, prazo_finalizacao, criado_em, atualizado_em, id_projeto, id_utilizador) VALUES ('Refinar mensagens de validação dos formulários', 'Refinar mensagens de validação dos formulários. Demanda do projeto Plataforma EAD com tipo melhoria e prioridade baixa.', 'melhoria', 'baixa', 'aberto', DATE '2026-11-14', DATE '2026-05-01', DATE '2026-05-01', 4, NULL);
INSERT INTO Demanda (titulo, descricao_dem, tipo, prioridade, status, prazo_finalizacao, criado_em, atualizado_em, id_projeto, id_utilizador) VALUES ('Configurar pipeline de CI/CD', 'Configurar pipeline de CI/CD. Demanda do projeto Plataforma EAD com tipo tarefa e prioridade baixa.', 'tarefa', 'baixa', 'andamento', DATE '2026-12-08', DATE '2026-03-14', DATE '2026-03-18', 4, NULL);
INSERT INTO Demanda (titulo, descricao_dem, tipo, prioridade, status, prazo_finalizacao, criado_em, atualizado_em, id_projeto, id_utilizador) VALUES ('Criar dicionário de dados', 'Criar dicionário de dados. Demanda do projeto Plataforma EAD com tipo documentacao e prioridade media.', 'documentacao', 'media', 'revisao', DATE '2026-11-28', DATE '2026-04-14', DATE '2026-04-22', 4, 5);
INSERT INTO Demanda (titulo, descricao_dem, tipo, prioridade, status, prazo_finalizacao, criado_em, atualizado_em, id_projeto, id_utilizador) VALUES ('Botão de exportar não responde', 'Botão de exportar não responde. Demanda do projeto Plataforma EAD com tipo defeito e prioridade critica.', 'defeito', 'critica', 'concluido', DATE '2026-07-29', DATE '2026-06-17', DATE '2026-07-02', 4, 5);
INSERT INTO Demanda (titulo, descricao_dem, tipo, prioridade, status, prazo_finalizacao, criado_em, atualizado_em, id_projeto, id_utilizador) VALUES ('Falha ao enviar e-mail de confirmação', 'Falha ao enviar e-mail de confirmação. Demanda do projeto Plataforma EAD com tipo defeito e prioridade media.', 'defeito', 'media', 'andamento', DATE '2026-12-02', DATE '2026-03-22', DATE '2026-04-04', 4, NULL);
INSERT INTO Demanda (titulo, descricao_dem, tipo, prioridade, status, prazo_finalizacao, criado_em, atualizado_em, id_projeto, id_utilizador) VALUES ('Adicionar paginação em pagamentos', 'Adicionar paginação em pagamentos. Demanda do projeto Plataforma EAD com tipo melhoria e prioridade alta.', 'melhoria', 'alta', 'andamento', DATE '2026-12-04', DATE '2026-09-17', DATE '2026-09-28', 4, 3);
INSERT INTO Demanda (titulo, descricao_dem, tipo, prioridade, status, prazo_finalizacao, criado_em, atualizado_em, id_projeto, id_utilizador) VALUES ('Migrar banco para nova instância', 'Migrar banco para nova instância. Demanda do projeto Plataforma EAD com tipo tarefa e prioridade media.', 'tarefa', 'media', 'concluido', DATE '2026-05-13', DATE '2026-04-02', DATE '2026-04-22', 4, 10);
INSERT INTO Demanda (titulo, descricao_dem, tipo, prioridade, status, prazo_finalizacao, criado_em, atualizado_em, id_projeto, id_utilizador) VALUES ('Atualizar dependências do projeto', 'Atualizar dependências do projeto. Demanda do projeto ERP Financeiro com tipo tarefa e prioridade alta.', 'tarefa', 'alta', 'andamento', DATE '2026-10-31', DATE '2026-07-28', DATE '2026-07-29', 5, 7);
INSERT INTO Demanda (titulo, descricao_dem, tipo, prioridade, status, prazo_finalizacao, criado_em, atualizado_em, id_projeto, id_utilizador) VALUES ('Timeout na listagem de usuários', 'Timeout na listagem de usuários. Demanda do projeto ERP Financeiro com tipo defeito e prioridade media.', 'defeito', 'media', 'concluido', DATE '2026-07-05', DATE '2026-06-13', DATE '2026-07-09', 5, 7);
INSERT INTO Demanda (titulo, descricao_dem, tipo, prioridade, status, prazo_finalizacao, criado_em, atualizado_em, id_projeto, id_utilizador) VALUES ('Refinar mensagens de validação dos formulários', 'Refinar mensagens de validação dos formulários. Demanda do projeto ERP Financeiro com tipo melhoria e prioridade alta.', 'melhoria', 'alta', 'revisao', DATE '2026-11-13', DATE '2026-10-04', DATE '2026-10-21', 5, 7);
INSERT INTO Demanda (titulo, descricao_dem, tipo, prioridade, status, prazo_finalizacao, criado_em, atualizado_em, id_projeto, id_utilizador) VALUES ('Atualizar manual do usuário', 'Atualizar manual do usuário. Demanda do projeto ERP Financeiro com tipo documentacao e prioridade critica.', 'documentacao', 'critica', 'revisao', DATE '2026-11-06', DATE '2026-08-18', DATE '2026-08-27', 5, 7);
INSERT INTO Demanda (titulo, descricao_dem, tipo, prioridade, status, prazo_finalizacao, criado_em, atualizado_em, id_projeto, id_utilizador) VALUES ('Configurar backup automático', 'Configurar backup automático. Demanda do projeto ERP Financeiro com tipo tarefa e prioridade baixa.', 'tarefa', 'baixa', 'concluido', DATE '2026-10-22', DATE '2026-09-08', DATE '2026-10-01', 5, 5);
INSERT INTO Demanda (titulo, descricao_dem, tipo, prioridade, status, prazo_finalizacao, criado_em, atualizado_em, id_projeto, id_utilizador) VALUES ('Erro 500 ao salvar pedidos', 'Erro 500 ao salvar pedidos. Demanda do projeto ERP Financeiro com tipo defeito e prioridade media.', 'defeito', 'media', 'aberto', DATE '2026-12-05', DATE '2026-05-14', DATE '2026-05-14', 5, 7);
INSERT INTO Demanda (titulo, descricao_dem, tipo, prioridade, status, prazo_finalizacao, criado_em, atualizado_em, id_projeto, id_utilizador) VALUES ('Notificações em tempo real', 'Notificações em tempo real. Demanda do projeto ERP Financeiro com tipo melhoria e prioridade media.', 'melhoria', 'media', 'concluido', DATE '2026-08-10', DATE '2026-07-29', DATE '2026-08-23', 5, 7);
INSERT INTO Demanda (titulo, descricao_dem, tipo, prioridade, status, prazo_finalizacao, criado_em, atualizado_em, id_projeto, id_utilizador) VALUES ('Implementar modo escuro', 'Implementar modo escuro. Demanda do projeto ERP Financeiro com tipo melhoria e prioridade alta.', 'melhoria', 'alta', 'concluido', DATE '2026-11-16', DATE '2026-10-09', DATE '2026-10-29', 5, 8);
INSERT INTO Demanda (titulo, descricao_dem, tipo, prioridade, status, prazo_finalizacao, criado_em, atualizado_em, id_projeto, id_utilizador) VALUES ('Tela quebra em dispositivos móveis', 'Tela quebra em dispositivos móveis. Demanda do projeto Chatbot de Atendimento com tipo defeito e prioridade baixa.', 'defeito', 'baixa', 'revisao', DATE '2026-10-29', DATE '2026-07-22', DATE '2026-08-12', 6, NULL);
INSERT INTO Demanda (titulo, descricao_dem, tipo, prioridade, status, prazo_finalizacao, criado_em, atualizado_em, id_projeto, id_utilizador) VALUES ('Escrever guia de instalação', 'Escrever guia de instalação. Demanda do projeto Chatbot de Atendimento com tipo documentacao e prioridade critica.', 'documentacao', 'critica', 'concluido', DATE '2026-06-30', DATE '2026-06-18', DATE '2026-07-21', 6, 11);
INSERT INTO Demanda (titulo, descricao_dem, tipo, prioridade, status, prazo_finalizacao, criado_em, atualizado_em, id_projeto, id_utilizador) VALUES ('Filtro de busca retorna resultados duplicados', 'Filtro de busca retorna resultados duplicados. Demanda do projeto Chatbot de Atendimento com tipo defeito e prioridade alta.', 'defeito', 'alta', 'andamento', DATE '2026-11-19', DATE '2026-05-21', DATE '2026-05-28', 6, NULL);
INSERT INTO Demanda (titulo, descricao_dem, tipo, prioridade, status, prazo_finalizacao, criado_em, atualizado_em, id_projeto, id_utilizador) VALUES ('Adicionar exportação em PDF', 'Adicionar exportação em PDF. Demanda do projeto Chatbot de Atendimento com tipo melhoria e prioridade baixa.', 'melhoria', 'baixa', 'andamento', DATE '2026-12-03', DATE '2026-09-04', DATE '2026-09-17', 6, NULL);
INSERT INTO Demanda (titulo, descricao_dem, tipo, prioridade, status, prazo_finalizacao, criado_em, atualizado_em, id_projeto, id_utilizador) VALUES ('Revisar documentação de arquitetura', 'Revisar documentação de arquitetura. Demanda do projeto Chatbot de Atendimento com tipo documentacao e prioridade media.', 'documentacao', 'media', 'aberto', DATE '2026-10-18', DATE '2026-07-17', DATE '2026-07-17', 6, 11);
INSERT INTO Demanda (titulo, descricao_dem, tipo, prioridade, status, prazo_finalizacao, criado_em, atualizado_em, id_projeto, id_utilizador) VALUES ('Erro 500 ao salvar cadastros', 'Erro 500 ao salvar cadastros. Demanda do projeto Chatbot de Atendimento com tipo defeito e prioridade baixa.', 'defeito', 'baixa', 'aberto', DATE '2026-12-01', DATE '2026-08-19', DATE '2026-08-19', 6, NULL);
INSERT INTO Demanda (titulo, descricao_dem, tipo, prioridade, status, prazo_finalizacao, criado_em, atualizado_em, id_projeto, id_utilizador) VALUES ('Refinar mensagens de validação dos formulários', 'Refinar mensagens de validação dos formulários. Demanda do projeto Chatbot de Atendimento com tipo melhoria e prioridade baixa.', 'melhoria', 'baixa', 'cancelado', DATE '2026-08-02', DATE '2026-07-10', DATE '2026-07-18', 6, NULL);
INSERT INTO Demanda (titulo, descricao_dem, tipo, prioridade, status, prazo_finalizacao, criado_em, atualizado_em, id_projeto, id_utilizador) VALUES ('Erro 500 ao salvar cadastros', 'Erro 500 ao salvar cadastros. Demanda do projeto Chatbot de Atendimento com tipo defeito e prioridade media.', 'defeito', 'media', 'revisao', DATE '2026-10-30', DATE '2026-06-24', DATE '2026-07-06', 6, NULL);
INSERT INTO Demanda (titulo, descricao_dem, tipo, prioridade, status, prazo_finalizacao, criado_em, atualizado_em, id_projeto, id_utilizador) VALUES ('Filtro de busca retorna resultados duplicados', 'Filtro de busca retorna resultados duplicados. Demanda do projeto Chatbot de Atendimento com tipo defeito e prioridade alta.', 'defeito', 'alta', 'andamento', DATE '2026-11-08', DATE '2026-06-16', DATE '2026-06-30', 6, NULL);
INSERT INTO Demanda (titulo, descricao_dem, tipo, prioridade, status, prazo_finalizacao, criado_em, atualizado_em, id_projeto, id_utilizador) VALUES ('Criar dicionário de dados', 'Criar dicionário de dados. Demanda do projeto Chatbot de Atendimento com tipo documentacao e prioridade critica.', 'documentacao', 'critica', 'aberto', DATE '2026-11-22', DATE '2026-05-14', DATE '2026-05-14', 6, NULL);

-- ============ HISTORICO ============
INSERT INTO Historico (id_demanda, id_utilizador, data_historico, descricao_historico) VALUES (1, 11, DATE '2025-09-04', 'Demanda criada e registrada no projeto.');
INSERT INTO Historico (id_demanda, id_utilizador, data_historico, descricao_historico) VALUES (1, 2, DATE '2025-09-17', 'Status alterado de aberto para andamento.');
INSERT INTO Historico (id_demanda, id_utilizador, data_historico, descricao_historico) VALUES (2, 1, DATE '2026-05-06', 'Demanda criada e registrada no projeto.');
INSERT INTO Historico (id_demanda, id_utilizador, data_historico, descricao_historico) VALUES (2, 12, DATE '2026-05-08', 'Status alterado de aberto para andamento.');
INSERT INTO Historico (id_demanda, id_utilizador, data_historico, descricao_historico) VALUES (3, 2, DATE '2025-12-01', 'Demanda criada e registrada no projeto.');
INSERT INTO Historico (id_demanda, id_utilizador, data_historico, descricao_historico) VALUES (3, 2, DATE '2025-12-09', 'Status alterado de aberto para andamento.');
INSERT INTO Historico (id_demanda, id_utilizador, data_historico, descricao_historico) VALUES (3, 12, DATE '2025-12-10', 'Status alterado de andamento para revisão.');
INSERT INTO Historico (id_demanda, id_utilizador, data_historico, descricao_historico) VALUES (4, 11, DATE '2025-06-18', 'Demanda criada e registrada no projeto.');
INSERT INTO Historico (id_demanda, id_utilizador, data_historico, descricao_historico) VALUES (4, 2, DATE '2025-07-02', 'Status alterado de aberto para andamento.');
INSERT INTO Historico (id_demanda, id_utilizador, data_historico, descricao_historico) VALUES (5, 12, DATE '2026-08-10', 'Demanda criada e registrada no projeto.');
INSERT INTO Historico (id_demanda, id_utilizador, data_historico, descricao_historico) VALUES (6, 11, DATE '2026-06-11', 'Demanda criada e registrada no projeto.');
INSERT INTO Historico (id_demanda, id_utilizador, data_historico, descricao_historico) VALUES (6, 12, DATE '2026-06-20', 'Status alterado de aberto para andamento.');
INSERT INTO Historico (id_demanda, id_utilizador, data_historico, descricao_historico) VALUES (6, 11, DATE '2026-07-04', 'Status alterado de andamento para revisão.');
INSERT INTO Historico (id_demanda, id_utilizador, data_historico, descricao_historico) VALUES (7, 1, DATE '2026-07-24', 'Demanda criada e registrada no projeto.');
INSERT INTO Historico (id_demanda, id_utilizador, data_historico, descricao_historico) VALUES (7, 1, DATE '2026-07-27', 'Status alterado de aberto para andamento.');
INSERT INTO Historico (id_demanda, id_utilizador, data_historico, descricao_historico) VALUES (7, 2, DATE '2026-08-06', 'Status alterado de andamento para revisão.');
INSERT INTO Historico (id_demanda, id_utilizador, data_historico, descricao_historico) VALUES (7, 10, DATE '2026-08-07', 'Status alterado para concluído após aprovação.');
INSERT INTO Historico (id_demanda, id_utilizador, data_historico, descricao_historico) VALUES (8, 11, DATE '2026-07-01', 'Demanda criada e registrada no projeto.');
INSERT INTO Historico (id_demanda, id_utilizador, data_historico, descricao_historico) VALUES (8, 1, DATE '2026-07-13', 'Status alterado de aberto para andamento.');
INSERT INTO Historico (id_demanda, id_utilizador, data_historico, descricao_historico) VALUES (9, 12, DATE '2026-06-03', 'Demanda criada e registrada no projeto.');
INSERT INTO Historico (id_demanda, id_utilizador, data_historico, descricao_historico) VALUES (9, 10, DATE '2026-06-10', 'Status alterado de aberto para andamento.');
INSERT INTO Historico (id_demanda, id_utilizador, data_historico, descricao_historico) VALUES (10, 11, DATE '2026-04-26', 'Demanda criada e registrada no projeto.');
INSERT INTO Historico (id_demanda, id_utilizador, data_historico, descricao_historico) VALUES (10, 10, DATE '2026-05-07', 'Status alterado de aberto para andamento.');
INSERT INTO Historico (id_demanda, id_utilizador, data_historico, descricao_historico) VALUES (10, 11, DATE '2026-05-19', 'Status alterado de andamento para revisão.');
INSERT INTO Historico (id_demanda, id_utilizador, data_historico, descricao_historico) VALUES (11, 12, DATE '2026-08-03', 'Demanda criada e registrada no projeto.');
INSERT INTO Historico (id_demanda, id_utilizador, data_historico, descricao_historico) VALUES (12, 8, DATE '2025-05-30', 'Demanda criada e registrada no projeto.');
INSERT INTO Historico (id_demanda, id_utilizador, data_historico, descricao_historico) VALUES (12, 8, DATE '2025-06-07', 'Status alterado de aberto para andamento.');
INSERT INTO Historico (id_demanda, id_utilizador, data_historico, descricao_historico) VALUES (13, 15, DATE '2025-11-02', 'Demanda criada e registrada no projeto.');
INSERT INTO Historico (id_demanda, id_utilizador, data_historico, descricao_historico) VALUES (13, 2, DATE '2025-11-07', 'Status alterado de aberto para andamento.');
INSERT INTO Historico (id_demanda, id_utilizador, data_historico, descricao_historico) VALUES (14, 12, DATE '2026-03-26', 'Demanda criada e registrada no projeto.');
INSERT INTO Historico (id_demanda, id_utilizador, data_historico, descricao_historico) VALUES (14, 12, DATE '2026-04-09', 'Status alterado de aberto para andamento.');
INSERT INTO Historico (id_demanda, id_utilizador, data_historico, descricao_historico) VALUES (15, 2, DATE '2025-12-30', 'Demanda criada e registrada no projeto.');
INSERT INTO Historico (id_demanda, id_utilizador, data_historico, descricao_historico) VALUES (15, 15, DATE '2026-01-13', 'Status alterado de aberto para andamento.');
INSERT INTO Historico (id_demanda, id_utilizador, data_historico, descricao_historico) VALUES (16, 12, DATE '2026-05-23', 'Demanda criada e registrada no projeto.');
INSERT INTO Historico (id_demanda, id_utilizador, data_historico, descricao_historico) VALUES (16, 8, DATE '2026-06-01', 'Status alterado de aberto para andamento.');
INSERT INTO Historico (id_demanda, id_utilizador, data_historico, descricao_historico) VALUES (16, 12, DATE '2026-06-03', 'Status alterado de andamento para revisão.');
INSERT INTO Historico (id_demanda, id_utilizador, data_historico, descricao_historico) VALUES (16, 8, DATE '2026-06-11', 'Status alterado para concluído após aprovação.');
INSERT INTO Historico (id_demanda, id_utilizador, data_historico, descricao_historico) VALUES (17, 2, DATE '2025-09-01', 'Demanda criada e registrada no projeto.');
INSERT INTO Historico (id_demanda, id_utilizador, data_historico, descricao_historico) VALUES (17, 15, DATE '2025-09-13', 'Status alterado de aberto para andamento.');
INSERT INTO Historico (id_demanda, id_utilizador, data_historico, descricao_historico) VALUES (17, 15, DATE '2025-09-19', 'Status alterado de andamento para revisão.');
INSERT INTO Historico (id_demanda, id_utilizador, data_historico, descricao_historico) VALUES (17, 2, DATE '2025-09-25', 'Status alterado para concluído após aprovação.');
INSERT INTO Historico (id_demanda, id_utilizador, data_historico, descricao_historico) VALUES (18, 12, DATE '2025-05-24', 'Demanda criada e registrada no projeto.');
INSERT INTO Historico (id_demanda, id_utilizador, data_historico, descricao_historico) VALUES (18, 12, DATE '2025-05-26', 'Status alterado de aberto para andamento.');
INSERT INTO Historico (id_demanda, id_utilizador, data_historico, descricao_historico) VALUES (19, 12, DATE '2025-08-04', 'Demanda criada e registrada no projeto.');
INSERT INTO Historico (id_demanda, id_utilizador, data_historico, descricao_historico) VALUES (19, 2, DATE '2025-08-10', 'Status alterado de aberto para andamento.');
INSERT INTO Historico (id_demanda, id_utilizador, data_historico, descricao_historico) VALUES (19, 15, DATE '2025-08-20', 'Status alterado de andamento para revisão.');
INSERT INTO Historico (id_demanda, id_utilizador, data_historico, descricao_historico) VALUES (20, 15, DATE '2025-07-07', 'Demanda criada e registrada no projeto.');
INSERT INTO Historico (id_demanda, id_utilizador, data_historico, descricao_historico) VALUES (20, 8, DATE '2025-07-10', 'Status alterado de aberto para andamento.');
INSERT INTO Historico (id_demanda, id_utilizador, data_historico, descricao_historico) VALUES (21, 12, DATE '2025-10-17', 'Demanda criada e registrada no projeto.');
INSERT INTO Historico (id_demanda, id_utilizador, data_historico, descricao_historico) VALUES (21, 12, DATE '2025-10-28', 'Status alterado de aberto para andamento.');
INSERT INTO Historico (id_demanda, id_utilizador, data_historico, descricao_historico) VALUES (21, 8, DATE '2025-11-05', 'Demanda cancelada por mudança de prioridade do projeto.');
INSERT INTO Historico (id_demanda, id_utilizador, data_historico, descricao_historico) VALUES (22, 12, DATE '2025-12-18', 'Demanda criada e registrada no projeto.');
INSERT INTO Historico (id_demanda, id_utilizador, data_historico, descricao_historico) VALUES (22, 3, DATE '2025-12-28', 'Status alterado de aberto para andamento.');
INSERT INTO Historico (id_demanda, id_utilizador, data_historico, descricao_historico) VALUES (23, 13, DATE '2026-06-06', 'Demanda criada e registrada no projeto.');
INSERT INTO Historico (id_demanda, id_utilizador, data_historico, descricao_historico) VALUES (23, 11, DATE '2026-06-16', 'Status alterado de aberto para andamento.');
INSERT INTO Historico (id_demanda, id_utilizador, data_historico, descricao_historico) VALUES (23, 3, DATE '2026-06-23', 'Status alterado de andamento para revisão.');
INSERT INTO Historico (id_demanda, id_utilizador, data_historico, descricao_historico) VALUES (23, 4, DATE '2026-06-24', 'Status alterado para concluído após aprovação.');
INSERT INTO Historico (id_demanda, id_utilizador, data_historico, descricao_historico) VALUES (24, 11, DATE '2025-10-01', 'Demanda criada e registrada no projeto.');
INSERT INTO Historico (id_demanda, id_utilizador, data_historico, descricao_historico) VALUES (24, 4, DATE '2025-10-12', 'Status alterado de aberto para andamento.');
INSERT INTO Historico (id_demanda, id_utilizador, data_historico, descricao_historico) VALUES (24, 12, DATE '2025-10-20', 'Status alterado de andamento para revisão.');
INSERT INTO Historico (id_demanda, id_utilizador, data_historico, descricao_historico) VALUES (24, 15, DATE '2025-10-31', 'Status alterado para concluído após aprovação.');
INSERT INTO Historico (id_demanda, id_utilizador, data_historico, descricao_historico) VALUES (25, 15, DATE '2026-06-04', 'Demanda criada e registrada no projeto.');
INSERT INTO Historico (id_demanda, id_utilizador, data_historico, descricao_historico) VALUES (25, 13, DATE '2026-06-07', 'Status alterado de aberto para andamento.');
INSERT INTO Historico (id_demanda, id_utilizador, data_historico, descricao_historico) VALUES (25, 12, DATE '2026-06-19', 'Status alterado de andamento para revisão.');
INSERT INTO Historico (id_demanda, id_utilizador, data_historico, descricao_historico) VALUES (25, 4, DATE '2026-06-21', 'Status alterado para concluído após aprovação.');
INSERT INTO Historico (id_demanda, id_utilizador, data_historico, descricao_historico) VALUES (26, 11, DATE '2026-08-16', 'Demanda criada e registrada no projeto.');
INSERT INTO Historico (id_demanda, id_utilizador, data_historico, descricao_historico) VALUES (26, 4, DATE '2026-08-26', 'Status alterado de aberto para andamento.');
INSERT INTO Historico (id_demanda, id_utilizador, data_historico, descricao_historico) VALUES (26, 4, DATE '2026-09-05', 'Status alterado de andamento para revisão.');
INSERT INTO Historico (id_demanda, id_utilizador, data_historico, descricao_historico) VALUES (27, 4, DATE '2026-06-09', 'Demanda criada e registrada no projeto.');
INSERT INTO Historico (id_demanda, id_utilizador, data_historico, descricao_historico) VALUES (27, 3, DATE '2026-06-22', 'Status alterado de aberto para andamento.');
INSERT INTO Historico (id_demanda, id_utilizador, data_historico, descricao_historico) VALUES (27, 15, DATE '2026-06-30', 'Status alterado de andamento para revisão.');
INSERT INTO Historico (id_demanda, id_utilizador, data_historico, descricao_historico) VALUES (27, 13, DATE '2026-07-06', 'Status alterado para concluído após aprovação.');
INSERT INTO Historico (id_demanda, id_utilizador, data_historico, descricao_historico) VALUES (28, 12, DATE '2026-09-05', 'Demanda criada e registrada no projeto.');
INSERT INTO Historico (id_demanda, id_utilizador, data_historico, descricao_historico) VALUES (28, 4, DATE '2026-09-18', 'Status alterado de aberto para andamento.');
INSERT INTO Historico (id_demanda, id_utilizador, data_historico, descricao_historico) VALUES (28, 3, DATE '2026-09-23', 'Demanda cancelada por mudança de prioridade do projeto.');
INSERT INTO Historico (id_demanda, id_utilizador, data_historico, descricao_historico) VALUES (29, 12, DATE '2025-09-11', 'Demanda criada e registrada no projeto.');
INSERT INTO Historico (id_demanda, id_utilizador, data_historico, descricao_historico) VALUES (29, 4, DATE '2025-09-20', 'Status alterado de aberto para andamento.');
INSERT INTO Historico (id_demanda, id_utilizador, data_historico, descricao_historico) VALUES (30, 3, DATE '2026-02-10', 'Demanda criada e registrada no projeto.');
INSERT INTO Historico (id_demanda, id_utilizador, data_historico, descricao_historico) VALUES (30, 7, DATE '2026-02-11', 'Status alterado de aberto para andamento.');
INSERT INTO Historico (id_demanda, id_utilizador, data_historico, descricao_historico) VALUES (30, 10, DATE '2026-02-25', 'Status alterado de andamento para revisão.');
INSERT INTO Historico (id_demanda, id_utilizador, data_historico, descricao_historico) VALUES (30, 1, DATE '2026-03-02', 'Status alterado para concluído após aprovação.');
INSERT INTO Historico (id_demanda, id_utilizador, data_historico, descricao_historico) VALUES (31, 1, DATE '2026-05-01', 'Demanda criada e registrada no projeto.');
INSERT INTO Historico (id_demanda, id_utilizador, data_historico, descricao_historico) VALUES (32, 13, DATE '2026-03-14', 'Demanda criada e registrada no projeto.');
INSERT INTO Historico (id_demanda, id_utilizador, data_historico, descricao_historico) VALUES (32, 1, DATE '2026-03-18', 'Status alterado de aberto para andamento.');
INSERT INTO Historico (id_demanda, id_utilizador, data_historico, descricao_historico) VALUES (33, 5, DATE '2026-04-14', 'Demanda criada e registrada no projeto.');
INSERT INTO Historico (id_demanda, id_utilizador, data_historico, descricao_historico) VALUES (33, 13, DATE '2026-04-21', 'Status alterado de aberto para andamento.');
INSERT INTO Historico (id_demanda, id_utilizador, data_historico, descricao_historico) VALUES (33, 7, DATE '2026-04-22', 'Status alterado de andamento para revisão.');
INSERT INTO Historico (id_demanda, id_utilizador, data_historico, descricao_historico) VALUES (34, 5, DATE '2026-06-17', 'Demanda criada e registrada no projeto.');
INSERT INTO Historico (id_demanda, id_utilizador, data_historico, descricao_historico) VALUES (34, 10, DATE '2026-06-26', 'Status alterado de aberto para andamento.');
INSERT INTO Historico (id_demanda, id_utilizador, data_historico, descricao_historico) VALUES (34, 13, DATE '2026-06-29', 'Status alterado de andamento para revisão.');
INSERT INTO Historico (id_demanda, id_utilizador, data_historico, descricao_historico) VALUES (34, 7, DATE '2026-07-02', 'Status alterado para concluído após aprovação.');
INSERT INTO Historico (id_demanda, id_utilizador, data_historico, descricao_historico) VALUES (35, 1, DATE '2026-03-22', 'Demanda criada e registrada no projeto.');
INSERT INTO Historico (id_demanda, id_utilizador, data_historico, descricao_historico) VALUES (35, 7, DATE '2026-04-04', 'Status alterado de aberto para andamento.');
INSERT INTO Historico (id_demanda, id_utilizador, data_historico, descricao_historico) VALUES (36, 3, DATE '2026-09-17', 'Demanda criada e registrada no projeto.');
INSERT INTO Historico (id_demanda, id_utilizador, data_historico, descricao_historico) VALUES (36, 1, DATE '2026-09-28', 'Status alterado de aberto para andamento.');
INSERT INTO Historico (id_demanda, id_utilizador, data_historico, descricao_historico) VALUES (37, 10, DATE '2026-04-02', 'Demanda criada e registrada no projeto.');
INSERT INTO Historico (id_demanda, id_utilizador, data_historico, descricao_historico) VALUES (37, 13, DATE '2026-04-03', 'Status alterado de aberto para andamento.');
INSERT INTO Historico (id_demanda, id_utilizador, data_historico, descricao_historico) VALUES (37, 3, DATE '2026-04-12', 'Status alterado de andamento para revisão.');
INSERT INTO Historico (id_demanda, id_utilizador, data_historico, descricao_historico) VALUES (37, 7, DATE '2026-04-22', 'Status alterado para concluído após aprovação.');
INSERT INTO Historico (id_demanda, id_utilizador, data_historico, descricao_historico) VALUES (38, 7, DATE '2026-07-28', 'Demanda criada e registrada no projeto.');
INSERT INTO Historico (id_demanda, id_utilizador, data_historico, descricao_historico) VALUES (38, 2, DATE '2026-07-29', 'Status alterado de aberto para andamento.');
INSERT INTO Historico (id_demanda, id_utilizador, data_historico, descricao_historico) VALUES (39, 7, DATE '2026-06-13', 'Demanda criada e registrada no projeto.');
INSERT INTO Historico (id_demanda, id_utilizador, data_historico, descricao_historico) VALUES (39, 5, DATE '2026-06-27', 'Status alterado de aberto para andamento.');
INSERT INTO Historico (id_demanda, id_utilizador, data_historico, descricao_historico) VALUES (39, 5, DATE '2026-07-05', 'Status alterado de andamento para revisão.');
INSERT INTO Historico (id_demanda, id_utilizador, data_historico, descricao_historico) VALUES (39, 5, DATE '2026-07-09', 'Status alterado para concluído após aprovação.');
INSERT INTO Historico (id_demanda, id_utilizador, data_historico, descricao_historico) VALUES (40, 7, DATE '2026-10-04', 'Demanda criada e registrada no projeto.');
INSERT INTO Historico (id_demanda, id_utilizador, data_historico, descricao_historico) VALUES (40, 2, DATE '2026-10-15', 'Status alterado de aberto para andamento.');
INSERT INTO Historico (id_demanda, id_utilizador, data_historico, descricao_historico) VALUES (40, 7, DATE '2026-10-21', 'Status alterado de andamento para revisão.');
INSERT INTO Historico (id_demanda, id_utilizador, data_historico, descricao_historico) VALUES (41, 7, DATE '2026-08-18', 'Demanda criada e registrada no projeto.');
INSERT INTO Historico (id_demanda, id_utilizador, data_historico, descricao_historico) VALUES (41, 5, DATE '2026-08-20', 'Status alterado de aberto para andamento.');
INSERT INTO Historico (id_demanda, id_utilizador, data_historico, descricao_historico) VALUES (41, 8, DATE '2026-08-27', 'Status alterado de andamento para revisão.');
INSERT INTO Historico (id_demanda, id_utilizador, data_historico, descricao_historico) VALUES (42, 5, DATE '2026-09-08', 'Demanda criada e registrada no projeto.');
INSERT INTO Historico (id_demanda, id_utilizador, data_historico, descricao_historico) VALUES (42, 5, DATE '2026-09-21', 'Status alterado de aberto para andamento.');
INSERT INTO Historico (id_demanda, id_utilizador, data_historico, descricao_historico) VALUES (42, 7, DATE '2026-09-24', 'Status alterado de andamento para revisão.');
INSERT INTO Historico (id_demanda, id_utilizador, data_historico, descricao_historico) VALUES (42, 5, DATE '2026-10-01', 'Status alterado para concluído após aprovação.');
INSERT INTO Historico (id_demanda, id_utilizador, data_historico, descricao_historico) VALUES (43, 7, DATE '2026-05-14', 'Demanda criada e registrada no projeto.');
INSERT INTO Historico (id_demanda, id_utilizador, data_historico, descricao_historico) VALUES (44, 7, DATE '2026-07-29', 'Demanda criada e registrada no projeto.');
INSERT INTO Historico (id_demanda, id_utilizador, data_historico, descricao_historico) VALUES (44, 7, DATE '2026-08-09', 'Status alterado de aberto para andamento.');
INSERT INTO Historico (id_demanda, id_utilizador, data_historico, descricao_historico) VALUES (44, 2, DATE '2026-08-19', 'Status alterado de andamento para revisão.');
INSERT INTO Historico (id_demanda, id_utilizador, data_historico, descricao_historico) VALUES (44, 2, DATE '2026-08-23', 'Status alterado para concluído após aprovação.');
INSERT INTO Historico (id_demanda, id_utilizador, data_historico, descricao_historico) VALUES (45, 8, DATE '2026-10-09', 'Demanda criada e registrada no projeto.');
INSERT INTO Historico (id_demanda, id_utilizador, data_historico, descricao_historico) VALUES (45, 8, DATE '2026-10-15', 'Status alterado de aberto para andamento.');
INSERT INTO Historico (id_demanda, id_utilizador, data_historico, descricao_historico) VALUES (45, 5, DATE '2026-10-18', 'Status alterado de andamento para revisão.');
INSERT INTO Historico (id_demanda, id_utilizador, data_historico, descricao_historico) VALUES (45, 5, DATE '2026-10-29', 'Status alterado para concluído após aprovação.');
INSERT INTO Historico (id_demanda, id_utilizador, data_historico, descricao_historico) VALUES (46, 7, DATE '2026-07-22', 'Demanda criada e registrada no projeto.');
INSERT INTO Historico (id_demanda, id_utilizador, data_historico, descricao_historico) VALUES (46, 10, DATE '2026-08-05', 'Status alterado de aberto para andamento.');
INSERT INTO Historico (id_demanda, id_utilizador, data_historico, descricao_historico) VALUES (46, 7, DATE '2026-08-12', 'Status alterado de andamento para revisão.');
INSERT INTO Historico (id_demanda, id_utilizador, data_historico, descricao_historico) VALUES (47, 11, DATE '2026-06-18', 'Demanda criada e registrada no projeto.');
INSERT INTO Historico (id_demanda, id_utilizador, data_historico, descricao_historico) VALUES (47, 2, DATE '2026-07-01', 'Status alterado de aberto para andamento.');
INSERT INTO Historico (id_demanda, id_utilizador, data_historico, descricao_historico) VALUES (47, 10, DATE '2026-07-12', 'Status alterado de andamento para revisão.');
INSERT INTO Historico (id_demanda, id_utilizador, data_historico, descricao_historico) VALUES (47, 15, DATE '2026-07-21', 'Status alterado para concluído após aprovação.');
INSERT INTO Historico (id_demanda, id_utilizador, data_historico, descricao_historico) VALUES (48, 7, DATE '2026-05-21', 'Demanda criada e registrada no projeto.');
INSERT INTO Historico (id_demanda, id_utilizador, data_historico, descricao_historico) VALUES (48, 10, DATE '2026-05-28', 'Status alterado de aberto para andamento.');
INSERT INTO Historico (id_demanda, id_utilizador, data_historico, descricao_historico) VALUES (49, 7, DATE '2026-09-04', 'Demanda criada e registrada no projeto.');
INSERT INTO Historico (id_demanda, id_utilizador, data_historico, descricao_historico) VALUES (49, 15, DATE '2026-09-17', 'Status alterado de aberto para andamento.');
INSERT INTO Historico (id_demanda, id_utilizador, data_historico, descricao_historico) VALUES (50, 11, DATE '2026-07-17', 'Demanda criada e registrada no projeto.');
INSERT INTO Historico (id_demanda, id_utilizador, data_historico, descricao_historico) VALUES (51, 10, DATE '2026-08-19', 'Demanda criada e registrada no projeto.');
INSERT INTO Historico (id_demanda, id_utilizador, data_historico, descricao_historico) VALUES (52, 7, DATE '2026-07-10', 'Demanda criada e registrada no projeto.');
INSERT INTO Historico (id_demanda, id_utilizador, data_historico, descricao_historico) VALUES (52, 7, DATE '2026-07-13', 'Status alterado de aberto para andamento.');
INSERT INTO Historico (id_demanda, id_utilizador, data_historico, descricao_historico) VALUES (52, 10, DATE '2026-07-18', 'Demanda cancelada por mudança de prioridade do projeto.');
INSERT INTO Historico (id_demanda, id_utilizador, data_historico, descricao_historico) VALUES (53, 15, DATE '2026-06-24', 'Demanda criada e registrada no projeto.');
INSERT INTO Historico (id_demanda, id_utilizador, data_historico, descricao_historico) VALUES (53, 10, DATE '2026-06-25', 'Status alterado de aberto para andamento.');
INSERT INTO Historico (id_demanda, id_utilizador, data_historico, descricao_historico) VALUES (53, 2, DATE '2026-07-06', 'Status alterado de andamento para revisão.');
INSERT INTO Historico (id_demanda, id_utilizador, data_historico, descricao_historico) VALUES (54, 7, DATE '2026-06-16', 'Demanda criada e registrada no projeto.');
INSERT INTO Historico (id_demanda, id_utilizador, data_historico, descricao_historico) VALUES (54, 10, DATE '2026-06-30', 'Status alterado de aberto para andamento.');
INSERT INTO Historico (id_demanda, id_utilizador, data_historico, descricao_historico) VALUES (55, 7, DATE '2026-05-14', 'Demanda criada e registrada no projeto.');

-- ============ COMENTARIO ============
INSERT INTO Comentario (id_utilizador, id_demanda, data_comentario, texto) VALUES (10, 1, DATE '2025-09-08', 'Adicionei mais detalhes na descrição para facilitar o entendimento.');
INSERT INTO Comentario (id_utilizador, id_demanda, data_comentario, texto) VALUES (2, 1, DATE '2025-09-08', 'Adicionei mais detalhes na descrição para facilitar o entendimento.');
INSERT INTO Comentario (id_utilizador, id_demanda, data_comentario, texto) VALUES (2, 4, DATE '2025-06-30', 'Ajuste aplicado, aguardando validação do QA.');
INSERT INTO Comentario (id_utilizador, id_demanda, data_comentario, texto) VALUES (2, 4, DATE '2025-06-25', 'Testado e funcionando conforme esperado.');
INSERT INTO Comentario (id_utilizador, id_demanda, data_comentario, texto) VALUES (10, 6, DATE '2026-06-19', 'Consegui reproduzir o problema no ambiente de homologação.');
INSERT INTO Comentario (id_utilizador, id_demanda, data_comentario, texto) VALUES (10, 6, DATE '2026-06-25', 'Esta demanda está bloqueada por outra tarefa em andamento.');
INSERT INTO Comentario (id_utilizador, id_demanda, data_comentario, texto) VALUES (12, 7, DATE '2026-08-07', 'Iniciei a análise, devo ter retorno até amanhã.');
INSERT INTO Comentario (id_utilizador, id_demanda, data_comentario, texto) VALUES (12, 7, DATE '2026-07-25', 'Pode ser fechada após o deploy em produção.');
INSERT INTO Comentario (id_utilizador, id_demanda, data_comentario, texto) VALUES (2, 7, DATE '2026-07-24', 'Iniciei a análise, devo ter retorno até amanhã.');
INSERT INTO Comentario (id_utilizador, id_demanda, data_comentario, texto) VALUES (10, 9, DATE '2026-06-10', 'Consegui reproduzir o problema no ambiente de homologação.');
INSERT INTO Comentario (id_utilizador, id_demanda, data_comentario, texto) VALUES (8, 11, DATE '2026-08-03', 'Sugiro aumentar a prioridade, pois impacta vários usuários.');
INSERT INTO Comentario (id_utilizador, id_demanda, data_comentario, texto) VALUES (12, 11, DATE '2026-08-03', 'Revisão concluída, apenas pequenos ajustes de estilo.');
INSERT INTO Comentario (id_utilizador, id_demanda, data_comentario, texto) VALUES (8, 12, DATE '2025-05-30', 'Pode ser fechada após o deploy em produção.');
INSERT INTO Comentario (id_utilizador, id_demanda, data_comentario, texto) VALUES (12, 13, DATE '2025-11-03', 'Adicionei mais detalhes na descrição para facilitar o entendimento.');
INSERT INTO Comentario (id_utilizador, id_demanda, data_comentario, texto) VALUES (2, 13, DATE '2025-11-03', 'Revisão concluída, apenas pequenos ajustes de estilo.');
INSERT INTO Comentario (id_utilizador, id_demanda, data_comentario, texto) VALUES (2, 16, DATE '2026-05-29', 'Pull request aberto para revisão.');
INSERT INTO Comentario (id_utilizador, id_demanda, data_comentario, texto) VALUES (12, 17, DATE '2025-09-22', 'Pull request aberto para revisão.');
INSERT INTO Comentario (id_utilizador, id_demanda, data_comentario, texto) VALUES (15, 17, DATE '2025-09-18', 'Sugiro aumentar a prioridade, pois impacta vários usuários.');
INSERT INTO Comentario (id_utilizador, id_demanda, data_comentario, texto) VALUES (15, 18, DATE '2025-05-24', 'Consegui reproduzir o problema no ambiente de homologação.');
INSERT INTO Comentario (id_utilizador, id_demanda, data_comentario, texto) VALUES (8, 18, DATE '2025-05-25', 'Pull request aberto para revisão.');
INSERT INTO Comentario (id_utilizador, id_demanda, data_comentario, texto) VALUES (12, 20, DATE '2025-07-09', 'Testado e funcionando conforme esperado.');
INSERT INTO Comentario (id_utilizador, id_demanda, data_comentario, texto) VALUES (2, 20, DATE '2025-07-09', 'Sugiro aumentar a prioridade, pois impacta vários usuários.');
INSERT INTO Comentario (id_utilizador, id_demanda, data_comentario, texto) VALUES (8, 21, DATE '2025-10-23', 'Faltam critérios de aceite, vou complementar.');
INSERT INTO Comentario (id_utilizador, id_demanda, data_comentario, texto) VALUES (8, 21, DATE '2025-10-30', 'Sugiro aumentar a prioridade, pois impacta vários usuários.');
INSERT INTO Comentario (id_utilizador, id_demanda, data_comentario, texto) VALUES (3, 22, DATE '2025-12-25', 'Revisão concluída, apenas pequenos ajustes de estilo.');
INSERT INTO Comentario (id_utilizador, id_demanda, data_comentario, texto) VALUES (4, 23, DATE '2026-06-16', 'Adicionei mais detalhes na descrição para facilitar o entendimento.');
INSERT INTO Comentario (id_utilizador, id_demanda, data_comentario, texto) VALUES (15, 23, DATE '2026-06-21', 'Adicionei mais detalhes na descrição para facilitar o entendimento.');
INSERT INTO Comentario (id_utilizador, id_demanda, data_comentario, texto) VALUES (12, 24, DATE '2025-10-18', 'Ajuste aplicado, aguardando validação do QA.');
INSERT INTO Comentario (id_utilizador, id_demanda, data_comentario, texto) VALUES (11, 25, DATE '2026-06-20', 'Consegui reproduzir o problema no ambiente de homologação.');
INSERT INTO Comentario (id_utilizador, id_demanda, data_comentario, texto) VALUES (11, 25, DATE '2026-06-07', 'Testado e funcionando conforme esperado.');
INSERT INTO Comentario (id_utilizador, id_demanda, data_comentario, texto) VALUES (3, 26, DATE '2026-08-26', 'Pull request aberto para revisão.');
INSERT INTO Comentario (id_utilizador, id_demanda, data_comentario, texto) VALUES (11, 28, DATE '2026-09-13', 'Revisão concluída, apenas pequenos ajustes de estilo.');
INSERT INTO Comentario (id_utilizador, id_demanda, data_comentario, texto) VALUES (4, 28, DATE '2026-09-06', 'Pode ser fechada após o deploy em produção.');
INSERT INTO Comentario (id_utilizador, id_demanda, data_comentario, texto) VALUES (4, 29, DATE '2025-09-13', 'Adicionei mais detalhes na descrição para facilitar o entendimento.');
INSERT INTO Comentario (id_utilizador, id_demanda, data_comentario, texto) VALUES (4, 29, DATE '2025-09-12', 'Iniciei a análise, devo ter retorno até amanhã.');
INSERT INTO Comentario (id_utilizador, id_demanda, data_comentario, texto) VALUES (12, 29, DATE '2025-09-15', 'Faltam critérios de aceite, vou complementar.');
INSERT INTO Comentario (id_utilizador, id_demanda, data_comentario, texto) VALUES (10, 30, DATE '2026-02-17', 'Sugiro aumentar a prioridade, pois impacta vários usuários.');
INSERT INTO Comentario (id_utilizador, id_demanda, data_comentario, texto) VALUES (13, 32, DATE '2026-03-14', 'Faltam critérios de aceite, vou complementar.');
INSERT INTO Comentario (id_utilizador, id_demanda, data_comentario, texto) VALUES (5, 32, DATE '2026-03-15', 'Adicionei mais detalhes na descrição para facilitar o entendimento.');
INSERT INTO Comentario (id_utilizador, id_demanda, data_comentario, texto) VALUES (1, 32, DATE '2026-03-18', 'Testado e funcionando conforme esperado.');
INSERT INTO Comentario (id_utilizador, id_demanda, data_comentario, texto) VALUES (13, 33, DATE '2026-04-22', 'Esta demanda está bloqueada por outra tarefa em andamento.');
INSERT INTO Comentario (id_utilizador, id_demanda, data_comentario, texto) VALUES (10, 33, DATE '2026-04-21', 'Precisamos alinhar o escopo com o cliente antes de continuar.');
INSERT INTO Comentario (id_utilizador, id_demanda, data_comentario, texto) VALUES (1, 34, DATE '2026-06-27', 'Testado e funcionando conforme esperado.');
INSERT INTO Comentario (id_utilizador, id_demanda, data_comentario, texto) VALUES (7, 35, DATE '2026-03-25', 'Testado e funcionando conforme esperado.');
INSERT INTO Comentario (id_utilizador, id_demanda, data_comentario, texto) VALUES (3, 35, DATE '2026-03-23', 'Faltam critérios de aceite, vou complementar.');
INSERT INTO Comentario (id_utilizador, id_demanda, data_comentario, texto) VALUES (13, 35, DATE '2026-03-26', 'Adicionei mais detalhes na descrição para facilitar o entendimento.');
INSERT INTO Comentario (id_utilizador, id_demanda, data_comentario, texto) VALUES (7, 36, DATE '2026-09-18', 'Sugiro aumentar a prioridade, pois impacta vários usuários.');
INSERT INTO Comentario (id_utilizador, id_demanda, data_comentario, texto) VALUES (10, 37, DATE '2026-04-14', 'Faltam critérios de aceite, vou complementar.');
INSERT INTO Comentario (id_utilizador, id_demanda, data_comentario, texto) VALUES (5, 37, DATE '2026-04-20', 'Ajuste aplicado, aguardando validação do QA.');
INSERT INTO Comentario (id_utilizador, id_demanda, data_comentario, texto) VALUES (1, 37, DATE '2026-04-05', 'Precisamos alinhar o escopo com o cliente antes de continuar.');
INSERT INTO Comentario (id_utilizador, id_demanda, data_comentario, texto) VALUES (2, 38, DATE '2026-07-29', 'Precisamos alinhar o escopo com o cliente antes de continuar.');
INSERT INTO Comentario (id_utilizador, id_demanda, data_comentario, texto) VALUES (5, 39, DATE '2026-06-15', 'Sugiro aumentar a prioridade, pois impacta vários usuários.');
INSERT INTO Comentario (id_utilizador, id_demanda, data_comentario, texto) VALUES (7, 39, DATE '2026-07-07', 'Testado e funcionando conforme esperado.');
INSERT INTO Comentario (id_utilizador, id_demanda, data_comentario, texto) VALUES (7, 40, DATE '2026-10-06', 'Ajuste aplicado, aguardando validação do QA.');
INSERT INTO Comentario (id_utilizador, id_demanda, data_comentario, texto) VALUES (2, 41, DATE '2026-08-20', 'Consegui reproduzir o problema no ambiente de homologação.');
INSERT INTO Comentario (id_utilizador, id_demanda, data_comentario, texto) VALUES (7, 41, DATE '2026-08-18', 'Ajuste aplicado, aguardando validação do QA.');
INSERT INTO Comentario (id_utilizador, id_demanda, data_comentario, texto) VALUES (7, 41, DATE '2026-08-25', 'Adicionei mais detalhes na descrição para facilitar o entendimento.');
INSERT INTO Comentario (id_utilizador, id_demanda, data_comentario, texto) VALUES (2, 43, DATE '2026-05-14', 'Testado e funcionando conforme esperado.');
INSERT INTO Comentario (id_utilizador, id_demanda, data_comentario, texto) VALUES (7, 43, DATE '2026-05-14', 'Revisão concluída, apenas pequenos ajustes de estilo.');
INSERT INTO Comentario (id_utilizador, id_demanda, data_comentario, texto) VALUES (2, 45, DATE '2026-10-16', 'Sugiro aumentar a prioridade, pois impacta vários usuários.');
INSERT INTO Comentario (id_utilizador, id_demanda, data_comentario, texto) VALUES (15, 46, DATE '2026-08-11', 'Pode ser fechada após o deploy em produção.');
INSERT INTO Comentario (id_utilizador, id_demanda, data_comentario, texto) VALUES (15, 46, DATE '2026-08-09', 'Ajuste aplicado, aguardando validação do QA.');
INSERT INTO Comentario (id_utilizador, id_demanda, data_comentario, texto) VALUES (10, 47, DATE '2026-06-21', 'Pode ser fechada após o deploy em produção.');
INSERT INTO Comentario (id_utilizador, id_demanda, data_comentario, texto) VALUES (2, 47, DATE '2026-07-05', 'Revisão concluída, apenas pequenos ajustes de estilo.');
INSERT INTO Comentario (id_utilizador, id_demanda, data_comentario, texto) VALUES (7, 48, DATE '2026-05-28', 'Iniciei a análise, devo ter retorno até amanhã.');
INSERT INTO Comentario (id_utilizador, id_demanda, data_comentario, texto) VALUES (7, 49, DATE '2026-09-17', 'Sugiro aumentar a prioridade, pois impacta vários usuários.');
INSERT INTO Comentario (id_utilizador, id_demanda, data_comentario, texto) VALUES (15, 49, DATE '2026-09-11', 'Testado e funcionando conforme esperado.');
INSERT INTO Comentario (id_utilizador, id_demanda, data_comentario, texto) VALUES (15, 50, DATE '2026-07-17', 'Pull request aberto para revisão.');
INSERT INTO Comentario (id_utilizador, id_demanda, data_comentario, texto) VALUES (7, 51, DATE '2026-08-19', 'Testado e funcionando conforme esperado.');
INSERT INTO Comentario (id_utilizador, id_demanda, data_comentario, texto) VALUES (2, 52, DATE '2026-07-11', 'Iniciei a análise, devo ter retorno até amanhã.');
INSERT INTO Comentario (id_utilizador, id_demanda, data_comentario, texto) VALUES (7, 52, DATE '2026-07-10', 'Sugiro aumentar a prioridade, pois impacta vários usuários.');
INSERT INTO Comentario (id_utilizador, id_demanda, data_comentario, texto) VALUES (7, 53, DATE '2026-07-06', 'Testado e funcionando conforme esperado.');
INSERT INTO Comentario (id_utilizador, id_demanda, data_comentario, texto) VALUES (11, 53, DATE '2026-07-05', 'Ajuste aplicado, aguardando validação do QA.');
INSERT INTO Comentario (id_utilizador, id_demanda, data_comentario, texto) VALUES (10, 53, DATE '2026-06-26', 'Adicionei mais detalhes na descrição para facilitar o entendimento.');
INSERT INTO Comentario (id_utilizador, id_demanda, data_comentario, texto) VALUES (15, 54, DATE '2026-06-23', 'Ajuste aplicado, aguardando validação do QA.');
INSERT INTO Comentario (id_utilizador, id_demanda, data_comentario, texto) VALUES (10, 55, DATE '2026-05-14', 'Pull request aberto para revisão.');

COMMIT;