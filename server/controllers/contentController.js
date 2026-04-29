const { getPool } = require('../db');

exports.getAdminAddedMovies = async (req, res) => {
  try {
    const db = await getPool();
    const [rows] = await db.execute('SELECT * FROM admin_movies WHERE is_active = true');
    res.json(rows);
  } catch (error) {
    console.error('Error fetching admin added movies:', error);
    res.status(500).json({ message: 'Error fetching from database' });
  }
};
