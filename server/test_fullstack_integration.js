const axios = require('axios');
const FormData = require('form-data');
const fs = require('fs');
const path = require('path');

// Test configuration
const config = {
  backend: 'http://localhost:5000',
  aiService: 'http://localhost:5001',
  testTimeout: 30000,
};

console.log('🧪 InsightX Full Stack Integration Test');
console.log('=' * 50);

async function testHealthEndpoints() {
  console.log('\n📊 Testing Health Endpoints...');
  
  try {
    // Test backend health
    const backendHealth = await axios.get(`${config.backend}/api/health`);
    console.log('✅ Backend Health:', backendHealth.data.status);
    
    // Test AI service health
    const aiHealth = await axios.get(`${config.aiService}/health`);
    console.log('✅ AI Service Health:', aiHealth.data.status);
    
    return true;
  } catch (error) {
    console.error('❌ Health check failed:', error.message);
    return false;
  }
}

async function testDocumentUpload() {
  console.log('\n📤 Testing Document Upload...');
  
  try {
    // Create a test file
    const testContent = `
# Test Document for InsightX

This is a comprehensive test document to verify the AI-powered document processing capabilities.

## Business Information
- Company: Kochi Metro Railway Corporation
- Department: Technology and Innovation
- Document Type: Test Report
- Priority: High

## Key Points
1. Document processing system integration
2. AI-powered text extraction and analysis
3. Quality scoring and business intelligence
4. Real-time processing capabilities

## Conclusion
This document tests the complete workflow from upload to AI processing and quality assessment.
    `.trim();
    
    // Write test file
    const testFilePath = path.join(__dirname, 'test_document.txt');
    fs.writeFileSync(testFilePath, testContent);
    
    // Upload document
    const formData = new FormData();
    formData.append('file', fs.createReadStream(testFilePath));
    formData.append('description', 'Integration test document');
    formData.append('category', 'test');
    
    const uploadResponse = await axios.post(`${config.backend}/api/documents/upload`, formData, {
      headers: formData.getHeaders(),
      timeout: config.testTimeout
    });
    
    console.log('✅ Document uploaded successfully');
    console.log('📄 Document ID:', uploadResponse.data.document.id);
    
    // Clean up test file
    fs.unlinkSync(testFilePath);
    
    return uploadResponse.data.document;
  } catch (error) {
    console.error('❌ Document upload failed:', error.message);
    return null;
  }
}

async function testDocumentProcessing(document) {
  console.log('\n🤖 Testing AI Document Processing...');
  
  if (!document) {
    console.error('❌ No document to process');
    return false;
  }
  
  try {
    // Start processing
    const processResponse = await axios.post(`${config.backend}/api/documents/process/${document.id}`);
    console.log('✅ Processing started');
    
    // Wait for processing to complete
    let attempts = 0;
    const maxAttempts = 10;
    
    while (attempts < maxAttempts) {
      await new Promise(resolve => setTimeout(resolve, 3000)); // Wait 3 seconds
      
      const statusResponse = await axios.get(`${config.backend}/api/documents/${document.id}`);
      const status = statusResponse.data.processingStatus;
      
      console.log(`🔄 Processing status: ${status}`);
      
      if (status === 'completed') {
        console.log('✅ Document processing completed successfully');
        console.log('📊 Quality Score:', statusResponse.data.qualityScore + '%');
        console.log('📝 Summary Length:', statusResponse.data.summary?.length || 0, 'characters');
        console.log('🔍 Business Elements:', statusResponse.data.metadata?.business_elements?.length || 0, 'found');
        return true;
      } else if (status === 'failed') {
        console.error('❌ Document processing failed');
        return false;
      }
      
      attempts++;
    }
    
    console.error('❌ Processing timeout');
    return false;
  } catch (error) {
    console.error('❌ Processing test failed:', error.message);
    return false;
  }
}

async function testDocumentStats() {
  console.log('\n📈 Testing Document Statistics...');
  
  try {
    const statsResponse = await axios.get(`${config.backend}/api/documents/stats/processing`);
    console.log('✅ Processing stats retrieved');
    console.log('📊 Total documents:', statsResponse.data.total);
    console.log('📊 Completed:', statsResponse.data.completed);
    console.log('📊 Processing:', statsResponse.data.processing);
    console.log('📊 Failed:', statsResponse.data.failed);
    
    return true;
  } catch (error) {
    console.error('❌ Stats test failed:', error.message);
    return false;
  }
}

async function testSearchFunctionality() {
  console.log('\n🔍 Testing Search Functionality...');
  
  try {
    const searchResponse = await axios.get(`${config.backend}/api/documents/search/content`, {
      params: { q: 'test', limit: 5 }
    });
    
    console.log('✅ Search functionality working');
    console.log('🔍 Search results:', searchResponse.data.documents?.length || 0, 'documents found');
    
    return true;
  } catch (error) {
    console.error('❌ Search test failed:', error.message);
    return false;
  }
}

async function runFullIntegrationTest() {
  console.log('\n🚀 Starting Full Stack Integration Test...');
  
  const results = {
    health: false,
    upload: false,
    processing: false,
    stats: false,
    search: false
  };
  
  // Test 1: Health endpoints
  results.health = await testHealthEndpoints();
  
  // Test 2: Document upload
  const document = await testDocumentUpload();
  results.upload = !!document;
  
  // Test 3: AI processing
  if (document) {
    results.processing = await testDocumentProcessing(document);
  }
  
  // Test 4: Statistics
  results.stats = await testDocumentStats();
  
  // Test 5: Search
  results.search = await testSearchFunctionality();
  
  // Summary
  console.log('\n' + '=' * 50);
  console.log('📋 TEST RESULTS SUMMARY');
  console.log('=' * 50);
  
  const tests = [
    { name: 'Health Endpoints', status: results.health },
    { name: 'Document Upload', status: results.upload },
    { name: 'AI Processing', status: results.processing },
    { name: 'Statistics API', status: results.stats },
    { name: 'Search Functionality', status: results.search }
  ];
  
  tests.forEach(test => {
    const icon = test.status ? '✅' : '❌';
    console.log(`${icon} ${test.name}: ${test.status ? 'PASSED' : 'FAILED'}`);
  });
  
  const passedTests = tests.filter(t => t.status).length;
  const totalTests = tests.length;
  
  console.log('\n📊 Overall Result:', `${passedTests}/${totalTests} tests passed`);
  
  if (passedTests === totalTests) {
    console.log('🎉 ALL TESTS PASSED! Full stack integration is working correctly.');
  } else {
    console.log('⚠️  Some tests failed. Please check the errors above.');
  }
  
  return passedTests === totalTests;
}

// Run the test
if (require.main === module) {
  runFullIntegrationTest()
    .then(success => {
      process.exit(success ? 0 : 1);
    })
    .catch(error => {
      console.error('💥 Test suite crashed:', error);
      process.exit(1);
    });
}

module.exports = { runFullIntegrationTest };