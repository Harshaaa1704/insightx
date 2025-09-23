import React, { useState } from 'react';
import Card from '../components/Card';
import Button from '../components/Button';
import Badge from '../components/Badge';
import LoadingSpinner from '../components/LoadingSpinner';
import useAlerts from '../hooks/useAlerts';
import { formatDistanceToNow } from 'date-fns';
import { toast } from 'react-hot-toast';

const Alerts: React.FC = () => {
  const [priorityFilter, setPriorityFilter] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  
  const { alerts, isLoading, error, refreshAlerts, resolveAlert, dismissAlert } = useAlerts();

  const handleResolveAlert = async (alertId: string) => {
    try {
      await resolveAlert(alertId);
      toast.success('Alert resolved successfully');
    } catch (error) {
      toast.error('Failed to resolve alert');
    }
  };

  const handleDismissAlert = async (alertId: string) => {
    try {
      await dismissAlert(alertId);
      toast.success('Alert dismissed');
    } catch (error) {
      toast.error('Failed to dismiss alert');
    }
  };

  const handleRefresh = async () => {
    try {
      await refreshAlerts();
      toast.success('Alerts refreshed');
    } catch (error) {
      toast.error('Failed to refresh alerts');
    }
  };

  // Filter alerts based on selected filters
  const filteredAlerts = alerts.filter(alert => {
    const matchesPriority = !priorityFilter || alert.priority === priorityFilter;
    const matchesType = !typeFilter || alert.type === typeFilter;
    const matchesStatus = !statusFilter || alert.status === statusFilter;
    return matchesPriority && matchesType && matchesStatus;
  });

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'critical': return 'danger';
      case 'high': return 'warning';
      case 'medium': return 'primary';
      case 'low': return 'gray';
      default: return 'gray';
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'deadline': return '⏰';
      case 'compliance': return '⚖️';
      case 'anomaly': return '⚠️';
      case 'mention': return '💬';
      case 'quality': return '📊';
      default: return '🚨';
    }
  };

  if (error) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Alerts</h1>
          <p className="text-gray-600">Stay informed about important document insights</p>
        </div>
        
        <Card>
          <Card.Body>
            <div className="text-center py-8">
              <div className="text-4xl mb-4 text-red-500">⚠️</div>
              <h3 className="font-medium text-gray-900 mb-2">Unable to Load Alerts</h3>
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
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Alerts</h1>
          <p className="text-gray-600">Stay informed about important document insights</p>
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

      {/* Alert Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <Card.Body>
            <div className="flex items-center">
              <div className="text-2xl mr-3">🚨</div>
              <div>
                <p className="text-sm font-medium text-gray-600">Total Alerts</p>
                <p className="text-2xl font-bold text-gray-900">{alerts.length}</p>
              </div>
            </div>
          </Card.Body>
        </Card>
        
        <Card>
          <Card.Body>
            <div className="flex items-center">
              <div className="text-2xl mr-3">🔴</div>
              <div>
                <p className="text-sm font-medium text-gray-600">Critical</p>
                <p className="text-2xl font-bold text-red-600">
                  {alerts.filter(a => a.priority === 'critical').length}
                </p>
              </div>
            </div>
          </Card.Body>
        </Card>
        
        <Card>
          <Card.Body>
            <div className="flex items-center">
              <div className="text-2xl mr-3">🟡</div>
              <div>
                <p className="text-sm font-medium text-gray-600">High Priority</p>
                <p className="text-2xl font-bold text-yellow-600">
                  {alerts.filter(a => a.priority === 'high').length}
                </p>
              </div>
            </div>
          </Card.Body>
        </Card>
        
        <Card>
          <Card.Body>
            <div className="flex items-center">
              <div className="text-2xl mr-3">📊</div>
              <div>
                <p className="text-sm font-medium text-gray-600">Quality Issues</p>
                <p className="text-2xl font-bold text-blue-600">
                  {alerts.filter(a => a.type === 'quality').length}
                </p>
              </div>
            </div>
          </Card.Body>
        </Card>
      </div>

      {/* Alert Filters */}
      <Card>
        <Card.Header>
          <h2 className="text-lg font-medium text-gray-900">Filter Alerts</h2>
        </Card.Header>
        <Card.Body>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Priority
              </label>
              <select 
                value={priorityFilter}
                onChange={(e) => setPriorityFilter(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="">All Priorities</option>
                <option value="critical">Critical</option>
                <option value="high">High</option>
                <option value="medium">Medium</option>
                <option value="low">Low</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Type
              </label>
              <select 
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="">All Types</option>
                <option value="deadline">Deadline</option>
                <option value="compliance">Compliance</option>
                <option value="anomaly">Anomaly</option>
                <option value="mention">Mention</option>
                <option value="quality">Quality</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Status
              </label>
              <select 
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="">All Statuses</option>
                <option value="active">Active</option>
                <option value="resolved">Resolved</option>
                <option value="dismissed">Dismissed</option>
              </select>
            </div>

            <div className="flex items-end">
              <Button 
                variant="primary"
                fullWidth
                onClick={() => {
                  setPriorityFilter('');
                  setTypeFilter('');
                  setStatusFilter('');
                }}
              >
                Clear Filters
              </Button>
            </div>
          </div>
        </Card.Body>
      </Card>

      {/* Alerts List */}
      <Card>
        <Card.Header>
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-medium text-gray-900">
              Active Alerts ({filteredAlerts.length})
            </h2>
          </div>
        </Card.Header>
        <Card.Body>
          {isLoading ? (
            <div className="text-center py-8">
              <LoadingSpinner size="lg" />
              <p className="text-gray-500 mt-4">Loading alerts...</p>
            </div>
          ) : filteredAlerts.length === 0 ? (
            <div className="text-center text-gray-500 py-12">
              <div className="text-6xl mb-4">🚨</div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                {alerts.length === 0 ? 'No active alerts' : 'No alerts match your filters'}
              </h3>
              <p className="text-gray-500 mb-4">
                {alerts.length === 0 
                  ? 'Upload and process documents to generate alerts about important insights'
                  : 'Try adjusting your filter settings to see more alerts'
                }
              </p>
              <div className="text-sm text-gray-400">
                <p>Alert types include:</p>
                <ul className="list-disc list-inside mt-2 space-y-1">
                  <li>Quality issues in documents</li>
                  <li>Compliance-related content</li>
                  <li>Processing anomalies</li>
                  <li>Important deadline mentions</li>
                </ul>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredAlerts.map((alert) => (
                <div key={alert.id} className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 transition-colors">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-2">
                        <span className="text-xl">{getTypeIcon(alert.type)}</span>
                        <Badge variant={getPriorityColor(alert.priority)}>
                          {alert.priority.charAt(0).toUpperCase() + alert.priority.slice(1)} Priority
                        </Badge>
                        <Badge variant="gray">
                          {alert.type.charAt(0).toUpperCase() + alert.type.slice(1)}
                        </Badge>
                      </div>
                      
                      <h3 className="font-medium text-gray-900 mb-1">{alert.title}</h3>
                      <p className="text-sm text-gray-600 mb-3">{alert.description}</p>
                      
                      <div className="flex items-center space-x-4 text-xs text-gray-500">
                        {alert.documentName && (
                          <>
                            <span className="flex items-center">
                              📄 {alert.documentName}
                            </span>
                            <span>•</span>
                          </>
                        )}
                        <span className="flex items-center">
                          📅 {formatDistanceToNow(new Date(alert.createdAt), { addSuffix: true })}
                        </span>
                        {alert.dueDate && (
                          <>
                            <span>•</span>
                            <span className="flex items-center">
                              ⏰ Due {formatDistanceToNow(new Date(alert.dueDate), { addSuffix: true })}
                            </span>
                          </>
                        )}
                      </div>
                    </div>
                    
                    <div className="flex space-x-2 ml-4">
                      <Button 
                        variant="success" 
                        size="sm"
                        onClick={() => handleResolveAlert(alert.id)}
                      >
                        Resolve
                      </Button>
                      <Button 
                        variant="secondary" 
                        size="sm"
                        onClick={() => handleDismissAlert(alert.id)}
                      >
                        Dismiss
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

export default Alerts;