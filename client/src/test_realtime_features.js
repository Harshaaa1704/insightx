// Real-time features test
// This would normally be run in the browser console to test WebSocket functionality

console.log('🧪 Testing Real-time Features');

// Test WebSocket connection
const testWebSocket = () => {
  try {
    const ws = new WebSocket('ws://localhost:5000/ws');
    
    ws.onopen = () => {
      console.log('✅ WebSocket connection established');
      
      // Test sending a message
      ws.send(JSON.stringify({
        type: 'test',
        data: { message: 'Hello from frontend!' }
      }));
    };
    
    ws.onmessage = (event) => {
      console.log('📨 WebSocket message received:', JSON.parse(event.data));
    };
    
    ws.onclose = () => {
      console.log('❌ WebSocket connection closed');
    };
    
    ws.onerror = (error) => {
      console.error('🚨 WebSocket error:', error);
    };
    
    // Clean up after 5 seconds
    setTimeout(() => {
      ws.close();
    }, 5000);
    
  } catch (error) {
    console.error('🚨 WebSocket test failed:', error);
  }
};

// Test API endpoints
const testAPIEndpoints = async () => {
  const endpoints = [
    { name: 'Health Check', url: 'http://localhost:5000/api/health' },
    { name: 'Document Stats', url: 'http://localhost:5000/api/documents/stats' },
    { name: 'Documents List', url: 'http://localhost:5000/api/documents?limit=5' }
  ];
  
  for (const endpoint of endpoints) {
    try {
      const response = await fetch(endpoint.url);
      const data = await response.json();
      console.log(`✅ ${endpoint.name}:`, response.status, data);
    } catch (error) {
      console.error(`❌ ${endpoint.name} failed:`, error);
    }
  }
};

// Run tests if in browser environment
if (typeof window !== 'undefined') {
  console.log('🚀 Starting WebSocket test...');
  testWebSocket();
  
  console.log('🚀 Starting API tests...');
  testAPIEndpoints();
}

export { testWebSocket, testAPIEndpoints };