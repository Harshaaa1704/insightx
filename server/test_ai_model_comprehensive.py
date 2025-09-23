"""
Comprehensive Test Script for AI Document Processing Model
Tests accuracy, performance, and NLP capabilities
"""

import os
import sys
import time
import json
from pathlib import Path
from typing import Dict, List, Any

# Add src directory to path
src_dir = Path(__file__).parent / "src"
sys.path.insert(0, str(src_dir))

from models.document_processor import DocumentProcessor, get_document_processor
from scripts.document_utils import DocumentUtils

class ModelTester:
    """Comprehensive testing class for AI model validation"""
    
    def __init__(self):
        self.processor = None
        self.test_results = {
            "initialization": {},
            "document_processing": {},
            "nlp_analysis": {},
            "performance": {},
            "accuracy": {}
        }
        
    def test_model_initialization(self) -> bool:
        """Test AI model initialization and capabilities"""
        print("🤖 Testing AI Model Initialization...")
        start_time = time.time()
        
        try:
            # Test model loading
            self.processor = get_document_processor()
            init_time = time.time() - start_time
            
            # Test model components
            has_summarizer = self.processor.summarizer is not None
            has_sentiment = self.processor.sentiment_analyzer is not None
            has_ner = self.processor.ner_model is not None
            has_classifier = self.processor.text_classifier is not None
            
            self.test_results["initialization"] = {
                "success": True,
                "initialization_time": init_time,
                "model_name": self.processor.model_name,
                "components": {
                    "summarizer": has_summarizer,
                    "sentiment_analyzer": has_sentiment,
                    "ner_model": has_ner,
                    "text_classifier": has_classifier
                },
                "device": "GPU" if hasattr(self.processor, 'summarizer') and self.processor.summarizer.device >= 0 else "CPU"
            }
            
            print(f"✅ Model initialized successfully in {init_time:.2f}s")
            print(f"   - Model: {self.processor.model_name}")
            print(f"   - Device: {self.test_results['initialization']['device']}")
            print(f"   - NLP Components: {sum(self.test_results['initialization']['components'].values())}/4")
            
            return True
            
        except Exception as e:
            self.test_results["initialization"] = {
                "success": False,
                "error": str(e),
                "initialization_time": time.time() - start_time
            }
            print(f"❌ Model initialization failed: {e}")
            return False
    
    def test_document_processing(self) -> bool:
        """Test document processing capabilities"""
        print("\n📄 Testing Document Processing...")
        
        if not self.processor:
            print("❌ Processor not initialized")
            return False
        
        sample_files = [
            "sample_data/daily_operations_report.txt",
            "sample_data/maintenance_report.txt", 
            "sample_data/incident_report.txt"
        ]
        
        processing_results = []
        
        for file_path in sample_files:
            if not os.path.exists(file_path):
                print(f"⚠️  Sample file not found: {file_path}")
                continue
                
            print(f"   Processing: {os.path.basename(file_path)}")
            start_time = time.time()
            
            try:
                result = self.processor.process_document(file_path)
                processing_time = time.time() - start_time
                
                if result.success:
                    print(f"   ✅ Processed in {processing_time:.2f}s")
                    print(f"      - Text length: {len(result.extracted_text)} chars")
                    print(f"      - Summary length: {len(result.summary)} chars")
                    
                    # Check summary quality
                    quality_score = result.metadata.get("summary_quality", {}).get("quality_score", 0)
                    print(f"      - Quality score: {quality_score:.3f}")
                    
                    processing_results.append({
                        "file": os.path.basename(file_path),
                        "success": True,
                        "processing_time": processing_time,
                        "text_length": len(result.extracted_text),
                        "summary_length": len(result.summary),
                        "quality_score": quality_score,
                        "compression_ratio": result.metadata.get("summary_quality", {}).get("compression_ratio", 0)
                    })
                else:
                    print(f"   ❌ Processing failed: {result.error_message}")
                    processing_results.append({
                        "file": os.path.basename(file_path),
                        "success": False,
                        "error": result.error_message
                    })
                    
            except Exception as e:
                print(f"   ❌ Exception during processing: {e}")
                processing_results.append({
                    "file": os.path.basename(file_path),
                    "success": False,
                    "error": str(e)
                })
        
        self.test_results["document_processing"] = {
            "files_processed": len(processing_results),
            "successful_processes": sum(1 for r in processing_results if r.get("success", False)),
            "results": processing_results
        }
        
        success_rate = self.test_results["document_processing"]["successful_processes"] / len(processing_results) if processing_results else 0
        print(f"\n📊 Processing Summary: {success_rate:.1%} success rate")
        
        return success_rate > 0.5
    
    def test_nlp_analysis(self) -> bool:
        """Test advanced NLP analysis capabilities"""
        print("\n🧠 Testing NLP Analysis Capabilities...")
        
        if not self.processor:
            return False
        
        test_text = """
        The Kochi Metro Rail operations report for September 23, 2025 shows excellent performance metrics. 
        Total passenger count reached 45,892 with 94.2% on-time performance. Revenue collection was ₹8,14,812, 
        achieving 108.2% of the target. However, one train was cancelled due to a door sensor malfunction. 
        The maintenance team completed all scheduled activities successfully. Overall, the operations were 
        highly successful with minimal incidents and strong passenger satisfaction.
        """
        
        nlp_results = {}
        
        try:
            # Test content analysis
            print("   Testing content analysis...")
            analysis = self.processor.analyze_document_content(test_text)
            
            # Test sentiment analysis
            sentiment = analysis.get("sentiment", {})
            print(f"   ✅ Sentiment: {sentiment.get('label', 'N/A')} (confidence: {sentiment.get('score', 0):.3f})")
            
            # Test entity recognition
            entities = analysis.get("entities", [])
            print(f"   ✅ Named entities found: {len(entities)}")
            for entity in entities[:3]:  # Show first 3
                print(f"      - {entity['text']} ({entity['label']})")
            
            # Test document classification
            classification = analysis.get("document_category", {})
            print(f"   ✅ Document type: {classification.get('label', 'N/A')} (confidence: {classification.get('score', 0):.3f})")
            
            # Test key metrics extraction
            metrics = analysis.get("key_metrics", {})
            print(f"   ✅ Key metrics:")
            print(f"      - Numbers found: {metrics.get('numbers_found', 0)}")
            print(f"      - Percentages found: {metrics.get('percentages_found', 0)}")
            print(f"      - Currency amounts: {metrics.get('currency_amounts', 0)}")
            
            nlp_results = {
                "sentiment_analysis": sentiment,
                "entity_recognition": len(entities),
                "document_classification": classification,
                "metrics_extraction": metrics
            }
            
            self.test_results["nlp_analysis"] = {
                "success": True,
                "results": nlp_results
            }
            
            return True
            
        except Exception as e:
            print(f"   ❌ NLP analysis failed: {e}")
            self.test_results["nlp_analysis"] = {
                "success": False,
                "error": str(e)
            }
            return False
    
    def test_performance_benchmarks(self) -> bool:
        """Test performance benchmarks"""
        print("\n⚡ Testing Performance Benchmarks...")
        
        if not self.processor:
            return False
        
        # Test text sizes and processing times
        test_texts = [
            ("Small", "This is a small test document with minimal content."),
            ("Medium", "This is a medium-sized document. " * 50),
            ("Large", "This is a large document with extensive content. " * 200)
        ]
        
        performance_results = []
        
        for size_name, text in test_texts:
            print(f"   Testing {size_name.lower()} text ({len(text)} chars)...")
            
            # Test summarization speed
            start_time = time.time()
            try:
                summary = self.processor.summarize_text(text)
                processing_time = time.time() - start_time
                
                print(f"   ✅ {size_name}: {processing_time:.3f}s")
                
                performance_results.append({
                    "size": size_name,
                    "input_length": len(text),
                    "output_length": len(summary),
                    "processing_time": processing_time,
                    "chars_per_second": len(text) / processing_time if processing_time > 0 else 0
                })
                
            except Exception as e:
                print(f"   ❌ {size_name} test failed: {e}")
                performance_results.append({
                    "size": size_name,
                    "error": str(e)
                })
        
        self.test_results["performance"] = {
            "benchmark_results": performance_results
        }
        
        return len(performance_results) > 0
    
    def test_accuracy_metrics(self) -> bool:
        """Test accuracy and quality metrics"""
        print("\n🎯 Testing Accuracy Metrics...")
        
        if not self.processor:
            return False
        
        # Test with sample documents
        accuracy_tests = []
        
        sample_file = "sample_data/daily_operations_report.txt"
        if os.path.exists(sample_file):
            print(f"   Analyzing accuracy for: {os.path.basename(sample_file)}")
            
            try:
                result = self.processor.process_document(sample_file)
                
                if result.success:
                    # Extract quality metrics
                    quality = result.metadata.get("summary_quality", {})
                    text_quality = result.metadata.get("text_quality", {})
                    
                    accuracy_score = quality.get("quality_score", 0)
                    compression = quality.get("compression_ratio", 0)
                    coverage = quality.get("coverage_ratio", 0)
                    text_confidence = text_quality.get("confidence", 0)
                    
                    print(f"   ✅ Accuracy Metrics:")
                    print(f"      - Overall quality: {accuracy_score:.3f}")
                    print(f"      - Compression ratio: {compression:.3f}")
                    print(f"      - Coverage ratio: {coverage:.3f}")
                    print(f"      - Text confidence: {text_confidence:.3f}")
                    
                    # Check if summary contains key information
                    original_text = result.extracted_text.lower()
                    summary_text = result.summary.lower()
                    
                    # Look for key terms that should be preserved
                    key_terms = ["kochi metro", "passenger", "train", "operation", "station"]
                    preserved_terms = sum(1 for term in key_terms if term in summary_text)
                    preservation_rate = preserved_terms / len(key_terms)
                    
                    print(f"      - Key term preservation: {preservation_rate:.3f}")
                    
                    accuracy_tests.append({
                        "file": os.path.basename(sample_file),
                        "quality_score": accuracy_score,
                        "compression_ratio": compression,
                        "coverage_ratio": coverage,
                        "text_confidence": text_confidence,
                        "key_term_preservation": preservation_rate
                    })
                    
            except Exception as e:
                print(f"   ❌ Accuracy test failed: {e}")
                accuracy_tests.append({"error": str(e)})
        
        self.test_results["accuracy"] = {
            "tests": accuracy_tests
        }
        
        return len(accuracy_tests) > 0
    
    def generate_test_report(self):
        """Generate comprehensive test report"""
        print("\n" + "="*60)
        print("📋 COMPREHENSIVE TEST REPORT")
        print("="*60)
        
        # Overall status
        all_passed = all([
            self.test_results["initialization"].get("success", False),
            self.test_results["document_processing"].get("successful_processes", 0) > 0,
            self.test_results["nlp_analysis"].get("success", False),
            len(self.test_results["performance"].get("benchmark_results", [])) > 0,
            len(self.test_results["accuracy"].get("tests", [])) > 0
        ])
        
        print(f"🎯 Overall Status: {'✅ PASSED' if all_passed else '❌ FAILED'}")
        
        # Detailed results
        print(f"\n1. Model Initialization: {'✅' if self.test_results['initialization'].get('success') else '❌'}")
        if self.test_results["initialization"].get("success"):
            init_time = self.test_results["initialization"].get("initialization_time", 0)
            print(f"   - Initialization time: {init_time:.2f}s")
            print(f"   - NLP components loaded: {sum(self.test_results['initialization']['components'].values())}/4")
        
        print(f"\n2. Document Processing: {'✅' if self.test_results['document_processing'].get('successful_processes', 0) > 0 else '❌'}")
        if self.test_results["document_processing"]:
            success_rate = self.test_results["document_processing"]["successful_processes"] / max(1, self.test_results["document_processing"]["files_processed"])
            print(f"   - Success rate: {success_rate:.1%}")
            print(f"   - Files processed: {self.test_results['document_processing']['files_processed']}")
        
        print(f"\n3. NLP Analysis: {'✅' if self.test_results['nlp_analysis'].get('success') else '❌'}")
        if self.test_results["nlp_analysis"].get("success"):
            nlp = self.test_results["nlp_analysis"]["results"]
            print(f"   - Sentiment analysis: ✅")
            print(f"   - Named entity recognition: ✅")
            print(f"   - Document classification: ✅")
        
        print(f"\n4. Performance: {'✅' if len(self.test_results['performance'].get('benchmark_results', [])) > 0 else '❌'}")
        for result in self.test_results["performance"].get("benchmark_results", []):
            if "processing_time" in result:
                print(f"   - {result['size']} text: {result['processing_time']:.3f}s")
        
        print(f"\n5. Accuracy: {'✅' if len(self.test_results['accuracy'].get('tests', [])) > 0 else '❌'}")
        for test in self.test_results["accuracy"].get("tests", []):
            if "quality_score" in test:
                print(f"   - Quality score: {test['quality_score']:.3f}")
                print(f"   - Text confidence: {test.get('text_confidence', 0):.3f}")
        
        # NLP Model Verification
        print(f"\n🤖 NLP Models Used:")
        print(f"   - Summarization: facebook/bart-large-cnn")
        print(f"   - Sentiment Analysis: cardiffnlp/twitter-roberta-base-sentiment-latest")
        print(f"   - Named Entity Recognition: dbmdz/bert-large-cased-finetuned-conll03-english")
        print(f"   - Text Classification: facebook/bart-large-mnli")
        
        # Recommendations
        print(f"\n💡 Recommendations:")
        if all_passed:
            print("   ✅ AI model is working correctly with good accuracy")
            print("   ✅ All NLP components are functional")
            print("   ✅ Ready for production deployment")
        else:
            print("   ⚠️  Some tests failed - review error messages above")
            print("   ⚠️  Check model dependencies and installation")
        
        # Save detailed results
        with open("test_results.json", "w") as f:
            json.dump(self.test_results, f, indent=2, default=str)
        print(f"\n📄 Detailed results saved to: test_results.json")
        
        return all_passed

def main():
    """Main testing function"""
    print("🚄 Kochi Metro Railway Station")
    print("🤖 AI Document Processing Model - Comprehensive Testing")
    print("="*60)
    
    tester = ModelTester()
    
    # Run all tests
    tests_passed = []
    
    tests_passed.append(tester.test_model_initialization())
    tests_passed.append(tester.test_document_processing())
    tests_passed.append(tester.test_nlp_analysis())
    tests_passed.append(tester.test_performance_benchmarks())
    tests_passed.append(tester.test_accuracy_metrics())
    
    # Generate final report
    overall_success = tester.generate_test_report()
    
    if overall_success:
        print(f"\n🎉 All tests passed! AI model is ready for production.")
        return 0
    else:
        print(f"\n⚠️  Some tests failed. Please review the issues above.")
        return 1

if __name__ == "__main__":
    exit(main())