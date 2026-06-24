const express = require('express');
const router = express.Router();
const bfhlController = require('../controllers/bfhlController');

// POST /bfhl - Main tree building and cycle detection endpoint
router.post('/', bfhlController.handlePostBfhl);

// GET /bfhl - Quick health check / operation code endpoint (standard for this challenge format)
router.get('/', bfhlController.handleGetBfhl);

module.exports = router;
