import React from 'react';
import Card from '../components/Card';
import Badge from '../components/Badge';
import Button from '../components/Button';

interface StatCardProps {
  title: string;
  value: string | number;
  icon: string;
  color?: 'blue' | 'green' | 'yellow' | 'red';
}

const StatCard: React.FC<StatCardProps> = ({ title, value, icon, color = 'blue' }) => {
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
          <p className={`text-3xl font-bold ${colorClasses[color]}`}>{value}</p>
        </div>
      </div>
    </Card>
  );
};

const Dashboard: React.FC = () => {
  // Mock data - in real app, this would come from API
  const stats = {
    totalDocuments: 0,
    processing: 0,
    activeAlerts: 0,
    recentSearches: 0,
  };

  const recentActivity: Array<{
    id: string;
    type: 'upload' | 'analysis' | 'insight';
    title: string;
    time: string;
    status: 'pending' | 'completed' | 'failed';
    icon: string;
  }> = [
    // Mock empty array
  ];

  const quickActions = [
    { label: 'Upload Document', icon: '📤', action: () => {}, variant: 'primary' as const },
    { label: 'Search Documents', icon: '🔍', action: () => {}, variant: 'secondary' as const },
    { label: 'View Alerts', icon: '🚨', action: () => {}, variant: 'warning' as const },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-600 mt-1">Welcome to InsightX - AI-powered document assistant</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Total Documents"
          value={stats.totalDocuments}
          icon="📄"
          color="blue"
        />
        <StatCard
          title="Processing"
          value={stats.processing}
          icon="⚡"
          color="yellow"
        />
        <StatCard
          title="Active Alerts"
          value={stats.activeAlerts}
          icon="🚨"
          color="red"
        />
        <StatCard
          title="Recent Searches"
          value={stats.recentSearches}
          icon="🔍"
          color="green"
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
        {/* Recent Activity */}
        <Card>
          <Card.Header>
            <h2 className="text-lg font-medium text-gray-900">Recent Activity</h2>
          </Card.Header>
          <Card.Body>
            {recentActivity.length === 0 ? (
              <div className="text-center text-gray-500 py-8">
                <div className="text-4xl mb-4">📋</div>
                <h3 className="font-medium text-gray-900 mb-2">No recent activity</h3>
                <p className="text-sm text-gray-500 mb-4">Upload documents to get started</p>
                <Button variant="primary" size="sm">
                  Upload Your First Document
                </Button>
              </div>
            ) : (
              <div className="space-y-4">
                {recentActivity.map((activity, index) => (
                  <div key={index} className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                    <div className="text-xl">{activity.icon}</div>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-900">{activity.title}</p>
                      <p className="text-xs text-gray-500">{activity.time}</p>
                    </div>
                    <Badge variant={activity.status === 'completed' ? 'success' : 'warning'}>
                      {activity.status}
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
                  <div className="w-3 h-3 bg-green-400 rounded-full"></div>
                  <span className="text-sm font-medium text-gray-900">OCR Service</span>
                </div>
                <Badge variant="success">Online</Badge>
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
                  <span className="text-sm font-medium text-gray-900">Search Engine</span>
                </div>
                <Badge variant="success">Online</Badge>
              </div>
              
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <div className="w-3 h-3 bg-yellow-400 rounded-full"></div>
                  <span className="text-sm font-medium text-gray-900">Alert System</span>
                </div>
                <Badge variant="warning">Limited</Badge>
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
                Start by uploading your PDF, Word, or image files for AI analysis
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
                Use powerful search and get intelligent alerts about your documents
              </p>
            </div>
          </div>
        </Card.Body>
      </Card>
    </div>
  );
};

export default Dashboard;