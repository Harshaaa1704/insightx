import React from 'react';
import { X, FileText, User, Calendar, Clock, Star } from 'lucide-react';
import { Document } from '../types';
import { safeString } from '../utils/safeRender';

interface SummaryViewerModalProps {
  document: Document;
  isOpen: boolean;
  onClose: () => void;
}

export const SummaryViewerModal: React.FC<SummaryViewerModalProps> = ({
  document,
  isOpen,
  onClose,
}) => {
  // Add debugging to see what data we're getting
  React.useEffect(() => {
    if (isOpen && document) {
      console.log('SummaryViewerModal opened with document:', {
        id: document.id,
        filename: document.filename,
        summary: document.summary ? 'present' : 'missing',
        metadata: document.metadata ? 'present' : 'missing'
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

  const getStatusColor = (status: Document['processingStatus']): string => {
    switch (status) {
      case 'completed': return 'text-green-600 bg-green-100';
      case 'processing': return 'text-blue-600 bg-blue-100';
      case 'pending': return 'text-yellow-600 bg-yellow-100';
      case 'failed': return 'text-red-600 bg-red-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-2xl max-w-4xl w-full max-h-[80vh] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div className="flex items-center space-x-4">
            <FileText className="w-8 h-8 text-blue-600" />
            <div>
              <h2 className="text-2xl font-bold text-gray-900 truncate max-w-md">
                Summary: {document.originalName || document.filename}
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
          <button
            onClick={onClose}
            className="p-2 text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Metadata */}
        <div className="px-6 py-4 bg-gray-50 border-b border-gray-200">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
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
                  Processed in {document.processingTime.toFixed(1)}s
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Summary Content */}
        <div className="p-6 overflow-y-auto max-h-[60vh]">
          {document.summary ? (
            <div>
              <div className="bg-blue-50 border-l-4 border-blue-400 p-6 mb-6">
                <h3 className="text-xl font-semibold text-blue-900 mb-4">Document Summary</h3>
                <div className="text-gray-800 leading-relaxed whitespace-pre-wrap text-base">
                  {document.summary}
                </div>
              </div>

              {/* Summary Quality Metrics */}
              {document.metadata?.summary_quality && (
                <div className="bg-gray-50 rounded-lg p-6">
                  <h4 className="text-lg font-semibold text-gray-900 mb-4">Summary Quality Assessment</h4>
                  
                  {/* Main Quality Metrics */}
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
                    <div className="bg-white rounded-lg p-4 border border-gray-200">
                      <div className="text-2xl font-bold text-blue-600 mb-1">
                        {document.metadata.summary_quality.quality_score.toFixed(1)}%
                      </div>
                      <div className="text-sm text-gray-600">Overall Quality Score</div>
                    </div>
                    
                    <div className="bg-white rounded-lg p-4 border border-gray-200">
                      <div className="text-2xl font-bold text-green-600 mb-1">
                        {document.metadata.summary_quality.business_content_coverage.toFixed(1)}%
                      </div>
                      <div className="text-sm text-gray-600">Content Coverage</div>
                    </div>
                    
                    <div className="bg-white rounded-lg p-4 border border-gray-200">
                      <div className="text-2xl font-bold text-purple-600 mb-1">
                        {document.metadata.summary_quality.readability_score.toFixed(1)}%
                      </div>
                      <div className="text-sm text-gray-600">Readability Score</div>
                    </div>
                  </div>

                  {/* Additional Metrics */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="bg-white rounded-lg p-4 border border-gray-200">
                      <h5 className="font-medium text-gray-900 mb-3">Content Analysis</h5>
                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span className="text-gray-600">Length Appropriateness:</span>
                          <span className="font-medium">{document.metadata.summary_quality.length_appropriateness.toFixed(1)}%</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Information Density:</span>
                          <span className="font-medium">{document.metadata.summary_quality.information_density.toFixed(1)}%</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Critical Elements:</span>
                          <span className="font-medium">{document.metadata.summary_quality.critical_elements_included.toFixed(1)}%</span>
                        </div>
                      </div>
                    </div>

                    {document.metadata.summary_quality.details && (
                      <div className="bg-white rounded-lg p-4 border border-gray-200">
                        <h5 className="font-medium text-gray-900 mb-3">Summary Details</h5>
                        <div className="space-y-2 text-sm">
                          <div className="flex justify-between">
                            <span className="text-gray-600">Business Elements Found:</span>
                            <span className="font-medium">{document.metadata.summary_quality.details.business_elements_found}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-gray-600">Elements Summarized:</span>
                            <span className="font-medium">{document.metadata.summary_quality.details.business_elements_summarized}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-gray-600">Compression Ratio:</span>
                            <span className="font-medium">{document.metadata.summary_quality.details.summary_compression_ratio.toFixed(2)}:1</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-gray-600">Key Terms Preserved:</span>
                            <span className="font-medium">{document.metadata.summary_quality.details.key_terms_preserved}</span>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Document Category and Processing Info */}
              {(document.documentCategory || document.metadata?.text_length) && (
                <div className="mt-6 bg-gray-50 rounded-lg p-4">
                  <h4 className="font-medium text-gray-900 mb-3">Document Information</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                    {document.documentCategory && (
                      <div>
                        <span className="text-gray-600">Category:</span>
                        <span className="ml-2 font-medium">{document.documentCategory}</span>
                      </div>
                    )}
                    {document.metadata?.text_length && (
                      <div>
                        <span className="text-gray-600">Original Text Length:</span>
                        <span className="ml-2 font-medium">{document.metadata.text_length.toLocaleString()} characters</span>
                      </div>
                    )}
                    {document.metadata?.summary_length && (
                      <div>
                        <span className="text-gray-600">Summary Length:</span>
                        <span className="ml-2 font-medium">{document.metadata.summary_length.toLocaleString()} characters</span>
                      </div>
                    )}
                    {document.metadata?.processing_time_seconds && (
                      <div>
                        <span className="text-gray-600">Processing Time:</span>
                        <span className="ml-2 font-medium">{document.metadata.processing_time_seconds.toFixed(1)} seconds</span>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="text-center py-12">
              <FileText className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No Summary Available</h3>
              <p className="text-gray-500">
                {document.processingStatus === 'pending' || document.processingStatus === 'processing'
                  ? 'Document is still being processed. Summary will be available once processing is complete.'
                  : document.processingStatus === 'failed'
                  ? 'Document processing failed. No summary could be generated.'
                  : 'No summary was generated for this document.'}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};