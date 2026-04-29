const mysql = require('mysql2/promise');
const bcrypt = require('bcrypt');
require('dotenv').config();

async function seed() {
  const pool = mysql.createPool({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '1234',
    database: process.env.DB_NAME || 'netflix_clone',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
  });

  try {
    console.log('Generating dummy users...');
    const salt = await bcrypt.genSalt(10);
    const defaultPassword = await bcrypt.hash('password123', salt);
    
    let values = [];
    const BATCH_SIZE = 500;
    
    // Check current count
    const [rows] = await pool.execute('SELECT COUNT(*) as count FROM users');
    if (rows[0].count >= 2000) {
      console.log('Database already has ' + rows[0].count + ' users. Skipping seed.');
      return;
    }

    let insertedCount = 0;
    
    for (let i = 1; i <= 2000; i++) {
      const email = `customer${i}_${Date.now()}@example.com`;
      values.push(`('${email}', '${defaultPassword}')`);
      
      if (values.length === BATCH_SIZE) {
        const query = `INSERT INTO users (email, password) VALUES ${values.join(',')}`;
        await pool.execute(query);
        insertedCount += values.length;
        console.log(`Inserted ${insertedCount} users...`);
        values = [];
      }
    }
    
    if (values.length > 0) {
      const query = `INSERT INTO users (email, password) VALUES ${values.join(',')}`;
      await pool.execute(query);
      insertedCount += values.length;
      console.log(`Inserted ${insertedCount} users...`);
    }

    console.log('Successfully seeded 2000 dummy users.');
  } catch (error) {
    console.error('Error seeding database:', error);
  } finally {
    await pool.end();
  }
}

seed();
