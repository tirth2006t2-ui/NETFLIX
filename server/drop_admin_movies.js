const { getPool } = require('./db');

(async () => {
  const db = await getPool();
  await db.execute('DROP TABLE IF EXISTS admin_movies');
  console.log('Dropped admin_movies');
  process.exit(0);
})();
