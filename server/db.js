require('dotenv').config();

const useLocalDb =
  (process.env.DB_SERVER || '').toLowerCase().includes('localdb') || !process.env.DB_USER;

const sql = useLocalDb ? require('mssql/msnodesqlv8') : require('mssql');

const config = useLocalDb
  ? {
      connectionString: `Driver={ODBC Driver 17 for SQL Server};Server=${process.env.DB_SERVER || '(localdb)\\MSSQLLocalDB'};Database=${process.env.DB_NAME || 'habmate'};Trusted_Connection=yes;`,
    }
  : {
      server: process.env.DB_SERVER || 'localhost',
      port: Number(process.env.DB_PORT || 1433),
      database: process.env.DB_NAME || 'habmate',
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      options: {
        encrypt: true,
        trustServerCertificate: true,
      },
    };

let poolPromise;

function getPool() {
  if (!poolPromise) {
    poolPromise = sql.connect(config);
  }
  return poolPromise;
}

module.exports = {
  sql,
  getPool,
};
