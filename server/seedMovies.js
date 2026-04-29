const mysql = require('mysql2/promise');
const https = require('https');
require('dotenv').config();

const TMDB_API_KEY = process.env.TMDB_API_KEY;
const PAGES = 5;

async function httpsGet(url) {
  return new Promise((resolve, reject) => {
    https.get(url, (res) => {
      let data = '';
      res.on('data', chunk => { data += chunk; });
      res.on('end', () => {
        try { resolve(JSON.parse(data)); }
        catch(e) { reject(e); }
      });
    }).on('error', reject);
  });
}

async function getPool() {
  return mysql.createPool({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '1234',
    database: process.env.DB_NAME || 'netflix_clone',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
  });
}

function safeDate(d) {
  return d && /^\d{4}-\d{2}-\d{2}$/.test(d) ? d : null;
}

async function seed() {
  if (!TMDB_API_KEY) {
    console.error('❌  TMDB_API_KEY not set in .env');
    process.exit(1);
  }

  const pool = await getPool();
  let publicCount = 0;
  let poolCount = 0;

  console.log('🎬  Fetching popular movies from TMDB (using native https)…\n');

  for (let page = 1; page <= PAGES; page++) {
    const url = `https://api.themoviedb.org/3/movie/popular?api_key=${TMDB_API_KEY}&language=en-US&page=${page}`;
    let results;

    try {
      const data = await Promise.race([
        httpsGet(url),
        new Promise((_, rej) => setTimeout(() => rej(new Error('Timeout')), 20000))
      ]);
      results = data.results || [];
      console.log(`  Page ${page}: ${results.length} movies`);
    } catch (err) {
      console.warn(`  Page ${page} failed: ${err.message}`);
      continue;
    }

    for (const movie of results) {
      const rating = movie.vote_average || 0;
      const releaseDate = safeDate(movie.release_date);

      let category = 'General';
      const genres = movie.genre_ids || [];
      if (genres.includes(28)) category = 'Action';
      else if (genres.includes(35)) category = 'Comedy';
      else if (genres.includes(27)) category = 'Horror';
      else if (genres.includes(10749)) category = 'Romance';
      else if (genres.includes(99)) category = 'Documentary';
      else if (genres.includes(878)) category = 'Sci-Fi';
      else if (genres.includes(18)) category = 'Drama';

      const table = rating >= 8 ? 'admin_pool' : 'public_movies';
      const query = rating >= 8
        ? `INSERT INTO admin_pool (tmdb_id, title, overview, poster_path, backdrop_path, rating, release_date) VALUES (?,?,?,?,?,?,?) ON DUPLICATE KEY UPDATE title=VALUES(title)`
        : `INSERT INTO public_movies (tmdb_id, title, overview, poster_path, backdrop_path, rating, release_date, category) VALUES (?,?,?,?,?,?,?,?) ON DUPLICATE KEY UPDATE title=VALUES(title)`;

      const params = rating >= 8
        ? [movie.id, movie.title||'', movie.overview||'', movie.poster_path||null, movie.backdrop_path||null, parseFloat(rating.toFixed(1)), releaseDate]
        : [movie.id, movie.title||'', movie.overview||'', movie.poster_path||null, movie.backdrop_path||null, parseFloat(rating.toFixed(1)), releaseDate, category];

      try {
        await pool.execute(query, params);
        if (rating >= 8) poolCount++; else publicCount++;
      } catch (e) {
        // Ignore duplicates
      }
    }
  }

  console.log('\n✅  Seed complete!');
  console.log(`   → public_movies : ${publicCount} rows`);
  console.log(`   → admin_pool    : ${poolCount} rows`);
  console.log('\n💡  If 0 rows were inserted, your server cannot reach TMDB.');
  console.log('   Use the Admin Panel browser UI → "Fetch from TMDB" tab instead.\n');

  await pool.end();
}

seed().catch(err => {
  console.error('Fatal error:', err);
  process.exit(1);
});
