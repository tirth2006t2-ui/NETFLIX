const { getPool } = require('../db');

// GET /api/movies
// Returns all visible public movies, newest first.
exports.getMovies = async (req, res) => {
  try {
    const db = await getPool();
    const [rows] = await db.execute(
      `SELECT * FROM public_movies
       WHERE is_visible = TRUE
       ORDER BY created_at DESC`
    );
    res.json(rows);
  } catch (error) {
    console.error('getMovies error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// GET /api/movies/search?q=<term>
// Full-text title search across visible public movies only.
exports.searchMovies = async (req, res) => {
  try {
    const q = (req.query.q || '').trim();
    if (!q) return res.json([]);

    const db = await getPool();
    const [rows] = await db.execute(
      `SELECT * FROM public_movies
       WHERE is_visible = TRUE
         AND title LIKE ?
       ORDER BY rating DESC`,
      [`%${q}%`]
    );
    res.json(rows);
  } catch (error) {
    console.error('searchMovies error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// GET /api/movies/featured
// Returns up to 10 featured movies for the banner (is_visible + featured flag, else fallback to top-rated).
exports.getFeatured = async (req, res) => {
  try {
    const db = await getPool();

    // Try featured movies first
    let [rows] = await db.execute(
      `SELECT * FROM public_movies
       WHERE is_visible = TRUE AND featured = TRUE
       ORDER BY rating DESC LIMIT 10`
    );

    // Fallback: top-rated visible movies
    if (rows.length === 0) {
      [rows] = await db.execute(
        `SELECT * FROM public_movies
         WHERE is_visible = TRUE AND backdrop_path IS NOT NULL
         ORDER BY rating DESC LIMIT 10`
      );
    }

    res.json(rows);
  } catch (error) {
    console.error('getFeatured error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// GET /api/movies/category/:cat
// Returns visible movies filtered by category.
exports.getByCategory = async (req, res) => {
  try {
    const { cat } = req.params;
    const db = await getPool();
    const [rows] = await db.execute(
      `SELECT * FROM public_movies
       WHERE is_visible = TRUE
         AND category = ?
       ORDER BY rating DESC LIMIT 40`,
      [cat]
    );
    res.json(rows);
  } catch (error) {
    console.error('getByCategory error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};
