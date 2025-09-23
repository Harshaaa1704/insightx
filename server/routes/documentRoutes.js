const express = require('express');
const router = express.Router();
const documentController = require('../controllers/documentController');
const upload = require('../middleware/upload');
const validateRequest = require('../middleware/validateRequest');
const { body, param, query } = require('express-validator');

// Validation rules
const uploadValidation = [
    body('description').optional().isString().trim().isLength({ max: 500 })
        .withMessage('Description must be a string with maximum 500 characters'),
    body('category').optional().isIn([
        'operations report', 'maintenance report', 'incident report',
        'passenger feedback', 'safety report', 'financial report',
        'technical documentation', 'administrative document'
    ]).withMessage('Invalid document category')
];

const documentIdValidation = [
    param('id').isMongoId().withMessage('Invalid document ID')
];

const queryValidation = [
    query('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive integer'),
    query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('Limit must be between 1 and 100'),
    query('status').optional().isIn(['pending', 'processing', 'completed', 'failed'])
        .withMessage('Invalid status filter'),
    query('fileType').optional().isIn(['pdf', 'docx', 'txt', 'jpg', 'jpeg', 'png', 'gif'])
        .withMessage('Invalid file type filter'),
    query('category').optional().isIn([
        'operations report', 'maintenance report', 'incident report',
        'passenger feedback', 'safety report', 'financial report',
        'technical documentation', 'administrative document'
    ]).withMessage('Invalid category filter')
];

/**
 * @route   POST /api/documents/upload
 * @desc    Upload and process a document
 * @access  Public
 * @body    file (multipart/form-data), description (optional), category (optional)
 */
router.post('/upload', 
    upload.single('file'),
    uploadValidation,
    validateRequest,
    documentController.uploadDocument
);

/**
 * @route   POST /api/documents/process/:id
 * @desc    Manually trigger processing for an uploaded document
 * @access  Public
 * @params  id: Document ID
 */
router.post('/process/:id',
    documentIdValidation,
    validateRequest,
    documentController.processDocument
);

/**
 * @route   GET /api/documents
 * @desc    Get all documents with pagination and filtering
 * @access  Public
 * @query   page, limit, status, fileType, category, search
 */
router.get('/',
    queryValidation,
    validateRequest,
    documentController.getAllDocuments
);

/**
 * @route   GET /api/documents/:id
 * @desc    Get a specific document by ID
 * @access  Public
 * @params  id: Document ID
 */
router.get('/:id',
    documentIdValidation,
    validateRequest,
    documentController.getDocumentById
);

/**
 * @route   GET /api/documents/:id/summary
 * @desc    Get only the summary of a specific document
 * @access  Public
 * @params  id: Document ID
 */
router.get('/:id/summary',
    documentIdValidation,
    validateRequest,
    documentController.getDocumentSummary
);

/**
 * @route   GET /api/documents/:id/analysis
 * @desc    Get detailed NLP analysis of a document
 * @access  Public
 * @params  id: Document ID
 */
router.get('/:id/analysis',
    documentIdValidation,
    validateRequest,
    documentController.getDocumentAnalysis
);

/**
 * @route   DELETE /api/documents/:id
 * @desc    Delete a document and its associated files
 * @access  Public
 * @params  id: Document ID
 */
router.delete('/:id',
    documentIdValidation,
    validateRequest,
    documentController.deleteDocument
);

/**
 * @route   GET /api/documents/stats/processing
 * @desc    Get processing statistics
 * @access  Public
 */
router.get('/stats/processing', documentController.getProcessingStats);

/**
 * @route   GET /api/documents/stats/types
 * @desc    Get document type statistics
 * @access  Public
 */
router.get('/stats/types', documentController.getDocumentTypeStats);

/**
 * @route   GET /api/documents/stats/performance
 * @desc    Get performance statistics
 * @access  Public
 * @query   timeRange (hours, default: 24)
 */
router.get('/stats/performance', documentController.getPerformanceStats);

/**
 * @route   POST /api/documents/batch/process
 * @desc    Process multiple documents in batch
 * @access  Public
 * @body    documentIds: Array of document IDs
 */
router.post('/batch/process', 
    body('documentIds').isArray().withMessage('documentIds must be an array'),
    body('documentIds.*').isMongoId().withMessage('Invalid document ID in array'),
    validateRequest,
    documentController.batchProcessDocuments
);

/**
 * @route   GET /api/documents/search/content
 * @desc    Search documents by content
 * @access  Public
 * @query   q: search query, page, limit
 */
router.get('/search/content',
    query('q').notEmpty().withMessage('Search query is required'),
    queryValidation,
    validateRequest,
    documentController.searchDocuments
);

module.exports = router;