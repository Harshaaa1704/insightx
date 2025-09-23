const mongoose = require('mongoose');

const documentSchema = new mongoose.Schema({
    // Basic document information
    filename: {
        type: String,
        required: true,
        trim: true
    },
    originalName: {
        type: String,
        required: true,
        trim: true
    },
    fileType: {
        type: String,
        required: true,
        enum: ['pdf', 'docx', 'txt', 'jpg', 'jpeg', 'png', 'gif']
    },
    fileSize: {
        type: Number,
        required: true
    },
    filePath: {
        type: String,
        required: true
    },
    
    // Document content
    extractedText: {
        type: String,
        default: ''
    },
    summary: {
        type: String,
        default: ''
    },
    
    // Processing information
    processingStatus: {
        type: String,
        enum: ['pending', 'processing', 'completed', 'failed'],
        default: 'pending'
    },
    processingTime: {
        type: Number, // in seconds
        default: 0
    },
    
    // AI Analysis Results
    sentiment: {
        label: {
            type: String,
            enum: ['positive', 'negative', 'neutral']
        },
        confidence: {
            type: Number,
            min: 0,
            max: 1
        }
    },
    
    entities: [{
        text: String,
        label: String,
        confidence: Number
    }],
    
    documentCategory: {
        label: {
            type: String,
            enum: [
                'operations report',
                'maintenance report', 
                'incident report',
                'passenger feedback',
                'safety report',
                'financial report',
                'technical documentation',
                'administrative document'
            ]
        },
        confidence: {
            type: Number,
            min: 0,
            max: 1
        }
    },
    
    // Quality metrics
    qualityScore: {
        type: Number,
        min: 0,
        max: 100,
        default: 0
    },
    
    keyMetrics: {
        numbersFound: { type: Number, default: 0 },
        percentagesFound: { type: Number, default: 0 },
        currencyAmounts: { type: Number, default: 0 },
        sampleNumbers: [String],
        samplePercentages: [String],
        sampleCurrencies: [String]
    },
    
    // Metadata
    metadata: {
        textLength: Number,
        summaryLength: Number,
        compressionRatio: Number,
        aiModelUsed: String,
        processingDetails: mongoose.Schema.Types.Mixed
    },
    
    // User information (for future authentication)
    uploadedBy: {
        type: String,
        default: 'anonymous'
    },
    
    // Error information
    errorMessage: {
        type: String,
        default: null
    }
}, {
    timestamps: true, // adds createdAt and updatedAt
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
});

// Virtual for file URL
documentSchema.virtual('fileUrl').get(function() {
    return this.filePath ? `/uploads/${this.filename}` : null;
});

// Virtual for processing duration in human readable format
documentSchema.virtual('processingDuration').get(function() {
    if (this.processingTime < 60) {
        return `${this.processingTime.toFixed(2)}s`;
    } else {
        const minutes = Math.floor(this.processingTime / 60);
        const seconds = (this.processingTime % 60).toFixed(2);
        return `${minutes}m ${seconds}s`;
    }
});

// Indexes for better query performance
documentSchema.index({ processingStatus: 1 });
documentSchema.index({ fileType: 1 });
documentSchema.index({ createdAt: -1 });
documentSchema.index({ 'documentCategory.label': 1 });

// Pre-save middleware
documentSchema.pre('save', function(next) {
    // Calculate compression ratio if both text and summary exist
    if (this.extractedText && this.summary) {
        this.metadata = this.metadata || {};
        this.metadata.textLength = this.extractedText.length;
        this.metadata.summaryLength = this.summary.length;
        this.metadata.compressionRatio = this.summary.length / this.extractedText.length;
    }
    next();
});

// Instance methods
documentSchema.methods.toSafeObject = function() {
    const obj = this.toObject();
    // Remove sensitive information if needed
    delete obj.filePath; // Don't expose full file paths
    return obj;
};

// Static methods
documentSchema.statics.getProcessingStats = async function() {
    const stats = await this.aggregate([
        {
            $group: {
                _id: '$processingStatus',
                count: { $sum: 1 },
                avgProcessingTime: { $avg: '$processingTime' },
                avgQualityScore: { $avg: '$qualityScore' }
            }
        }
    ]);
    
    return stats.reduce((acc, stat) => {
        acc[stat._id] = {
            count: stat.count,
            avgProcessingTime: stat.avgProcessingTime,
            avgQualityScore: stat.avgQualityScore
        };
        return acc;
    }, {});
};

documentSchema.statics.getDocumentTypeStats = async function() {
    return await this.aggregate([
        {
            $group: {
                _id: '$fileType',
                count: { $sum: 1 },
                avgQualityScore: { $avg: '$qualityScore' }
            }
        },
        { $sort: { count: -1 } }
    ]);
};

module.exports = mongoose.model('Document', documentSchema);