"""
Document Processing Controller
Handles REST API requests for document processing and summarization
"""

import os
import uuid
import tempfile
import logging
from datetime import datetime
from typing import Dict, Any, Optional
from werkzeug.utils import secure_filename

from flask import Flask, request, jsonify, current_app
from flask_restful import Api, Resource
from marshmallow import Schema, fields, ValidationError

from models.document_processor import get_document_processor, ProcessingResult

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# File upload configuration
ALLOWED_EXTENSIONS = {'pdf', 'docx', 'doc', 'txt', 'png', 'jpg', 'jpeg', 'tiff', 'bmp'}
MAX_FILE_SIZE = 16 * 1024 * 1024  # 16MB

class DocumentUploadSchema(Schema):
    """Schema for validating document upload requests"""
    file = fields.Raw(required=True)
    options = fields.Dict(load_default={})

class DocumentProcessingController(Resource):
    """Main controller for document processing operations"""
    
    def __init__(self):
        self.processor = get_document_processor()
        self.upload_schema = DocumentUploadSchema()
    
    def allowed_file(self, filename: str) -> bool:
        """Check if file extension is allowed"""
        return '.' in filename and \
               filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS
    
    def validate_file_size(self, file) -> bool:
        """Validate file size"""
        file.seek(0, os.SEEK_END)
        size = file.tell()
        file.seek(0)  # Reset file pointer
        return size <= MAX_FILE_SIZE
    
    def save_uploaded_file(self, file) -> str:
        """Save uploaded file to temporary location"""
        try:
            # Generate unique filename
            filename = secure_filename(file.filename)
            unique_filename = f"{uuid.uuid4()}_{filename}"
            
            # Save to temporary directory
            temp_dir = tempfile.gettempdir()
            file_path = os.path.join(temp_dir, unique_filename)
            
            file.save(file_path)
            logger.info(f"File saved to: {file_path}")
            
            return file_path
            
        except Exception as e:
            logger.error(f"Failed to save uploaded file: {str(e)}")
            raise Exception(f"File save error: {str(e)}")
    
    def cleanup_temp_file(self, file_path: str):
        """Clean up temporary file"""
        try:
            if os.path.exists(file_path):
                os.remove(file_path)
                logger.info(f"Temporary file cleaned up: {file_path}")
        except Exception as e:
            logger.warning(f"Failed to cleanup temp file: {str(e)}")
    
    def format_response(self, result: ProcessingResult, processing_time: float) -> Dict[str, Any]:
        """Format processing result for API response"""
        return {
            "success": result.success,
            "data": {
                "extracted_text": result.extracted_text,
                "summary": result.summary,
                "document_type": result.document_type.value if result.document_type else None,
                "metadata": {
                    **result.metadata,
                    "processing_time_seconds": round(processing_time, 2),
                    "timestamp": datetime.utcnow().isoformat()
                }
            },
            "error": result.error_message if not result.success else None
        }
    
    def post(self):
        """
        Process uploaded document
        
        Expected request:
        - file: Document file (PDF, DOCX, TXT, or Image)
        - options: Optional processing parameters
        
        Returns:
        - JSON response with extracted text and summary
        """
        try:
            # Validate request
            if 'file' not in request.files:
                return {
                    "success": False,
                    "error": "No file provided in request"
                }, 400
            
            file = request.files['file']
            
            if file.filename == '':
                return {
                    "success": False,
                    "error": "No file selected"
                }, 400
            
            # Validate file type
            if not self.allowed_file(file.filename):
                return {
                    "success": False,
                    "error": f"Unsupported file type. Allowed: {', '.join(ALLOWED_EXTENSIONS)}"
                }, 400
            
            # Validate file size
            if not self.validate_file_size(file):
                return {
                    "success": False,
                    "error": f"File too large. Maximum size: {MAX_FILE_SIZE // (1024*1024)}MB"
                }, 400
            
            # Save uploaded file
            file_path = self.save_uploaded_file(file)
            
            try:
                # Process document
                start_time = datetime.utcnow()
                logger.info(f"Processing document: {file.filename}")
                
                result = self.processor.process_document(file_path)
                
                end_time = datetime.utcnow()
                processing_time = (end_time - start_time).total_seconds()
                
                # Format response
                response = self.format_response(result, processing_time)
                
                logger.info(f"Document processing completed in {processing_time:.2f}s")
                
                if result.success:
                    return response, 200
                else:
                    return response, 422
                    
            finally:
                # Always cleanup temporary file
                self.cleanup_temp_file(file_path)
            
        except Exception as e:
            logger.error(f"Document processing error: {str(e)}")
            return {
                "success": False,
                "error": f"Internal processing error: {str(e)}"
            }, 500

class HealthCheckController(Resource):
    """Health check endpoint for the AI model service"""
    
    def get(self):
        """
        Health check endpoint
        
        Returns:
        - Service status and model information
        """
        try:
            processor = get_document_processor()
            
            return {
                "success": True,
                "service": "Document Processing AI Model",
                "status": "healthy",
                "model_info": {
                    "model_name": processor.model_name,
                    "max_chunk_length": processor.max_chunk_length,
                    "supported_formats": list(ALLOWED_EXTENSIONS)
                },
                "timestamp": datetime.utcnow().isoformat()
            }, 200
            
        except Exception as e:
            logger.error(f"Health check failed: {str(e)}")
            return {
                "success": False,
                "service": "Document Processing AI Model",
                "status": "unhealthy",
                "error": str(e),
                "timestamp": datetime.utcnow().isoformat()
            }, 500

class ModelInfoController(Resource):
    """Controller to provide information about the AI model"""
    
    def get(self):
        """
        Get detailed information about the AI model
        
        Returns:
        - Detailed model configuration and capabilities
        """
        try:
            processor = get_document_processor()
            
            return {
                "success": True,
                "model_details": {
                    "name": processor.model_name,
                    "type": "Text Summarization",
                    "framework": "Transformers (HuggingFace)",
                    "max_input_tokens": processor.max_chunk_length,
                    "max_summary_length": processor.max_summary_length,
                    "min_summary_length": processor.min_summary_length,
                    "supported_document_types": [
                        "PDF documents",
                        "Microsoft Word documents (.docx)",
                        "Plain text files (.txt)",
                        "Images with text (PNG, JPG, TIFF, BMP)"
                    ],
                    "features": [
                        "Multi-format document processing",
                        "OCR for image-based documents",
                        "AI-powered text summarization",
                        "Automatic text chunking for long documents",
                        "Metadata extraction"
                    ]
                },
                "usage": {
                    "endpoint": "/api/documents/process",
                    "method": "POST",
                    "content_type": "multipart/form-data",
                    "max_file_size_mb": MAX_FILE_SIZE // (1024*1024)
                },
                "timestamp": datetime.utcnow().isoformat()
            }, 200
            
        except Exception as e:
            logger.error(f"Model info request failed: {str(e)}")
            return {
                "success": False,
                "error": str(e),
                "timestamp": datetime.utcnow().isoformat()
            }, 500

# Controller registration function
def register_controllers(api: Api):
    """Register all controllers with the Flask-RESTful API"""
    api.add_resource(DocumentProcessingController, '/documents/process')
    api.add_resource(HealthCheckController, '/health')
    api.add_resource(ModelInfoController, '/model/info')
    
    logger.info("Document processing controllers registered successfully")