const { Pool } = require('pg');
const { v4: uuidv4 } = require('uuid');

const pool = new Pool({ connectionString: process.env.DATABASE_URL || 'postgresql://postgres:password@localhost:5432/shiba_map' });

async function main() {
  // Получаем user_id тестового пользователя
  const userResult = await pool.query('SELECT user_id FROM users WHERE email = $1', ['test@test.com']);
  if (userResult.rows.length === 0) {
    console.log('User not found');
    return;
  }
  const user_id = userResult.rows[0].user_id;

  // Создаем сибу
  const siba_id = uuidv4();
  await pool.query(
    `INSERT INTO sibains (id, siba_user_id, siba_name, siba_gender, coordinates, siba_icon, created_at, updated_at)
     VALUES ($1, $2, $3, $4, $5, $6, NOW(), NOW())`,
    [siba_id, user_id, 'Test Siba', 'male', '{}', 'default']
  );

  console.log('Siba created for user:', user_id);
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(() => pool.end());
