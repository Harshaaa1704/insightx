const Document = require('../models/Document');
const asyncHandler = require('../middleware/asyncHandler');
const { AppError } = require('../middleware/errorHandler');

/**
 * Generate alerts based on document analysis
 */
const generateDocumentAlerts = async () => {
  const alerts = [];
  
  try {
    // Get documents with potential issues
    const documents = await Document.find({
      $or: [
        { processingStatus: 'failed' },
        { qualityScore: { $lt: 60 } },
        { processingTime: { $gt: 300 } }, // Processing took more than 5 minutes
        { createdAt: { $gte: new Date(Date.now() - 24 * 60 * 60 * 1000) } } // Recent uploads
      ]
    }).sort({ createdAt: -1 });

    for (const doc of documents) {
      // Quality alerts
      if (doc.qualityScore && doc.qualityScore < 60) {
        alerts.push({
          id: `quality_${doc._id}`,
          type: 'quality',
          priority: doc.qualityScore < 30 ? 'critical' : 'high',
          title: 'Low Quality Document Detected',
          description: `Document "${doc.originalName}" has a quality score of ${doc.qualityScore}%. Consider re-uploading with better quality.`,
          documentId: doc._id.toString(),
          documentName: doc.originalName,
          status: 'active',
          createdAt: doc.createdAt.toISOString()
        });
      }

      // Processing failure alerts
      if (doc.processingStatus === 'failed') {
        alerts.push({
          id: `failure_${doc._id}`,
          type: 'anomaly',
          priority: 'critical',
          title: 'Document Processing Failed',
          description: `Failed to process document "${doc.originalName}". Please check the file format and try again.`,
          documentId: doc._id.toString(),
          documentName: doc.originalName,
          status: 'active',
          createdAt: doc.createdAt.toISOString()
        });
      }

      // Processing delay alerts
      if (doc.processingTime > 300) {
        alerts.push({
          id: `delay_${doc._id}`,
          type: 'anomaly',
          priority: 'medium',
          title: 'Processing Delay Detected',
          description: `Document "${doc.originalName}" took ${Math.round(doc.processingTime / 60)} minutes to process. This is longer than expected.`,
          documentId: doc._id.toString(),
          documentName: doc.originalName,
          status: 'active',
          createdAt: doc.createdAt.toISOString()
        });
      }

      // Compliance alerts based on content analysis
      if (doc.summary && (
        doc.summary.toLowerCase().includes('confidential') ||
        doc.summary.toLowerCase().includes('classified') ||
        doc.summary.toLowerCase().includes('restricted')
      )) {
        alerts.push({
          id: `compliance_${doc._id}`,
          type: 'compliance',
          priority: 'high',
          title: 'Potential Compliance Issue',
          description: `Document "${doc.originalName}" contains content that may require compliance review.`,
          documentId: doc._id.toString(),
          documentName: doc.originalName,
          status: 'active',
          createdAt: doc.createdAt.toISOString()
        });
      }
    }

    // Add system-level alerts if needed
    const totalDocuments = await Document.countDocuments();
    const failedDocuments = await Document.countDocuments({ processingStatus: 'failed' });
    
    if (failedDocuments > 0 && (failedDocuments / totalDocuments) > 0.1) {
      alerts.push({
        id: 'system_failure_rate',
        type: 'anomaly',
        priority: 'high',
        title: 'High Failure Rate Detected',
        description: `${failedDocuments} out of ${totalDocuments} documents failed processing. System may need attention.`,
        status: 'active',
        createdAt: new Date().toISOString()
      });
    }

  } catch (error) {
    console.error('Error generating alerts:', error);
  }

  return alerts;
};

/**
 * @desc    Get all alerts
 * @route   GET /api/alerts
 * @access  Public
 */
const getAlerts = asyncHandler(async (req, res) => {
  const alerts = await generateDocumentAlerts();
  
  res.json({
    success: true,
    data: {
      alerts,
      count: alerts.length,
      generatedAt: new Date().toISOString()
    }
  });
});

/**
 * @desc    Resolve an alert
 * @route   POST /api/alerts/:id/resolve
 * @access  Public
 */
const resolveAlert = asyncHandler(async (req, res) => {
  const { id } = req.params;
  
  // In a real implementation, you would update the alert status in a database
  // For now, we'll just return success since alerts are generated dynamically
  
  res.json({
    success: true,
    message: `Alert ${id} resolved successfully`
  });
});

/**
 * @desc    Dismiss an alert
 * @route   POST /api/alerts/:id/dismiss
 * @access  Public
 */
const dismissAlert = asyncHandler(async (req, res) => {
  const { id } = req.params;
  
  // In a real implementation, you would update the alert status in a database
  // For now, we'll just return success since alerts are generated dynamically
  
  res.json({
    success: true,
    message: `Alert ${id} dismissed successfully`
  });
});

/**
 * @desc    Get alert statistics
 * @route   GET /api/alerts/stats
 * @access  Public
 */
const getAlertStats = asyncHandler(async (req, res) => {
  const alerts = await generateDocumentAlerts();
  
  const stats = {
    total: alerts.length,
    active: alerts.filter(a => a.status === 'active').length,
    byType: alerts.reduce((acc, alert) => {
      acc[alert.type] = (acc[alert.type] || 0) + 1;
      return acc;
    }, {}),
    byPriority: alerts.reduce((acc, alert) => {
      acc[alert.priority] = (acc[alert.priority] || 0) + 1;
      return acc;
    }, {}),
    highPriority: alerts.filter(a => a.priority === 'high' || a.priority === 'critical').length
  };
  
  res.json({
    success: true,
    data: {
      stats,
      generatedAt: new Date().toISOString()
    }
  });
});

module.exports = {
  getAlerts,
  resolveAlert,
  dismissAlert,
  getAlertStats,
  generateDocumentAlerts
};