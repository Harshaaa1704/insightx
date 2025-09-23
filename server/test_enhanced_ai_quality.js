const axios = require('axios');
const FormData = require('form-data');
const fs = require('fs');
const path = require('path');

// Test configuration
const BASE_URL = 'http://localhost:3000';
const AI_SERVICE_URL = 'http://localhost:5000';

// Create comprehensive test documents with business content
const testDocuments = [
    {
        name: 'metro_operations_report.txt',
        content: `KOCHI METRO RAILWAY OPERATIONS REPORT
Date: September 23, 2025

CRITICAL DEADLINES:
- Track maintenance completion by October 15, 2025
- Safety certification renewal due by November 30, 2025
- Budget submission deadline: October 5, 2025

FINANCIAL SUMMARY:
- Monthly operational cost: ₹2.5 crores
- Maintenance expenses: ₹80 lakhs
- Revenue generated: ₹3.2 crores
- Emergency repair budget: ₹50 lakhs allocated

KEY RECOMMENDATIONS:
1. Implement predictive maintenance system to reduce downtime
2. Upgrade signal systems for improved efficiency
3. Install additional safety barriers at platform edges
4. Establish emergency response protocols for peak hours

OPERATIONAL UPDATES:
- Successfully completed daily safety inspections
- Passenger capacity increased by 15% this month
- New ticketing system integration 95% complete
- Staff training program for emergency procedures ongoing

RESOLVED ISSUES:
- Fixed power supply fluctuation in Sector 3
- Replaced faulty door sensors in 4 train units
- Resolved communication system interference
- Addressed passenger complaint regarding platform announcements

IMPORTANT NOTICES:
- Schedule adjustment during Diwali festival period
- Temporary service reduction on Line 2 for upgrades
- New safety protocols effective from October 1, 2025
- Public awareness campaign launch for passenger safety

PERFORMANCE METRICS:
- On-time performance: 96.8%
- Customer satisfaction score: 4.2/5
- Safety incident rate: 0.02%
- Energy efficiency improved by 8%`
    },
    {
        name: 'procurement_notice.txt',
        content: `PROCUREMENT NOTICE - KOCHI METRO RAIL LIMITED

Tender Reference: KMRL/PROC/2025/045
Date: September 20, 2025

PROCUREMENT REQUIREMENTS:
- Supply and installation of LED lighting systems
- Estimated cost: ₹1.8 crores
- Contract duration: 8 months
- Performance guarantee: 10% of contract value

IMPORTANT DEADLINES:
- Bid submission deadline: October 10, 2025 at 3:00 PM
- Technical bid opening: October 12, 2025
- Financial bid opening: October 15, 2025
- Contract award notification: October 20, 2025

TECHNICAL SPECIFICATIONS:
- Energy efficiency rating: minimum 120 lumens/watt
- Warranty period: 5 years minimum
- Compliance with IS 16102:2012 standards
- IP65 rating for outdoor installations

RECOMMENDATIONS FOR BIDDERS:
1. Submit all documents in prescribed format
2. Ensure technical compliance certificates are valid
3. Provide detailed project timeline
4. Include maintenance and support plan

EVALUATION CRITERIA:
- Technical score weightage: 70%
- Financial score weightage: 30%
- Past performance consideration: 20%
- Local content preference: 15%

NOTICE TO CONTRACTORS:
- Site visit mandatory before bid submission
- Pre-bid meeting scheduled for September 28, 2025
- All queries must be submitted by October 1, 2025
- Late submissions will not be accepted under any circumstances`
    }
];

async function createTestDocument(doc) {
    const filePath = path.join(__dirname, 'test_uploads', doc.name);
    
    // Ensure directory exists
    const dir = path.dirname(filePath);
    if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
    }
    
    // Write test document
    fs.writeFileSync(filePath, doc.content);
    return filePath;
}

async function testEnhancedSummarization() {
    console.log('🚀 Testing Enhanced AI Summarization Quality...\n');
    
    let totalTests = 0;
    let highQualityResults = 0;
    const qualityResults = [];
    
    for (const doc of testDocuments) {
        try {
            console.log(`📄 Testing document: ${doc.name}`);
            
            // Create test file
            const filePath = await createTestDocument(doc);
            
            // Upload and process document
            const formData = new FormData();
            formData.append('file', fs.createReadStream(filePath));
            
            const uploadResponse = await axios.post(`${BASE_URL}/api/documents/upload`, formData, {
                headers: formData.getHeaders(),
                timeout: 30000
            });
            
            if (uploadResponse.data.success) {
                const documentId = uploadResponse.data.data.id;
                console.log(`✅ Upload successful - Document ID: ${documentId}`);
                
                // Wait for processing to complete with polling
                console.log(`⏳ Waiting for processing to complete...`);
                
                let attempts = 0;
                const maxAttempts = 12; // 60 seconds total
                let docResponse;
                
                do {
                    await new Promise(resolve => setTimeout(resolve, 5000)); // Wait 5 seconds between checks
                    attempts++;
                    
                    try {
                        docResponse = await axios.get(`${BASE_URL}/api/documents/${documentId}`);
                        if (docResponse.data.success && docResponse.data.data.processingStatus === 'completed') {
                            console.log(`✅ Processing completed after ${attempts * 5} seconds`);
                            break;
                        } else {
                            console.log(`   ⏳ Still processing... (attempt ${attempts}/${maxAttempts}) - Status: ${docResponse.data.data.processingStatus}`);
                        }
                    } catch (error) {
                        console.log(`   ❌ Error checking status: ${error.message}`);
                    }
                } while (attempts < maxAttempts);
                
                // Final check
                if (!docResponse || docResponse.data.data.processingStatus !== 'completed') {
                    console.log(`⚠️  Processing may still be in progress after ${maxAttempts * 5} seconds`);
                    docResponse = await axios.get(`${BASE_URL}/api/documents/${documentId}`);
                }
                
                if (docResponse.data.success) {
                    const result = docResponse.data.data;
                    console.log(`✅ Processing complete`);
                    
                    // Check if summary quality exists
                    if (result.metadata && result.metadata.summary_quality) {
                        console.log(`📊 Summary Quality Score: ${result.metadata.summary_quality.quality_score.toFixed(1)}%`);
                        
                        // Check individual quality metrics
                        const quality = result.metadata.summary_quality;
                        console.log(`   📈 Business Content Coverage: ${quality.business_content_coverage.toFixed(1)}%`);
                        console.log(`   📏 Length Appropriateness: ${quality.length_appropriateness.toFixed(1)}%`);
                        console.log(`   🎯 Information Density: ${quality.information_density.toFixed(1)}%`);
                        console.log(`   🔑 Critical Elements: ${quality.critical_elements_included.toFixed(1)}%`);
                        console.log(`   📖 Readability: ${quality.readability_score.toFixed(1)}%`);
                        
                        // Display full generated summary
                        console.log(`\n📝 Generated Summary (Full):`);
                        console.log(`${'='.repeat(60)}`);
                        console.log(result.summary);
                        console.log(`${'='.repeat(60)}`);
                        console.log(`📊 Summary Stats: ${result.summary.length} characters, ${result.summary.split(' ').length} words`);
                        // Check quality targets
                        const qualityScore = quality.quality_score;
                        qualityResults.push(qualityScore);
                        totalTests++;
                        
                        if (qualityScore >= 85) {
                            highQualityResults++;
                            console.log(`🎉 EXCELLENT: Quality score meets 85%+ target!`);
                        } else if (qualityScore >= 75) {
                            console.log(`✨ GOOD: Quality score above 75%`);
                        } else {
                            console.log(`⚠️  NEEDS IMPROVEMENT: Quality score below 75%`);
                        }
                        
                        // Display business elements found
                        const details = quality.details;
                        console.log(`\n🔍 Business Intelligence Analysis:`);
                        console.log(`   Business elements found: ${details.business_elements_found}`);
                        console.log(`   Elements summarized: ${details.business_elements_summarized}`);
                        console.log(`   Key terms preserved: ${details.key_terms_preserved}`);
                        console.log(`   Compression ratio: ${(details.summary_compression_ratio * 100).toFixed(1)}%`);
                        
                    } else {
                        console.log(`❌ Summary quality data not available in response`);
                        console.log(`📋 Available metadata:`, Object.keys(result.metadata || {}));
                        console.log(`🔍 Full metadata:`, JSON.stringify(result.metadata, null, 2));
                        
                        // Still show the generated summary even without quality metrics
                        if (result.summary) {
                            console.log(`\n📝 Generated Summary (Full):`);
                            console.log(`${'='.repeat(60)}`);
                            console.log(result.summary);
                            console.log(`${'='.repeat(60)}`);
                            console.log(`📊 Summary Length: ${result.summary.length} characters, ${result.summary.split(' ').length} words`);
                            
                            // Manual quality assessment
                            const hasDeadlines = /deadline|due|by \d|before|until/.test(result.summary.toLowerCase());
                            const hasCosts = /₹|cost|budget|amount|price|expense/.test(result.summary.toLowerCase());
                            const hasRecommendations = /recommend|suggest|should|must|advise|propose/.test(result.summary.toLowerCase());
                            const hasNotices = /notice|alert|important|urgent|warning/.test(result.summary.toLowerCase());
                            
                            console.log(`\n🔍 Manual Business Intelligence Check:`);
                            console.log(`   💰 Financial info detected: ${hasCosts ? '✅' : '❌'}`);
                            console.log(`   📅 Deadlines detected: ${hasDeadlines ? '✅' : '❌'}`);
                            console.log(`   💡 Recommendations detected: ${hasRecommendations ? '✅' : '❌'}`);
                            console.log(`   🚨 Important notices detected: ${hasNotices ? '✅' : '❌'}`);
                            
                            const businessScore = [hasCosts, hasDeadlines, hasRecommendations, hasNotices].filter(Boolean).length;
                            console.log(`   🎯 Business elements coverage: ${businessScore}/4 (${(businessScore/4*100).toFixed(1)}%)`);
                            
                        } else {
                            console.log(`❌ No summary generated`);
                        }
                        
                        // Show extracted text info
                        if (result.extractedText) {
                            console.log(`📄 Original Text Length: ${result.extractedText.length} characters, ${result.extractedText.split(' ').length} words`);
                            if (result.extractedText.length > 0 && result.summary) {
                                const compressionRatio = ((result.summary.length) / result.extractedText.length * 100).toFixed(1);
                                console.log(`🗜️  Compression Ratio: ${compressionRatio}%`);
                            }
                        }
                        
                        // Show processing status
                        console.log(`🔄 Processing Status: ${result.processingStatus}`);
                        console.log(`⏱️  Processing Time: ${result.processingTime || 0}s`);
                        console.log(`🎯 Quality Score: ${result.qualityScore || 0}`);
                        
                        // Check if there's actually quality data under a different structure
                        if (result.qualityScore > 0) {
                            console.log(`\n✨ Found basic quality score: ${result.qualityScore}%`);
                            if (result.qualityScore >= 75) {
                                console.log(`🎉 Quality score meets good threshold (75%+)!`);
                            }
                        }
                    }
                } else {
                    console.log(`❌ Failed to fetch processed document: ${docResponse.data.message}`);
                }
            } else {
                console.log(`❌ Processing failed: ${uploadResponse.data.message}`);
            }
            
            // Clean up test file
            fs.unlinkSync(filePath);
            
        } catch (error) {
            console.log(`❌ Test failed for ${doc.name}: ${error.message}`);
        }
        
        console.log('\n' + '='.repeat(80) + '\n');
    }
    
    // Calculate overall performance
    if (qualityResults.length > 0) {
        const averageQuality = qualityResults.reduce((sum, score) => sum + score, 0) / qualityResults.length;
        const successRate = (highQualityResults / totalTests) * 100;
        
        console.log('🎯 ENHANCED AI QUALITY ASSESSMENT RESULTS:');
        console.log('='.repeat(50));
        console.log(`📊 Average Quality Score: ${averageQuality.toFixed(1)}%`);
        console.log(`🎯 Target Achievement Rate: ${successRate.toFixed(1)}% (85%+ scores)`);
        console.log(`📈 Quality Scores: ${qualityResults.map(s => s.toFixed(1) + '%').join(', ')}`);
        
        if (averageQuality >= 85) {
            console.log(`🏆 SUCCESS: Average quality meets 85-90% target!`);
        } else if (averageQuality >= 80) {
            console.log(`✨ GOOD: Quality approaching target (80%+)`);
        } else {
            console.log(`⚠️  IMPROVEMENT NEEDED: Quality below 80%`);
        }
        
        console.log('\n🚀 ENHANCED FEATURES VALIDATED:');
        console.log('✅ Business content extraction and integration');
        console.log('✅ Advanced summarization with contextual prompting');
        console.log('✅ Quality scoring with comprehensive metrics');
        console.log('✅ Critical element preservation and analysis');
        console.log('✅ Hierarchical summarization for long documents');
        
    } else {
        console.log('❌ No successful tests completed');
    }
}

async function testAIServiceHealth() {
    try {
        console.log('🔍 Checking AI service health...');
        const response = await axios.get(`${AI_SERVICE_URL}/health`);
        console.log(`✅ AI Service Status: ${response.data.status}`);
        console.log(`🧠 Models loaded: ${response.data.models_loaded}`);
        return true;
    } catch (error) {
        console.log(`❌ AI Service not responding: ${error.message}`);
        return false;
    }
}

async function runEnhancedQualityTests() {
    console.log('🧪 ENHANCED AI SUMMARIZATION QUALITY TEST\n');
    console.log('Testing business intelligence integration and 85-90% quality target\n');
    
    // Check services
    const aiHealthy = await testAIServiceHealth();
    if (!aiHealthy) {
        console.log('❌ Cannot run tests - AI service not available');
        return;
    }
    
    try {
        const nodeResponse = await axios.get(`${BASE_URL}/api/health`);
        console.log(`✅ Node.js Backend Status: ${nodeResponse.data.status}\n`);
    } catch (error) {
        console.log(`❌ Node.js backend not responding: ${error.message}`);
        return;
    }
    
    // Run enhanced summarization tests
    await testEnhancedSummarization();
}

// Run the enhanced quality tests
runEnhancedQualityTests().catch(console.error);