import { useState, useEffect, useCallback } from 'react';
import { documentService } from '../services/api';
import { Document, ApiResponse, PaginatedResponse } from '../types';
import { toast } from 'react-hot-toast';

interface UseDocumentsOptions {
  page?: number;
  limit?: number;
  status?: string;
  fileType?: string;
  category?: string;
  search?: string;
  autoRefresh?: boolean;
  refreshInterval?: number;
}

export const useDocuments = (options: UseDocumentsOptions = {}) => {
  const {
    page = 1,
    limit = 10,
    status,
    fileType,
    category,
    search,
    autoRefresh = false,
    refreshInterval = 30000
  } = options;

  const [documents, setDocuments] = useState<Document[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    limit: 10,
    totalPages: 0
  });

  const fetchDocuments = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);

      const params = {
        page,
        limit,
        ...(status && { status }),
        ...(fileType && { fileType }),
        ...(category && { category }),
        ...(search && { search })
      };

      const response = await documentService.getAllDocuments(params);
      
      if (response.success) {
        setDocuments(response.data.documents || []);
        setPagination(response.data.pagination || {
          total: 0,
          page: 1,
          limit: 10,
          totalPages: 0
        });
      } else {
        throw new Error(response.message || 'Failed to fetch documents');
      }

    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch documents';
      setError(errorMessage);
      console.error('Documents fetch error:', err);
      
      // Don't show toast for every auto-refresh error
      if (!autoRefresh) {
        toast.error('Failed to load documents');
      }
    } finally {
      setIsLoading(false);
    }
  }, [page, limit, status, fileType, category, search, autoRefresh]);

  const uploadDocument = async (file: File, description?: string, docCategory?: string) => {
    try {
      const response = await documentService.uploadDocument(file, description, docCategory);
      
      if (response.success) {
        toast.success('Document uploaded successfully');
        // Refresh documents list
        await fetchDocuments();
        return response;
      } else {
        throw new Error(response.message || 'Upload failed');
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Upload failed';
      toast.error(errorMessage);
      throw err;
    }
  };

  const deleteDocument = async (id: string) => {
    try {
      const response = await documentService.deleteDocument(id);
      
      if (response.success) {
        toast.success('Document deleted successfully');
        // Refresh documents list
        await fetchDocuments();
        return response;
      } else {
        throw new Error(response.message || 'Delete failed');
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Delete failed';
      toast.error(errorMessage);
      throw err;
    }
  };

  const processDocument = async (id: string) => {
    try {
      const response = await documentService.processDocument(id);
      
      if (response.success) {
        toast.success('Document processing started');
        // Refresh documents list
        await fetchDocuments();
        return response;
      } else {
        throw new Error(response.message || 'Processing failed');
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Processing failed';
      toast.error(errorMessage);
      throw err;
    }
  };

  const refreshDocuments = async () => {
    await fetchDocuments();
  };

  useEffect(() => {
    fetchDocuments();

    // Set up auto-refresh if enabled
    let interval: NodeJS.Timeout;
    if (autoRefresh) {
      interval = setInterval(fetchDocuments, refreshInterval);
    }

    return () => {
      if (interval) {
        clearInterval(interval);
      }
    };
  }, [fetchDocuments, autoRefresh, refreshInterval]);

  return {
    documents,
    isLoading,
    error,
    pagination,
    uploadDocument,
    deleteDocument,
    processDocument,
    refreshDocuments
  };
};

export default useDocuments;