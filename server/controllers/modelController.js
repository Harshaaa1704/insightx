const asyncHandler = require('../middleware/asyncHandler');
const aiService = require('../services/aiService');

/**
 * @desc    Get AI model information
 * @route   GET /api/models/info
 * @access  Public
 */
const getModelInfo = asyncHandler(async (req, res) => {
    try {
        const modelInfo = await aiService.getModelInfo();

        if (modelInfo.success) {
            res.json({
                success: true,
                data: {
                    ...modelInfo.data,
                    retrievedAt: new Date().toISOString(),
                    aiServiceUrl: process.env.AI_SERVICE_URL
                }
            });
        } else {
            res.status(503).json({
                success: false,
                message: 'Failed to retrieve model information',
                error: modelInfo.error
            });
        }
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error connecting to AI service',
            error: error.message
        });
    }
});

/**
 * @desc    Get model performance metrics
 * @route   GET /api/models/performance
 * @access  Public
 */
const getModelPerformance = asyncHandler(async (req, res) => {
    try {
        // Get performance data from AI service if available
        const aiPerformance = await aiService.getModelPerformance();
        
        // Combine with local performance metrics
        const localMetrics = {
            requestsHandled: await getRequestCount(),
            averageResponseTime: await getAverageResponseTime(),
            errorRate: await getErrorRate(),
            uptime: process.uptime(),
            memoryUsage: process.memoryUsage()
        };

        res.json({
            success: true,
            data: {
                aiService: aiPerformance.success ? aiPerformance.data : null,
                nodeService: localMetrics,
                generatedAt: new Date().toISOString()
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error retrieving performance metrics',
            error: error.message
        });
    }
});

/**
 * @desc    Get model capabilities and supported features
 * @route   GET /api/models/capabilities
 * @access  Public
 */
const getModelCapabilities = asyncHandler(async (req, res) => {
    const capabilities = {
        documentProcessing: {
            supportedFormats: ['pdf', 'docx', 'txt', 'jpg', 'jpeg', 'png', 'gif'],
            maxFileSize: '10MB',
            features: [
                'Text extraction',
                'Document summarization',
                'Sentiment analysis',
                'Named entity recognition',
                'Document classification',
                'Quality assessment'
            ]
        },
        nlpModels: {
            summarization: {
                model: 'facebook/bart-large-cnn',
                description: 'BART model for abstractive text summarization',
                capabilities: ['Multi-document summarization', 'Length control', 'Quality scoring']
            },
            sentimentAnalysis: {
                model: 'cardiffnlp/twitter-roberta-base-sentiment-latest',
                description: 'RoBERTa model for sentiment classification',
                labels: ['positive', 'negative', 'neutral']
            },
            namedEntityRecognition: {
                model: 'dbmdz/bert-large-cased-finetuned-conll03-english',
                description: 'BERT model for named entity recognition',
                entityTypes: ['PERSON', 'LOCATION', 'ORGANIZATION', 'MISCELLANEOUS']
            },
            classification: {
                model: 'facebook/bart-large-mnli',
                description: 'BART model for zero-shot text classification',
                categories: [
                    'operations report',
                    'maintenance report', 
                    'incident report',
                    'passenger feedback',
                    'safety report',
                    'financial report',
                    'technical documentation',
                    'administrative document'
                ]
            }
        },
        api: {
            rateLimit: '100 requests per 15 minutes',
            timeout: '120 seconds',
            supportedMethods: ['POST', 'GET'],
            authentication: 'Optional (JWT tokens supported)',
            responseFormats: ['JSON']
        },
        performance: {
            averageProcessingTime: '30-60 seconds',
            maxConcurrentRequests: 10,
            scalability: 'Horizontal scaling supported',
            caching: 'Enabled for processed documents'
        }
    };

    try {
        // Try to get real-time capabilities from AI service
        const aiCapabilities = await aiService.getModelCapabilities();
        if (aiCapabilities.success) {
            capabilities.realTimeStatus = aiCapabilities.data;
        }
    } catch (error) {
        capabilities.realTimeStatus = {
            error: 'Could not fetch real-time status',
            message: error.message
        };
    }

    res.json({
        success: true,
        data: {
            ...capabilities,
            generatedAt: new Date().toISOString()
        }
    });
});

/**
 * @desc    Test model functionality with sample data
 * @route   POST /api/models/test
 * @access  Public
 */
const testModel = asyncHandler(async (req, res) => {
    const testData = req.body.testData || `
        Kochi Metro Railway Station Test Document
        
        This is a sample document for testing the AI model functionality.
        The document contains information about daily operations including
        passenger statistics, revenue collection, and service performance.
        
        Today we served 1,500 passengers with 95% on-time performance.
        Total revenue collected was ₹25,000. Overall operations were smooth
        with minimal delays and high passenger satisfaction.
    `;

    try {
        const startTime = Date.now();
        
        // Test AI service with sample data
        const testResult = await aiService.testModel(testData);
        
        const endTime = Date.now();
        const processingTime = endTime - startTime;

        if (testResult.success) {
            res.json({
                success: true,
                message: 'Model test completed successfully',
                data: {
                    input: {
                        text: testData,
                        length: testData.length
                    },
                    output: testResult.data,
                    performance: {
                        processingTime: `${processingTime}ms`,
                        status: 'passed'
                    },
                    testedAt: new Date().toISOString()
                }
            });
        } else {
            res.status(503).json({
                success: false,
                message: 'Model test failed',
                error: testResult.error,
                performance: {
                    processingTime: `${processingTime}ms`,
                    status: 'failed'
                }
            });
        }
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error during model testing',
            error: error.message
        });
    }
});

// Helper functions for local metrics
async function getRequestCount() {
    // This would be implemented with a proper metrics collection system
    // For now, return a placeholder
    return 0;
}

async function getAverageResponseTime() {
    // This would be implemented with a proper metrics collection system
    return 0;
}

async function getErrorRate() {
    // This would be implemented with a proper metrics collection system
    return 0;
}

module.exports = {
    getModelInfo,
    getModelPerformance,
    getModelCapabilities,
    testModel
};