import React, { useState, useEffect } from 'react';
import Card from '../components/Card';
import Button from '../components/Button';
import FileUpload from '../components/FileUpload';
import Badge from '../components/Badge';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorBoundary from '../components/ErrorBoundary';
import { DocumentViewerModal } from '../components/DocumentViewerModal';
import { SummaryViewerModal } from '../components/SummaryViewerModal';
import useDocuments from '../hooks/useDocuments';
import { useRealTime } from '../contexts/RealTimeContext';
import { documentService } from '../services/api';
import { formatFileSize, formatRelativeTime } from '../utils/helpers';
import { UPLOAD_SETTINGS } from '../utils/constants';
import { sanitizeDocument, logDocumentValidation } from '../utils/documentValidation';
import { formatDistanceToNow } from 'date-fns';
import { toast } from 'react-hot-toast';
import { Document } from '../types';
import { FileText, Eye, Trash2, Play, Wifi, WifiOff } from 'lucide-react';

const Documents: React.FC = () => {
  const [files, setFiles] = useState<File[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [selectedDocument, setSelectedDocument] = useState<Document | null>(null);
  const [isDocumentViewerOpen, setIsDocumentViewerOpen] = useState(false);
  const [isSummaryViewerOpen, setIsSummaryViewerOpen] = useState(false);
  const [isLoadingDocument, setIsLoadingDocument] = useState(false);
  const [documentUpdates, setDocumentUpdates] = useState<Map<string, Partial<Document>>>(new Map());
  
  const { 
    documents, 
    isLoading, 
    error, 
    pagination,
    uploadDocument, 
    deleteDocument, 
    processDocument,
    refreshDocuments 
  } = useDocuments();

  const { connectionStatus, subscribeToDocumentUpdates } = useRealTime();

  // Subscribe to real-time document updates
  useEffect(() => {
    const unsubscribe = subscribeToDocumentUpdates((update) => {
      // Use a timeout to avoid setState during render
      setTimeout(() => {
        setDocumentUpdates(prev => {
          const newUpdates = new Map(prev);
          const existing = newUpdates.get(update.documentId) || {};
          
          // Only update if there are actual changes
          const hasChanges = 
            existing.processingStatus !== update.status ||
            existing.summary !== update.summary ||
            existing.qualityScore !== update.qualityScore;
            
          if (hasChanges) {
            newUpdates.set(update.documentId, {
              ...existing,
              ...(update.status && { processingStatus: update.status }),
              ...(update.summary && { summary: update.summary }),
              ...(update.qualityScore && { qualityScore: update.qualityScore }),
            });
            
            // Show toast notifications for status changes
            if (update.status === 'completed') {
              toast.success(`Document processing completed${update.qualityScore ? ` (Quality: ${update.qualityScore.toFixed(1)}%)` : ''}`);
            } else if (update.status === 'failed') {
              toast.error('Document processing failed');
            } else if (update.status === 'processing') {
              toast.loading('Document processing started...', { duration: 2000 });
            }
          }
          
          return newUpdates;
        });
      }, 0);
    });

    return unsubscribe;
  }, [subscribeToDocumentUpdates]);

  // Merge real-time updates with documents
  const documentsWithUpdates = documents.map(doc => {
    const updates = documentUpdates.get(doc.id);
    return updates ? { ...doc, ...updates } : doc;
  });

  const handleFileSelect = (selectedFiles: File[]) => {
    setFiles(selectedFiles);
  };

  const handleUpload = async () => {
    if (files.length === 0) return;

    setIsUploading(true);
    try {
      for (const file of files) {
        await uploadDocument(file);
      }
      setFiles([]);
      toast.success(`Successfully uploaded ${files.length} file${files.length > 1 ? 's' : ''}`);
    } catch (error) {
      console.error('Upload failed:', error);
      toast.error('Upload failed');
    } finally {
      setIsUploading(false);
    }
  };

  const handleDelete = async (documentId: string, filename: string) => {
    if (window.confirm(`Are you sure you want to delete "${filename}"? This action cannot be undone and will remove the document from the database and file storage.`)) {
      const loadingToast = toast.loading('Deleting document...');
      try {
        await deleteDocument(documentId);
        toast.success('Document deleted successfully', { id: loadingToast });
        
        // Remove from real-time updates
        setDocumentUpdates(prev => {
          const newUpdates = new Map(prev);
          newUpdates.delete(documentId);
          return newUpdates;
        });
      } catch (error) {
        toast.error('Failed to delete document', { id: loadingToast });
      }
    }
  };

  const handleViewDocument = async (document: Document) => {
    setIsLoadingDocument(true);
    try {
      console.log('Loading document for viewing:', document.id);
      logDocumentValidation(document, 'Initial document');
      
      // Get the latest document data to ensure we have current content
      const response = await documentService.getDocumentById(document.id);
      if (response.success && response.data) {
        console.log('Fetched fresh document data:', response.data);
        logDocumentValidation(response.data, 'Fresh document data');
        
        const sanitizedDocument = sanitizeDocument(response.data);
        if (sanitizedDocument) {
          setSelectedDocument(sanitizedDocument);
          setIsDocumentViewerOpen(true);
        } else {
          toast.error('Invalid document data received');
        }
      } else {
        console.log('Using fallback document data');
        const sanitizedDocument = sanitizeDocument(document);
        if (sanitizedDocument) {
          setSelectedDocument(sanitizedDocument);
          setIsDocumentViewerOpen(true);
        } else {
          toast.error('Invalid document data');
        }
      }
    } catch (error) {
      console.error('Error fetching document details:', error);
      // Fallback to current document data
      const sanitizedDocument = sanitizeDocument(document);
      if (sanitizedDocument) {
        setSelectedDocument(sanitizedDocument);
        setIsDocumentViewerOpen(true);
      } else {
        toast.error('Unable to load document data');
      }
    } finally {
      setIsLoadingDocument(false);
    }
  };

  const handleViewSummary = async (document: Document) => {
    setIsLoadingDocument(true);
    try {
      console.log('Loading document for summary viewing:', document.id);
      logDocumentValidation(document, 'Initial document for summary');
      
      // Get the latest document data to ensure we have current summary
      const response = await documentService.getDocumentById(document.id);
      if (response.success && response.data) {
        console.log('Fetched fresh document data for summary:', response.data);
        logDocumentValidation(response.data, 'Fresh document data for summary');
        
        const sanitizedDocument = sanitizeDocument(response.data);
        if (sanitizedDocument) {
          setSelectedDocument(sanitizedDocument);
          setIsSummaryViewerOpen(true);
        } else {
          toast.error('Invalid document data received');
        }
      } else {
        console.log('Using fallback document data for summary');
        const sanitizedDocument = sanitizeDocument(document);
        if (sanitizedDocument) {
          setSelectedDocument(sanitizedDocument);
          setIsSummaryViewerOpen(true);
        } else {
          toast.error('Invalid document data');
        }
      }
    } catch (error) {
      console.error('Error fetching document details for summary:', error);
      // Fallback to current document data
      const sanitizedDocument = sanitizeDocument(document);
      if (sanitizedDocument) {
        setSelectedDocument(sanitizedDocument);
        setIsSummaryViewerOpen(true);
      } else {
        toast.error('Unable to load summary data');
      }
    } finally {
      setIsLoadingDocument(false);
    }
  };

  const handleCloseDocumentViewer = () => {
    setIsDocumentViewerOpen(false);
    // Clear selected document after a brief delay to prevent flickering
    setTimeout(() => setSelectedDocument(null), 150);
  };

  const handleCloseSummaryViewer = () => {
    setIsSummaryViewerOpen(false);
    // Clear selected document after a brief delay to prevent flickering
    setTimeout(() => setSelectedDocument(null), 150);
  };

  const handleProcess = async (documentId: string) => {
    try {
      await processDocument(documentId);
      toast.success('Document processing started');
    } catch (error) {
      toast.error('Failed to start processing');
    }
  };

  const handleRefresh = async () => {
    try {
      await refreshDocuments();
      toast.success('Documents refreshed');
    } catch (error) {
      toast.error('Failed to refresh documents');
    }
  };

  // Filter documents based on search and status
  const filteredDocuments = documentsWithUpdates.filter(doc => {
    const matchesSearch = doc.filename.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         (doc.extractedText && doc.extractedText.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesStatus = statusFilter === 'all' || doc.processingStatus === statusFilter;
    return matchesSearch && matchesStatus;
  });

  if (error) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Documents</h1>
          <p className="text-gray-600">Upload and manage your documents</p>
        </div>
        
        <Card>
          <Card.Body>
            <div className="text-center py-8">
              <div className="text-4xl mb-4 text-red-500">⚠️</div>
              <h3 className="font-medium text-gray-900 mb-2">Unable to Load Documents</h3>
              <p className="text-sm text-gray-500 mb-4">{error}</p>
              <Button variant="primary" onClick={handleRefresh}>
                Retry
              </Button>
            </div>
          </Card.Body>
        </Card>
      </div>
    );
  }

  return (
    <ErrorBoundary>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Documents</h1>
            <p className="text-gray-600">Upload and manage your documents</p>
          </div>
          <div className="flex items-center space-x-4">
            {/* Real-time connection status */}
            <div className="flex items-center space-x-2 text-sm">
              {connectionStatus === 'open' ? (
                <>
                  <Wifi className="w-4 h-4 text-green-500" />
                  <span className="text-green-600">Live Updates</span>
                </>
              ) : connectionStatus === 'connecting' ? (
                <>
                  <div className="w-4 h-4 border-2 border-yellow-500 border-t-transparent rounded-full animate-spin" />
                  <span className="text-yellow-600">Connecting...</span>
                </>
              ) : (
                <>
                  <WifiOff className="w-4 h-4 text-red-500" />
                  <span className="text-red-600">Offline</span>
                </>
              )}
            </div>
            <Button 
              variant="secondary" 
              size="sm" 
              onClick={handleRefresh}
              disabled={isLoading}
            >
              {isLoading ? <LoadingSpinner size="sm" /> : '🔄'} Refresh
            </Button>
          </div>
        </div>

      {/* Upload Area */}
      <Card>
        <Card.Header>
          <h2 className="text-lg font-medium text-gray-900">Upload Documents</h2>
        </Card.Header>
        <Card.Body>
          <FileUpload
            onFilesSelected={handleFileSelect}
            accept={UPLOAD_SETTINGS.ALLOWED_EXTENSIONS.join(',')}
            maxSize={UPLOAD_SETTINGS.MAX_FILE_SIZE}
            multiple={true}
          />

          {files.length > 0 && (
            <div className="mt-6 flex justify-end">
              <Button
                onClick={handleUpload}
                loading={isUploading}
                disabled={files.length === 0}
              >
                Upload {files.length} File{files.length > 1 ? 's' : ''}
              </Button>
            </div>
          )}
        </Card.Body>
      </Card>

      {/* Search and Filter */}
      <Card>
        <Card.Body>
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <input
                type="text"
                placeholder="Search documents..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div className="flex gap-2">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="all">All Status</option>
                <option value="pending">Pending</option>
                <option value="processing">Processing</option>
                <option value="completed">Completed</option>
                <option value="failed">Failed</option>
              </select>
            </div>
          </div>
        </Card.Body>
      </Card>

      {/* Documents List */}
      <Card>
        <Card.Header>
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-medium text-gray-900">
              Your Documents ({filteredDocuments.length})
            </h2>
            <div className="text-sm text-gray-500">
              Total: {pagination.total} documents
            </div>
          </div>
        </Card.Header>
        <Card.Body>
          {isLoading ? (
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg animate-pulse">
                  <div className="flex items-center space-x-4">
                    <div className="w-8 h-8 bg-gray-200 rounded"></div>
                    <div className="flex-1">
                      <div className="w-48 h-4 bg-gray-200 rounded mb-2"></div>
                      <div className="w-32 h-3 bg-gray-200 rounded"></div>
                    </div>
                  </div>
                  <div className="flex items-center space-x-3">
                    <div className="w-16 h-6 bg-gray-200 rounded"></div>
                    <div className="w-24 h-8 bg-gray-200 rounded"></div>
                  </div>
                </div>
              ))}
            </div>
          ) : filteredDocuments.length === 0 ? (
            <div className="text-center text-gray-500 py-12">
              <div className="text-6xl mb-4">📄</div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                {searchTerm || statusFilter !== 'all' ? 'No documents match your criteria' : 'No documents uploaded yet'}
              </h3>
              <p className="text-gray-500 mb-4">
                {searchTerm || statusFilter !== 'all' 
                  ? 'Try adjusting your search or filter settings'
                  : 'Upload your first document to get started with AI-powered analysis'
                }
              </p>
              <div className="text-sm text-gray-400">
                <p>Supported formats: PDF, Word documents, Text files</p>
                <p>Maximum file size: {formatFileSize(UPLOAD_SETTINGS.MAX_FILE_SIZE)}</p>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredDocuments.map((doc) => (
                <div key={doc.id} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
                  <div className="flex items-center space-x-4">
                    <div className="text-2xl">
                      {doc.fileType === 'pdf' ? '📄' : 
                       doc.fileType === 'docx' ? '📝' : 
                       doc.fileType === 'txt' ? '📃' : '📁'}
                    </div>
                    <div className="flex-1">
                      <h3 className="font-medium text-gray-900">{doc.originalName || doc.filename}</h3>
                      <div className="flex items-center space-x-4 text-sm text-gray-500 mt-1">
                        <span>{formatFileSize(doc.fileSize)}</span>
                        <span>•</span>
                        <span>{formatDistanceToNow(new Date(doc.createdAt), { addSuffix: true })}</span>
                        {doc.qualityScore && doc.qualityScore > 0 && (
                          <>
                            <span>•</span>
                            <span className="text-blue-600 font-medium">Quality: {doc.qualityScore.toFixed(1)}%</span>
                          </>
                        )}
                        {documentUpdates.has(doc.id) && (
                          <>
                            <span>•</span>
                            <span className="text-green-600 font-medium">Live Update</span>
                          </>
                        )}
                      </div>
                      {doc.extractedText && (
                        <p className="text-xs text-gray-400 mt-1 truncate max-w-96">
                          {doc.extractedText.substring(0, 100)}...
                        </p>
                      )}
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-3">
                    <Badge 
                      variant={
                        doc.processingStatus === 'completed' ? 'success' :
                        doc.processingStatus === 'failed' ? 'danger' :
                        doc.processingStatus === 'processing' ? 'warning' : 'gray'
                      }
                      className={documentUpdates.has(doc.id) ? 'animate-pulse' : ''}
                    >
                      {doc.processingStatus}
                    </Badge>
                    
                    <div className="flex space-x-2">
                      {doc.processingStatus === 'pending' && (
                        <Button 
                          variant="primary" 
                          size="sm"
                          onClick={() => handleProcess(doc.id)}
                          className="flex items-center space-x-1"
                        >
                          <Play className="w-3 h-3" />
                          <span>Process</span>
                        </Button>
                      )}
                      
                      {doc.processingStatus === 'completed' && doc.summary && (
                        <Button 
                          variant="secondary" 
                          size="sm"
                          onClick={() => handleViewSummary(doc)}
                          loading={isLoadingDocument}
                          disabled={isLoadingDocument}
                          className="flex items-center space-x-1"
                        >
                          <FileText className="w-3 h-3" />
                          <span>Summary</span>
                        </Button>
                      )}
                      
                      <Button 
                        variant="secondary" 
                        size="sm"
                        onClick={() => handleViewDocument(doc)}
                        loading={isLoadingDocument}
                        disabled={isLoadingDocument}
                        className="flex items-center space-x-1"
                      >
                        <Eye className="w-3 h-3" />
                        <span>View</span>
                      </Button>

                      
                      
                      <Button 
                        variant="danger" 
                        size="sm"
                        onClick={() => handleDelete(doc.id, doc.originalName || doc.filename)}
                        className="flex items-center space-x-1"
                      >
                        <Trash2 className="w-3 h-3" />
                        <span>Delete</span>
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card.Body>
      </Card>

      {/* Pagination */}
      {pagination.total > pagination.limit && (
        <Card>
          <Card.Body>
            <div className="flex justify-between items-center">
              <div className="text-sm text-gray-500">
                Showing {Math.min((pagination.page - 1) * pagination.limit + 1, pagination.total)} to{' '}
                {Math.min(pagination.page * pagination.limit, pagination.total)} of{' '}
                {pagination.total} documents
              </div>
              <div className="flex space-x-2">
                <Button 
                  variant="secondary" 
                  size="sm"
                  disabled={pagination.page === 1}
                >
                  Previous
                </Button>
                <Button 
                  variant="secondary" 
                  size="sm"
                  disabled={pagination.page >= pagination.totalPages}
                >
                  Next
                </Button>
              </div>
            </div>
          </Card.Body>
        </Card>
      )}

      {/* Document Viewer Modal */}
      {selectedDocument && !isLoadingDocument && (
        <DocumentViewerModal
          document={selectedDocument}
          isOpen={isDocumentViewerOpen}
          onClose={handleCloseDocumentViewer}
        />
      )}

      {/* Summary Viewer Modal */}
      {selectedDocument && !isLoadingDocument && (
        <SummaryViewerModal
          document={selectedDocument}
          isOpen={isSummaryViewerOpen}
          onClose={handleCloseSummaryViewer}
        />
      )}
      </div>
    </ErrorBoundary>
  );
};

export default Documents;