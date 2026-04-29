const express = require('express');
const router = express.Router();
const movieController = require('../controllers/movieController');

// GET /api/movies               – all visible public movies
router.get('/', movieController.getMovies);

// GET /api/movies/featured      – banner movies
router.get('/featured', movieController.getFeatured);

// GET /api/movies/search?q=     – title search (DB only, no TMDB)
router.get('/search', movieController.searchMovies);

// GET /api/movies/category/:cat – filter by category
router.get('/category/:cat', movieController.getByCategory);

module.exports = router;
