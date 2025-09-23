import { useState, useEffect, useCallback } from 'react';
import { alertService } from '../services/api';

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

  const fetchAlerts = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await alertService.getAlerts();
      setAlerts(response.data.alerts || []);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch alerts');
      setAlerts([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const resolveAlert = useCallback(async (alertId: string) => {
    try {
      await alertService.resolveAlert(alertId);
      // Remove the resolved alert from the local state
      setAlerts(prevAlerts => 
        prevAlerts.filter(alert => alert.id !== alertId)
      );
    } catch (err: any) {
      throw new Error('Failed to resolve alert');
    }
  }, []);

  const dismissAlert = useCallback(async (alertId: string) => {
    try {
      await alertService.dismissAlert(alertId);
      // Remove the dismissed alert from the local state
      setAlerts(prevAlerts => 
        prevAlerts.filter(alert => alert.id !== alertId)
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
    alerts: alerts, // Return all alerts since the API filters active ones
    isLoading,
    error,
    refreshAlerts,
    resolveAlert,
    dismissAlert
  };
};

export default useAlerts;