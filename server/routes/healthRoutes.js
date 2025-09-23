const express = require('express');
const router = express.Router();
const healthController = require('../controllers/healthController');

/**
 * @route   GET /api/health
 * @desc    Check API health status
 * @access  Public
 */
router.get('/', healthController.checkHealth);

/**
 * @route   GET /api/health/detailed
 * @desc    Get detailed health information including AI service status
 * @access  Public
 */
router.get('/detailed', healthController.detailedHealthCheck);

/**
 * @route   GET /api/health/database
 * @desc    Check database connection status
 * @access  Public
 */
router.get('/database', healthController.checkDatabase);

/**
 * @route   GET /api/health/ai-service
 * @desc    Check AI service connectivity and status
 * @access  Public
 */
router.get('/ai-service', healthController.checkAIService);

module.exports = router;