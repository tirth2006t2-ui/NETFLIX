const { getPool } = require('../db');

exports.getWatchlist = async (req, res) => {
  try {
    const db = await getPool();
    const [rows] = await db.execute(
      'SELECT * FROM watchlist WHERE user_id = ? ORDER BY created_at DESC',
      [req.user.id]
    );

    // Map to match the response shape the frontend expects
    const list = rows.map(row => ({
      _id: row.id,
      userId: row.user_id,
      movieId: row.movie_id,
      movieDetails: typeof row.movie_details === 'string' ? JSON.parse(row.movie_details) : row.movie_details,
      createdAt: row.created_at,
      updatedAt: row.updated_at
    }));

    res.json(list);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

exports.addToWatchlist = async (req, res) => {
  try {
    const { movieId, movieDetails } = req.body;
    const db = await getPool();

    const [existing] = await db.execute(
      'SELECT id FROM watchlist WHERE user_id = ? AND movie_id = ?',
      [req.user.id, movieId]
    );
    if (existing.length > 0) {
      return res.status(400).json({ message: 'Movie already in watchlist' });
    }

    const [result] = await db.execute(
      'INSERT INTO watchlist (user_id, movie_id, movie_details) VALUES (?, ?, ?)',
      [req.user.id, movieId, JSON.stringify(movieDetails)]
    );

    const [newRows] = await db.execute('SELECT * FROM watchlist WHERE id = ?', [result.insertId]);
    const newEntry = newRows[0];

    res.status(201).json({
      _id: newEntry.id,
      userId: newEntry.user_id,
      movieId: newEntry.movie_id,
      movieDetails: typeof newEntry.movie_details === 'string' ? JSON.parse(newEntry.movie_details) : newEntry.movie_details,
      createdAt: newEntry.created_at,
      updatedAt: newEntry.updated_at
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

exports.removeFromWatchlist = async (req, res) => {
  try {
    const { id } = req.params;
    const db = await getPool();

    const [rows] = await db.execute('SELECT * FROM watchlist WHERE id = ?', [id]);
    if (rows.length === 0) {
      return res.status(404).json({ message: 'Not found in watchlist' });
    }

    if (rows[0].user_id !== req.user.id) {
      return res.status(401).json({ message: 'Not authorized' });
    }

    await db.execute('DELETE FROM watchlist WHERE id = ?', [id]);
    res.json({ message: 'Removed from watchlist' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};
