const Document = require('../models/Document');
const ProcessingLog = require('../models/ProcessingLog');
const aiService = require('../services/aiService');
const fileService = require('../services/fileService');
const asyncHandler = require('../middleware/asyncHandler');
const { AppError } = require('../middleware/errorHandler');
const path = require('path');

/**
 * @desc    Upload and process a document
 * @route   POST /api/documents/upload
 * @access  Public
 */
const uploadDocument = asyncHandler(async (req, res) => {
    if (!req.file) {
        throw new AppError('No file uploaded', 400);
    }

    const { description, category } = req.body;

    // Get file extension and map to valid file type
    const getFileType = (filename, mimetype) => {
        const ext = path.extname(filename).toLowerCase().replace('.', '');
        
        // Map common extensions to valid types
        const typeMap = {
            'pdf': 'pdf',
            'doc': 'docx',
            'docx': 'docx', 
            'txt': 'txt',
            'text': 'txt',
            'jpg': 'jpg',
            'jpeg': 'jpeg',
            'png': 'png',
            'gif': 'gif'
        };
        
        return typeMap[ext] || 'txt'; // Default to txt for unknown types
    };

    // Create document record
    const document = new Document({
        filename: req.file.filename,
        originalName: req.file.originalname,
        fileType: getFileType(req.file.originalname, req.file.mimetype),
        fileSize: req.file.size,
        filePath: req.file.path,
        processingStatus: 'pending',
        uploadedBy: req.user?.id || 'anonymous',
        metadata: {
            description: description || '',
            aiModelUsed: 'facebook/bart-large-cnn'
        }
    });

    if (category) {
        document.documentCategory = { label: category };
    }

    await document.save();

    // Log upload stage
    await ProcessingLog.create({
        documentId: document._id,
        stage: 'upload',
        status: 'completed',
        input: { filename: req.file.originalname, size: req.file.size },
        output: { documentId: document._id }
    });

    // Trigger processing asynchronously
    processDocumentAsync(document._id);

    res.status(201).json({
        success: true,
        message: 'Document uploaded successfully and processing started',
        data: {
            id: document._id,
            filename: document.originalName,
            status: document.processingStatus,
            fileSize: document.fileSize,
            fileType: document.fileType,
            uploadedAt: document.createdAt
        }
    });
});

/**
 * @desc    Process a document (can be called manually)
 * @route   POST /api/documents/process/:id
 * @access  Public
 */
const processDocument = asyncHandler(async (req, res) => {
    const document = await Document.findById(req.params.id);
    
    if (!document) {
        throw new AppError('Document not found', 404);
    }

    if (document.processingStatus === 'processing') {
        return res.status(400).json({
            success: false,
            message: 'Document is already being processed'
        });
    }

    // Trigger processing
    processDocumentAsync(document._id);

    res.json({
        success: true,
        message: 'Document processing started',
        data: {
            id: document._id,
            status: 'processing'
        }
    });
});

/**
 * @desc    Get all documents with pagination and filtering
 * @route   GET /api/documents
 * @access  Public
 */
const getAllDocuments = asyncHandler(async (req, res) => {
    const {
        page = 1,
        limit = 10,
        status,
        fileType,
        category,
        search
    } = req.query;

    // Build filter object
    const filter = {};
    
    if (status) filter.processingStatus = status;
    if (fileType) filter.fileType = fileType;
    if (category) filter['documentCategory.label'] = category;
    
    if (search) {
        filter.$or = [
            { originalName: { $regex: search, $options: 'i' } },
            { extractedText: { $regex: search, $options: 'i' } },
            { summary: { $regex: search, $options: 'i' } }
        ];
    }

    // Calculate pagination
    const skip = (page - 1) * limit;
    const totalDocuments = await Document.countDocuments(filter);
    const totalPages = Math.ceil(totalDocuments / limit);

    // Fetch documents
    const documents = await Document
        .find(filter)
        .select('-extractedText -filePath') // Exclude large fields for list view
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(parseInt(limit));

    res.json({
        success: true,
        data: {
            documents: documents.map(doc => doc.toSafeObject()),
            pagination: {
                currentPage: parseInt(page),
                totalPages,
                totalDocuments,
                hasNextPage: page < totalPages,
                hasPrevPage: page > 1
            }
        }
    });
});

/**
 * @desc    Get a specific document by ID
 * @route   GET /api/documents/:id
 * @access  Public
 */
const getDocumentById = asyncHandler(async (req, res) => {
    const document = await Document.findById(req.params.id);
    
    if (!document) {
        throw new AppError('Document not found', 404);
    }

    res.json({
        success: true,
        data: document.toSafeObject()
    });
});

/**
 * @desc    Get only the summary of a specific document
 * @route   GET /api/documents/:id/summary
 * @access  Public
 */
const getDocumentSummary = asyncHandler(async (req, res) => {
    const document = await Document
        .findById(req.params.id)
        .select('originalName summary processingStatus qualityScore createdAt');
    
    if (!document) {
        throw new AppError('Document not found', 404);
    }

    res.json({
        success: true,
        data: {
            id: document._id,
            filename: document.originalName,
            summary: document.summary,
            status: document.processingStatus,
            qualityScore: document.qualityScore,
            createdAt: document.createdAt
        }
    });
});

/**
 * @desc    Get detailed NLP analysis of a document
 * @route   GET /api/documents/:id/analysis
 * @access  Public
 */
const getDocumentAnalysis = asyncHandler(async (req, res) => {
    const document = await Document
        .findById(req.params.id)
        .select('originalName sentiment entities documentCategory keyMetrics qualityScore metadata processingStatus');
    
    if (!document) {
        throw new AppError('Document not found', 404);
    }

    res.json({
        success: true,
        data: {
            id: document._id,
            filename: document.originalName,
            analysis: {
                sentiment: document.sentiment,
                entities: document.entities,
                documentCategory: document.documentCategory,
                keyMetrics: document.keyMetrics,
                qualityScore: document.qualityScore
            },
            status: document.processingStatus,
            metadata: document.metadata
        }
    });
});

/**
 * @desc    Delete a document and its associated files
 * @route   DELETE /api/documents/:id
 * @access  Public
 */
const deleteDocument = asyncHandler(async (req, res) => {
    const document = await Document.findById(req.params.id);
    
    if (!document) {
        throw new AppError('Document not found', 404);
    }

    // Delete physical file
    await fileService.deleteFile(document.filePath);

    // Delete processing logs
    await ProcessingLog.deleteMany({ documentId: document._id });

    // Delete document record
    await Document.findByIdAndDelete(req.params.id);

    res.json({
        success: true,
        message: 'Document deleted successfully'
    });
});

/**
 * @desc    Get processing statistics
 * @route   GET /api/documents/stats/processing
 * @access  Public
 */
const getProcessingStats = asyncHandler(async (req, res) => {
    const stats = await Document.getProcessingStats();
    const totalDocuments = await Document.countDocuments();

    res.json({
        success: true,
        data: {
            totalDocuments,
            statusBreakdown: stats,
            generatedAt: new Date().toISOString()
        }
    });
});

/**
 * @desc    Get document type statistics
 * @route   GET /api/documents/stats/types
 * @access  Public
 */
const getDocumentTypeStats = asyncHandler(async (req, res) => {
    const stats = await Document.getDocumentTypeStats();

    res.json({
        success: true,
        data: {
            documentTypes: stats,
            generatedAt: new Date().toISOString()
        }
    });
});

/**
 * @desc    Get performance statistics
 * @route   GET /api/documents/stats/performance
 * @access  Public
 */
const getPerformanceStats = asyncHandler(async (req, res) => {
    const timeRange = parseInt(req.query.timeRange) || 24;
    
    const performanceStats = await ProcessingLog.getPerformanceStats(timeRange);
    const errorStats = await ProcessingLog.getErrorStats(timeRange);

    res.json({
        success: true,
        data: {
            timeRange: `${timeRange} hours`,
            performance: performanceStats,
            errors: errorStats,
            generatedAt: new Date().toISOString()
        }
    });
});

/**
 * @desc    Process multiple documents in batch
 * @route   POST /api/documents/batch/process
 * @access  Public
 */
const batchProcessDocuments = asyncHandler(async (req, res) => {
    const { documentIds } = req.body;

    const documents = await Document.find({
        _id: { $in: documentIds },
        processingStatus: { $in: ['pending', 'failed'] }
    });

    if (documents.length === 0) {
        return res.status(400).json({
            success: false,
            message: 'No processable documents found'
        });
    }

    // Trigger processing for each document
    const processPromises = documents.map(doc => processDocumentAsync(doc._id));

    res.json({
        success: true,
        message: `Batch processing started for ${documents.length} documents`,
        data: {
            processedCount: documents.length,
            documentIds: documents.map(doc => doc._id)
        }
    });
});

/**
 * @desc    Search documents by content
 * @route   GET /api/documents/search/content
 * @access  Public
 */
const searchDocuments = asyncHandler(async (req, res) => {
    const { q: query, page = 1, limit = 10 } = req.query;

    const searchFilter = {
        $or: [
            { originalName: { $regex: query, $options: 'i' } },
            { extractedText: { $regex: query, $options: 'i' } },
            { summary: { $regex: query, $options: 'i' } }
        ],
        processingStatus: 'completed'
    };

    const skip = (page - 1) * limit;
    const totalResults = await Document.countDocuments(searchFilter);
    
    const documents = await Document
        .find(searchFilter)
        .select('originalName summary documentCategory qualityScore createdAt')
        .sort({ qualityScore: -1, createdAt: -1 })
        .skip(skip)
        .limit(parseInt(limit));

    res.json({
        success: true,
        data: {
            query,
            results: documents.map(doc => doc.toSafeObject()),
            pagination: {
                currentPage: parseInt(page),
                totalPages: Math.ceil(totalResults / limit),
                totalResults
            }
        }
    });
});

/**
 * Async function to process a document
 * This runs in the background and updates the document status
 */
async function processDocumentAsync(documentId) {
    try {
        const document = await Document.findById(documentId);
        if (!document) return;

        // Update status to processing
        document.processingStatus = 'processing';
        await document.save();

        // Broadcast processing started
        if (global.broadcastToClients) {
            global.broadcastToClients({
                type: 'document_status_update',
                data: {
                    documentId: documentId.toString(),
                    status: 'processing',
                    message: 'Document processing started'
                }
            });
        }

        const startTime = Date.now();

        // Create processing log
        const processingLog = await ProcessingLog.create({
            documentId: document._id,
            stage: 'text_extraction',
            status: 'started',
            startTime: new Date()
        });

        // Call AI service for processing
        const aiResult = await aiService.processDocument(document.filePath);

        if (aiResult.success) {
            // Update document with AI results
            document.extractedText = aiResult.data.extracted_text || '';
            document.summary = aiResult.data.summary || '';
            document.processingStatus = 'completed';
            document.processingTime = (Date.now() - startTime) / 1000;

            // Update analysis results
            if (aiResult.data.metadata?.content_analysis) {
                const analysis = aiResult.data.metadata.content_analysis;
                
                if (analysis.sentiment) {
                    document.sentiment = analysis.sentiment;
                }
                
                if (analysis.entities) {
                    document.entities = analysis.entities;
                }
                
                if (analysis.document_category) {
                    document.documentCategory = analysis.document_category;
                }
                
                if (analysis.key_metrics) {
                    document.keyMetrics = analysis.key_metrics;
                }
            }

            // Handle quality score (keep 0-100 scale)
            if (aiResult.data.metadata?.summary_quality?.quality_score) {
                const qualityScore = aiResult.data.metadata.summary_quality.quality_score;
                // Keep original 0-100 scale for display
                document.qualityScore = qualityScore;
                
                // Save the complete summary quality metadata
                if (!document.metadata) {
                    document.metadata = {};
                }
                document.metadata.summary_quality = aiResult.data.metadata.summary_quality;
            }
            
            // Save all AI metadata
            if (aiResult.data.metadata) {
                if (!document.metadata) {
                    document.metadata = {};
                }
                // Merge AI metadata with existing metadata
                document.metadata = { ...document.metadata, ...aiResult.data.metadata };
            }

            // Update processing log
            processingLog.status = 'completed';
            processingLog.endTime = new Date();
            processingLog.output = aiResult.data;
            
            console.log(`✅ Document processing successful - Summary length: ${document.summary.length} chars`);
            console.log(`📊 Quality Score: ${document.qualityScore}%`);
            
            await processingLog.save();
            await document.save();

            // Broadcast completion with summary and quality score
            if (global.broadcastToClients) {
                global.broadcastToClients({
                    type: 'document_status_update',
                    data: {
                        documentId: documentId.toString(),
                        status: 'completed',
                        summary: document.summary,
                        qualityScore: document.qualityScore,
                        message: `Processing completed with ${document.qualityScore.toFixed(1)}% quality score`
                    }
                });
            }

        } else {
            // Handle processing failure
            document.processingStatus = 'failed';
            document.errorMessage = aiResult.error || 'AI processing failed';

            processingLog.status = 'failed';
            processingLog.endTime = new Date();
            processingLog.error = {
                message: aiResult.error || 'Unknown error',
                code: 'AI_PROCESSING_FAILED'
            };
            await processingLog.save();
            await document.save();

            // Broadcast failure
            if (global.broadcastToClients) {
                global.broadcastToClients({
                    type: 'document_status_update',
                    data: {
                        documentId: documentId.toString(),
                        status: 'failed',
                        error: document.errorMessage,
                        message: 'Document processing failed'
                    }
                });
            }
        }

        // Save document with comprehensive error handling
        try {
            await document.save();
            console.log(`💾 Document saved successfully - ID: ${document._id}, Status: ${document.processingStatus}`);
        } catch (saveError) {
            console.error('❌ Failed to save document:', saveError);
            throw saveError;
        }

    } catch (error) {
        console.error('Document processing failed:', error);
        
        // Update document status to failed
        await Document.findByIdAndUpdate(documentId, {
            processingStatus: 'failed',
            errorMessage: error.message
        });

        // Log the error
        await ProcessingLog.create({
            documentId: documentId,
            stage: 'error',
            status: 'failed',
            error: {
                message: error.message,
                stack: error.stack,
                code: 'PROCESSING_ERROR'
            }
        });
    }
}

module.exports = {
    uploadDocument,
    processDocument,
    getAllDocuments,
    getDocumentById,
    getDocumentSummary,
    getDocumentAnalysis,
    deleteDocument,
    getProcessingStats,
    getDocumentTypeStats,
    getPerformanceStats,
    batchProcessDocuments,
    searchDocuments
};