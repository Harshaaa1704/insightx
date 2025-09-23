const notFound = (req, res, next) => {
    res.status(404).json({
        success: false,
        message: `Route ${req.originalUrl} not found`,
        timestamp: new Date().toISOString(),
        method: req.method,
        availableEndpoints: [
            'GET /api/health',
            'GET /api/health/detailed',
            'POST /api/documents/upload',
            'GET /api/documents',
            'GET /api/documents/:id',
            'DELETE /api/documents/:id',
            'GET /api/models/info'
        ]
    });
};

module.exports = notFound;