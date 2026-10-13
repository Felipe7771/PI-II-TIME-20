CREATE TABLE projeto 
( 
 id_projeto INT PRIMARY KEY,  
 titulo_pro VARCHAR(100),  
 descricao_pro VARCHAR(100),  
 criado_em DATE
); 

CREATE TABLE demanda 
( 
 id_demanda INT PRIMARY KEY,  
 prioridade VARCHAR(100),  
 status1 VARCHAR(100),  
 prazo_finalizacao DATETIME,  
 criado_em DATE,  
 atualizado_em DATE,  
 descricao_dem VARCHAR(100),
 id_projeto int,
 titulo VARCHAR(100),  
 tipo VARCHAR 
); 

CREATE TABLE utilizador 
( 
 id_utilizador INT PRIMARY KEY,  
 nome_uti VARCHAR(100),  
 email VARCHAR(100),  
 senha_uti VARCHAR(100),  
 cargo VARCHAR(100),  
 ativo BOOLEAN
); 

CREATE TABLE comentario 
( 
 id_comentario INT PRIMARY KEY,
 id_utilizador INT,
 texto VARCHAR(255)  
); 

CREATE TABLE historico{
    id_histórico INT PRIMARY KEY,
    id_demanda INT,
    data_historico DATETIME,
    descricao_historico VARCHAR(255)
}


ALTER TABLE demanda
ADD CONSTRAINT fk_demanda_projeto
FOREIGN KEY (id_projeto)
REFERENCES projeto(id_projeto)
ON DELETE CASCADE;


ALTER TABLE comentario
ADD CONSTRAINT fk_comentario_utilizador
FOREIGN KEY (id_utilizador)
REFERENCES utilizador(id_utilizador)
ON DELETE SET NULL;

