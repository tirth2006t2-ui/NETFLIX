const mysql = require('mysql2/promise');
require('dotenv').config();

async function fix() {
  const pool = mysql.createPool({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '1234',
    database: process.env.DB_NAME || 'netflix_clone'
  });

  try {
    await pool.execute('DELETE FROM users WHERE email = ?', ['Admin200@gmail.com']);
    console.log('Deleted old Admin200@gmail.com account to reset password.');
  } catch (err) {
    console.error(err);
  } finally {
    await pool.end();
  }
}

fix();
