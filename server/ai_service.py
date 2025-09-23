"""
AI Service Wrapper for Node.js Backend
Provides a simple Flask API wrapper around the existing AI models
"""

import os
import sys
import json
import re
from flask import Flask, request, jsonify
from flask_cors import CORS
import logging

# Add the src directory to the path to import our existing models
sys.path.append(os.path.join(os.path.dirname(__file__), 'src'))

try:
    from src.models.document_processor import get_document_processor
    from src.scripts.document_utils import DocumentUtils
except ImportError as e:
    print(f"Error importing AI models: {e}")
    print("Make sure the Python AI service dependencies are installed")
    sys.exit(1)

def extract_key_metrics(text):
    """Extract key metrics from document text"""
    if not text:
        return {
            'numbersFound': 0,
            'percentagesFound': 0,
            'currencyAmounts': 0,
            'sampleNumbers': [],
            'samplePercentages': [],
            'sampleCurrencies': []
        }
    
    # Regular expressions for different types of metrics
    number_pattern = r'\b\d{1,3}(?:,\d{3})*(?:\.\d+)?\b'
    percentage_pattern = r'\b\d+(?:\.\d+)?%\b'
    currency_pattern = r'[$₹€£¥]\s*\d{1,3}(?:,\d{3})*(?:\.\d+)?|(?:\d{1,3}(?:,\d{3})*(?:\.\d+)?\s*(?:USD|INR|EUR|GBP|JPY|dollars?|rupees?))'
    
    # Find all matches
    numbers = re.findall(number_pattern, text)
    percentages = re.findall(percentage_pattern, text)
    currencies = re.findall(currency_pattern, text, re.IGNORECASE)
    
    # Filter out years and other non-metric numbers
    filtered_numbers = []
    for num in numbers:
        num_value = float(num.replace(',', ''))
        # Exclude years (1900-2100) and very small numbers unless they're decimals
        if not (1900 <= num_value <= 2100) and (num_value >= 1 or '.' in num):
            filtered_numbers.append(num)
    
    return {
        'numbersFound': len(filtered_numbers),
        'percentagesFound': len(percentages),
        'currencyAmounts': len(currencies),
        'sampleNumbers': filtered_numbers[:5],  # First 5 examples
        'samplePercentages': percentages[:5],
        'sampleCurrencies': currencies[:5]
    }

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = Flask(__name__)
CORS(app)

# Initialize document processor
try:
    processor = get_document_processor()
    logger.info("AI Document Processor initialized successfully")
except Exception as e:
    logger.error(f"Failed to initialize AI processor: {e}")
    processor = None

@app.route('/api/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify({
        'success': True,
        'data': {
            'service': 'Kochi Metro AI Service',
            'status': 'healthy' if processor else 'unhealthy',
            'ai_models_loaded': processor is not None,
            'version': '1.0.0',
            'python_version': sys.version
        }
    })

@app.route('/health', methods=['GET'])
def simple_health_check():
    """Simple health check endpoint for compatibility"""
    return jsonify({
        'success': True,
        'data': {
            'service': 'Kochi Metro AI Service',
            'status': 'healthy' if processor else 'unhealthy',
            'ai_models_loaded': processor is not None,
            'version': '1.0.0'
        }
    })

@app.route('/api/model/info', methods=['GET'])
def model_info():
    """Get AI model information"""
    if not processor:
        return jsonify({
            'success': False,
            'error': 'AI processor not available'
        }), 503

    try:
        model_details = {
            'name': 'facebook/bart-large-cnn',
            'type': 'Text Summarization',
            'framework': 'Transformers (HuggingFace)',
            'capabilities': [
                'Document text extraction',
                'AI-powered summarization',
                'Sentiment analysis',
                'Named entity recognition',
                'Document classification',
                'Quality scoring'
            ],
            'supported_formats': ['PDF', 'DOCX', 'TXT', 'Images'],
            'additional_models': {
                'sentiment': 'cardiffnlp/twitter-roberta-base-sentiment-latest',
                'ner': 'dbmdz/bert-large-cased-finetuned-conll03-english',
                'classification': 'facebook/bart-large-mnli'
            }
        }

        return jsonify({
            'success': True,
            'data': {
                'model_details': model_details,
                'status': 'ready',
                'processing_stats': processor.processing_stats if hasattr(processor, 'processing_stats') else {}
            }
        })
    except Exception as e:
        logger.error(f"Error getting model info: {e}")
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

@app.route('/api/documents/process', methods=['POST'])
def process_document():
    """Process uploaded document"""
    if not processor:
        return jsonify({
            'success': False,
            'error': 'AI processor not available'
        }), 503

    if 'file' not in request.files:
        return jsonify({
            'success': False,
            'error': 'No file uploaded'
        }), 400

    file = request.files['file']
    if file.filename == '':
        return jsonify({
            'success': False,
            'error': 'No file selected'
        }), 400

    try:
        # Save uploaded file temporarily
        import tempfile
        import uuid
        
        temp_dir = tempfile.gettempdir()
        unique_filename = f"{uuid.uuid4()}_{file.filename}"
        temp_path = os.path.join(temp_dir, unique_filename)
        
        file.save(temp_path)
        logger.info(f"File saved to: {temp_path}")
        
        try:
            # Process the document
            logger.info(f"Processing document: {file.filename}")
            result = processor.process_document(temp_path)
            
            if result.success:
                # Extract key metrics from the text
                key_metrics = extract_key_metrics(result.extracted_text)
                
                # Convert the result to a JSON-serializable format
                response_data = {
                    'extracted_text': result.extracted_text,
                    'summary': result.summary,
                    'document_type': result.document_type.value if result.document_type else 'unknown',
                    'metadata': {
                        **(result.metadata or {}),
                        'content_analysis': {
                            'entities': getattr(result, 'entities', []),
                            'sentiment': getattr(result, 'sentiment', {'label': 'neutral', 'score': 0.0}),
                            'document_category': getattr(result, 'document_category', {'label': 'administrative document'}),
                            'key_metrics': key_metrics
                        }
                    }
                }
                
                logger.info(f"Document processing completed successfully")
                return jsonify({
                    'success': True,
                    'data': response_data
                })
            else:
                logger.error(f"Document processing failed: {result.error_message}")
                return jsonify({
                    'success': False,
                    'error': result.error_message or 'Processing failed'
                }), 422
                
        finally:
            # Clean up temporary file
            try:
                if os.path.exists(temp_path):
                    os.remove(temp_path)
                    logger.info(f"Temporary file cleaned up: {temp_path}")
            except Exception as cleanup_error:
                logger.warning(f"Failed to cleanup temp file: {cleanup_error}")
                
    except Exception as e:
        logger.error(f"Error processing document: {e}")
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

@app.route('/api/test', methods=['POST'])
def test_model():
    """Test model with sample data"""
    if not processor:
        return jsonify({
            'success': False,
            'error': 'AI processor not available'
        }), 503

    try:
        # Get test data from request or use default
        test_data = request.json.get('data') if request.is_json else None
        if not test_data:
            test_data = """
            Kochi Metro Railway Station Test Document
            
            This is a sample document for testing the AI model functionality.
            The document contains information about daily operations including
            passenger statistics, revenue collection, and service performance.
            
            Today we served 1,500 passengers with 95% on-time performance.
            Total revenue collected was ₹25,000. Overall operations were smooth
            with minimal delays and high passenger satisfaction.
            """

        # Create temporary file with test data
        import tempfile
        temp_file = tempfile.NamedTemporaryFile(mode='w', suffix='.txt', delete=False)
        temp_file.write(test_data)
        temp_file.close()

        try:
            # Process the test document
            result = processor.process_document(temp_file.name)
            
            if result.success:
                response_data = {
                    'input': {
                        'text': test_data,
                        'length': len(test_data)
                    },
                    'output': {
                        'extracted_text': result.extracted_text,
                        'summary': result.summary,
                        'document_type': result.document_type.value if result.document_type else 'unknown',
                        'metadata': result.metadata or {}
                    }
                }
                
                return jsonify({
                    'success': True,
                    'data': response_data
                })
            else:
                return jsonify({
                    'success': False,
                    'error': result.error_message or 'Test processing failed'
                }), 422
                
        finally:
            # Clean up temp file
            try:
                os.unlink(temp_file.name)
            except:
                pass
                
    except Exception as e:
        logger.error(f"Error during model test: {e}")
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

@app.errorhandler(404)
def not_found(error):
    return jsonify({
        'success': False,
        'error': 'Endpoint not found',
        'available_endpoints': [
            'GET /api/health',
            'GET /api/model/info', 
            'POST /api/documents/process',
            'POST /api/test'
        ]
    }), 404

@app.errorhandler(500)
def internal_error(error):
    return jsonify({
        'success': False,
        'error': 'Internal server error'
    }), 500

if __name__ == '__main__':
    port = int(os.environ.get('AI_SERVICE_PORT', 5000))
    host = os.environ.get('AI_SERVICE_HOST', '127.0.0.1')
    debug = os.environ.get('AI_SERVICE_DEBUG', 'False').lower() == 'true'
    
    logger.info("=" * 60)
    logger.info("🤖 Kochi Metro Railway Station AI Service")
    logger.info("=" * 60)
    logger.info(f"🚀 Starting on http://{host}:{port}")
    logger.info(f"🐛 Debug mode: {debug}")
    logger.info(f"🧠 AI Processor: {'Ready' if processor else 'Not Available'}")
    logger.info("=" * 60)
    
    app.run(host=host, port=port, debug=debug)