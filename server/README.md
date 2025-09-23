# Kochi Metro Railway Station - Document Processing AI Model

A sophisticated AI-powered document processing and summarization service designed to handle the document overload at Kochi Metro Railway Station. This system automatically extracts text from various document formats and generates intelligent summaries using state-of-the-art transformer models.

## 🚀 Features

- **Multi-Format Support**: Process PDF, DOCX, TXT, and image files
- **AI-Powered Summarization**: Uses Facebook's BART model for intelligent text summarization
- **OCR Capabilities**: Extract text from images using Tesseract OCR
- **RESTful API**: Clean REST endpoints for easy integration
- **MVC Architecture**: Well-structured codebase following MVC pattern
- **Caching System**: Built-in caching for improved performance
- **Quality Validation**: Text quality assessment and cleaning
- **Production Ready**: Comprehensive error handling and logging

## 📋 Requirements

### System Requirements
- Python 3.8 or higher
- 4GB+ RAM (8GB recommended for optimal performance)
- 2GB+ disk space for AI models

### Dependencies
- Flask & Flask-RESTful for web framework
- Transformers & PyTorch for AI models
- OpenCV & Tesseract for image processing
- PyPDF2 & python-docx for document processing

## 🛠️ Installation

### 1. Clone the Repository
```bash
git clone <repository-url>
cd INSIGHTX/server
```

### 2. Create Virtual Environment
```bash
python -m venv venv

# Windows
venv\Scripts\activate

# Linux/Mac
source venv/bin/activate
```

### 3. Install Dependencies
```bash
pip install -r requirements.txt
```

### 4. Install Tesseract OCR

**Windows:**
1. Download from: https://github.com/UB-Mannheim/tesseract/wiki
2. Install and add to PATH

**Ubuntu/Debian:**
```bash
sudo apt-get install tesseract-ocr
```

**macOS:**
```bash
brew install tesseract
```

### 5. Configure Environment
```bash
# Copy environment template
cp .env.example .env

# Edit .env with your settings
```

## 🚀 Quick Start

### Start the Service
```bash
# Method 1: Using startup script (recommended)
python start_service.py

# Method 2: Direct execution
cd src
python index.py
```

The service will start on `http://localhost:5000`

### Test the Installation
```bash
# Run test suite
cd tests
python test_ai_model.py
```

## 📖 API Documentation

### Base URL
```
http://localhost:5000/api
```

### Endpoints

#### 1. Process Document
**POST** `/documents/process`

Upload and process a document for text extraction and summarization.

**Request:**
- Content-Type: `multipart/form-data`
- Body: `file` (document file)

**Response:**
```json
{
  "success": true,
  "data": {
    "extracted_text": "Full extracted text...",
    "summary": "AI-generated summary...",
    "document_type": "pdf",
    "metadata": {
      "processing_time_seconds": 2.34,
      "text_length": 1500,
      "summary_length": 150,
      "timestamp": "2024-01-15T10:30:00Z"
    }
  }
}
```

#### 2. Health Check
**GET** `/health`

Check service health and model status.

**Response:**
```json
{
  "success": true,
  "service": "Document Processing AI Model",
  "status": "healthy",
  "model_info": {
    "model_name": "facebook/bart-large-cnn",
    "supported_formats": ["pdf", "docx", "txt", "png", "jpg"]
  }
}
```

#### 3. Model Information
**GET** `/model/info`

Get detailed information about the AI model.

#### 4. API Documentation
**GET** `/docs`

Get complete API documentation.

### Example Usage

#### Using cURL
```bash
# Process a document
curl -X POST \
  -F "file=@document.pdf" \
  http://localhost:5000/api/documents/process

# Health check
curl http://localhost:5000/api/health
```

#### Using Python
```python
import requests

# Process document
with open('document.pdf', 'rb') as f:
    response = requests.post(
        'http://localhost:5000/api/documents/process',
        files={'file': f}
    )
    result = response.json()
    print(result['data']['summary'])
```

## 🏗️ Architecture

### MVC Structure
```
server/
├── src/
│   ├── models/
│   │   └── document_processor.py    # AI model implementation
│   ├── controllers/
│   │   └── document_controller.py   # API request handlers
│   ├── routes/
│   │   └── api_routes.py           # Route definitions
│   ├── scripts/
│   │   └── document_utils.py       # Utility functions
│   ├── config.py                   # Configuration management
│   └── index.py                    # Main application
├── tests/
│   └── test_ai_model.py           # Test suite
├── requirements.txt                # Dependencies
├── start_service.py               # Startup script
└── .env.example                   # Environment template
```

### Key Components

1. **DocumentProcessor**: Core AI model for text extraction and summarization
2. **DocumentController**: REST API controllers for handling requests
3. **DocumentUtils**: Utility functions for text processing and validation
4. **ProcessingCache**: In-memory caching system for performance
5. **Config**: Centralized configuration management

## ⚙️ Configuration

### Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `FLASK_ENV` | Environment (development/production) | development |
| `HOST` | Server host | 0.0.0.0 |
| `PORT` | Server port | 5000 |
| `AI_MODEL_NAME` | HuggingFace model name | facebook/bart-large-cnn |
| `MAX_FILE_SIZE_MB` | Maximum file size | 16 |
| `USE_GPU` | Enable GPU acceleration | false |
| `CACHE_ENABLED` | Enable caching | true |

### Model Configuration

```python
# In config.py
model_config = {
    "model_name": "facebook/bart-large-cnn",
    "max_chunk_length": 1024,
    "max_summary_length": 150,
    "min_summary_length": 50
}
```

## 🧪 Testing

### Run Test Suite
```bash
cd tests
python test_ai_model.py
```

### Test Coverage
- Document type detection
- Text extraction from various formats
- AI summarization quality
- API endpoint functionality
- Error handling
- Cache operations

### Sample Test Files
The test suite creates sample files for manual testing in `tests/test_files/`

## 🔧 Integration Guide

### Frontend Integration

```javascript
// React/JavaScript example
const processDocument = async (file) => {
  const formData = new FormData();
  formData.append('file', file);
  
  const response = await fetch('/api/documents/process', {
    method: 'POST',
    body: formData
  });
  
  return await response.json();
};
```

### Backend Integration

```python
# Python backend integration
import requests

def integrate_with_ai_model(file_path):
    with open(file_path, 'rb') as f:
        response = requests.post(
            'http://ai-model-service:5000/api/documents/process',
            files={'file': f}
        )
    return response.json()
```

## 📊 Performance

### Benchmarks
- **PDF Processing**: ~2-5 seconds per document
- **Image OCR**: ~3-8 seconds per image
- **Text Summarization**: ~1-3 seconds for 1000 words
- **Memory Usage**: ~2-4GB with loaded models

### Optimization Tips
1. Use GPU acceleration for better performance
2. Enable caching for repeated documents
3. Implement request queuing for high load
4. Use smaller models for faster processing

## 🔒 Security

### File Upload Security
- File type validation
- Size limits (16MB default)
- Secure filename handling
- Temporary file cleanup

### API Security
- CORS configuration
- Request validation
- Error message sanitization
- Rate limiting (recommended for production)

## 🚀 Production Deployment

### Docker Deployment
```dockerfile
# Dockerfile example
FROM python:3.9-slim

WORKDIR /app
COPY requirements.txt .
RUN pip install -r requirements.txt

COPY src/ ./src/
EXPOSE 5000

CMD ["python", "src/index.py"]
```

### Environment Setup
1. Set `FLASK_ENV=production`
2. Configure proper secret keys
3. Enable GPU if available
4. Set up proper logging
5. Configure reverse proxy (nginx)

## 🐛 Troubleshooting

### Common Issues

1. **Model Loading Errors**
   - Check internet connection for model download
   - Verify sufficient disk space
   - Check CUDA compatibility for GPU

2. **OCR Not Working**
   - Install Tesseract OCR
   - Check Tesseract in system PATH
   - Verify image file formats

3. **High Memory Usage**
   - Use CPU instead of GPU for smaller setups
   - Enable caching to avoid reprocessing
   - Consider using smaller models

### Debug Mode
```bash
export FLASK_ENV=development
python src/index.py
```

## 📝 License

This project is developed for Kochi Metro Railway Station document processing needs.

## 🤝 Contributing

1. Follow the MVC architecture
2. Add tests for new features
3. Update documentation
4. Follow Python PEP 8 style guide

## 📞 Support

For technical support or integration questions, please refer to the API documentation or create an issue in the repository.

---

**Kochi Metro Railway Station Document Processing AI Model**  
*Automating document processing for efficient railway operations*