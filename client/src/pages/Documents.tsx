import React, { useState } from 'react';
import Card from '../components/Card';
import Button from '../components/Button';
import FileUpload from '../components/FileUpload';
import Badge from '../components/Badge';
import { formatFileSize, formatRelativeTime, getStatusColor } from '../utils/helpers';
import { UPLOAD_SETTINGS } from '../utils/constants';

interface DocumentItem {
  id: number;
  filename: string;
  file_type: string;
  file_size: number;
  processing_status: 'pending' | 'processing' | 'completed' | 'failed';
  document_type?: string;
  department?: string;
  created_at: string;
  uploaded_by?: string;
}

const Documents: React.FC = () => {
  const [files, setFiles] = useState<File[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [documents] = useState<DocumentItem[]>([]); // Mock empty array

  const handleFileSelect = (selectedFiles: File[]) => {
    setFiles(selectedFiles);
  };

  const handleUpload = async () => {
    if (files.length === 0) return;

    setIsUploading(true);
    try {
      // Simulate upload
      await new Promise(resolve => setTimeout(resolve, 2000));
      setFiles([]);
      // In real app, refetch documents here
    } catch (error) {
      console.error('Upload failed:', error);
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Documents</h1>
        <p className="text-gray-600">Upload and manage your documents</p>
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

      {/* Documents List */}
      <Card>
        <Card.Header>
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-medium text-gray-900">Your Documents</h2>
            <div className="flex space-x-2">
              <Button variant="secondary" size="sm">
                Filter
              </Button>
              <Button variant="secondary" size="sm">
                Sort
              </Button>
            </div>
          </div>
        </Card.Header>
        <Card.Body>
          {documents.length === 0 ? (
            <div className="text-center text-gray-500 py-12">
              <div className="text-6xl mb-4">📄</div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">No documents uploaded yet</h3>
              <p className="text-gray-500 mb-4">Upload your first document to get started with AI-powered analysis</p>
              <div className="text-sm text-gray-400">
                <p>Supported formats: PDF, Word documents, Images</p>
                <p>Maximum file size: {formatFileSize(UPLOAD_SETTINGS.MAX_FILE_SIZE)}</p>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {documents.map((doc) => (
                <div key={doc.id} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:bg-gray-50">
                  <div className="flex items-center space-x-4">
                    <div className="text-2xl">📄</div>
                    <div className="flex-1">
                      <h3 className="font-medium text-gray-900">{doc.filename}</h3>
                      <div className="flex items-center space-x-4 text-sm text-gray-500 mt-1">
                        <span>{formatFileSize(doc.file_size)}</span>
                        <span>•</span>
                        <span>{formatRelativeTime(doc.created_at)}</span>
                        {doc.uploaded_by && (
                          <>
                            <span>•</span>
                            <span>by {doc.uploaded_by}</span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-3">
                    <Badge 
                      variant={
                        doc.processing_status === 'completed' ? 'success' :
                        doc.processing_status === 'failed' ? 'danger' :
                        doc.processing_status === 'processing' ? 'primary' : 'warning'
                      }
                    >
                      {doc.processing_status}
                    </Badge>
                    
                    <div className="flex space-x-2">
                      <Button variant="secondary" size="sm">
                        View
                      </Button>
                      <Button variant="secondary" size="sm">
                        Download
                      </Button>
                      <Button variant="danger" size="sm">
                        Delete
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card.Body>
      </Card>
    </div>
  );
};

export default Documents;