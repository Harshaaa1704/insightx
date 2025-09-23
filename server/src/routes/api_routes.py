"""
API Routes Configuration
Defines all REST API endpoints for the document processing service
"""

from flask import Blueprint
from flask_restful import Api
from controllers.document_controller import register_controllers

def create_api_routes(app):
    """
    Create and configure API routes for the Flask application
    
    Args:
        app: Flask application instance
    
    Returns:
        Configured Flask-RESTful API instance
    """
    
    # Create API blueprint
    api_blueprint = Blueprint('api', __name__, url_prefix='/api')
    
    # Create Flask-RESTful API instance
    api = Api(api_blueprint)
    
    # Register all controllers
    register_controllers(api)
    
    # Register blueprint with the app
    app.register_blueprint(api_blueprint)
    
    return api

def get_route_documentation():
    """
    Get documentation for all available API routes
    
    Returns:
        Dictionary containing route documentation
    """
    
    return {
        "api_version": "1.0",
        "base_url": "/api",
        "endpoints": {
            "/documents/process": {
                "method": "POST",
                "description": "Process uploaded document and generate summary",
                "content_type": "multipart/form-data",
                "parameters": {
                    "file": {
                        "type": "file",
                        "required": True,
                        "description": "Document file to process",
                        "supported_formats": ["pdf", "docx", "doc", "txt", "png", "jpg", "jpeg", "tiff", "bmp"]
                    },
                    "options": {
                        "type": "object",
                        "required": False,
                        "description": "Optional processing parameters"
                    }
                },
                "responses": {
                    "200": {
                        "description": "Document processed successfully",
                        "schema": {
                            "success": "boolean",
                            "data": {
                                "extracted_text": "string",
                                "summary": "string",
                                "document_type": "string",
                                "metadata": "object"
                            }
                        }
                    },
                    "400": "Bad request - Invalid file or missing parameters",
                    "422": "Processing failed - Document could not be processed",
                    "500": "Internal server error"
                }
            },
            "/health": {
                "method": "GET",
                "description": "Health check endpoint for service monitoring",
                "responses": {
                    "200": {
                        "description": "Service is healthy",
                        "schema": {
                            "success": "boolean",
                            "service": "string",
                            "status": "string",
                            "model_info": "object"
                        }
                    },
                    "500": "Service is unhealthy"
                }
            },
            "/model/info": {
                "method": "GET",
                "description": "Get detailed information about the AI model",
                "responses": {
                    "200": {
                        "description": "Model information retrieved successfully",
                        "schema": {
                            "success": "boolean",
                            "model_details": "object",
                            "usage": "object"
                        }
                    },
                    "500": "Failed to retrieve model information"
                }
            }
        },
        "error_format": {
            "success": False,
            "error": "Error message description",
            "timestamp": "ISO 8601 timestamp"
        }
    }