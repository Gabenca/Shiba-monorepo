const { Pool } = require('pg');

const pool = new Pool({ connectionString: process.env.DATABASE_URL || 'postgresql://postgres:password@localhost:5432/shiba_map' });

async function main() {
  const result = await pool.query("SELECT column_name, is_nullable, data_type FROM information_schema.columns WHERE table_name = 'users'");
  console.table(result.rows);
}

main().catch(e => { console.error(e); process.exit(1); }).finally(() => pool.end());
