-- Desenvolvido pro Gabriel Gambaroni
CREATE TABLE projeto 
( 
   id_projeto INT PRIMARY KEY,   
   titulo_pro VARCHAR(100) NOT NULL,   
   descricao_pro VARCHAR(255),   
   criado_em DATE NOT NULL
); 

CREATE TABLE utilizador 
( 
   id_utilizador INT PRIMARY KEY,   
   nome_uti VARCHAR(100) NOT NULL,   
   email VARCHAR(100) UNIQUE NOT NULL,   
   senha_uti VARCHAR(100) NOT NULL,   
   cargo VARCHAR(100),   
   ativo BOOLEAN DEFAULT TRUE
); 

-- 2. Tabelas Dependentes (Filhas)
CREATE TABLE desenvolve
(
    id_projeto INT,
    id_utilizador INT,
    PRIMARY KEY (id_projeto, id_utilizador),
    FOREIGN KEY (id_projeto) REFERENCES projeto(id_projeto) ON DELETE CASCADE,
    FOREIGN KEY (id_utilizador) REFERENCES utilizador(id_utilizador) ON DELETE CASCADE
);

CREATE TABLE demanda 
( 
   id_demanda INT PRIMARY KEY,   
   titulo VARCHAR(100) NOT NULL,   
   descricao_dem VARCHAR(255),   
   tipo VARCHAR(50), 
   prioridade VARCHAR(50),   
   status1 VARCHAR(50),   
   prazo_finalizacao DATETIME,   
   criado_em DATE NOT NULL,   
   atualizado_em DATE,   
   id_projeto INT,
   id_utilizador INT, 
   FOREIGN KEY (id_projeto) REFERENCES projeto(id_projeto) ON DELETE CASCADE,
   FOREIGN KEY (id_utilizador) REFERENCES utilizador(id_utilizador) ON DELETE SET NULL
); 

CREATE TABLE historico (
    id_historico INT PRIMARY KEY, 
    id_demanda INT,
    id_utilizador INT,
    data_historico DATETIME NOT NULL,
    descricao_historico VARCHAR(255),
    FOREIGN KEY (id_demanda) REFERENCES demanda(id_demanda) ON DELETE CASCADE,
    FOREIGN KEY (id_utilizador) REFERENCES utilizador(id_utilizador) ON DELETE SET NULL
);
