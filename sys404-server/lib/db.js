"use strict";
// AUTOR DO ARQUIVO: @Felipe7771
// =============================
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.initPool = initPool;
exports.getConn = getConn;
exports.closePool = closePool;
const oracledb_1 = __importDefault(require("oracledb"));
require("dotenv/config");
const { ORACLE_HOST, ORACLE_PORT, ORACLE_SERVICE, ORACLE_USER, ORACLE_PASSWORD } = process.env;
const connectString = `${ORACLE_HOST}:${ORACLE_PORT}/${ORACLE_SERVICE}`;
// cada linha passa a ser um OBJETO JS:
//* { NOME: "JOÃO", IDADE: 20, RA: 101 }
oracledb_1.default.outFormat = oracledb_1.default.OUT_FORMAT_OBJECT;
function initPool() {
    return __awaiter(this, void 0, void 0, function* () {
        yield oracledb_1.default.createPool({
            user: ORACLE_USER,
            password: ORACLE_PASSWORD,
            connectString,
            poolMin: 1, // mínimo de conexões mantidas ativas
            poolMax: 10, // máximo permitido simultaneamente
            poolIncrement: 1 // crescimento gradual conforme a demanda
        });
    });
}
// retorna uma conexão viva do pool
function getConn() {
    return __awaiter(this, void 0, void 0, function* () {
        return oracledb_1.default.getPool().getConnection();
    });
}
// fecha o pool de conexões ao encerrar a aplicação.
function closePool() {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            yield oracledb_1.default.getPool().close(10); // tempo máximo em segundos para aguardar conexões ainda sendo usadas antes de fechar.
        }
        catch (_a) {
            /* pool pode não existir, ignore */
        }
    });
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
//# sourceMappingURL=db.js.map