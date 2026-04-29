const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
// const authMiddleware = require('../middleware/authMiddleware'); // add in production

// ── Dashboard & Users ────────────────────────────────────────────────────────
router.get('/stats', adminController.getDashboardStats);
router.get('/users', adminController.getUsers);

// ── Admin Pool (curation queue) ──────────────────────────────────────────────
// GET  /api/admin/pool          – list all movies in admin_pool
router.get('/pool', adminController.getAdminPool);

// POST /api/admin/save-to-pool  – browser sends TMDB results → server saves to pool (no server-side TMDB call)
router.post('/save-to-pool', adminController.saveToPool);

// POST /api/admin/seed-public   – browser-fetched movies (rating < 8) → directly into public_movies
router.post('/seed-public', adminController.seedPublic);

// POST /api/admin/auto-seed     – one-shot: full split seed from browser (public + pool in one call)
router.post('/auto-seed', adminController.autoSeed);

// POST /api/admin/fetch         – pull from TMDB → insert into admin_pool (requires server internet access)
//   body: { query?: string, page?: number }
router.post('/fetch', adminController.fetchFromTmdb);

// ── Public Movies ────────────────────────────────────────────────────────────
// GET  /api/admin/public-movies – list all public_movies (incl. hidden)
router.get('/public-movies', adminController.getPublicMovies);

// POST /api/admin/add/:id       – move admin_pool row → public_movies
router.post('/add/:id', adminController.addToPublic);

// DELETE /api/admin/delete/:id  – soft-hide a public_movie
router.delete('/delete/:id', adminController.hidePublicMovie);

// POST /api/admin/restore/:id   – un-hide a public_movie
router.post('/restore/:id', adminController.restorePublicMovie);

// ── Legacy routes (kept for backward compatibility) ──────────────────────────
router.get('/high-rated-movies', adminController.getHighRatedMovies);
router.get('/active-movies',     adminController.getActiveMovies);
router.post('/add-movie',        adminController.addMovie);
router.delete('/remove-movie/:id', adminController.removeMovie);

module.exports = router;
