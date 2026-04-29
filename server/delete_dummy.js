const mysql = require('mysql2/promise');
require('dotenv').config();

async function deleteDummyUsers() {
  const pool = mysql.createPool({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '1234',
    database: process.env.DB_NAME || 'netflix_clone',
  });

  try {
    console.log('Deleting dummy users...');
    const [result] = await pool.execute("DELETE FROM users WHERE email LIKE 'customer%@example.com'");
    console.log(`Successfully deleted ${result.affectedRows} dummy users.`);
  } catch (error) {
    console.error('Error deleting dummy users:', error);
  } finally {
    await pool.end();
  }
}

deleteDummyUsers();
