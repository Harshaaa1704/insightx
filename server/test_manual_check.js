const axios = require('axios');

async function checkDocument(documentId) {
    try {
        console.log(`🔍 Checking document: ${documentId}`);
        
        const response = await axios.get(`http://localhost:3000/api/documents/${documentId}`);
        
        if (response.data.success) {
            const doc = response.data.data;
            console.log('\n📋 Document Status:');
            console.log(`   ID: ${doc._id}`);
            console.log(`   Status: ${doc.processingStatus}`);
            console.log(`   Summary Length: ${doc.summary?.length || 0} chars`);
            console.log(`   Quality Score: ${doc.qualityScore}`);
            console.log(`   Processing Time: ${doc.processingTime}s`);
            console.log(`   Metadata Keys: ${Object.keys(doc.metadata || {})}`);
            
            if (doc.summary) {
                console.log('\n📝 Summary:');
                console.log('='.repeat(60));
                console.log(doc.summary);
                console.log('='.repeat(60));
            }
            
            if (doc.metadata?.summary_quality) {
                console.log('\n📊 Quality Metrics:');
                const q = doc.metadata.summary_quality;
                console.log(`   Overall Score: ${q.quality_score.toFixed(1)}%`);
                console.log(`   Business Coverage: ${q.business_content_coverage.toFixed(1)}%`);
                console.log(`   Information Density: ${q.information_density.toFixed(1)}%`);
                console.log(`   Critical Elements: ${q.critical_elements_included.toFixed(1)}%`);
            }
        } else {
            console.log('❌ Failed to fetch document:', response.data.message);
        }
        
    } catch (error) {
        console.error('❌ Error:', error.message);
        if (error.response) {
            console.error('Response:', error.response.data);
        }
    }
}

// Get document ID from command line argument
const documentId = process.argv[2];
if (!documentId) {
    console.log('Usage: node test_manual_check.js <document_id>');
    console.log('Example: node test_manual_check.js 68d26cff0d8e6dfd4cb6308f');
    process.exit(1);
}

checkDocument(documentId);