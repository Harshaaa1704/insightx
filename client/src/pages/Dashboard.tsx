import React from 'react';
import { useNavigate } from 'react-router-dom';
import Card from '../components/Card';
import Badge from '../components/Badge';
import Button from '../components/Button';
import LoadingSpinner from '../components/LoadingSpinner';
import useDashboard from '../hooks/useDashboard';
import { useRealTime } from '../contexts/RealTimeContext';
import { formatDistanceToNow } from 'date-fns';
import { toast } from 'react-hot-toast';

interface StatCardProps {
  title: string;
  value: string | number;
  icon: string;
  color?: 'blue' | 'green' | 'yellow' | 'red';
  isLoading?: boolean;
}

const StatCard: React.FC<StatCardProps> = ({ title, value, icon, color = 'blue', isLoading = false }) => {
  const colorClasses = {
    blue: 'text-blue-600',
    green: 'text-green-600',
    yellow: 'text-yellow-600',
    red: 'text-red-600',
  };

  return (
    <Card>
      <div className="flex items-center">
        <div className="text-3xl mr-4">{icon}</div>
        <div>
          <p className="text-sm font-medium text-gray-600">{title}</p>
          {isLoading ? (
            <div className="w-16 h-8 bg-gray-200 animate-pulse rounded"></div>
          ) : (
            <p className={`text-3xl font-bold ${colorClasses[color]}`}>{value}</p>
          )}
        </div>
      </div>
    </Card>
  );
};

const Dashboard: React.FC = () => {
  const navigate = useNavigate();
  const { dashboardData, isLoading, error, refreshDashboard } = useDashboard();
  const { subscribeToDocumentUpdates } = useRealTime();

  // Subscribe to real-time document updates to refresh dashboard
  React.useEffect(() => {
    const unsubscribe = subscribeToDocumentUpdates((update) => {
      // Refresh dashboard when documents are completed, failed, or deleted
      if (update.status === 'completed' || update.status === 'failed') {
        setTimeout(() => {
          refreshDashboard();
        }, 1000); // Small delay to ensure backend is updated
      }
    });

    return unsubscribe;
  }, [subscribeToDocumentUpdates, refreshDashboard]);

  const handleUploadClick = () => {
    navigate('/documents');
  };

  const handleSearchClick = () => {
    navigate('/search');
  };

  const handleAlertsClick = () => {
    navigate('/alerts');
  };

  const handleRefresh = async () => {
    try {
      await refreshDashboard();
      toast.success('Dashboard refreshed');
    } catch (err) {
      toast.error('Failed to refresh dashboard');
    }
  };

  if (error) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-600 mt-1">Welcome to InsightX - AI-powered document assistant</p>
        </div>
        
        <Card>
          <Card.Body>
            <div className="text-center py-8">
              <div className="text-4xl mb-4 text-red-500">⚠️</div>
              <h3 className="font-medium text-gray-900 mb-2">Unable to Load Dashboard</h3>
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

  const stats = dashboardData?.document_stats || {
    total: 0,
    processing: 0,
    completed: 0,
    failed: 0,
  };

  const recentDocuments = dashboardData?.recent_documents || [];
  const healthStatus = dashboardData?.health_status || { status: 'unknown' };

  const quickActions = [
    { label: 'Upload Document', icon: '📤', action: handleUploadClick, variant: 'primary' as const },
    { label: 'Search Documents', icon: '🔍', action: handleSearchClick, variant: 'secondary' as const },
    { label: 'View Alerts', icon: '🚨', action: handleAlertsClick, variant: 'warning' as const },
  ];

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-600 mt-1">Welcome to InsightX - AI-powered document assistant</p>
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

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Total Documents"
          value={stats.total}
          icon="📄"
          color="blue"
          isLoading={isLoading}
        />
        <StatCard
          title="Processing"
          value={stats.processing}
          icon="⚡"
          color="yellow"
          isLoading={isLoading}
        />
        <StatCard
          title="Completed"
          value={stats.completed}
          icon="✅"
          color="green"
          isLoading={isLoading}
        />
        <StatCard
          title="Failed"
          value={stats.failed}
          icon="❌"
          color="red"
          isLoading={isLoading}
        />
      </div>

      {/* Quick Actions */}
      <Card>
        <Card.Header>
          <h2 className="text-lg font-medium text-gray-900">Quick Actions</h2>
        </Card.Header>
        <Card.Body>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {quickActions.map((action, index) => (
              <Button
                key={index}
                variant={action.variant}
                fullWidth
                icon={<span>{action.icon}</span>}
                onClick={action.action}
              >
                {action.label}
              </Button>
            ))}
          </div>
        </Card.Body>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Documents */}
        <Card>
          <Card.Header>
            <div className="flex justify-between items-center">
              <h2 className="text-lg font-medium text-gray-900">Recent Documents</h2>
              <Button variant="secondary" size="sm" onClick={() => navigate('/documents')}>
                View All
              </Button>
            </div>
          </Card.Header>
          <Card.Body>
            {isLoading ? (
              <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg animate-pulse">
                    <div className="w-8 h-8 bg-gray-200 rounded"></div>
                    <div className="flex-1">
                      <div className="w-3/4 h-4 bg-gray-200 rounded mb-2"></div>
                      <div className="w-1/2 h-3 bg-gray-200 rounded"></div>
                    </div>
                    <div className="w-16 h-6 bg-gray-200 rounded"></div>
                  </div>
                ))}
              </div>
            ) : recentDocuments.length === 0 ? (
              <div className="text-center text-gray-500 py-8">
                <div className="text-4xl mb-4">📋</div>
                <h3 className="font-medium text-gray-900 mb-2">No documents yet</h3>
                <p className="text-sm text-gray-500 mb-4">Upload documents to get started</p>
                <Button variant="primary" size="sm" onClick={handleUploadClick}>
                  Upload Your First Document
                </Button>
              </div>
            ) : (
              <div className="space-y-4">
                {recentDocuments.map((doc, index) => (
                  <div key={index} className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors cursor-pointer"
                       onClick={() => navigate(`/documents/${doc.id}`)}>
                    <div className="text-xl">
                      {doc.fileType === 'pdf' ? '📄' : 
                       doc.fileType === 'docx' ? '📝' : 
                       doc.fileType === 'txt' ? '📃' : '📁'}
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-900 truncate">{doc.filename}</p>
                      <p className="text-xs text-gray-500">
                        {formatDistanceToNow(new Date(doc.createdAt), { addSuffix: true })}
                        {doc.qualityScore && doc.qualityScore > 0 && (
                          <span className="ml-2">• Quality: {doc.qualityScore.toFixed(1)}%</span>
                        )}
                      </p>
                    </div>
                    <Badge variant={
                      doc.processingStatus === 'completed' ? 'success' : 
                      doc.processingStatus === 'failed' ? 'danger' : 
                      doc.processingStatus === 'processing' ? 'warning' : 'gray'
                    }>
                      {doc.processingStatus}
                    </Badge>
                  </div>
                ))}
              </div>
            )}
          </Card.Body>
        </Card>

        {/* System Status */}
        <Card>
          <Card.Header>
            <h2 className="text-lg font-medium text-gray-900">System Status</h2>
          </Card.Header>
          <Card.Body>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <div className={`w-3 h-3 rounded-full ${healthStatus.status === 'healthy' ? 'bg-green-400' : 'bg-red-400'}`}></div>
                  <span className="text-sm font-medium text-gray-900">API Service</span>
                </div>
                <Badge variant={healthStatus.status === 'healthy' ? 'success' : 'danger'}>
                  {healthStatus.status === 'healthy' ? 'Online' : 'Offline'}
                </Badge>
              </div>
              
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <div className="w-3 h-3 bg-green-400 rounded-full"></div>
                  <span className="text-sm font-medium text-gray-900">AI Summarization</span>
                </div>
                <Badge variant="success">Online</Badge>
              </div>
              
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <div className="w-3 h-3 bg-green-400 rounded-full"></div>
                  <span className="text-sm font-medium text-gray-900">Document Processing</span>
                </div>
                <Badge variant="success">Online</Badge>
              </div>
              
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <div className="w-3 h-3 bg-green-400 rounded-full"></div>
                  <span className="text-sm font-medium text-gray-900">Database</span>
                </div>
                <Badge variant="success">Connected</Badge>
              </div>

              <div className="mt-6 pt-4 border-t border-gray-200">
                <div className="text-sm text-gray-500">
                  <p>Last updated: {new Date().toLocaleTimeString()}</p>
                  <p>Total processed today: {stats.completed}</p>
                </div>
              </div>
            </div>
          </Card.Body>
        </Card>
      </div>

      {/* Tips */}
      <Card>
        <Card.Header>
          <h2 className="text-lg font-medium text-gray-900">Getting Started</h2>
        </Card.Header>
        <Card.Body>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center">
              <div className="text-3xl mb-3">📤</div>
              <h3 className="font-medium text-gray-900 mb-2">Upload Documents</h3>
              <p className="text-sm text-gray-600">
                Start by uploading your PDF, Word, or text files for AI analysis
              </p>
            </div>
            
            <div className="text-center">
              <div className="text-3xl mb-3">🤖</div>
              <h3 className="font-medium text-gray-900 mb-2">AI Processing</h3>
              <p className="text-sm text-gray-600">
                Our AI will extract text, generate summaries, and create searchable content
              </p>
            </div>
            
            <div className="text-center">
              <div className="text-3xl mb-3">🔍</div>
              <h3 className="font-medium text-gray-900 mb-2">Search & Analyze</h3>
              <p className="text-sm text-gray-600">
                Use powerful search and get intelligent insights about your documents
              </p>
            </div>
          </div>
        </Card.Body>
      </Card>
    </div>
  );
};

export default Dashboard;