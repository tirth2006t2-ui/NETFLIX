const mysql = require('mysql2/promise');

let pool;

async function getPool() {
  if (!pool) {
    pool = mysql.createPool({
      host: process.env.DB_HOST || 'localhost',
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '1234',
      database: process.env.DB_NAME || 'netflix_clone',
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0
    });
  }
  return pool;
}

async function initializeDatabase() {
  // First connect without a database to create it if needed
  const tempConnection = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '1234'
  });

  await tempConnection.execute(
    `CREATE DATABASE IF NOT EXISTS \`${process.env.DB_NAME || 'netflix_clone'}\``
  );
  await tempConnection.end();

  // Now create tables using the pool
  const db = await getPool();

  await db.execute(`
    CREATE TABLE IF NOT EXISTS users (
      id INT AUTO_INCREMENT PRIMARY KEY,
      email VARCHAR(255) NOT NULL UNIQUE,
      password VARCHAR(255) NOT NULL,
      is_subscribed BOOLEAN DEFAULT false,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    )
  `);

  // Attempt to add column to existing table if it doesn't exist
  try {
    await db.execute('ALTER TABLE users ADD COLUMN is_subscribed BOOLEAN DEFAULT false');
  } catch (err) {
    // Column might already exist, ignore error
    if (err.code !== 'ER_DUP_FIELDNAME') {
      console.warn('Warning during schema migration:', err.message);
    }
  }

  await db.execute(`
    CREATE TABLE IF NOT EXISTS watchlist (
      id INT AUTO_INCREMENT PRIMARY KEY,
      user_id INT NOT NULL,
      movie_id INT NOT NULL,
      movie_details JSON NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
      UNIQUE KEY unique_user_movie (user_id, movie_id)
    )
  `);

  // ── NEW: public_movies (what users see) ──────────────────────────────────
  await db.execute(`
    CREATE TABLE IF NOT EXISTS public_movies (
      id INT AUTO_INCREMENT PRIMARY KEY,
      tmdb_id INT UNIQUE,
      title VARCHAR(255),
      overview TEXT,
      poster_path TEXT,
      backdrop_path TEXT,
      rating DECIMAL(3,1),
      release_date DATE,
      is_visible BOOLEAN DEFAULT TRUE,
      featured BOOLEAN DEFAULT FALSE,
      category VARCHAR(100),
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // ── NEW: admin_pool (staging / curation queue) ────────────────────────────
  await db.execute(`
    CREATE TABLE IF NOT EXISTS admin_pool (
      id INT AUTO_INCREMENT PRIMARY KEY,
      tmdb_id INT UNIQUE,
      title VARCHAR(255),
      overview TEXT,
      poster_path TEXT,
      backdrop_path TEXT,
      rating DECIMAL(3,1),
      release_date DATE,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // ── Legacy admin_movies table (kept for backward compat) ──────────────────
  await db.execute(`
    CREATE TABLE IF NOT EXISTS admin_movies (
      id INT AUTO_INCREMENT PRIMARY KEY,
      tmdb_id INT NOT NULL UNIQUE,
      title VARCHAR(255) NOT NULL,
      poster_path TEXT,
      backdrop_path TEXT,
      rating FLOAT,
      genre_ids VARCHAR(255),
      is_active BOOLEAN DEFAULT true,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    )
  `);

  console.log('MySQL database initialized successfully');
  return db;
}

module.exports = { getPool, initializeDatabase };
