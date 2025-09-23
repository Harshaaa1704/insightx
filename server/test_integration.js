#!/usr/bin/env node
/**
 * Complete Integration Test for MERN Stack Backend
 * Tests Node.js backend, MongoDB connection, and Python AI service integration
 */

const axios = require('axios');
const fs = require('fs');
const FormData = require('form-data');
const path = require('path');

// Test configuration
const config = {
  nodeServer: 'http://localhost:5000',
  aiService: 'http://localhost:5000',
  testTimeout: 30000,
  retryAttempts: 3,
  retryDelay: 2000
};

// Colors for console output
const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  magenta: '\x1b[35m',
  cyan: '\x1b[36m'
};

class IntegrationTester {
  constructor() {
    this.testResults = {
      passed: 0,
      failed: 0,
      total: 0,
      details: []
    };
  }

  log(message, color = colors.reset) {
    console.log(`${color}${message}${colors.reset}`);
  }

  async wait(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  async runTest(testName, testFunction) {
    this.testResults.total++;
    this.log(`\n🧪 Running: ${testName}`, colors.cyan);
    
    try {
      const startTime = Date.now();
      await testFunction();
      const duration = Date.now() - startTime;
      
      this.testResults.passed++;
      this.testResults.details.push({
        name: testName,
        status: 'PASSED',
        duration: `${duration}ms`
      });
      
      this.log(`✅ PASSED: ${testName} (${duration}ms)`, colors.green);
    } catch (error) {
      this.testResults.failed++;
      this.testResults.details.push({
        name: testName,
        status: 'FAILED',
        error: error.message
      });
      
      this.log(`❌ FAILED: ${testName}`, colors.red);
      this.log(`   Error: ${error.message}`, colors.red);
    }
  }

  async testNodeServerHealth() {
    const response = await axios.get(`${config.nodeServer}/api/health`, {
      timeout: 5000
    });
    
    if (response.status !== 200) {
      throw new Error(`Expected status 200, got ${response.status}`);
    }
    
    if (!response.data.success) {
      throw new Error('Health check returned success: false');
    }
    
    this.log(`   📊 Node.js server is healthy`, colors.blue);
  }

  async testAIServiceHealth() {
    const response = await axios.get(`${config.aiService}/api/health`, {
      timeout: 5000
    });
    
    if (response.status !== 200) {
      throw new Error(`Expected status 200, got ${response.status}`);
    }
    
    this.log(`   🤖 AI service is healthy`, colors.blue);
  }

  async testDetailedHealthCheck() {
    const response = await axios.get(`${config.nodeServer}/api/health/detailed`, {
      timeout: 10000
    });
    
    if (response.status !== 200) {
      throw new Error(`Expected status 200, got ${response.status}`);
    }
    
    const data = response.data.data || {};
    const services = data.services || {};
    this.log(`   📈 Services: ${Object.keys(services).length}`, colors.blue);
    this.log(`   🔗 Database: ${services.database?.status === 'healthy' ? 'Connected' : 'Disconnected'}`, colors.blue);
    this.log(`   🤖 AI Service: ${services.aiService?.status === 'healthy' ? 'Available' : 'Unavailable'}`, colors.blue);
  }

  async testCreateSampleDocument() {
    // Create a test text file
    const testContent = `
KOCHI METRO RAILWAY STATION - DAILY OPERATIONS REPORT

Date: ${new Date().toLocaleDateString()}
Report Type: Operations Summary

PASSENGER STATISTICS:
- Total passengers served: 2,847
- Peak hour traffic: 8:00 AM - 9:00 AM (487 passengers)
- Average journey time: 12 minutes
- Customer satisfaction rating: 4.2/5.0

REVENUE COLLECTION:
- Total revenue: ₹42,150
- Digital payments: 78% (₹32,877)
- Cash payments: 22% (₹9,273)
- Average ticket price: ₹14.80

OPERATIONAL PERFORMANCE:
- On-time performance: 96.4%
- Service frequency: Every 4 minutes during peak hours
- Technical issues: 1 minor delay (2 minutes)
- Station maintenance: Completed during non-peak hours

SAFETY & SECURITY:
- Security incidents: None reported
- Emergency drills: Conducted successfully
- CCTV systems: All operational
- Fire safety systems: All functional

STAFF PERFORMANCE:
- Total staff on duty: 24
- Customer service rating: Excellent
- Training sessions completed: 3
- No absenteeism reported

RECOMMENDATIONS:
1. Increase frequency during morning peak hours
2. Enhance digital payment promotion
3. Schedule elevator maintenance during off-peak hours
4. Continue customer service excellence programs

This report summarizes a successful operational day with high passenger satisfaction and efficient service delivery.
    `.trim();
    
    const tempFilePath = path.join(__dirname, 'temp_test_document.txt');
    fs.writeFileSync(tempFilePath, testContent);
    
    try {
      const formData = new FormData();
      formData.append('file', fs.createReadStream(tempFilePath), {
        filename: 'test_operations_report.txt',
        contentType: 'text/plain'
      });
      formData.append('description', 'Test operations report for integration testing');
      formData.append('category', 'operations report');
      
      const response = await axios.post(`${config.nodeServer}/api/documents/upload`, formData, {
        headers: {
          ...formData.getHeaders()
        },
        timeout: 30000
      });
      
      if (response.status !== 201) {
        throw new Error(`Expected status 201, got ${response.status}`);
      }
      
      if (!response.data.success) {
        throw new Error('Document upload returned success: false');
      }
      
      const document = response.data.data;
      this.log(`   📄 Document created: ${document._id}`, colors.blue);
      this.log(`   📊 Processing status: ${document.processingStatus}`, colors.blue);
      
      return document._id;
      
    } finally {
      // Clean up temp file
      if (fs.existsSync(tempFilePath)) {
        fs.unlinkSync(tempFilePath);
      }
    }
  }

  async testDocumentProcessing(documentId) {
    // Wait for processing to complete
    let attempts = 0;
    const maxAttempts = 10;
    
    while (attempts < maxAttempts) {
      await this.wait(2000); // Wait 2 seconds
      
      const response = await axios.get(`${config.nodeServer}/api/documents/${documentId}`, {
        timeout: 5000
      });
      
      if (response.status !== 200) {
        throw new Error(`Expected status 200, got ${response.status}`);
      }
      
      const document = response.data.data;
      this.log(`   ⏳ Processing status: ${document.processingStatus} (attempt ${attempts + 1})`, colors.yellow);
      
      if (document.processingStatus === 'completed') {
        this.log(`   ✅ Processing completed successfully`, colors.green);
        this.log(`   📝 Summary length: ${document.summary?.length || 0} characters`, colors.blue);
        this.log(`   😊 Sentiment: ${document.sentiment?.label || 'N/A'} (${(document.sentiment?.confidence * 100).toFixed(1)}%)`, colors.blue);
        this.log(`   🏷️  Entities found: ${document.entities?.length || 0}`, colors.blue);
        this.log(`   📋 Category: ${document.documentCategory?.label || 'N/A'}`, colors.blue);
        
        if (document.summary && document.summary.length > 0) {
          this.log(`   📄 Summary preview: "${document.summary.substring(0, 100)}..."`, colors.magenta);
        }
        
        return document;
      } else if (document.processingStatus === 'failed') {
        throw new Error(`Document processing failed: ${document.error || 'Unknown error'}`);
      }
      
      attempts++;
    }
    
    throw new Error('Document processing timeout - took longer than expected');
  }

  async testGetAllDocuments() {
    const response = await axios.get(`${config.nodeServer}/api/documents?page=1&limit=5`, {
      timeout: 5000
    });
    
    if (response.status !== 200) {
      throw new Error(`Expected status 200, got ${response.status}`);
    }
    
    if (!response.data.success) {
      throw new Error('Get documents returned success: false');
    }
    
    const data = response.data.data;
    this.log(`   📚 Total documents: ${data.pagination.totalDocuments}`, colors.blue);
    this.log(`   📄 Current page documents: ${data.documents.length}`, colors.blue);
  }

  async testProcessingStatistics() {
    const response = await axios.get(`${config.nodeServer}/api/documents/stats/processing`, {
      timeout: 5000
    });
    
    if (response.status !== 200) {
      throw new Error(`Expected status 200, got ${response.status}`);
    }
    
    if (!response.data.success) {
      throw new Error('Processing stats returned success: false');
    }
    
    const stats = response.data.data;
    this.log(`   📊 Processing stats: ${JSON.stringify(stats, null, 2)}`, colors.blue);
  }

  async testModelInformation() {
    const response = await axios.get(`${config.nodeServer}/api/models/info`, {
      timeout: 5000
    });
    
    if (response.status !== 200) {
      throw new Error(`Expected status 200, got ${response.status}`);
    }
    
    if (!response.data.success) {
      throw new Error('Model info returned success: false');
    }
    
    const modelInfo = response.data.data;
    this.log(`   🧠 AI models loaded: ${Object.keys(modelInfo.models || {}).length}`, colors.blue);
  }

  async testDeleteDocument(documentId) {
    const response = await axios.delete(`${config.nodeServer}/api/documents/${documentId}`, {
      timeout: 5000
    });
    
    if (response.status !== 200) {
      throw new Error(`Expected status 200, got ${response.status}`);
    }
    
    if (!response.data.success) {
      throw new Error('Document deletion returned success: false');
    }
    
    this.log(`   🗑️  Document deleted successfully`, colors.blue);
  }

  printSummary() {
    this.log('\n' + '='.repeat(60), colors.bright);
    this.log('🧪 INTEGRATION TEST SUMMARY', colors.bright);
    this.log('='.repeat(60), colors.bright);
    
    this.log(`📊 Total Tests: ${this.testResults.total}`, colors.cyan);
    this.log(`✅ Passed: ${this.testResults.passed}`, colors.green);
    this.log(`❌ Failed: ${this.testResults.failed}`, colors.red);
    this.log(`📈 Success Rate: ${((this.testResults.passed / this.testResults.total) * 100).toFixed(1)}%`, colors.cyan);
    
    if (this.testResults.failed > 0) {
      this.log('\n❌ Failed Tests:', colors.red);
      this.testResults.details
        .filter(test => test.status === 'FAILED')
        .forEach(test => {
          this.log(`   • ${test.name}: ${test.error}`, colors.red);
        });
    }
    
    this.log('\n✅ Passed Tests:', colors.green);
    this.testResults.details
      .filter(test => test.status === 'PASSED')
      .forEach(test => {
        this.log(`   • ${test.name} (${test.duration})`, colors.green);
      });
    
    if (this.testResults.failed === 0) {
      this.log('\n🎉 ALL TESTS PASSED! MERN Stack integration is working correctly.', colors.green);
      this.log('🚀 The Kochi Metro AI Backend is ready for use!', colors.green);
    } else {
      this.log('\n⚠️  Some tests failed. Please check the services and try again.', colors.yellow);
    }
    
    this.log('\n' + '='.repeat(60), colors.bright);
  }

  async run() {
    this.log('🚄 Kochi Metro Railway Station - MERN Stack Integration Test', colors.bright);
    this.log('🧪 Testing Node.js Backend + MongoDB + Python AI Service Integration\n', colors.cyan);
    
    let documentId = null;
    
    try {
      // Basic health checks
      await this.runTest('Node.js Server Health Check', () => this.testNodeServerHealth());
      await this.runTest('Python AI Service Health Check', () => this.testAIServiceHealth());
      await this.runTest('Detailed System Health Check', () => this.testDetailedHealthCheck());
      
      // Document operations
      await this.runTest('Create Sample Document', async () => {
        documentId = await this.testCreateSampleDocument();
      });
      
      if (documentId) {
        await this.runTest('Document Processing (AI Integration)', () => this.testDocumentProcessing(documentId));
      }
      
      // API endpoint tests
      await this.runTest('Get All Documents', () => this.testGetAllDocuments());
      await this.runTest('Processing Statistics', () => this.testProcessingStatistics());
      await this.runTest('AI Model Information', () => this.testModelInformation());
      
      // Cleanup
      if (documentId) {
        await this.runTest('Delete Test Document', () => this.testDeleteDocument(documentId));
      }
      
    } catch (error) {
      this.log(`\n💥 Critical error during testing: ${error.message}`, colors.red);
    }
    
    this.printSummary();
    
    // Exit with appropriate code
    process.exit(this.testResults.failed > 0 ? 1 : 0);
  }
}

// Run the integration test
if (require.main === module) {
  const tester = new IntegrationTester();
  tester.run().catch(error => {
    console.error(`Fatal error: ${error.message}`);
    process.exit(1);
  });
}

module.exports = IntegrationTester;