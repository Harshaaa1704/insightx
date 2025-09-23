const axios = require('axios');

async function quickHealthCheck() {
  console.log('🏥 Quick Health Check');
  
  try {
    // Test backend
    console.log('Testing backend health...');
    const backendResponse = await axios.get('http://localhost:5000/api/health');
    console.log('✅ Backend Response:', JSON.stringify(backendResponse.data, null, 2));
    
    // Test AI service
    console.log('\nTesting AI service health...');
    const aiResponse = await axios.get('http://localhost:5001/health');
    console.log('✅ AI Service Response:', JSON.stringify(aiResponse.data, null, 2));
    
    // Test stats
    console.log('\nTesting stats endpoint...');
    const statsResponse = await axios.get('http://localhost:5000/api/documents/stats/processing');
    console.log('✅ Stats Response:', JSON.stringify(statsResponse.data, null, 2));
    
  } catch (error) {
    console.error('❌ Error:', error.message);
    if (error.response) {
      console.error('Response status:', error.response.status);
      console.error('Response data:', error.response.data);
    }
  }
}

quickHealthCheck();