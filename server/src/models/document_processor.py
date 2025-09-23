"""
Enhanced Document Processing AI Model for Kochi Metro Railway Station
Advanced summarization with business intelligence and key content extraction
"""

import os
import io
import logging
import re
from typing import Dict, List, Optional, Any, Tuple
from dataclasses import dataclass
from enum import Enum

# Document processing libraries
import PyPDF2
import docx
from PIL import Image
import pytesseract
import cv2
import numpy as np

# AI/ML libraries for advanced summarization
from transformers import pipeline, AutoTokenizer, AutoModelForSeq2SeqLM
import torch

# Configuration
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

def convert_to_serializable(obj):
    """Convert numpy/torch data types to JSON serializable Python types"""
    if isinstance(obj, dict):
        return {key: convert_to_serializable(value) for key, value in obj.items()}
    elif isinstance(obj, list):
        return [convert_to_serializable(item) for item in obj]
    elif isinstance(obj, (np.floating, np.float32, np.float64)):
        return float(obj)
    elif isinstance(obj, (np.integer, np.int32, np.int64)):
        return int(obj)
    elif isinstance(obj, np.ndarray):
        return obj.tolist()
    elif hasattr(obj, 'item'):  # For torch tensors
        return obj.item()
    else:
        return obj

class DocumentType(Enum):
    PDF = "pdf"
    DOCX = "docx"
    IMAGE = "image"
    TXT = "txt"
    UNKNOWN = "unknown"

class BusinessContentExtractor:
    """Advanced content extraction for business-critical information"""
    
    def __init__(self):
        # Define patterns for key business elements
        self.patterns = {
            'deadlines': [
                r'deadline[:\s]*([^\n]*)',
                r'due date[:\s]*([^\n]*)',
                r'expires?[:\s]*([^\n]*)',
                r'by\s+(\d{1,2}[/-]\d{1,2}[/-]\d{2,4})',
                r'before\s+(\d{1,2}[/-]\d{1,2}[/-]\d{2,4})',
                r'until\s+([^\n]*)',
            ],
            'costs': [
                r'₹\s*([0-9,]+(?:\.\d{2})?)',
                r'cost[:\s]*₹\s*([0-9,]+)',
                r'amount[:\s]*₹\s*([0-9,]+)',
                r'budget[:\s]*₹\s*([0-9,]+)',
                r'revenue[:\s]*₹\s*([0-9,]+)',
                r'expenditure[:\s]*₹\s*([0-9,]+)',
                r'loss[:\s]*₹\s*([0-9,]+)',
                r'profit[:\s]*₹\s*([0-9,]+)',
            ],
            'recommendations': [
                r'recommend(?:s|ed|ation)?[:\s]*([^\n]*)',
                r'suggest(?:s|ed|ion)?[:\s]*([^\n]*)',
                r'should[:\s]*([^\n]*)',
                r'must[:\s]*([^\n]*)',
                r'action(?:s)?\s+required?[:\s]*([^\n]*)',
                r'next steps?[:\s]*([^\n]*)',
            ],
            'notices': [
                r'notice[:\s]*([^\n]*)',
                r'alert[:\s]*([^\n]*)',
                r'warning[:\s]*([^\n]*)',
                r'attention[:\s]*([^\n]*)',
                r'important[:\s]*([^\n]*)',
                r'urgent[:\s]*([^\n]*)',
            ],
            'operations': [
                r'operation(?:s|al)?[:\s]*([^\n]*)',
                r'service[:\s]*([^\n]*)',
                r'maintenance[:\s]*([^\n]*)',
                r'performance[:\s]*([^\n]*)',
                r'efficiency[:\s]*([^\n]*)',
                r'status[:\s]*([^\n]*)',
            ],
            'issues': [
                r'issue(?:s)?[:\s]*([^\n]*)',
                r'problem(?:s)?[:\s]*([^\n]*)',
                r'concern(?:s)?[:\s]*([^\n]*)',
                r'failure(?:s)?[:\s]*([^\n]*)',
                r'error(?:s)?[:\s]*([^\n]*)',
                r'incident(?:s)?[:\s]*([^\n]*)',
            ],
            'resolutions': [
                r'resolved?[:\s]*([^\n]*)',
                r'fixed[:\s]*([^\n]*)',
                r'solution[:\s]*([^\n]*)',
                r'corrected[:\s]*([^\n]*)',
                r'completed[:\s]*([^\n]*)',
                r'implemented[:\s]*([^\n]*)',
            ],
            'metrics': [
                r'(\d+(?:\.\d+)?)\s*%',
                r'(\d+(?:,\d{3})*)\s+passengers?',
                r'(\d+(?:\.\d+)?)\s+minutes?',
                r'(\d+(?:\.\d+)?)\s+hours?',
                r'(\d+(?:\.\d+)?)\s+km',
                r'(\d+(?:\.\d+)?)\s+trains?',
            ]
        }
    
    def extract_key_elements(self, text: str) -> Dict[str, List[str]]:
        """Extract key business elements from text"""
        extracted = {}
        text_lower = text.lower()
        
        for category, patterns in self.patterns.items():
            extracted[category] = []
            for pattern in patterns:
                matches = re.findall(pattern, text_lower, re.IGNORECASE | re.MULTILINE)
                for match in matches:
                    if isinstance(match, tuple):
                        match = match[0] if match else ""
                    if match and match.strip():
                        extracted[category].append(match.strip())
        
        # Remove duplicates and empty entries
        for category in extracted:
            extracted[category] = list(set([item for item in extracted[category] if item]))
        
        return extracted
    
    def extract_business_content(self, text: str) -> Dict[str, List[str]]:
        """
        Extract comprehensive business content from text
        
        Args:
            text: Text to analyze
            
        Returns:
            Dictionary with categorized business content
        """
        return self.extract_key_elements(text)

@dataclass
class ProcessingResult:
    """Data class for processing results"""
    success: bool
    extracted_text: str
    summary: str
    document_type: DocumentType
    metadata: Dict[str, Any]
    error_message: Optional[str] = None

class DocumentProcessor:
    """Advanced AI model class for document processing and high-quality summarization"""
    
    def __init__(self, model_name: str = "facebook/bart-large-cnn"):
        """
        Initialize the enhanced document processor with business intelligence capabilities
        
        Args:
            model_name: HuggingFace model name for summarization
        """
        self.model_name = model_name
        self.summarizer = None
        self.tokenizer = None
        self.max_chunk_length = 1024  # Maximum tokens per chunk
        self.max_summary_length = 300  # Increased for comprehensive summaries
        self.min_summary_length = 100   # Higher minimum for quality
        
        # Advanced content analysis
        self.business_extractor = BusinessContentExtractor()
        
        # Additional NLP models for enhanced processing
        self.sentiment_analyzer = None
        self.ner_model = None  # Named Entity Recognition
        self.classifier = None  # Document classification
        
        # Model performance tracking
        self.processing_stats = {
            "documents_processed": 0,
            "avg_processing_time": 0.0,
            "avg_quality_score": 0.0,
            "accuracy_scores": [],
            "error_count": 0
        }
        
        # Initialize AI models with enhanced configuration
        self._initialize_ai_model()
    
    def _initialize_ai_model(self):
        """Initialize the AI summarization model and additional NLP models"""
        try:
            logger.info(f"Loading AI model: {self.model_name}")
            
            # Check if CUDA is available
            device = 0 if torch.cuda.is_available() else -1
            device_name = 'GPU' if device == 0 else 'CPU'
            logger.info(f"Using device: {device_name}")
            
            # Load summarization pipeline with proper text output
            self.summarizer = pipeline(
                "summarization",
                model=self.model_name,
                tokenizer=self.model_name,
                device=device,
                framework="pt",
                return_tensors=False,  # Return text, not tensors
                device_map=None,  # Disable auto device mapping
                torch_dtype=torch.float32  # Use float32 instead of auto
            )
            
            # Load tokenizer separately for text chunking
            self.tokenizer = AutoTokenizer.from_pretrained(self.model_name)
            
            # Initialize additional NLP models for enhanced processing
            logger.info("Loading additional NLP models...")
            
            # Sentiment Analysis
            self.sentiment_analyzer = pipeline(
                "sentiment-analysis",
                model="cardiffnlp/twitter-roberta-base-sentiment-latest",
                device=device,
                device_map=None,
                torch_dtype=torch.float32
            )
            
            # Named Entity Recognition
            self.ner_model = pipeline(
                "ner",
                model="dbmdz/bert-large-cased-finetuned-conll03-english",
                aggregation_strategy="simple",
                device=device,
                device_map=None,
                torch_dtype=torch.float32
            )
            
            # Text Classification for document type detection
            self.text_classifier = pipeline(
                "zero-shot-classification",
                model="facebook/bart-large-mnli",
                device=device,
                device_map=None,
                torch_dtype=torch.float32
            )
            
            logger.info("All AI models loaded successfully")
            
        except Exception as e:
            logger.error(f"Failed to load AI model: {str(e)}")
            raise Exception(f"AI model initialization failed: {str(e)}")
    
    def detect_document_type(self, file_path: str) -> DocumentType:
        """
        Detect document type based on file extension
        
        Args:
            file_path: Path to the document file
            
        Returns:
            DocumentType enum value
        """
        if not os.path.exists(file_path):
            return DocumentType.UNKNOWN
        
        extension = os.path.splitext(file_path)[1].lower()
        
        type_mapping = {
            '.pdf': DocumentType.PDF,
            '.docx': DocumentType.DOCX,
            '.doc': DocumentType.DOCX,
            '.txt': DocumentType.TXT,
            '.png': DocumentType.IMAGE,
            '.jpg': DocumentType.IMAGE,
            '.jpeg': DocumentType.IMAGE,
            '.tiff': DocumentType.IMAGE,
            '.bmp': DocumentType.IMAGE
        }
        
        return type_mapping.get(extension, DocumentType.UNKNOWN)
    
    def extract_text_from_pdf(self, file_path: str) -> str:
        """Extract text from PDF documents"""
        try:
            with open(file_path, 'rb') as file:
                reader = PyPDF2.PdfReader(file)
                text = ""
                
                for page_num in range(len(reader.pages)):
                    page = reader.pages[page_num]
                    text += page.extract_text() + "\n"
                
                return text.strip()
                
        except Exception as e:
            logger.error(f"PDF text extraction failed: {str(e)}")
            raise Exception(f"Failed to extract text from PDF: {str(e)}")
    
    def extract_text_from_docx(self, file_path: str) -> str:
        """Extract text from DOCX documents"""
        try:
            doc = docx.Document(file_path)
            text = []
            
            for paragraph in doc.paragraphs:
                text.append(paragraph.text)
            
            return "\n".join(text).strip()
            
        except Exception as e:
            logger.error(f"DOCX text extraction failed: {str(e)}")
            raise Exception(f"Failed to extract text from DOCX: {str(e)}")
    
    def extract_text_from_image(self, file_path: str) -> str:
        """Extract text from images using OCR"""
        try:
            # Load and preprocess image
            image = cv2.imread(file_path)
            
            # Convert to grayscale
            gray = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)
            
            # Apply noise reduction and enhance contrast
            gray = cv2.medianBlur(gray, 3)
            gray = cv2.adaptiveThreshold(
                gray, 255, cv2.ADAPTIVE_THRESH_GAUSSIAN_C, cv2.THRESH_BINARY, 11, 2
            )
            
            # Use Tesseract OCR to extract text
            text = pytesseract.image_to_string(gray, lang='eng')
            
            return text.strip()
            
        except Exception as e:
            logger.error(f"Image text extraction failed: {str(e)}")
            raise Exception(f"Failed to extract text from image: {str(e)}")
    
    def extract_text_from_txt(self, file_path: str) -> str:
        """Extract text from plain text files"""
        try:
            with open(file_path, 'r', encoding='utf-8') as file:
                return file.read().strip()
                
        except Exception as e:
            logger.error(f"TXT text extraction failed: {str(e)}")
            raise Exception(f"Failed to extract text from TXT: {str(e)}")
    
    def extract_text(self, file_path: str, document_type: DocumentType) -> str:
        """
        Extract text from document based on its type
        
        Args:
            file_path: Path to the document
            document_type: Type of document
            
        Returns:
            Extracted text string
        """
        extraction_methods = {
            DocumentType.PDF: self.extract_text_from_pdf,
            DocumentType.DOCX: self.extract_text_from_docx,
            DocumentType.IMAGE: self.extract_text_from_image,
            DocumentType.TXT: self.extract_text_from_txt
        }
        
        if document_type not in extraction_methods:
            raise Exception(f"Unsupported document type: {document_type}")
        
        return extraction_methods[document_type](file_path)
    
    def chunk_text(self, text: str) -> List[str]:
        """
        Split text into chunks that fit within model's token limit
        
        Args:
            text: Input text to chunk
            
        Returns:
            List of text chunks
        """
        if not self.tokenizer:
            raise Exception("Tokenizer not initialized")
        
        # Tokenize the text
        tokens = self.tokenizer.encode(text, add_special_tokens=False)
        
        # Split into chunks
        chunks = []
        for i in range(0, len(tokens), self.max_chunk_length):
            chunk_tokens = tokens[i:i + self.max_chunk_length]
            chunk_text = self.tokenizer.decode(chunk_tokens, skip_special_tokens=True)
            chunks.append(chunk_text)
        
        return chunks
    
    def analyze_document_content(self, text: str) -> Dict[str, Any]:
        """
        Perform advanced NLP analysis on document content
        
        Args:
            text: Input text to analyze
            
        Returns:
            Dictionary with analysis results
        """
        analysis_results = {}
        
        try:
            # Sentiment Analysis
            if self.sentiment_analyzer and len(text) > 0:
                sentiment = self.sentiment_analyzer(text[:512])  # Limit text length
                analysis_results["sentiment"] = {
                    "label": sentiment[0]["label"],
                    "score": float(sentiment[0]["score"])  # Convert to Python float
                }
            
            # Named Entity Recognition
            if self.ner_model and len(text) > 0:
                entities = self.ner_model(text[:512])
                analysis_results["entities"] = [
                    {
                        "text": entity["word"],
                        "label": entity["entity_group"],
                        "confidence": float(entity["score"])  # Convert to Python float
                    }
                    for entity in entities if float(entity["score"]) > 0.7
                ]
            
            # Document Classification
            if self.text_classifier and len(text) > 0:
                candidate_labels = [
                    "operations report", "maintenance report", "incident report",
                    "passenger feedback", "safety report", "financial report",
                    "technical documentation", "administrative document"
                ]
                classification = self.text_classifier(text[:512], candidate_labels)
                analysis_results["document_category"] = {
                    "label": classification["labels"][0],
                    "score": float(classification["scores"][0])  # Convert to Python float
                }
            
            # Extract key metrics and numbers
            import re
            numbers = re.findall(r'\d+(?:,\d+)*(?:\.\d+)?', text)
            percentages = re.findall(r'\d+(?:\.\d+)?%', text)
            currencies = re.findall(r'[₹$€£¥]\s*\d+(?:,\d+)*(?:\.\d+)?', text)
            
            analysis_results["key_metrics"] = {
                "numbers_found": len(numbers),
                "percentages_found": len(percentages),
                "currency_amounts": len(currencies),
                "sample_numbers": numbers[:5],  # First 5 numbers
                "sample_percentages": percentages[:5],
                "sample_currencies": currencies[:3]
            }
            
        except Exception as e:
            logger.error(f"Content analysis failed: {str(e)}")
            analysis_results["error"] = str(e)
        
        return analysis_results

    def calculate_summary_quality(self, original_text: str, summary: str) -> Dict[str, float]:
        """
        Calculate quality metrics for the generated summary
        
        Args:
            original_text: Original document text
            summary: Generated summary
            
        Returns:
            Dictionary with quality metrics
        """
        try:
            # Basic metrics
            compression_ratio = len(summary) / len(original_text) if len(original_text) > 0 else 0
            
            # Word overlap metrics
            original_words = set(original_text.lower().split())
            summary_words = set(summary.lower().split())
            
            # Calculate coverage (how many important words from original are in summary)
            common_words = original_words.intersection(summary_words)
            coverage_ratio = len(common_words) / len(original_words) if len(original_words) > 0 else 0
            
            # Simple readability score (based on sentence and word length)
            sentences = summary.split('.')
            avg_sentence_length = sum(len(s.split()) for s in sentences) / len(sentences) if len(sentences) > 0 else 0
            
            # Quality score calculation
            quality_score = (
                min(compression_ratio * 10, 1.0) * 0.3 +  # Prefer 10% compression
                coverage_ratio * 0.4 +  # Word coverage
                min(avg_sentence_length / 20, 1.0) * 0.3  # Reasonable sentence length
            )
            
            return {
                "compression_ratio": compression_ratio,
                "coverage_ratio": coverage_ratio,
                "avg_sentence_length": avg_sentence_length,
                "quality_score": quality_score,
                "summary_length": len(summary),
                "original_length": len(original_text)
            }
            
        except Exception as e:
            logger.error(f"Quality calculation failed: {str(e)}")
            return {"error": str(e), "quality_score": 0.0}
    def summarize_text(self, text: str) -> str:
        """
        Generate enhanced AI-powered summary with business intelligence integration
        
        Args:
            text: Text to summarize
            
        Returns:
            High-quality structured summary with business elements
        """
        if not self.summarizer:
            raise Exception("Summarizer not initialized")
        
        if not text or len(text.strip()) == 0:
            return "No content available for summarization."
        
        try:
            # Extract business-critical content first
            business_content = self.business_extractor.extract_business_content(text)
            
            # Create enhanced context for better summarization
            enhanced_prompt = self._create_enhanced_prompt(text, business_content)
            
            # Handle long texts by intelligent chunking
            chunks = self.chunk_text(enhanced_prompt)
            
            if len(chunks) == 1:
                # Single chunk - advanced summarization with business context
                summary = self._generate_enhanced_summary(enhanced_prompt, business_content)
            else:
                # Multiple chunks - hierarchical summarization
                summary = self._generate_hierarchical_summary(chunks, business_content)
            
            # Post-process and enhance summary
            final_summary = self._enhance_summary_quality(summary, business_content)
            
            # Update processing stats
            self.processing_stats["documents_processed"] += 1
            
            return final_summary.strip()
            
        except Exception as e:
            logger.error(f"Enhanced text summarization failed: {str(e)}")
            self.processing_stats["error_count"] += 1
            raise Exception(f"Failed to generate enhanced summary: {str(e)}")
    
    def _create_enhanced_prompt(self, text: str, business_content: dict) -> str:
        """Create enhanced prompt with business context"""
        prompt_parts = []
        
        # Add business context instructions
        if business_content['deadlines']:
            prompt_parts.append("IMPORTANT DEADLINES: " + "; ".join(business_content['deadlines']))
        
        if business_content['costs']:
            prompt_parts.append("FINANCIAL INFORMATION: " + "; ".join(business_content['costs']))
            
        if business_content['recommendations']:
            prompt_parts.append("KEY RECOMMENDATIONS: " + "; ".join(business_content['recommendations']))
            
        if business_content['notices']:
            prompt_parts.append("CRITICAL NOTICES: " + "; ".join(business_content['notices']))
        
        # Add directive for comprehensive summarization
        context_header = "DOCUMENT ANALYSIS PRIORITY: Include all critical business elements including deadlines, costs, recommendations, operational updates, resolved issues, and important notices in the summary."
        
        if prompt_parts:
            enhanced_text = f"{context_header}\n\n" + "\n".join(prompt_parts) + f"\n\nFULL DOCUMENT CONTENT:\n{text}"
        else:
            enhanced_text = f"{context_header}\n\nFULL DOCUMENT CONTENT:\n{text}"
            
        return enhanced_text
    
    def _generate_enhanced_summary(self, text: str, business_content: dict) -> str:
        """Generate high-quality summary with advanced parameters"""
        try:
            result = self.summarizer(
                text,
                max_length=self.max_summary_length,
                min_length=self.min_summary_length,
                do_sample=False,  # Disable sampling for stability
                num_beams=4,  # Stable beam search
                length_penalty=1.5,  # Balanced length preference
                early_stopping=True,
                repetition_penalty=1.1  # Mild repetition reduction
            )
            return self._extract_summary_text(result)
        except Exception as e:
            logger.error(f"Enhanced summary generation failed: {str(e)}")
            # Fallback to basic summarization
            result = self.summarizer(
                text,
                max_length=min(self.max_summary_length, 150),
                min_length=min(self.min_summary_length, 50),
                do_sample=False,
                early_stopping=True
            )
            return self._extract_summary_text(result)
    
    def _generate_hierarchical_summary(self, chunks: list, business_content: dict) -> str:
        """Generate summary using hierarchical approach for long documents"""
        chunk_summaries = []
        
        for i, chunk in enumerate(chunks):
            logger.info(f"Processing enhanced chunk {i+1}/{len(chunks)}")
            try:
                # Ensure chunk is not too short or too long
                chunk_words = chunk.split()
                if len(chunk_words) < 10:
                    logger.warning(f"Chunk {i+1} too short ({len(chunk_words)} words), skipping")
                    chunk_summaries.append(chunk[:200] + "..." if len(chunk) > 200 else chunk)
                    continue
                
                # Limit chunk size to prevent tokenization issues
                if len(chunk_words) > 800:
                    chunk = " ".join(chunk_words[:800])
                
                chunk_result = self.summarizer(
                    chunk,
                    max_length=min(120, len(chunk_words) // 3),
                    min_length=min(30, len(chunk_words) // 8),
                    do_sample=False,  # Stable processing
                    num_beams=2,  # Reduced beams for stability
                    length_penalty=1.0,
                    early_stopping=True
                )
                chunk_summary = self._extract_summary_text(chunk_result)
                chunk_summaries.append(chunk_summary)
            except Exception as chunk_error:
                logger.warning(f"Failed to process chunk {i+1}: {str(chunk_error)}")
                # Use truncated original chunk as fallback
                chunk_summaries.append(chunk[:300] + "..." if len(chunk) > 300 else chunk)
        
        # Combine and create final enhanced summary
        combined_text = " ".join(chunk_summaries)
        
        # Add business context to combined summary
        if any(business_content.values()):
            business_summary = self._create_business_summary_context(business_content)
            combined_text = f"{business_summary}\n\n{combined_text}"
        
        if len(combined_text.split()) > 150:
            # Final summarization with business intelligence
            try:
                final_result = self.summarizer(
                    combined_text,
                    max_length=self.max_summary_length,
                    min_length=self.min_summary_length,
                    do_sample=False,
                    num_beams=4,
                    length_penalty=1.5,
                    early_stopping=True,
                    repetition_penalty=1.1
                )
                return self._extract_summary_text(final_result)
            except Exception as e:
                logger.error(f"Final summarization failed: {str(e)}")
                return combined_text[:self.max_summary_length * 4]  # Fallback truncation
        else:
            return combined_text
    
    def _create_business_summary_context(self, business_content: dict) -> str:
        """Create structured business context summary"""
        context_parts = []
        
        if business_content['deadlines']:
            context_parts.append(f"DEADLINES: {'; '.join(business_content['deadlines'][:3])}")
        
        if business_content['costs']:
            context_parts.append(f"COSTS: {'; '.join(business_content['costs'][:3])}")
            
        if business_content['recommendations']:
            context_parts.append(f"RECOMMENDATIONS: {'; '.join(business_content['recommendations'][:3])}")
            
        if business_content['issues']:
            context_parts.append(f"ISSUES: {'; '.join(business_content['issues'][:2])}")
            
        if business_content['resolutions']:
            context_parts.append(f"RESOLUTIONS: {'; '.join(business_content['resolutions'][:2])}")
        
        return "KEY BUSINESS ELEMENTS - " + " | ".join(context_parts) if context_parts else ""
    
    def _extract_summary_text(self, result) -> str:
        """Extract summary text from model output with robust handling"""
        if isinstance(result, list) and len(result) > 0:
            if isinstance(result[0], dict) and 'summary_text' in result[0]:
                return result[0]['summary_text']
            elif isinstance(result[0], dict) and 'generated_text' in result[0]:
                return result[0]['generated_text']
            elif isinstance(result[0], dict) and 'summary_token_ids' in result[0]:
                token_ids = result[0]['summary_token_ids']
                if hasattr(self.summarizer, 'tokenizer'):
                    return self.summarizer.tokenizer.decode(token_ids, skip_special_tokens=True)
                else:
                    return str(result[0])
            elif isinstance(result[0], str):
                return result[0]
            else:
                if hasattr(result[0], 'cpu'):
                    token_ids = result[0].cpu()
                    if hasattr(self.summarizer, 'tokenizer'):
                        return self.summarizer.tokenizer.decode(token_ids, skip_special_tokens=True)
                    else:
                        return str(result[0])
                else:
                    return str(result[0])
        else:
            return str(result)
    
    def _enhance_summary_quality(self, summary: str, business_content: dict) -> str:
        """Post-process summary to ensure business content inclusion"""
        enhanced_summary = summary
        
        # Ensure critical business elements are included
        missing_elements = []
        
        # Check for deadlines
        if business_content['deadlines'] and not any(word in summary.lower() for word in ['deadline', 'due', 'by ', 'before', 'until']):
            missing_elements.append(f"Key deadlines: {', '.join(business_content['deadlines'][:2])}")
        
        # Check for costs/financial info
        if business_content['costs'] and not any(word in summary.lower() for word in ['cost', 'budget', 'expense', 'amount', 'price', 'fee']):
            missing_elements.append(f"Financial details: {', '.join(business_content['costs'][:2])}")
        
        # Check for recommendations
        if business_content['recommendations'] and not any(word in summary.lower() for word in ['recommend', 'suggest', 'propose', 'should', 'advise']):
            missing_elements.append(f"Recommendations: {', '.join(business_content['recommendations'][:2])}")
        
        # Add missing critical elements
        if missing_elements:
            enhanced_summary += f"\n\nAdditional Key Points: {' | '.join(missing_elements)}"
        
        # Ensure summary meets quality standards
        if len(enhanced_summary.split()) < self.min_summary_length:
            # Add more context if summary is too short
            if business_content['operations']:
                enhanced_summary += f" Operations update: {business_content['operations'][0]}"
            if business_content['notices']:
                enhanced_summary += f" Important notice: {business_content['notices'][0]}"
        
        return enhanced_summary
    
    def calculate_summary_quality(self, original_text: str, summary: str) -> dict:
        """
        Calculate comprehensive quality score for generated summary
        
        Args:
            original_text: Original document text
            summary: Generated summary
            
        Returns:
            Quality metrics dictionary with scores and details
        """
        try:
            # Extract business content from both texts
            original_business = self.business_extractor.extract_business_content(original_text)
            summary_business = self.business_extractor.extract_business_content(summary)
            
            # Initialize quality metrics
            quality_metrics = {
                "quality_score": 0.0,
                "business_content_coverage": 0.0,
                "length_appropriateness": 0.0,
                "information_density": 0.0,
                "critical_elements_included": 0.0,
                "readability_score": 0.0,
                "details": {}
            }
            
            # 1. Business Content Coverage (30% weight)
            business_coverage = self._calculate_business_coverage(original_business, summary_business)
            quality_metrics["business_content_coverage"] = business_coverage
            
            # 2. Length Appropriateness (15% weight)
            length_score = self._calculate_length_score(original_text, summary)
            quality_metrics["length_appropriateness"] = length_score
            
            # 3. Information Density (25% weight)
            density_score = self._calculate_information_density(original_text, summary)
            quality_metrics["information_density"] = density_score
            
            # 4. Critical Elements Inclusion (20% weight)
            critical_score = self._calculate_critical_elements_score(original_business, summary)
            quality_metrics["critical_elements_included"] = critical_score
            
            # 5. Readability and Coherence (10% weight)
            readability_score = self._calculate_readability_score(summary)
            quality_metrics["readability_score"] = readability_score
            
            # Calculate weighted final score
            final_score = (
                business_coverage * 0.30 +
                length_score * 0.15 +
                density_score * 0.25 +
                critical_score * 0.20 +
                readability_score * 0.10
            )
            
            quality_metrics["quality_score"] = min(100.0, max(0.0, final_score))
            
            # Add detailed breakdown
            quality_metrics["details"] = {
                "business_elements_found": len([v for v in original_business.values() if v]),
                "business_elements_summarized": len([v for v in summary_business.values() if v]),
                "summary_compression_ratio": len(summary.split()) / len(original_text.split()),
                "key_terms_preserved": self._count_preserved_key_terms(original_text, summary),
                "sentence_structure_quality": self._assess_sentence_structure(summary)
            }
            
            return quality_metrics
            
        except Exception as e:
            logger.error(f"Quality calculation failed: {str(e)}")
            return {
                "quality_score": 50.0,  # Default fallback score
                "business_content_coverage": 0.0,
                "length_appropriateness": 0.0,
                "information_density": 0.0,
                "critical_elements_included": 0.0,
                "readability_score": 0.0,
                "details": {"error": str(e)}
            }
    
    def _calculate_business_coverage(self, original_business: dict, summary_business: dict) -> float:
        """Calculate how well business content is covered in summary"""
        total_elements = sum(len(v) for v in original_business.values())
        covered_elements = 0
        
        if total_elements == 0:
            return 75.0  # Good score if no specific business elements
        
        for category in original_business:
            original_items = set(item.lower() for item in original_business[category])
            summary_items = set(item.lower() for item in summary_business.get(category, []))
            
            # Count direct matches and partial matches
            for orig_item in original_items:
                if any(orig_item in summ_item or summ_item in orig_item for summ_item in summary_items):
                    covered_elements += 1
                elif any(word in " ".join(summary_business.get(category, [])).lower() 
                        for word in orig_item.split() if len(word) > 3):
                    covered_elements += 0.5
        
        coverage_ratio = covered_elements / total_elements
        return min(100.0, coverage_ratio * 100)
    
    def _calculate_length_score(self, original_text: str, summary: str) -> float:
        """Calculate appropriateness of summary length"""
        original_words = len(original_text.split())
        summary_words = len(summary.split())
        
        # Ideal compression ratio: 10-20% of original
        compression_ratio = summary_words / original_words
        
        if 0.10 <= compression_ratio <= 0.20:
            return 100.0
        elif 0.05 <= compression_ratio < 0.10 or 0.20 < compression_ratio <= 0.30:
            return 80.0
        elif 0.03 <= compression_ratio < 0.05 or 0.30 < compression_ratio <= 0.40:
            return 60.0
        else:
            return 40.0
    
    def _calculate_information_density(self, original_text: str, summary: str) -> float:
        """Calculate information density of the summary"""
        # Extract key terms from original
        original_words = set(word.lower() for word in original_text.split() 
                           if len(word) > 3 and word.isalpha())
        summary_words = set(word.lower() for word in summary.split() 
                          if len(word) > 3 and word.isalpha())
        
        # Calculate term overlap
        common_terms = len(original_words & summary_words)
        unique_terms = len(summary_words)
        
        if unique_terms == 0:
            return 0.0
        
        # Information density = meaningful terms / total terms
        density = (common_terms / unique_terms) * 100
        return min(100.0, density)
    
    def _calculate_critical_elements_score(self, original_business: dict, summary: str) -> float:
        """Check if critical business elements are mentioned in summary"""
        summary_lower = summary.lower()
        critical_keywords = {
            'deadlines': ['deadline', 'due', 'by', 'before', 'until', 'completion'],
            'costs': ['cost', 'budget', 'expense', 'amount', 'price', 'fee', 'payment'],
            'recommendations': ['recommend', 'suggest', 'propose', 'should', 'advise'],
            'issues': ['issue', 'problem', 'concern', 'challenge', 'difficulty'],
            'operations': ['operation', 'maintenance', 'service', 'update', 'process'],
            'notices': ['notice', 'alert', 'announcement', 'important', 'urgent']
        }
        
        score = 0
        total_categories = 0
        
        for category, items in original_business.items():
            if items:  # If category has content in original
                total_categories += 1
                category_keywords = critical_keywords.get(category, [])
                
                # Check if category keywords appear in summary
                if any(keyword in summary_lower for keyword in category_keywords):
                    score += 1
                # Or if specific items from this category appear
                elif any(item.lower() in summary_lower for item in items):
                    score += 1
        
        if total_categories == 0:
            return 75.0  # Neutral score if no critical elements identified
        
        return (score / total_categories) * 100
    
    def _calculate_readability_score(self, summary: str) -> float:
        """Calculate readability and coherence score"""
        sentences = summary.split('.')
        sentences = [s.strip() for s in sentences if s.strip()]
        
        if not sentences:
            return 0.0
        
        # Basic readability metrics
        avg_sentence_length = sum(len(s.split()) for s in sentences) / len(sentences)
        
        # Optimal sentence length: 15-25 words
        length_score = 100 if 15 <= avg_sentence_length <= 25 else max(50, 100 - abs(avg_sentence_length - 20) * 2)
        
        # Check for coherence indicators
        coherence_indicators = ['however', 'therefore', 'additionally', 'furthermore', 'meanwhile', 'consequently']
        coherence_score = min(100, sum(1 for indicator in coherence_indicators if indicator in summary.lower()) * 20)
        
        # Check for proper sentence structure
        structure_score = 100 if all(len(s.split()) >= 5 for s in sentences) else 70
        
        return (length_score + coherence_score + structure_score) / 3
    
    def _count_preserved_key_terms(self, original_text: str, summary: str) -> int:
        """Count how many key terms from original are preserved in summary"""
        # Extract potential key terms (longer words, proper nouns, technical terms)
        import re
        original_key_terms = set(re.findall(r'\b[A-Z][a-z]+(?:\s+[A-Z][a-z]+)*\b', original_text))
        original_key_terms.update(re.findall(r'\b[a-z]{6,}\b', original_text.lower()))
        
        summary_lower = summary.lower()
        preserved_count = sum(1 for term in original_key_terms 
                            if term.lower() in summary_lower)
        
        return preserved_count
    
    def _assess_sentence_structure(self, summary: str) -> float:
        """Assess the quality of sentence structure in summary"""
        sentences = [s.strip() for s in summary.split('.') if s.strip()]
        
        if not sentences:
            return 0.0
        
        # Check for various quality indicators
        structure_score = 0
        
        for sentence in sentences:
            words = sentence.split()
            if len(words) >= 5:  # Minimum meaningful sentence length
                structure_score += 20
            if any(word in sentence.lower() for word in ['the', 'and', 'of', 'to', 'in']):  # Basic articles/prepositions
                structure_score += 10
            if sentence.strip().endswith(('.', '!', '?')):  # Proper punctuation
                structure_score += 10
        
        return min(100.0, structure_score / len(sentences))

    def process_document(self, file_path: str) -> ProcessingResult:
        """
        Complete document processing pipeline with enhanced NLP analysis
        
        Args:
            file_path: Path to the document file
            
        Returns:
            ProcessingResult object with all processing information
        """
        import time
        start_time = time.time()
        
        try:
            # Detect document type
            doc_type = self.detect_document_type(file_path)
            
            if doc_type == DocumentType.UNKNOWN:
                return ProcessingResult(
                    success=False,
                    extracted_text="",
                    summary="",
                    document_type=doc_type,
                    metadata={},
                    error_message="Unsupported document type"
                )
            
            # Extract text
            logger.info(f"Extracting text from {doc_type.value} document")
            extracted_text = self.extract_text(file_path, doc_type)
            
            if not extracted_text or len(extracted_text.strip()) == 0:
                return ProcessingResult(
                    success=False,
                    extracted_text="",
                    summary="",
                    document_type=doc_type,
                    metadata={},
                    error_message="No text could be extracted from the document"
                )
            
            # Clean extracted text
            from scripts.document_utils import DocumentUtils
            cleaned_text = DocumentUtils.clean_extracted_text(extracted_text)
            
            # Validate text quality
            quality_metrics = DocumentUtils.validate_text_quality(cleaned_text)
            
            # Generate summary
            logger.info("Generating AI summary")
            summary = self.summarize_text(cleaned_text)
            
            # Calculate summary quality
            summary_quality = self.calculate_summary_quality(cleaned_text, summary)
            
            # Perform advanced NLP analysis
            content_analysis = self.analyze_document_content(cleaned_text)
            
            # Convert all analysis results to JSON serializable format
            content_analysis = convert_to_serializable(content_analysis)
            summary_quality = convert_to_serializable(summary_quality)
            quality_metrics = convert_to_serializable(quality_metrics)
            
            # Calculate processing time
            processing_time = time.time() - start_time
            
            # Update average processing time
            if self.processing_stats["documents_processed"] > 0:
                self.processing_stats["avg_processing_time"] = (
                    (self.processing_stats["avg_processing_time"] * (self.processing_stats["documents_processed"] - 1) + processing_time) /
                    self.processing_stats["documents_processed"]
                )
            else:
                self.processing_stats["avg_processing_time"] = processing_time
            
            # Store quality score
            if "quality_score" in summary_quality:
                self.processing_stats["accuracy_scores"].append(summary_quality["quality_score"])
            
            # Prepare comprehensive metadata
            metadata = {
                "file_size": os.path.getsize(file_path),
                "text_length": len(cleaned_text),
                "summary_length": len(summary),
                "processing_time_seconds": processing_time,
                "processing_successful": True,
                "text_quality": quality_metrics,
                "summary_quality": summary_quality,
                "content_analysis": content_analysis,
                "model_info": {
                    "summarization_model": self.model_name,
                    "sentiment_analysis": "cardiffnlp/twitter-roberta-base-sentiment-latest",
                    "ner_model": "dbmdz/bert-large-cased-finetuned-conll03-english",
                    "device": "GPU" if torch.cuda.is_available() else "CPU"
                },
                "performance_stats": {
                    "total_documents_processed": self.processing_stats["documents_processed"],
                    "average_processing_time": float(self.processing_stats["avg_processing_time"]),
                    "average_quality_score": float(sum(self.processing_stats["accuracy_scores"]) / len(self.processing_stats["accuracy_scores"])) if self.processing_stats["accuracy_scores"] else 0.0
                }
            }
            
            return ProcessingResult(
                success=True,
                extracted_text=cleaned_text,
                summary=summary,
                document_type=doc_type,
                metadata=metadata
            )
            
        except Exception as e:
            logger.error(f"Document processing failed: {str(e)}")
            self.processing_stats["error_count"] += 1
            return ProcessingResult(
                success=False,
                extracted_text="",
                summary="",
                document_type=DocumentType.UNKNOWN,
                metadata={"error_details": str(e), "processing_time": time.time() - start_time},
                error_message=str(e)
            )

# Singleton instance for the application
document_processor_instance = None

def get_document_processor() -> DocumentProcessor:
    """Get singleton instance of DocumentProcessor"""
    global document_processor_instance
    if document_processor_instance is None:
        document_processor_instance = DocumentProcessor()
    return document_processor_instance