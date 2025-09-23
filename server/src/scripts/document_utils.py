"""
Document Processing Utilities
Helper functions and utilities for document processing operations
"""

import os
import logging
import hashlib
from typing import List, Dict, Any, Optional
from datetime import datetime, timedelta
import json

logger = logging.getLogger(__name__)

class DocumentUtils:
    """Utility class for document processing operations"""
    
    @staticmethod
    def generate_file_hash(file_path: str) -> str:
        """
        Generate SHA256 hash of a file for deduplication
        
        Args:
            file_path: Path to the file
            
        Returns:
            SHA256 hash string
        """
        hash_sha256 = hashlib.sha256()
        try:
            with open(file_path, "rb") as f:
                for chunk in iter(lambda: f.read(4096), b""):
                    hash_sha256.update(chunk)
            return hash_sha256.hexdigest()
        except Exception as e:
            logger.error(f"Failed to generate file hash: {str(e)}")
            return ""
    
    @staticmethod
    def validate_text_quality(text: str) -> Dict[str, Any]:
        """
        Validate the quality of extracted text
        
        Args:
            text: Extracted text to validate
            
        Returns:
            Dictionary with quality metrics
        """
        if not text:
            return {
                "is_valid": False,
                "confidence": 0.0,
                "issues": ["No text extracted"]
            }
        
        # Basic quality checks
        total_chars = len(text)
        alphanumeric_chars = sum(c.isalnum() for c in text)
        space_chars = sum(c.isspace() for c in text)
        
        # Calculate ratios
        alphanumeric_ratio = alphanumeric_chars / total_chars if total_chars > 0 else 0
        space_ratio = space_chars / total_chars if total_chars > 0 else 0
        
        issues = []
        confidence = 1.0
        
        # Check for minimum length
        if total_chars < 50:
            issues.append("Text too short")
            confidence -= 0.3
        
        # Check alphanumeric ratio (should be reasonable for meaningful text)
        if alphanumeric_ratio < 0.6:
            issues.append("Low alphanumeric content")
            confidence -= 0.2
        
        # Check space ratio (too many or too few spaces might indicate OCR issues)
        if space_ratio < 0.1 or space_ratio > 0.4:
            issues.append("Unusual spacing pattern")
            confidence -= 0.1
        
        # Check for excessive special characters
        special_chars = total_chars - alphanumeric_chars - space_chars
        special_ratio = special_chars / total_chars if total_chars > 0 else 0
        
        if special_ratio > 0.3:
            issues.append("High special character content")
            confidence -= 0.2
        
        confidence = max(0.0, confidence)
        
        return {
            "is_valid": confidence >= 0.5,
            "confidence": confidence,
            "metrics": {
                "total_characters": total_chars,
                "alphanumeric_ratio": alphanumeric_ratio,
                "space_ratio": space_ratio,
                "special_ratio": special_ratio
            },
            "issues": issues
        }
    
    @staticmethod
    def clean_extracted_text(text: str) -> str:
        """
        Clean and normalize extracted text
        
        Args:
            text: Raw extracted text
            
        Returns:
            Cleaned text
        """
        if not text:
            return ""
        
        # Remove excessive whitespace
        import re
        
        # Replace multiple spaces with single space
        text = re.sub(r'\s+', ' ', text)
        
        # Remove excessive newlines
        text = re.sub(r'\n\s*\n\s*\n+', '\n\n', text)
        
        # Remove leading/trailing whitespace
        text = text.strip()
        
        # Remove non-printable characters except common whitespace
        printable_chars = []
        for char in text:
            if char.isprintable() or char in ['\n', '\t']:
                printable_chars.append(char)
        
        return ''.join(printable_chars)
    
    @staticmethod
    def estimate_reading_time(text: str, words_per_minute: int = 200) -> Dict[str, Any]:
        """
        Estimate reading time for the text
        
        Args:
            text: Text to analyze
            words_per_minute: Average reading speed
            
        Returns:
            Reading time estimation
        """
        if not text:
            return {"words": 0, "minutes": 0, "seconds": 0}
        
        # Count words (simple whitespace-based counting)
        words = len(text.split())
        
        # Calculate reading time
        minutes = words / words_per_minute
        total_seconds = minutes * 60
        
        return {
            "words": words,
            "minutes": int(minutes),
            "seconds": int(total_seconds % 60),
            "total_seconds": int(total_seconds)
        }
    
    @staticmethod
    def extract_document_metadata(file_path: str) -> Dict[str, Any]:
        """
        Extract basic metadata from document file
        
        Args:
            file_path: Path to the document
            
        Returns:
            Dictionary with metadata
        """
        try:
            stat = os.stat(file_path)
            
            return {
                "filename": os.path.basename(file_path),
                "file_size_bytes": stat.st_size,
                "file_size_mb": round(stat.st_size / (1024 * 1024), 2),
                "created_time": datetime.fromtimestamp(stat.st_ctime).isoformat(),
                "modified_time": datetime.fromtimestamp(stat.st_mtime).isoformat(),
                "file_extension": os.path.splitext(file_path)[1].lower(),
                "file_hash": DocumentUtils.generate_file_hash(file_path)
            }
            
        except Exception as e:
            logger.error(f"Failed to extract metadata: {str(e)}")
            return {}

class ProcessingCache:
    """Simple in-memory cache for processed documents"""
    
    def __init__(self, max_size: int = 100, ttl_hours: int = 24):
        self.cache = {}
        self.max_size = max_size
        self.ttl = timedelta(hours=ttl_hours)
    
    def _cleanup_expired(self):
        """Remove expired entries from cache"""
        current_time = datetime.utcnow()
        expired_keys = [
            key for key, value in self.cache.items()
            if current_time - value['timestamp'] > self.ttl
        ]
        
        for key in expired_keys:
            del self.cache[key]
    
    def get(self, key: str) -> Optional[Dict[str, Any]]:
        """Get cached result by key"""
        self._cleanup_expired()
        
        if key in self.cache:
            entry = self.cache[key]
            # Update access time
            entry['last_accessed'] = datetime.utcnow()
            return entry['data']
        
        return None
    
    def set(self, key: str, data: Dict[str, Any]):
        """Cache processing result"""
        self._cleanup_expired()
        
        # If cache is full, remove oldest entry
        if len(self.cache) >= self.max_size:
            oldest_key = min(
                self.cache.keys(),
                key=lambda k: self.cache[k]['last_accessed']
            )
            del self.cache[oldest_key]
        
        self.cache[key] = {
            'data': data,
            'timestamp': datetime.utcnow(),
            'last_accessed': datetime.utcnow()
        }
    
    def clear(self):
        """Clear all cached entries"""
        self.cache.clear()
    
    def get_stats(self) -> Dict[str, Any]:
        """Get cache statistics"""
        self._cleanup_expired()
        
        return {
            "total_entries": len(self.cache),
            "max_size": self.max_size,
            "ttl_hours": self.ttl.total_seconds() / 3600,
            "oldest_entry": min(
                [entry['timestamp'] for entry in self.cache.values()],
                default=None
            )
        }

# Global cache instance
processing_cache = ProcessingCache()

def get_processing_cache() -> ProcessingCache:
    """Get global processing cache instance"""
    return processing_cache