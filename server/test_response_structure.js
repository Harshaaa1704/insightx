const axios = require('axios');
const FormData = require('form-data');
const fs = require('fs');
const path = require('path');

async function testResponseStructure() {
    try {
        console.log('🔍 Testing actual response structure...\n');
        
        // Create test file
        const testContent = `METRO OPERATIONS REPORT
Date: September 23, 2025
Station: Kochi Metro Railway Station

OPERATIONS SUMMARY:
- Total passengers served: 15,247
- Revenue generated: ₹2,85,340
- Peak hour performance: 97.5%
- Average waiting time: 3.2 minutes

RECOMMENDATIONS:
1. Increase frequency during morning hours
2. Implement digital payment systems
3. Schedule maintenance during off-peak hours

DEADLINE: Complete implementation by October 15, 2025
COST ESTIMATE: ₹5,50,000 for system upgrades

ISSUES RESOLVED:
- Fixed platform lighting system
- Upgraded announcement system
- Resolved ticketing machine glitches`;

        const filePath = path.join(__dirname, 'test_structure.txt');
        fs.writeFileSync(filePath, testContent);
        
        // Upload file
        const formData = new FormData();
        formData.append('file', fs.createReadStream(filePath));
        formData.append('description', 'Test response structure');
        
        const uploadResponse = await axios.post('http://localhost:3000/api/documents/upload', formData, {
            headers: formData.getHeaders(),
            timeout: 60000
        });
        
        console.log('📊 Full Upload Response Structure:');
        console.log(JSON.stringify(uploadResponse.data, null, 2));
        
        if (uploadResponse.data.success) {
            const docId = uploadResponse.data.data.id;
            console.log(`\n🔍 Document ID: ${docId}`);
            
            // Check document details
            const detailResponse = await axios.get(`http://localhost:3000/api/documents/${docId}`);
            console.log('\n📋 Document Details Response:');
            console.log(JSON.stringify(detailResponse.data, null, 2));
        }
        
        // Cleanup
        if (fs.existsSync(filePath)) {
            fs.unlinkSync(filePath);
        }
        
    } catch (error) {
        console.error('❌ Test failed:', error.message);
        if (error.response) {
            console.error('Response data:', error.response.data);
        }
    }
}

testResponseStructure();