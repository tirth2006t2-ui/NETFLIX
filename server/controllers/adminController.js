const { getPool } = require('../db');
const axios = require('axios');

// ── Dashboard ────────────────────────────────────────────────────────────────

exports.getDashboardStats = async (req, res) => {
  try {
    const db = await getPool();
    const [users] = await db.execute('SELECT COUNT(*) as count FROM users');
    const totalUsersCount = users[0].count;

    const [pubMovies] = await db.execute(
      'SELECT COUNT(*) as count FROM public_movies WHERE is_visible = TRUE'
    );

    const calculatedViews   = totalUsersCount * 60;
    const calculatedRevenue = totalUsersCount * 15.99;

    const fmt = (num) => {
      if (num >= 1_000_000) return (num / 1_000_000).toFixed(1) + 'M';
      if (num >= 1_000)     return (num / 1_000).toFixed(1) + 'K';
      return String(num);
    };

    res.json({
      totalUsers:   totalUsersCount,
      totalContent: pubMovies[0].count,
      monthlyViews: fmt(calculatedViews),
      revenue:      '$' + fmt(calculatedRevenue),
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// ── Users ────────────────────────────────────────────────────────────────────

exports.getUsers = async (req, res) => {
  try {
    const db = await getPool();
    const [rows] = await db.execute(
      'SELECT id, email, created_at as joined FROM users ORDER BY created_at DESC LIMIT 50'
    );

    const users = rows.map(user => ({
      id:     user.id,
      name:   user.email.split('@')[0],
      email:  user.email,
      plan:   ['Premium', 'Standard', 'Basic'][Math.floor(Math.random() * 3)],
      status: 'Active',
      joined: new Date(user.joined).toISOString().split('T')[0],
    }));

    res.json(users);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// ── Admin Pool ───────────────────────────────────────────────────────────────

/**
 * GET /api/admin/pool
 * Returns all movies currently waiting in the admin curation queue.
 */
exports.getAdminPool = async (req, res) => {
  try {
    const db = await getPool();
    const [rows] = await db.execute(
      'SELECT * FROM admin_pool ORDER BY rating DESC, created_at DESC'
    );
    res.json(rows);
  } catch (error) {
    console.error('getAdminPool error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

/**
 * POST /api/admin/save-to-pool
 * Accepts a pre-fetched array of TMDB movies from the browser (no server-side TMDB call).
 * Body: { movies: [ { id, title, overview, poster_path, backdrop_path, vote_average, release_date } ] }
 * Only inserts movies with rating >= 8.
 */
exports.saveToPool = async (req, res) => {
  try {
    const { movies = [] } = req.body || {};
    if (!Array.isArray(movies) || movies.length === 0) {
      return res.status(400).json({ message: 'No movies provided' });
    }

    const qualifying = movies.filter(m => (m.vote_average || 0) >= 8);
    if (qualifying.length === 0) {
      return res.json({ inserted: 0, total: movies.length, message: 'No movies with rating ≥ 8' });
    }

    const db = await getPool();
    let inserted = 0;

    for (const movie of qualifying) {
      const releaseDate = /^\d{4}-\d{2}-\d{2}$/.test(movie.release_date || '')
        ? movie.release_date
        : null;

      try {
        const [result] = await db.execute(
          `INSERT INTO admin_pool
             (tmdb_id, title, overview, poster_path, backdrop_path, rating, release_date)
           VALUES (?, ?, ?, ?, ?, ?, ?)
           ON DUPLICATE KEY UPDATE title = VALUES(title)`,
          [
            movie.id,
            movie.title || movie.name || '',
            movie.overview || '',
            movie.poster_path || null,
            movie.backdrop_path || null,
            parseFloat((movie.vote_average || 0).toFixed(1)),
            releaseDate,
          ]
        );
        if (result.affectedRows > 0) inserted++;
      } catch (e) {
        console.warn(`saveToPool skip "${movie.title}": ${e.message}`);
      }
    }

    res.json({
      inserted,
      total: movies.length,
      qualifying: qualifying.length,
      message: `${inserted} movies saved to admin pool`,
    });
  } catch (error) {
    console.error('saveToPool error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

/**
 * POST /api/admin/seed-public
 * Accepts browser-fetched TMDB movies with rating < 8 → inserts directly into public_movies.
 * Body: { movies: [...tmdbMovieObjects] }
 */
exports.seedPublic = async (req, res) => {
  try {
    const { movies = [] } = req.body || {};
    if (!Array.isArray(movies) || movies.length === 0) {
      return res.status(400).json({ message: 'No movies provided' });
    }

    const GENRE_MAP = {
      28: 'Action', 35: 'Comedy', 27: 'Horror', 10749: 'Romance',
      99: 'Documentary', 878: 'Sci-Fi', 18: 'Drama',
    };

    const db = await getPool();
    let inserted = 0;

    for (const movie of movies) {
      const releaseDate = /^\d{4}-\d{2}-\d{2}$/.test(movie.release_date || '')
        ? movie.release_date : null;

      // Derive category from genre_ids
      let category = 'General';
      for (const gid of (movie.genre_ids || [])) {
        if (GENRE_MAP[gid]) { category = GENRE_MAP[gid]; break; }
      }

      try {
        const [result] = await db.execute(
          `INSERT INTO public_movies
             (tmdb_id, title, overview, poster_path, backdrop_path, rating, release_date, category, is_visible)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, TRUE)
           ON DUPLICATE KEY UPDATE title = VALUES(title)`,
          [
            movie.id,
            movie.title || movie.name || '',
            movie.overview || '',
            movie.poster_path || null,
            movie.backdrop_path || null,
            parseFloat((movie.vote_average || 0).toFixed(1)),
            releaseDate,
            category,
          ]
        );
        if (result.affectedRows > 0) inserted++;
      } catch (e) {
        console.warn(`seedPublic skip "${movie.title}": ${e.message}`);
      }
    }

    res.json({ inserted, total: movies.length, message: `${inserted} movies added to public` });
  } catch (error) {
    console.error('seedPublic error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

/**
 * POST /api/admin/auto-seed
 * One-shot full seed: accepts two arrays from the browser.
 *   body.publicMovies  → inserted into public_movies (rating < 8)
 *   body.poolMovies    → inserted into admin_pool   (rating >= 8)
 */
exports.autoSeed = async (req, res) => {
  try {
    const { publicMovies = [], poolMovies = [] } = req.body || {};

    const GENRE_MAP = {
      28: 'Action', 35: 'Comedy', 27: 'Horror', 10749: 'Romance',
      99: 'Documentary', 878: 'Sci-Fi', 18: 'Drama',
    };

    const db = await getPool();
    let pubInserted = 0;
    let poolInserted = 0;

    // Insert into public_movies
    for (const movie of publicMovies) {
      const releaseDate = /^\d{4}-\d{2}-\d{2}$/.test(movie.release_date || '')
        ? movie.release_date : null;
      let category = 'General';
      for (const gid of (movie.genre_ids || [])) {
        if (GENRE_MAP[gid]) { category = GENRE_MAP[gid]; break; }
      }
      try {
        const [r] = await db.execute(
          `INSERT INTO public_movies
             (tmdb_id, title, overview, poster_path, backdrop_path, rating, release_date, category, is_visible)
           VALUES (?,?,?,?,?,?,?,?,TRUE)
           ON DUPLICATE KEY UPDATE title=VALUES(title)`,
          [movie.id, movie.title||'', movie.overview||'', movie.poster_path||null,
           movie.backdrop_path||null, parseFloat((movie.vote_average||0).toFixed(1)), releaseDate, category]
        );
        if (r.affectedRows > 0) pubInserted++;
      } catch (e) { /* skip dup */ }
    }

    // Insert into admin_pool
    for (const movie of poolMovies) {
      const releaseDate = /^\d{4}-\d{2}-\d{2}$/.test(movie.release_date || '')
        ? movie.release_date : null;
      try {
        const [r] = await db.execute(
          `INSERT INTO admin_pool
             (tmdb_id, title, overview, poster_path, backdrop_path, rating, release_date)
           VALUES (?,?,?,?,?,?,?)
           ON DUPLICATE KEY UPDATE title=VALUES(title)`,
          [movie.id, movie.title||'', movie.overview||'', movie.poster_path||null,
           movie.backdrop_path||null, parseFloat((movie.vote_average||0).toFixed(1)), releaseDate]
        );
        if (r.affectedRows > 0) poolInserted++;
      } catch (e) { /* skip dup */ }
    }

    res.json({
      pubInserted,
      poolInserted,
      message: `Seeded ${pubInserted} public movies + ${poolInserted} pool movies`,
    });
  } catch (error) {
    console.error('autoSeed error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

/**
 * POST /api/admin/fetch
 * Fetches high-rated (≥ 8) movies from TMDB and inserts them into admin_pool.
 * Body: { query?: string, page?: number }
 *   – if query is provided → uses /search/movie
 *   – otherwise → uses /discover/movie sorted by vote_average desc
 */
exports.fetchFromTmdb = async (req, res) => {
  try {
    const TMDB_API_KEY = process.env.TMDB_API_KEY;
    if (!TMDB_API_KEY) {
      return res.status(500).json({ message: 'TMDB_API_KEY not configured' });
    }

    const { query, page = 1 } = req.body || {};
    let url;

    if (query && query.trim()) {
      url = `https://api.themoviedb.org/3/search/movie?api_key=${TMDB_API_KEY}&language=en-US&query=${encodeURIComponent(query)}&page=${page}`;
    } else {
      url = `https://api.themoviedb.org/3/discover/movie?api_key=${TMDB_API_KEY}&language=en-US&sort_by=vote_average.desc&vote_count.gte=500&vote_average.gte=8&page=${page}`;
    }

    const { data } = await axios.get(url, { timeout: 30000 });
    const results = (data.results || []).filter(m => (m.vote_average || 0) >= 8);

    if (results.length === 0) {
      return res.json({ inserted: 0, message: 'No qualifying movies found (rating < 8)' });
    }

    const db = await getPool();
    let inserted = 0;

    for (const movie of results) {
      const releaseDate = /^\d{4}-\d{2}-\d{2}$/.test(movie.release_date || '')
        ? movie.release_date
        : null;

      try {
        const [result] = await db.execute(
          `INSERT INTO admin_pool
             (tmdb_id, title, overview, poster_path, backdrop_path, rating, release_date)
           VALUES (?, ?, ?, ?, ?, ?, ?)
           ON DUPLICATE KEY UPDATE title = VALUES(title)`,
          [
            movie.id,
            movie.title || '',
            movie.overview || '',
            movie.poster_path || null,
            movie.backdrop_path || null,
            parseFloat((movie.vote_average || 0).toFixed(1)),
            releaseDate,
          ]
        );
        if (result.affectedRows > 0) inserted++;
      } catch (e) {
        console.warn(`  admin_pool insert skipped for "${movie.title}": ${e.message}`);
      }
    }

    res.json({ inserted, total: results.length, message: `${inserted} movies added to pool` });
  } catch (error) {
    console.error('fetchFromTmdb error:', error);
    res.status(500).json({ message: 'Failed to fetch from TMDB: ' + error.message });
  }
};

// ── Public Movies ────────────────────────────────────────────────────────────

/**
 * GET /api/admin/public-movies
 * Returns ALL public_movies (including hidden) for admin review.
 */
exports.getPublicMovies = async (req, res) => {
  try {
    const db = await getPool();
    const [rows] = await db.execute(
      'SELECT * FROM public_movies ORDER BY created_at DESC'
    );
    res.json(rows);
  } catch (error) {
    console.error('getPublicMovies error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

/**
 * POST /api/admin/add/:id
 * Moves a movie from admin_pool → public_movies, then deletes it from the pool.
 */
exports.addToPublic = async (req, res) => {
  try {
    const { id } = req.params;
    const db = await getPool();

    // Fetch the row from admin_pool
    const [rows] = await db.execute('SELECT * FROM admin_pool WHERE id = ?', [id]);
    if (rows.length === 0) {
      return res.status(404).json({ message: 'Movie not found in admin pool' });
    }

    const m = rows[0];

    // Insert into public_movies (upsert – tolerate if somehow already there)
    await db.execute(
      `INSERT INTO public_movies
         (tmdb_id, title, overview, poster_path, backdrop_path, rating, release_date, is_visible)
       VALUES (?, ?, ?, ?, ?, ?, ?, TRUE)
       ON DUPLICATE KEY UPDATE
         is_visible = TRUE,
         title      = VALUES(title)`,
      [m.tmdb_id, m.title, m.overview, m.poster_path, m.backdrop_path, m.rating, m.release_date]
    );

    // Remove from pool
    await db.execute('DELETE FROM admin_pool WHERE id = ?', [id]);

    res.json({ success: true, message: `"${m.title}" moved to public movies` });
  } catch (error) {
    console.error('addToPublic error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

/**
 * DELETE /api/admin/delete/:id
 * Hides a public movie (soft-delete: is_visible = FALSE).
 * Users can no longer see or search it.
 */
exports.hidePublicMovie = async (req, res) => {
  try {
    const { id } = req.params;
    const db = await getPool();

    const [result] = await db.execute(
      'UPDATE public_movies SET is_visible = FALSE WHERE id = ?',
      [id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Movie not found in public_movies' });
    }

    res.json({ success: true, message: 'Movie hidden from users' });
  } catch (error) {
    console.error('hidePublicMovie error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

/**
 * POST /api/admin/restore/:id
 * Restores a previously hidden public movie (is_visible = TRUE).
 */
exports.restorePublicMovie = async (req, res) => {
  try {
    const { id } = req.params;
    const db = await getPool();

    await db.execute(
      'UPDATE public_movies SET is_visible = TRUE WHERE id = ?',
      [id]
    );

    res.json({ success: true, message: 'Movie restored and visible to users' });
  } catch (error) {
    console.error('restorePublicMovie error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// ── Legacy helpers (kept for backward compat with old frontend code) ─────────

exports.getHighRatedMovies = async (req, res) => {
  const TMDB_API_KEY = process.env.TMDB_API_KEY;
  try {
    const { data } = await axios.get(
      `https://api.themoviedb.org/3/discover/movie?api_key=${TMDB_API_KEY}&language=en-US&sort_by=vote_average.desc&vote_count.gte=1000&vote_average.gte=8&page=1`,
      { timeout: 10000 }
    );
    res.json(data.results);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching from TMDB' });
  }
};

exports.getActiveMovies  = async (req, res) => {
  const db = await getPool();
  const [rows] = await db.execute('SELECT * FROM admin_movies WHERE is_active = true ORDER BY created_at DESC');
  res.json(rows);
};

exports.addMovie = async (req, res) => {
  const { tmdb_id, title, poster_path, backdrop_path, rating, genre_ids } = req.body;
  const db = await getPool();
  await db.execute(
    `INSERT INTO admin_movies (tmdb_id, title, poster_path, backdrop_path, rating, genre_ids, is_active)
     VALUES (?, ?, ?, ?, ?, ?, true)
     ON DUPLICATE KEY UPDATE is_active = true, genre_ids = VALUES(genre_ids)`,
    [tmdb_id, title, poster_path, backdrop_path, rating, JSON.stringify(genre_ids)]
  );
  res.json({ success: true });
};

exports.removeMovie = async (req, res) => {
  const db = await getPool();
  await db.execute('UPDATE admin_movies SET is_active = false WHERE id = ?', [req.params.id]);
  res.json({ success: true });
};
