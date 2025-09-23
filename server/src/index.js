/**
 * Node.js Integration Layer for Document Processing AI Model
 * Provides REST API endpoints that integrate with the Python AI service
 */

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const compression = require('compression');
const rateLimit = require('express-rate-limit');
const multer = require('multer');
const axios = require('axios');
const path = require('path');
const fs = require('fs');
require('dotenv').config();

const app = express();

// Configuration
const CONFIG = {
    PORT: process.env.PORT || 3000,
    PYTHON_AI_SERVICE_URL: process.env.PYTHON_AI_SERVICE_URL || 'http://localhost:5000',
    MAX_FILE_SIZE: parseInt(process.env.MAX_FILE_SIZE) || 16 * 1024 * 1024, // 16MB
    UPLOAD_DIR: process.env.UPLOAD_DIR || './uploads',
    NODE_ENV: process.env.NODE_ENV || 'development'
};

// Ensure upload directory exists
if (!fs.existsSync(CONFIG.UPLOAD_DIR)) {
    fs.mkdirSync(CONFIG.UPLOAD_DIR, { recursive: true });
}

// Middleware
app.use(helmet());
app.use(compression());
app.use(morgan('combined'));
app.use(cors({
    origin: process.env.CORS_ORIGINS ? process.env.CORS_ORIGINS.split(',') : ['http://localhost:3000', 'http://localhost:3001'],
    credentials: true
}));

// Rate limiting
const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100, // limit each IP to 100 requests per windowMs
    message: {
        success: false,
        error: 'Too many requests, please try again later'
    }
});
app.use('/api/', limiter);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Multer configuration for file uploads
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, CONFIG.UPLOAD_DIR);
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
    }
});

const upload = multer({
    storage: storage,
    limits: {
        fileSize: CONFIG.MAX_FILE_SIZE
    },
    fileFilter: (req, file, cb) => {
        const allowedTypes = /pdf|docx|doc|txt|png|jpg|jpeg|tiff|bmp/;
        const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
        const mimetype = allowedTypes.test(file.mimetype);

        if (mimetype && extname) {
            return cb(null, true);
        } else {
            cb(new Error('Unsupported file type'));
        }
    }
});

// Utility functions
const cleanupFile = (filePath) => {
    try {
        if (fs.existsSync(filePath)) {
            fs.unlinkSync(filePath);
            console.log(`Cleaned up file: ${filePath}`);
        }
    } catch (error) {
        console.error(`Failed to cleanup file ${filePath}:`, error);
    }
};

const forwardToAIService = async (endpoint, method = 'GET', data = null, files = null) => {
    try {
        const config = {
            method,
            url: `${CONFIG.PYTHON_AI_SERVICE_URL}${endpoint}`,
            timeout: 300000, // 5 minutes timeout for AI processing
        };

        if (files) {
            const FormData = require('form-data');
            const formData = new FormData();
            
            files.forEach(file => {
                formData.append(file.fieldname, fs.createReadStream(file.path), {
                    filename: file.originalname,
                    contentType: file.mimetype
                });
            });

            if (data) {
                Object.keys(data).forEach(key => {
                    formData.append(key, data[key]);
                });
            }

            config.data = formData;
            config.headers = formData.getHeaders();
        } else if (data) {
            config.data = data;
            config.headers = { 'Content-Type': 'application/json' };
        }

        const response = await axios(config);
        return response.data;
    } catch (error) {
        console.error('AI Service Error:', error.message);
        throw error;
    }
};

// Routes

// Root endpoint
app.get('/', (req, res) => {
    res.json({
        service: 'Kochi Metro Railway Station - Document Processing Integration Layer',
        version: '1.0.0',
        status: 'operational',
        description: 'Node.js integration layer for Python AI document processing service',
        endpoints: {
            health: '/api/health',
            process_document: '/api/documents/process',
            model_info: '/api/model/info',
            python_service_status: '/api/python/status'
        },
        python_ai_service: CONFIG.PYTHON_AI_SERVICE_URL
    });
});

// Health check endpoint
app.get('/api/health', async (req, res) => {
    try {
        // Check Python AI service health
        const aiServiceHealth = await forwardToAIService('/api/health');
        
        res.json({
            success: true,
            service: 'Document Processing Integration Layer',
            status: 'healthy',
            components: {
                nodejs_service: {
                    status: 'healthy',
                    uptime: process.uptime(),
                    memory_usage: process.memoryUsage()
                },
                python_ai_service: aiServiceHealth
            },
            timestamp: new Date().toISOString()
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            service: 'Document Processing Integration Layer',
            status: 'degraded',
            error: 'Python AI service unavailable',
            details: error.message,
            timestamp: new Date().toISOString()
        });
    }
});

// Document processing endpoint
app.post('/api/documents/process', upload.single('file'), async (req, res) => {
    let filePath = null;
    
    try {
        if (!req.file) {
            return res.status(400).json({
                success: false,
                error: 'No file uploaded'
            });
        }

        filePath = req.file.path;
        console.log(`Processing document: ${req.file.originalname}`);

        // Forward to Python AI service
        const result = await forwardToAIService('/api/documents/process', 'POST', null, [req.file]);

        // Add integration layer metadata
        result.integration_metadata = {
            processed_by: 'nodejs_integration_layer',
            original_filename: req.file.originalname,
            file_size: req.file.size,
            received_at: new Date().toISOString()
        };

        res.json(result);

    } catch (error) {
        console.error('Document processing error:', error);
        
        if (error.response) {
            // Forward AI service error response
            res.status(error.response.status).json(error.response.data);
        } else {
            res.status(500).json({
                success: false,
                error: 'Document processing failed',
                details: error.message
            });
        }
    } finally {
        // Always cleanup uploaded file
        if (filePath) {
            cleanupFile(filePath);
        }
    }
});

// Model information endpoint
app.get('/api/model/info', async (req, res) => {
    try {
        const modelInfo = await forwardToAIService('/api/model/info');
        
        // Add integration layer information
        modelInfo.integration_info = {
            nodejs_version: process.version,
            integration_layer_version: '1.0.0',
            max_file_size_mb: CONFIG.MAX_FILE_SIZE / (1024 * 1024),
            supported_endpoints: [
                '/api/documents/process',
                '/api/health',
                '/api/model/info'
            ]
        };

        res.json(modelInfo);
    } catch (error) {
        res.status(500).json({
            success: false,
            error: 'Failed to retrieve model information',
            details: error.message
        });
    }
});

// Python service status endpoint
app.get('/api/python/status', async (req, res) => {
    try {
        const status = await forwardToAIService('/api/health');
        res.json({
            success: true,
            python_service_url: CONFIG.PYTHON_AI_SERVICE_URL,
            status: status
        });
    } catch (error) {
        res.status(503).json({
            success: false,
            python_service_url: CONFIG.PYTHON_AI_SERVICE_URL,
            error: 'Python AI service unavailable',
            details: error.message
        });
    }
});

// Batch processing endpoint (for multiple documents)
app.post('/api/documents/batch', upload.array('files', 10), async (req, res) => {
    const filePaths = [];
    
    try {
        if (!req.files || req.files.length === 0) {
            return res.status(400).json({
                success: false,
                error: 'No files uploaded'
            });
        }

        console.log(`Processing ${req.files.length} documents in batch`);
        
        const results = [];
        
        for (const file of req.files) {
            filePaths.push(file.path);
            
            try {
                const result = await forwardToAIService('/api/documents/process', 'POST', null, [file]);
                results.push({
                    filename: file.originalname,
                    success: true,
                    result: result.data
                });
            } catch (error) {
                results.push({
                    filename: file.originalname,
                    success: false,
                    error: error.message
                });
            }
        }

        res.json({
            success: true,
            batch_size: req.files.length,
            results: results,
            processed_at: new Date().toISOString()
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            error: 'Batch processing failed',
            details: error.message
        });
    } finally {
        // Cleanup all uploaded files
        filePaths.forEach(cleanupFile);
    }
});

// Error handling middleware
app.use((error, req, res, next) => {
    console.error('Unhandled error:', error);
    
    if (error instanceof multer.MulterError) {
        if (error.code === 'LIMIT_FILE_SIZE') {
            return res.status(413).json({
                success: false,
                error: 'File too large',
                max_size_mb: CONFIG.MAX_FILE_SIZE / (1024 * 1024)
            });
        }
        
        return res.status(400).json({
            success: false,
            error: error.message
        });
    }

    res.status(500).json({
        success: false,
        error: 'Internal server error'
    });
});

// 404 handler
app.use('*', (req, res) => {
    res.status(404).json({
        success: false,
        error: 'Endpoint not found',
        available_endpoints: [
            'GET /',
            'GET /api/health',
            'POST /api/documents/process',
            'POST /api/documents/batch',
            'GET /api/model/info',
            'GET /api/python/status'
        ]
    });
});

// Start server
const server = app.listen(CONFIG.PORT, () => {
    console.log('='.repeat(60));
    console.log('🚄 Kochi Metro Railway Station');
    console.log('📄 Document Processing Integration Layer');
    console.log('='.repeat(60));
    console.log(`🌐 Server running on port ${CONFIG.PORT}`);
    console.log(`🤖 Python AI Service: ${CONFIG.PYTHON_AI_SERVICE_URL}`);
    console.log(`📁 Upload Directory: ${CONFIG.UPLOAD_DIR}`);
    console.log(`📊 Max File Size: ${CONFIG.MAX_FILE_SIZE / (1024 * 1024)}MB`);
    console.log(`🔧 Environment: ${CONFIG.NODE_ENV}`);
    console.log('='.repeat(60));
});

// Graceful shutdown
process.on('SIGTERM', () => {
    console.log('SIGTERM received, shutting down gracefully');
    server.close(() => {
        console.log('Server closed');
        process.exit(0);
    });
});

module.exports = app;