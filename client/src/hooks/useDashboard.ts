import { useState, useEffect } from 'react';
import { dashboardService, statsService, documentService } from '../services/api';
import { DashboardData, ProcessingStats, DocumentTypeStats, PerformanceStats } from '../types';
import { toast } from 'react-hot-toast';

export const useDashboard = () => {
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchDashboardData = async () => {
    try {
      setIsLoading(true);
      setError(null);

      // Fetch all dashboard data in parallel
      const [
        processingStatsResponse,
        documentTypeStatsResponse,
        performanceStatsResponse,
        recentDocumentsResponse
      ] = await Promise.allSettled([
        statsService.getProcessingStats(),
        statsService.getDocumentTypeStats(),
        statsService.getPerformanceStats(24),
        documentService.getAllDocuments({ limit: 10, page: 1 })
      ]);

      // Process results and handle failures gracefully
      const processingStats = processingStatsResponse.status === 'fulfilled' 
        ? processingStatsResponse.value.data || {}
        : {};

      const documentTypeStats = documentTypeStatsResponse.status === 'fulfilled'
        ? documentTypeStatsResponse.value.data || {}
        : {};

      const performanceStats = performanceStatsResponse.status === 'fulfilled'
        ? performanceStatsResponse.value.data || {}
        : {};

      const recentDocuments = recentDocumentsResponse.status === 'fulfilled'
        ? recentDocumentsResponse.value.data?.documents || []
        : [];

      // Build dashboard data structure
      const dashboardData: DashboardData = {
        user_info: {
          name: 'Demo User',
          role: 'admin',
          department: 'IT'
        },
        document_stats: {
          total: processingStats.total_documents || 0,
          pending: processingStats.pending_documents || 0,
          processing: processingStats.processing_documents || 0,
          completed: processingStats.completed_documents || 0,
          failed: processingStats.failed_documents || 0,
          recent: recentDocuments.length || 0
        },
        alert_stats: {
          active: 0, // Will be implemented when alerts are added
          high_priority: 0,
          upcoming_deadlines: 0
        },
        recent_documents: recentDocuments.slice(0, 5).map((doc: any) => ({
          id: doc._id || doc.id,
          filename: doc.originalName || doc.filename,
          fileType: doc.fileType,
          processingStatus: doc.processingStatus,
          createdAt: doc.createdAt,
          uploadedBy: doc.uploadedBy || 'Anonymous',
          qualityScore: doc.qualityScore
        })),
        recent_alerts: [], // Will be implemented when alerts are added
        processing_stats: {
          file_types: documentTypeStats.type_distribution || [],
          daily_uploads: [] // Will be calculated from performance stats
        },
        role_specific: {
          summaries_available: processingStats.completed_documents || 0,
          role: 'admin'
        },
        health_status: {
          api: { status: 'healthy' },
          status: 'healthy'
        }
      };

      setDashboardData(dashboardData);

    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch dashboard data';
      setError(errorMessage);
      console.error('Dashboard data fetch error:', err);
      toast.error('Failed to load dashboard data');
    } finally {
      setIsLoading(false);
    }
  };

  const refreshDashboard = async () => {
    await fetchDashboardData();
  };

  useEffect(() => {
    fetchDashboardData();
    
    // Set up auto-refresh every 30 seconds
    const interval = setInterval(fetchDashboardData, 30000);
    
    return () => clearInterval(interval);
  }, []);

  return {
    dashboardData,
    isLoading,
    error,
    refreshDashboard
  };
};

export default useDashboard;