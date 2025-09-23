import React, { useState } from 'react';
import { X, Download, FileText, Star, Clock, User, Calendar } from 'lucide-react';
import { Document } from '../types';
import { safeString, safeEntityText, safeEntityLabel, safeSentimentData } from '../utils/safeRender';

interface DocumentViewerModalProps {
  document: Document;
  isOpen: boolean;
  onClose: () => void;
}

export const DocumentViewerModal: React.FC<DocumentViewerModalProps> = ({
  document,
  isOpen,
  onClose,
}) => {
  const [activeTab, setActiveTab] = useState<'content' | 'summary' | 'analysis'>('content');

  // Add debugging to see what data we're getting
  React.useEffect(() => {
    if (isOpen && document) {
      console.log('DocumentViewerModal opened with document:', {
        id: document.id,
        filename: document.filename,
        entities: document.entities,
        sentiment: document.sentiment,
        extractedText: document.extractedText ? 'present' : 'missing',
        summary: document.summary ? 'present' : 'missing'
      });
    }
  }, [isOpen, document]);

  if (!isOpen) return null;

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const formatProcessingTime = (seconds: number): string => {
    if (seconds < 60) return `${seconds.toFixed(1)}s`;
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}m ${remainingSeconds.toFixed(1)}s`;
  };

  const getStatusColor = (status: Document['processingStatus']): string => {
    switch (status) {
      case 'completed': return 'text-green-600 bg-green-100';
      case 'processing': return 'text-blue-600 bg-blue-100';
      case 'pending': return 'text-yellow-600 bg-yellow-100';
      case 'failed': return 'text-red-600 bg-red-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const handleDownload = () => {
    if (document.fileUrl) {
      window.open(document.fileUrl, '_blank');
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-2xl max-w-6xl w-full max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div className="flex items-center space-x-4">
            <FileText className="w-8 h-8 text-blue-600" />
            <div>
              <h2 className="text-2xl font-bold text-gray-900 truncate max-w-md">
                {document.originalName || document.filename}
              </h2>
              <div className="flex items-center space-x-4 mt-1">
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(document.processingStatus)}`}>
                  {document.processingStatus}
                </span>
                <span className="text-sm text-gray-500">
                  {document.fileType.toUpperCase()}
                </span>
                <span className="text-sm text-gray-500">
                  {formatFileSize(document.fileSize)}
                </span>
                {document.qualityScore && (
                  <div className="flex items-center space-x-1">
                    <Star className="w-4 h-4 text-yellow-500" />
                    <span className="text-sm font-medium">
                      {document.qualityScore.toFixed(1)}%
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            {document.fileUrl && (
              <button
                onClick={handleDownload}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center space-x-2"
              >
                <Download className="w-4 h-4" />
                <span>Download</span>
              </button>
            )}
            <button
              onClick={onClose}
              className="p-2 text-gray-400 hover:text-gray-600 transition-colors"
            >
              <X className="w-6 h-6" />
            </button>
          </div>
        </div>

        {/* Metadata */}
        <div className="px-6 py-4 bg-gray-50 border-b border-gray-200">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {document.uploadedBy && (
              <div className="flex items-center space-x-2">
                <User className="w-4 h-4 text-gray-500" />
                <span className="text-sm text-gray-600">
                  Uploaded by: {document.uploadedBy}
                </span>
              </div>
            )}
            <div className="flex items-center space-x-2">
              <Calendar className="w-4 h-4 text-gray-500" />
              <span className="text-sm text-gray-600">
                {new Date(document.createdAt).toLocaleDateString()}
              </span>
            </div>
            {document.processingTime > 0 && (
              <div className="flex items-center space-x-2">
                <Clock className="w-4 h-4 text-gray-500" />
                <span className="text-sm text-gray-600">
                  Processed in {formatProcessingTime(document.processingTime)}
                </span>
              </div>
            )}
            {document.documentCategory && (
              <div className="text-sm text-gray-600">
                Category: {typeof document.documentCategory === 'object' && document.documentCategory !== null && 'label' in document.documentCategory
                  ? (document.documentCategory as any).label 
                  : safeString(document.documentCategory)}
              </div>
            )}
          </div>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-gray-200">
          <button
            onClick={() => setActiveTab('content')}
            className={`px-6 py-3 text-sm font-medium border-b-2 transition-colors ${
              activeTab === 'content'
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            Full Content
          </button>
          {document.summary && (
            <button
              onClick={() => setActiveTab('summary')}
              className={`px-6 py-3 text-sm font-medium border-b-2 transition-colors ${
                activeTab === 'summary'
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              Summary
            </button>
          )}
          {(document.entities?.length || document.sentiment || document.keyMetrics) && (
            <button
              onClick={() => setActiveTab('analysis')}
              className={`px-6 py-3 text-sm font-medium border-b-2 transition-colors ${
                activeTab === 'analysis'
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              Analysis
            </button>
          )}
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto max-h-[60vh]">
          {activeTab === 'content' && (
            <div className="prose max-w-none">
              {document.extractedText ? (
                <div className="whitespace-pre-wrap text-gray-800 leading-relaxed">
                  {document.extractedText}
                </div>
              ) : (
                <div className="text-center py-8">
                  <FileText className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                  <p className="text-gray-500">
                    {document.processingStatus === 'pending' || document.processingStatus === 'processing'
                      ? 'Content is being processed...'
                      : 'No content available'}
                  </p>
                </div>
              )}
            </div>
          )}

          {activeTab === 'summary' && document.summary && (
            <div className="prose max-w-none">
              <div className="bg-blue-50 border-l-4 border-blue-400 p-4 mb-6">
                <h3 className="text-lg font-semibold text-blue-900 mb-2">Document Summary</h3>
                <div className="text-gray-700 leading-relaxed whitespace-pre-wrap">
                  {document.summary}
                </div>
              </div>
              
              {document.metadata?.summary_quality && (
                <div className="bg-gray-50 rounded-lg p-4">
                  <h4 className="font-semibold text-gray-900 mb-3">Summary Quality Metrics</h4>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-sm">
                    <div>
                      <span className="text-gray-600">Quality Score:</span>
                      <span className="ml-2 font-medium">
                        {document.metadata.summary_quality.quality_score.toFixed(1)}%
                      </span>
                    </div>
                    <div>
                      <span className="text-gray-600">Content Coverage:</span>
                      <span className="ml-2 font-medium">
                        {document.metadata.summary_quality.business_content_coverage.toFixed(1)}%
                      </span>
                    </div>
                    <div>
                      <span className="text-gray-600">Readability:</span>
                      <span className="ml-2 font-medium">
                        {document.metadata.summary_quality.readability_score.toFixed(1)}%
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {activeTab === 'analysis' && (
            <div className="space-y-6">
              {/* Entities */}
              {document.entities && document.entities.length > 0 && (
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-3">Named Entities</h3>
                  <div className="flex flex-wrap gap-2">
                    {document.entities.map((entity, index) => {
                      const entityText = safeEntityText(entity);
                      const entityLabel = safeEntityLabel(entity);
                      const entityConfidence = typeof entity === 'object' && entity !== null && typeof entity.confidence === 'number'
                        ? entity.confidence
                        : 0;

                      return (
                        <span
                          key={index}
                          className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800"
                          title={`Confidence: ${(entityConfidence * 100).toFixed(1)}%`}
                        >
                          {entityText} {entityLabel && `(${entityLabel})`}
                        </span>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Sentiment */}
              {document.sentiment && (
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-3">Sentiment Analysis</h3>
                  <div className="bg-gray-50 rounded-lg p-4">
                    <div className="flex items-center space-x-4">
                      {(() => {
                        const { label: sentimentLabel, score: sentimentScore } = safeSentimentData(document.sentiment);

                        return (
                          <>
                            <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                              sentimentLabel.toUpperCase() === 'POSITIVE' ? 'bg-green-100 text-green-800' :
                              sentimentLabel.toUpperCase() === 'NEGATIVE' ? 'bg-red-100 text-red-800' :
                              'bg-gray-100 text-gray-800'
                            }`}>
                              {sentimentLabel}
                            </span>
                            {sentimentScore > 0 && (
                              <span className="text-sm text-gray-600">
                                Confidence: {(sentimentScore * 100).toFixed(1)}%
                              </span>
                            )}
                            {sentimentScore === 0 && (
                              <span className="text-sm text-gray-500">
                                (No confidence score available)
                              </span>
                            )}
                          </>
                        );
                      })()}
                    </div>
                  </div>
                </div>
              )}

              {/* Key Metrics */}
              {document.keyMetrics && (
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-3">Key Metrics</h3>
                  <div className="bg-gray-50 rounded-lg p-4">
                    {/* Check if any metrics were found */}
                    {(document.keyMetrics.numbersFound > 0 || 
                      document.keyMetrics.percentagesFound > 0 || 
                      document.keyMetrics.currencyAmounts > 0) ? (
                      <>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                          <div>
                            <span className="text-sm text-gray-600">Numbers Found:</span>
                            <span className="ml-2 font-medium">{document.keyMetrics.numbersFound}</span>
                          </div>
                          <div>
                            <span className="text-sm text-gray-600">Percentages:</span>
                            <span className="ml-2 font-medium">{document.keyMetrics.percentagesFound}</span>
                          </div>
                          <div>
                            <span className="text-sm text-gray-600">Currency Amounts:</span>
                            <span className="ml-2 font-medium">{document.keyMetrics.currencyAmounts}</span>
                          </div>
                        </div>
                        
                        {document.keyMetrics.sampleNumbers && document.keyMetrics.sampleNumbers.length > 0 && (
                          <div className="mt-4">
                            <span className="text-sm text-gray-600">Sample Numbers:</span>
                            <div className="flex flex-wrap gap-1 mt-1">
                              {document.keyMetrics.sampleNumbers.slice(0, 5).map((num, index) => (
                                <span key={index} className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded">
                                  {num}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}
                      </>
                    ) : (
                      <div className="text-center py-4">
                        <p className="text-gray-500 text-sm">
                          No quantitative metrics (numbers, percentages, or currency amounts) were detected in this document.
                        </p>
                        <p className="text-gray-400 text-xs mt-1">
                          This may be normal for text-heavy documents without financial or statistical data.
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};