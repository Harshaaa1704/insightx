"""
Main Flask Application for Document Processing AI Model
Entry point for the Kochi Metro Railway Station Document Processing Service
"""

import os
import logging
from flask import Flask, jsonify
from flask_cors import CORS
from werkzeug.exceptions import HTTPException

# Import routes and configurations
from routes.api_routes import create_api_routes, get_route_documentation

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

def create_app(config_name='development'):
    """
    Application factory function to create Flask app
    
    Args:
        config_name: Configuration environment name
        
    Returns:
        Configured Flask application instance
    """
    
    # Create Flask application
    app = Flask(__name__)
    
    # Configure CORS for cross-origin requests
    CORS(app, resources={
        r"/api/*": {
            "origins": ["http://localhost:3000", "http://localhost:3001"],
            "methods": ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
            "allow_headers": ["Content-Type", "Authorization"]
        }
    })
    
    # Application configuration
    app.config.update(
        SECRET_KEY=os.environ.get('SECRET_KEY', 'dev-secret-key-change-in-production'),
        MAX_CONTENT_LENGTH=16 * 1024 * 1024,  # 16MB max file size
        UPLOAD_FOLDER=os.environ.get('UPLOAD_FOLDER', '/tmp'),
        DEBUG=config_name == 'development'
    )
    
    # Create API routes
    api = create_api_routes(app)
    
    # Root endpoint
    @app.route('/')
    def index():
        """Root endpoint with service information"""
        return jsonify({
            "service": "Kochi Metro Railway Station - Document Processing AI Model",
            "version": "1.0.0",
            "status": "operational",
            "description": "AI-powered document processing and summarization service",
            "endpoints": {
                "health_check": "/api/health",
                "model_info": "/api/model/info",
                "process_document": "/api/documents/process"
            },
            "documentation": "/api/docs"
        })
    
    # API documentation endpoint
    @app.route('/api/docs')
    def api_docs():
        """API documentation endpoint"""
        return jsonify(get_route_documentation())
    
    # Error handlers
    @app.errorhandler(HTTPException)
    def handle_http_exception(e):
        """Handle HTTP exceptions"""
        return jsonify({
            "success": False,
            "error": e.description,
            "status_code": e.code
        }), e.code
    
    @app.errorhandler(413)
    def handle_file_too_large(e):
        """Handle file too large error"""
        return jsonify({
            "success": False,
            "error": "File too large. Maximum size is 16MB.",
            "status_code": 413
        }), 413
    
    @app.errorhandler(Exception)
    def handle_generic_exception(e):
        """Handle generic exceptions"""
        logger.error(f"Unhandled exception: {str(e)}")
        return jsonify({
            "success": False,
            "error": "Internal server error",
            "status_code": 500
        }), 500
    
    # Log application startup
    logger.info("Document Processing AI Model application created successfully")
    
    return app

def main():
    """Main function to run the application"""
    
    # Get configuration from environment
    config_name = os.environ.get('FLASK_ENV', 'development')
    host = os.environ.get('HOST', '0.0.0.0')
    port = int(os.environ.get('PORT', 5000))
    
    # Create application
    app = create_app(config_name)
    
    # Log startup information
    logger.info(f"Starting Document Processing AI Model Service")
    logger.info(f"Environment: {config_name}")
    logger.info(f"Host: {host}")
    logger.info(f"Port: {port}")
    
    # Run application
    app.run(
        host=host,
        port=port,
        debug=config_name == 'development',
        threaded=True
    )

if __name__ == '__main__':
    main()