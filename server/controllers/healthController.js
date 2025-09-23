const mongoose = require('mongoose');
const asyncHandler = require('../middleware/asyncHandler');
const aiService = require('../services/aiService');

/**
 * @desc    Check API health status
 * @route   GET /api/health
 * @access  Public
 */
const checkHealth = asyncHandler(async (req, res) => {
    const healthData = {
        status: 'healthy',
        timestamp: new Date().toISOString(),
        service: 'Kochi Metro AI Document Processing API',
        version: '1.0.0',
        uptime: process.uptime(),
        environment: process.env.NODE_ENV,
        node_version: process.version,
        memory: {
            used: Math.round(process.memoryUsage().heapUsed / 1024 / 1024),
            total: Math.round(process.memoryUsage().heapTotal / 1024 / 1024),
            external: Math.round(process.memoryUsage().external / 1024 / 1024)
        }
    };

    res.json({
        success: true,
        data: healthData
    });
});

/**
 * @desc    Get detailed health information including AI service status
 * @route   GET /api/health/detailed
 * @access  Public
 */
const detailedHealthCheck = asyncHandler(async (req, res) => {
    const checks = {
        api: { status: 'healthy', timestamp: new Date().toISOString() },
        database: { status: 'unknown' },
        aiService: { status: 'unknown' },
        memory: {
            used: Math.round(process.memoryUsage().heapUsed / 1024 / 1024),
            total: Math.round(process.memoryUsage().heapTotal / 1024 / 1024),
            percentage: Math.round((process.memoryUsage().heapUsed / process.memoryUsage().heapTotal) * 100)
        }
    };

    // Check database connection
    try {
        if (mongoose.connection.readyState === 1) {
            checks.database = {
                status: 'healthy',
                state: 'connected',
                host: mongoose.connection.host,
                name: mongoose.connection.name
            };
        } else {
            checks.database = {
                status: 'unhealthy',
                state: mongoose.connection.readyState === 0 ? 'disconnected' : 'connecting'
            };
        }
    } catch (error) {
        checks.database = {
            status: 'error',
            error: error.message
        };
    }

    // Check AI service
    try {
        const aiHealth = await aiService.checkHealth();
        checks.aiService = {
            status: aiHealth.success ? 'healthy' : 'unhealthy',
            url: process.env.AI_SERVICE_URL,
            ...aiHealth
        };
    } catch (error) {
        checks.aiService = {
            status: 'error',
            error: error.message,
            url: process.env.AI_SERVICE_URL
        };
    }

    // Determine overall status
    const overallStatus = Object.values(checks || {}).every(check => 
        check && (check.status === 'healthy' || check.status === undefined)
    ) ? 'healthy' : 'degraded';

    res.json({
        success: true,
        data: {
            status: overallStatus,
            timestamp: new Date().toISOString(),
            service: 'Kochi Metro AI Document Processing API',
            version: '1.0.0',
            uptime: process.uptime(),
            checks
        }
    });
});

/**
 * @desc    Check database connection status
 * @route   GET /api/health/database
 * @access  Public
 */
const checkDatabase = asyncHandler(async (req, res) => {
    try {
        // Test database connection
        const startTime = Date.now();
        await mongoose.connection.db.admin().ping();
        const responseTime = Date.now() - startTime;

        res.json({
            success: true,
            data: {
                status: 'healthy',
                connection: 'active',
                responseTime: `${responseTime}ms`,
                host: mongoose.connection.host,
                database: mongoose.connection.name,
                readyState: mongoose.connection.readyState,
                timestamp: new Date().toISOString()
            }
        });
    } catch (error) {
        res.status(503).json({
            success: false,
            data: {
                status: 'unhealthy',
                error: error.message,
                timestamp: new Date().toISOString()
            }
        });
    }
});

/**
 * @desc    Check AI service connectivity and status
 * @route   GET /api/health/ai-service
 * @access  Public
 */
const checkAIService = asyncHandler(async (req, res) => {
    try {
        const startTime = Date.now();
        const aiHealth = await aiService.checkHealth();
        const responseTime = Date.now() - startTime;

        if (aiHealth.success) {
            res.json({
                success: true,
                data: {
                    status: 'healthy',
                    url: process.env.AI_SERVICE_URL,
                    responseTime: `${responseTime}ms`,
                    aiService: aiHealth.data,
                    timestamp: new Date().toISOString()
                }
            });
        } else {
            res.status(503).json({
                success: false,
                data: {
                    status: 'unhealthy',
                    url: process.env.AI_SERVICE_URL,
                    error: aiHealth.error,
                    timestamp: new Date().toISOString()
                }
            });
        }
    } catch (error) {
        res.status(503).json({
            success: false,
            data: {
                status: 'error',
                url: process.env.AI_SERVICE_URL,
                error: error.message,
                timestamp: new Date().toISOString()
            }
        });
    }
});

module.exports = {
    checkHealth,
    detailedHealthCheck,
    checkDatabase,
    checkAIService
};