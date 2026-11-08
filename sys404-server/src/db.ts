// AUTOR DO ARQUIVO: @Felipe7771
// =============================

import oracledb from "oracledb";
import "dotenv/config";

const {
  ORACLE_HOST,
  ORACLE_PORT,
  ORACLE_SERVICE,
  ORACLE_USER,
  ORACLE_PASSWORD
} = process.env;

const connectString = `${ORACLE_HOST}:${ORACLE_PORT}/${ORACLE_SERVICE}`;

// cada linha passa a ser um OBJETO JS:
//* { NOME: "JOÃO", IDADE: 20, RA: 101 }
oracledb.outFormat = oracledb.OUT_FORMAT_OBJECT;


export async function initPool() {
  await oracledb.createPool({
    user: ORACLE_USER,
    password: ORACLE_PASSWORD,
    connectString,
    poolMin: 1,       // mínimo de conexões mantidas ativas
    poolMax: 10,      // máximo permitido simultaneamente
    poolIncrement: 1  // crescimento gradual conforme a demanda
  });
}


// retorna uma conexão viva do pool
export async function getConn() {
  return oracledb.getPool().getConnection();
}

// fecha o pool de conexões ao encerrar a aplicação.
export async function closePool() {
  try {
    await oracledb.getPool().close(10); // tempo máximo em segundos para aguardar conexões ainda sendo usadas antes de fechar.
  } catch { 
    /* pool pode não existir, ignore */
  }
}

/**
 * PRÁTICAS
 * 1. Inicializar pool (index.ts)
 *            oracledb.createPool() 
 * 
 * 2. Obter conexão
 *            oracledb.getConnection() 
 * 
 * 3. Executa insrução SQL
 *            conn.execute(sql, binds, options) 
 * 
 * 
 */