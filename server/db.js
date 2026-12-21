const { Pool } = require('pg');
require('dotenv').config();

const connectionString = process.env.DATABASE_URL;

const isLocal =
  (connectionString &&
    (connectionString.includes('localhost') || connectionString.includes('127.0.0.1'))) ||
  (!connectionString &&
    ['localhost', '127.0.0.1'].includes(process.env.DB_SERVER || 'localhost'));

const pool = connectionString
  ? new Pool({
      connectionString,
      ssl: isLocal ? false : { rejectUnauthorized: false },
    })
  : new Pool({
      host: process.env.PGHOST || process.env.DB_SERVER || 'localhost',
      port: Number(process.env.PGPORT || process.env.DB_PORT || 5432),
      database: process.env.PGDATABASE || process.env.DB_NAME || 'habmate',
      user: process.env.PGUSER || process.env.DB_USER || 'postgres',
      password: process.env.PGPASSWORD || process.env.DB_PASSWORD,
      ssl: isLocal ? false : { rejectUnauthorized: false },
    });

function query(text, params) {
  return pool.query(text, params);
}

module.exports = {
  pool,
  query,
};
