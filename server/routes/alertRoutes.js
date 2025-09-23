const express = require('express');
const router = express.Router();
const alertController = require('../controllers/alertController');

/**
 * @route   GET /api/alerts
 * @desc    Get all active alerts
 * @access  Public
 */
router.get('/', alertController.getAlerts);

/**
 * @route   POST /api/alerts/:id/resolve
 * @desc    Resolve an alert
 * @access  Public
 */
router.post('/:id/resolve', alertController.resolveAlert);

/**
 * @route   POST /api/alerts/:id/dismiss
 * @desc    Dismiss an alert
 * @access  Public
 */
router.post('/:id/dismiss', alertController.dismissAlert);

/**
 * @route   GET /api/alerts/stats
 * @desc    Get alert statistics
 * @access  Public
 */
router.get('/stats', alertController.getAlertStats);

module.exports = router;