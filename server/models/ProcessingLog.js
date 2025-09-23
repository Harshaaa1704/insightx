const mongoose = require('mongoose');

const processingLogSchema = new mongoose.Schema({
    documentId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Document',
        required: true
    },
    
    // Processing stages
    stage: {
        type: String,
        enum: [
            'upload',
            'text_extraction', 
            'summarization',
            'sentiment_analysis',
            'entity_recognition',
            'classification',
            'quality_assessment',
            'completed',
            'error'
        ],
        required: true
    },
    
    status: {
        type: String,
        enum: ['started', 'completed', 'failed'],
        required: true
    },
    
    // Timing information
    startTime: {
        type: Date,
        default: Date.now
    },
    
    endTime: {
        type: Date
    },
    
    duration: {
        type: Number // in milliseconds
    },
    
    // Stage-specific data
    input: {
        type: mongoose.Schema.Types.Mixed
    },
    
    output: {
        type: mongoose.Schema.Types.Mixed
    },
    
    // Error information
    error: {
        message: String,
        stack: String,
        code: String
    },
    
    // AI Model information
    modelInfo: {
        name: String,
        version: String,
        parameters: mongoose.Schema.Types.Mixed
    },
    
    // Performance metrics
    memoryUsage: {
        rss: Number,
        heapTotal: Number,
        heapUsed: Number,
        external: Number
    },
    
    // Additional metadata
    metadata: {
        type: mongoose.Schema.Types.Mixed,
        default: {}
    }
}, {
    timestamps: true
});

// Indexes for performance
processingLogSchema.index({ documentId: 1, stage: 1 });
processingLogSchema.index({ status: 1 });
processingLogSchema.index({ createdAt: -1 });

// Pre-save middleware to calculate duration
processingLogSchema.pre('save', function(next) {
    if (this.endTime && this.startTime) {
        this.duration = this.endTime - this.startTime;
    }
    next();
});

// Static methods for analytics
processingLogSchema.statics.getPerformanceStats = async function(timeRange = 24) {
    const since = new Date(Date.now() - (timeRange * 60 * 60 * 1000)); // hours ago
    
    return await this.aggregate([
        {
            $match: {
                createdAt: { $gte: since },
                status: 'completed'
            }
        },
        {
            $group: {
                _id: '$stage',
                avgDuration: { $avg: '$duration' },
                minDuration: { $min: '$duration' },
                maxDuration: { $max: '$duration' },
                count: { $sum: 1 }
            }
        },
        { $sort: { avgDuration: -1 } }
    ]);
};

processingLogSchema.statics.getErrorStats = async function(timeRange = 24) {
    const since = new Date(Date.now() - (timeRange * 60 * 60 * 1000));
    
    return await this.aggregate([
        {
            $match: {
                createdAt: { $gte: since },
                status: 'failed'
            }
        },
        {
            $group: {
                _id: {
                    stage: '$stage',
                    errorCode: '$error.code'
                },
                count: { $sum: 1 },
                lastOccurrence: { $max: '$createdAt' }
            }
        },
        { $sort: { count: -1 } }
    ]);
};

module.exports = mongoose.model('ProcessingLog', processingLogSchema);