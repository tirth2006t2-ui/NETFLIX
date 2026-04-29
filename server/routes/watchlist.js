const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const { getWatchlist, addToWatchlist, removeFromWatchlist } = require('../controllers/watchlistController');

router.get('/', auth, getWatchlist);
router.post('/add', auth, addToWatchlist);
router.delete('/:id', auth, removeFromWatchlist);

module.exports = router;
