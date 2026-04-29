const express = require('express');
const router = express.Router();
const contentController = require('../controllers/contentController');

router.get('/admin-added', contentController.getAdminAddedMovies);

module.exports = router;
