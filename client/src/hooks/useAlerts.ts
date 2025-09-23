import { useState, useEffect, useCallback } from 'react';
import { statsService } from '../services/api';

interface Alert {
  id: string;
  type: 'deadline' | 'compliance' | 'anomaly' | 'mention' | 'quality';
  priority: 'critical' | 'high' | 'medium' | 'low';
  title: string;
  description: string;
  documentId?: string;
  documentName?: string;
  status: 'active' | 'resolved' | 'dismissed';
  createdAt: string;
  dueDate?: string;
}

interface UseAlertsResult {
  alerts: Alert[];
  isLoading: boolean;
  error: string | null;
  refreshAlerts: () => Promise<void>;
  resolveAlert: (alertId: string) => Promise<void>;
  dismissAlert: (alertId: string) => Promise<void>;
}

const useAlerts = (): UseAlertsResult => {
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const generateMockAlerts = useCallback((): Alert[] => {
    // Generate sample alerts based on document processing results
    return [
      {
        id: 'alert_1',
        type: 'quality',
        priority: 'high',
        title: 'Low Quality Document Detected',
        description: 'Document has quality score below 60%. Consider re-uploading with better quality.',
        documentName: 'contract_draft.pdf',
        status: 'active',
        createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(), // 2 hours ago
      },
      {
        id: 'alert_2',
        type: 'compliance',
        priority: 'critical',
        title: 'Compliance Issue Found',
        description: 'Document contains potential compliance-related content that requires review.',
        documentName: 'policy_update.docx',
        status: 'active',
        createdAt: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(), // 4 hours ago
      },
      {
        id: 'alert_3',
        type: 'anomaly',
        priority: 'medium',
        title: 'Processing Delay',
        description: 'Document processing is taking longer than expected. Please check system status.',
        documentName: 'large_report.pdf',
        status: 'active',
        createdAt: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString(), // 1 hour ago
      },
    ];
  }, []);

  const fetchAlerts = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      // For now, use mock data since we don't have a real alerts endpoint
      // In a real implementation, this would be an API call
      await new Promise(resolve => setTimeout(resolve, 500)); // Simulate API delay
      const mockAlerts = generateMockAlerts();
      setAlerts(mockAlerts);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch alerts');
      setAlerts([]);
    } finally {
      setIsLoading(false);
    }
  }, [generateMockAlerts]);

  const resolveAlert = useCallback(async (alertId: string) => {
    try {
      // In a real app, this would be an API call
      setAlerts(prevAlerts => 
        prevAlerts.map(alert => 
          alert.id === alertId 
            ? { ...alert, status: 'resolved' as const }
            : alert
        )
      );
    } catch (err: any) {
      throw new Error('Failed to resolve alert');
    }
  }, []);

  const dismissAlert = useCallback(async (alertId: string) => {
    try {
      // In a real app, this would be an API call
      setAlerts(prevAlerts => 
        prevAlerts.map(alert => 
          alert.id === alertId 
            ? { ...alert, status: 'dismissed' as const }
            : alert
        )
      );
    } catch (err: any) {
      throw new Error('Failed to dismiss alert');
    }
  }, []);

  const refreshAlerts = useCallback(async () => {
    await fetchAlerts();
  }, [fetchAlerts]);

  useEffect(() => {
    fetchAlerts();
  }, [fetchAlerts]);

  return {
    alerts: alerts.filter(alert => alert.status === 'active'), // Only show active alerts
    isLoading,
    error,
    refreshAlerts,
    resolveAlert,
    dismissAlert
  };
};

export default useAlerts;