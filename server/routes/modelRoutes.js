const express = require('express');
const router = express.Router();
const modelController = require('../controllers/modelController');

/**
 * @route   GET /api/models/info
 * @desc    Get AI model information
 * @access  Public
 */
router.get('/info', modelController.getModelInfo);

/**
 * @route   GET /api/models/performance
 * @desc    Get model performance metrics
 * @access  Public
 */
router.get('/performance', modelController.getModelPerformance);

/**
 * @route   GET /api/models/capabilities
 * @desc    Get model capabilities and supported features
 * @access  Public
 */
router.get('/capabilities', modelController.getModelCapabilities);

/**
 * @route   POST /api/models/test
 * @desc    Test model functionality with sample data
 * @access  Public
 */
router.post('/test', modelController.testModel);

module.exports = router;