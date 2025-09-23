"""
Test suite for the Document Processing AI Model
"""

import os
import sys
import unittest
import tempfile
import json
from pathlib import Path

# Add src directory to path
src_dir = Path(__file__).parent.parent / "src"
sys.path.insert(0, str(src_dir))

from models.document_processor import DocumentProcessor, DocumentType, ProcessingResult
from scripts.document_utils import DocumentUtils, ProcessingCache

class TestDocumentProcessor(unittest.TestCase):
    """Test cases for DocumentProcessor class"""
    
    @classmethod
    def setUpClass(cls):
        """Set up test class"""
        print("Initializing AI model for testing...")
        cls.processor = DocumentProcessor()
        cls.temp_dir = tempfile.mkdtemp()
    
    def test_document_type_detection(self):
        """Test document type detection"""
        test_cases = [
            ("document.pdf", DocumentType.PDF),
            ("document.docx", DocumentType.DOCX),
            ("document.doc", DocumentType.DOCX),
            ("document.txt", DocumentType.TXT),
            ("image.png", DocumentType.IMAGE),
            ("image.jpg", DocumentType.IMAGE),
            ("unknown.xyz", DocumentType.UNKNOWN)
        ]
        
        for filename, expected_type in test_cases:
            file_path = os.path.join(self.temp_dir, filename)
            # Create empty file
            with open(file_path, 'w') as f:
                f.write("")
            
            detected_type = self.processor.detect_document_type(file_path)
            self.assertEqual(detected_type, expected_type, 
                           f"Failed for {filename}: expected {expected_type}, got {detected_type}")
    
    def test_text_chunking(self):
        """Test text chunking functionality"""
        # Test with short text
        short_text = "This is a short text that should not be chunked."
        chunks = self.processor.chunk_text(short_text)
        self.assertEqual(len(chunks), 1)
        
        # Test with very long text
        long_text = "This is a sentence. " * 1000  # Create long text
        chunks = self.processor.chunk_text(long_text)
        self.assertGreater(len(chunks), 1)
    
    def test_text_summarization(self):
        """Test text summarization"""
        test_text = """
        The Kochi Metro Rail Limited (KMRL) is a joint venture between the Government of Kerala 
        and the Government of India. The metro system serves the cities of Kochi and its suburbs. 
        The system has been operational since 2017 and has significantly improved public transportation 
        in the region. The metro connects important areas like Aluva, Ernakulam, and the airport. 
        It has helped reduce traffic congestion and provides a reliable mode of transport for daily commuters.
        The metro system uses modern technology and follows international safety standards.
        """
        
        summary = self.processor.summarize_text(test_text.strip())
        
        # Check that summary is generated and is shorter than original
        self.assertIsInstance(summary, str)
        self.assertGreater(len(summary), 0)
        self.assertLess(len(summary), len(test_text))
        print(f"Original length: {len(test_text)}")
        print(f"Summary length: {len(summary)}")
        print(f"Summary: {summary}")
    
    def test_txt_file_processing(self):
        """Test processing of TXT files"""
        # Create a test TXT file
        test_content = """
        Kochi Metro Railway Station Document Processing System
        
        This is a test document containing information about railway operations.
        The system processes various types of documents including schedules,
        maintenance reports, passenger information, and operational guidelines.
        
        Key features:
        - Automatic text extraction
        - AI-powered summarization
        - Support for multiple document formats
        - Real-time processing capabilities
        """
        
        txt_file = os.path.join(self.temp_dir, "test_document.txt")
        with open(txt_file, 'w', encoding='utf-8') as f:
            f.write(test_content)
        
        # Process the document
        result = self.processor.process_document(txt_file)
        
        # Validate results
        self.assertTrue(result.success)
        self.assertEqual(result.document_type, DocumentType.TXT)
        self.assertGreater(len(result.extracted_text), 0)
        self.assertGreater(len(result.summary), 0)
        self.assertIn("metadata", result.metadata)
        
        print(f"Extracted text length: {len(result.extracted_text)}")
        print(f"Summary: {result.summary}")

class TestDocumentUtils(unittest.TestCase):
    """Test cases for DocumentUtils class"""
    
    def setUp(self):
        """Set up test case"""
        self.temp_dir = tempfile.mkdtemp()
    
    def test_text_quality_validation(self):
        """Test text quality validation"""
        # Test good quality text
        good_text = "This is a well-formatted document with proper sentences and structure."
        quality = DocumentUtils.validate_text_quality(good_text)
        self.assertTrue(quality['is_valid'])
        self.assertGreater(quality['confidence'], 0.5)
        
        # Test poor quality text
        poor_text = "###$$$%%%^^^&&&***"
        quality = DocumentUtils.validate_text_quality(poor_text)
        self.assertFalse(quality['is_valid'])
        self.assertLess(quality['confidence'], 0.5)
        
        # Test empty text
        empty_quality = DocumentUtils.validate_text_quality("")
        self.assertFalse(empty_quality['is_valid'])
    
    def test_text_cleaning(self):
        """Test text cleaning functionality"""
        dirty_text = "This    has   excessive   spaces\n\n\n\nand   newlines."
        cleaned = DocumentUtils.clean_extracted_text(dirty_text)
        
        # Should have single spaces and reasonable newlines
        self.assertNotIn("   ", cleaned)  # No triple spaces
        self.assertNotIn("\n\n\n", cleaned)  # No triple newlines
    
    def test_reading_time_estimation(self):
        """Test reading time estimation"""
        test_text = "This is a test document. " * 100  # About 400 words
        reading_time = DocumentUtils.estimate_reading_time(test_text)
        
        self.assertGreater(reading_time['words'], 0)
        self.assertGreater(reading_time['total_seconds'], 0)
        print(f"Estimated reading time: {reading_time}")

class TestProcessingCache(unittest.TestCase):
    """Test cases for ProcessingCache class"""
    
    def setUp(self):
        """Set up test case"""
        self.cache = ProcessingCache(max_size=3, ttl_hours=1)
    
    def test_cache_operations(self):
        """Test basic cache operations"""
        # Test set and get
        test_data = {"result": "test_summary", "success": True}
        self.cache.set("test_key", test_data)
        
        retrieved = self.cache.get("test_key")
        self.assertEqual(retrieved, test_data)
        
        # Test non-existent key
        self.assertIsNone(self.cache.get("non_existent"))
    
    def test_cache_size_limit(self):
        """Test cache size limit"""
        # Add more items than max_size
        for i in range(5):
            self.cache.set(f"key_{i}", {"data": i})
        
        # Should only have 3 items (max_size)
        stats = self.cache.get_stats()
        self.assertEqual(stats['total_entries'], 3)

def create_sample_test_files():
    """Create sample files for manual testing"""
    test_dir = Path(__file__).parent / "test_files"
    test_dir.mkdir(exist_ok=True)
    
    # Create sample TXT file
    txt_content = """
    Kochi Metro Railway Station - Daily Operations Report
    
    Date: 2024-01-15
    
    Passenger Statistics:
    - Morning peak (7-10 AM): 15,234 passengers
    - Evening peak (5-8 PM): 18,567 passengers
    - Total daily passengers: 45,892
    
    Operational Notes:
    - All trains running on schedule
    - Minor delay in Line 1 due to signal maintenance
    - New safety protocols implemented successfully
    
    Maintenance Activities:
    - Platform cleaning completed
    - Escalator maintenance scheduled for tomorrow
    - Air conditioning systems checked and serviced
    
    Revenue Collection:
    - Ticket sales: ₹2,34,567
    - Smart card recharges: ₹1,45,890
    - Total revenue: ₹3,80,457
    """
    
    with open(test_dir / "sample_report.txt", 'w', encoding='utf-8') as f:
        f.write(txt_content)
    
    print(f"Sample test files created in: {test_dir}")
    return test_dir

if __name__ == "__main__":
    print("Document Processing AI Model - Test Suite")
    print("=" * 50)
    
    # Create sample test files
    test_files_dir = create_sample_test_files()
    print(f"Sample test files available in: {test_files_dir}")
    
    # Run tests
    unittest.main(verbosity=2)