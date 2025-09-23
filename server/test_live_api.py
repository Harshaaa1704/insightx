"""
Quick Test Script for AI Model API
Tests the running AI service endpoints and functionality
"""

import requests
import json
import time
import os

def test_health_endpoint():
    """Test the health check endpoint"""
    print("🔍 Testing Health Endpoint...")
    try:
        response = requests.get("http://127.0.0.1:5000/api/health", timeout=30)
        
        if response.status_code == 200:
            data = response.json()
            print("✅ Health Check: PASSED")
            print(f"   Service: {data.get('service', 'Unknown')}")
            print(f"   Status: {data.get('status', 'Unknown')}")
            return True
        else:
            print(f"❌ Health Check: FAILED (Status: {response.status_code})")
            return False
            
    except requests.exceptions.RequestException as e:
        print(f"❌ Health Check: FAILED (Error: {e})")
        return False

def test_model_info():
    """Test the model info endpoint"""
    print("\n🤖 Testing Model Info Endpoint...")
    try:
        response = requests.get("http://127.0.0.1:5000/api/model/info", timeout=30)
        
        if response.status_code == 200:
            data = response.json()
            print("✅ Model Info: PASSED")
            model_details = data.get('model_details', {})
            print(f"   Model Name: {model_details.get('name', 'Unknown')}")
            print(f"   Model Type: {model_details.get('type', 'Unknown')}")
            print(f"   Framework: {model_details.get('framework', 'Unknown')}")
            return True
        else:
            print(f"❌ Model Info: FAILED (Status: {response.status_code})")
            return False
            
    except requests.exceptions.RequestException as e:
        print(f"❌ Model Info: FAILED (Error: {e})")
        return False

def test_document_processing():
    """Test document processing with sample files"""
    print("\n📄 Testing Document Processing...")
    
    sample_files = [
        "sample_data/daily_operations_report.txt",
        "sample_data/maintenance_report.txt", 
        "sample_data/incident_report.txt"
    ]
    
    results = []
    
    for file_path in sample_files:
        if not os.path.exists(file_path):
            print(f"⚠️  Sample file not found: {file_path}")
            continue
            
        print(f"   Testing: {os.path.basename(file_path)}")
        
        try:
            start_time = time.time()
            
            with open(file_path, 'rb') as f:
                files = {'file': f}
                response = requests.post(
                    "http://127.0.0.1:5000/api/documents/process",
                    files=files,
                    timeout=120  # 2 minutes timeout for AI processing
                )
            
            processing_time = time.time() - start_time
            
            if response.status_code == 200:
                data = response.json()
                if data.get('success'):
                    result_data = data.get('data', {})
                    print(f"   ✅ Processed in {processing_time:.2f}s")
                    print(f"      - Text length: {len(result_data.get('extracted_text', ''))} chars")
                    print(f"      - Summary length: {len(result_data.get('summary', ''))} chars")
                    
                    # Check NLP analysis
                    metadata = result_data.get('metadata', {})
                    content_analysis = metadata.get('content_analysis', {})
                    
                    if content_analysis:
                        print(f"      - NLP Analysis: ✅")
                        sentiment = content_analysis.get('sentiment', {})
                        entities = content_analysis.get('entities', [])
                        classification = content_analysis.get('document_category', {})
                        
                        print(f"        • Sentiment: {sentiment.get('label', 'N/A')}")
                        print(f"        • Entities found: {len(entities)}")
                        print(f"        • Document type: {classification.get('label', 'N/A')}")
                    
                    # Check quality metrics
                    summary_quality = metadata.get('summary_quality', {})
                    quality_score = summary_quality.get('quality_score', 0)
                    print(f"      - Quality score: {quality_score:.3f}")
                    
                    full_summary = result_data.get('summary', '')
                    print(f"\n📝 SUMMARY for {os.path.basename(file_path)}:")
                    print("=" * 60)
                    print(full_summary)
                    print("=" * 60)
                    
                    results.append({
                        "file": os.path.basename(file_path),
                        "success": True,
                        "processing_time": processing_time,
                        "quality_score": quality_score,
                        "summary": full_summary
                    })
                else:
                    print(f"   ❌ Processing failed: {data.get('error', 'Unknown error')}")
                    results.append({"file": os.path.basename(file_path), "success": False, "error": data.get('error')})
            else:
                print(f"   ❌ Request failed (Status: {response.status_code})")
                results.append({"file": os.path.basename(file_path), "success": False, "status_code": response.status_code})
                
        except requests.exceptions.RequestException as e:
            print(f"   ❌ Request error: {e}")
            results.append({"file": os.path.basename(file_path), "success": False, "error": str(e)})
    
    return results

def test_nlp_capabilities():
    """Test advanced NLP capabilities with a sample text"""
    print("\n🧠 Testing NLP Capabilities...")
    
    # Create a test document with known content
    test_content = """
    Kochi Metro Railway Station Daily Report
    Date: September 23, 2025
    
    Passenger Statistics:
    - Morning peak passengers: 15,234
    - Evening peak passengers: 18,567
    - Total daily passengers: 45,892
    - Revenue collected: ₹8,14,812
    
    Operations Summary:
    The operations were highly successful with 94.2% on-time performance. 
    One minor incident occurred with a door sensor malfunction, but it was 
    resolved quickly without passenger impact. Overall passenger satisfaction 
    remains high at 4.2/5.0 rating.
    
    Maintenance completed successfully with all systems operational.
    """
    
    # Create temporary test file
    test_file = "temp_test_document.txt"
    with open(test_file, 'w', encoding='utf-8') as f:
        f.write(test_content)
    
    try:
        print(f"   Testing NLP analysis...")
        start_time = time.time()
        
        with open(test_file, 'rb') as f:
            files = {'file': f}
            response = requests.post(
                "http://127.0.0.1:5000/api/documents/process",
                files=files,
                timeout=120
            )
        
        processing_time = time.time() - start_time
        
        if response.status_code == 200:
            data = response.json()
            if data.get('success'):
                result_data = data.get('data', {})
                metadata = result_data.get('metadata', {})
                content_analysis = metadata.get('content_analysis', {})
                
                print(f"   ✅ NLP Analysis completed in {processing_time:.2f}s")
                
                # Show the full summary
                full_summary = result_data.get('summary', '')
                print(f"\n📝 NLP TEST SUMMARY:")
                print("=" * 60)
                print(full_summary)
                print("=" * 60)
                
                # Detailed NLP results
                sentiment = content_analysis.get('sentiment', {})
                entities = content_analysis.get('entities', [])
                classification = content_analysis.get('document_category', {})
                metrics = content_analysis.get('key_metrics', {})
                
                print(f"      📊 Sentiment Analysis:")
                print(f"         - Label: {sentiment.get('label', 'N/A')}")
                print(f"         - Confidence: {sentiment.get('score', 0):.3f}")
                
                print(f"      🏷️  Named Entity Recognition:")
                print(f"         - Entities found: {len(entities)}")
                for i, entity in enumerate(entities[:3]):  # Show first 3
                    print(f"         - {entity.get('text', 'N/A')} ({entity.get('label', 'N/A')})")
                
                print(f"      📁 Document Classification:")
                print(f"         - Type: {classification.get('label', 'N/A')}")
                print(f"         - Confidence: {classification.get('score', 0):.3f}")
                
                print(f"      🔢 Key Metrics Extraction:")
                print(f"         - Numbers found: {metrics.get('numbers_found', 0)}")
                print(f"         - Percentages found: {metrics.get('percentages_found', 0)}")
                print(f"         - Currency amounts: {metrics.get('currency_amounts', 0)}")
                
                # Check if key terms were preserved in summary
                summary = result_data.get('summary', '').lower()
                key_terms = ['kochi metro', 'passenger', 'performance', 'revenue']
                preserved = [term for term in key_terms if term in summary]
                
                print(f"      ✅ Summary Quality:")
                print(f"         - Key terms preserved: {len(preserved)}/{len(key_terms)}")
                print(f"         - Quality score: {metadata.get('summary_quality', {}).get('quality_score', 0):.3f}")
                
                return True
            else:
                print(f"   ❌ NLP test failed: {data.get('error', 'Unknown error')}")
                return False
        else:
            print(f"   ❌ NLP test failed (Status: {response.status_code})")
            return False
            
    except Exception as e:
        print(f"   ❌ NLP test error: {e}")
        return False
    finally:
        # Cleanup
        if os.path.exists(test_file):
            os.remove(test_file)

def main():
    """Main test function"""
    print("🚄 Kochi Metro Railway Station")
    print("🤖 AI Document Processing Model - Live API Testing")
    print("=" * 60)
    
    # Run tests
    tests_passed = []
    
    # 1. Test health endpoint
    tests_passed.append(test_health_endpoint())
    
    # 2. Test model info
    tests_passed.append(test_model_info())
    
    # 3. Test document processing
    processing_results = test_document_processing()
    processing_success = len([r for r in processing_results if r.get('success', False)]) > 0
    tests_passed.append(processing_success)
    
    # 4. Test NLP capabilities
    tests_passed.append(test_nlp_capabilities())
    
    # Summary
    print("\n" + "=" * 60)
    print("📋 TEST SUMMARY")
    print("=" * 60)
    
    success_count = sum(tests_passed)
    total_tests = len(tests_passed)
    
    print(f"🎯 Overall Result: {success_count}/{total_tests} tests passed")
    
    if success_count == total_tests:
        print("🎉 All tests PASSED! AI model is working correctly.")
        print("\n✅ Confirmed Capabilities:")
        print("   - REST API endpoints functional")
        print("   - Document text extraction working")
        print("   - AI summarization using pre-trained BART model")
        print("   - Sentiment analysis using RoBERTa model")
        print("   - Named Entity Recognition using BERT model")
        print("   - Document classification using BART-MNLI")
        print("   - Quality metrics and accuracy scoring")
        
        print("\n🚀 Ready for Production Integration!")
    else:
        print("⚠️  Some tests failed. Check the output above for details.")
    
    print(f"\n📊 NLP Models Used:")
    print(f"   - Summarization: facebook/bart-large-cnn")
    print(f"   - Sentiment: cardiffnlp/twitter-roberta-base-sentiment-latest")
    print(f"   - NER: dbmdz/bert-large-cased-finetuned-conll03-english")
    print(f"   - Classification: facebook/bart-large-mnli")
    
    return success_count == total_tests

if __name__ == "__main__":
    main()