#!/usr/bin/env python3
"""
Startup script for the Document Processing AI Model Service
"""

import os
import sys
import subprocess
import logging
from pathlib import Path

# Add src directory to Python path
src_dir = Path(__file__).parent / "src"
sys.path.insert(0, str(src_dir))

def check_dependencies():
    """Check if all required dependencies are installed"""
    required_packages = [
        'flask',
        'transformers',
        'torch',
        'PyPDF2',
        'python-docx',
        'PIL',
        'cv2',
        'pytesseract'
    ]
    
    missing_packages = []
    
    for package in required_packages:
        try:
            if package == 'PIL':
                import PIL
            elif package == 'cv2':
                import cv2
            else:
                __import__(package)
        except ImportError:
            missing_packages.append(package)
    
    if missing_packages:
        print(f"Missing required packages: {', '.join(missing_packages)}")
        print("Please install them using: pip install -r requirements.txt")
        return False
    
    return True

def setup_environment():
    """Setup environment variables"""
    env_file = Path(__file__).parent / ".env"
    
    if env_file.exists():
        print("Loading environment variables from .env file")
        try:
            from dotenv import load_dotenv
            load_dotenv(env_file)
        except ImportError:
            print("python-dotenv not installed. Using default environment.")
    else:
        print("No .env file found. Using default configuration.")

def check_tesseract():
    """Check if Tesseract OCR is available"""
    try:
        import pytesseract
        pytesseract.get_tesseract_version()
        print("Tesseract OCR is available")
        return True
    except Exception as e:
        print(f"Warning: Tesseract OCR not available: {e}")
        print("Image processing features may not work properly.")
        return False

def main():
    """Main startup function"""
    print("=" * 60)
    print("Kochi Metro Railway Station")
    print("Document Processing AI Model Service")
    print("=" * 60)
    
    # Check dependencies
    print("\n1. Checking dependencies...")
    if not check_dependencies():
        sys.exit(1)
    print("✓ All required packages are installed")
    
    # Setup environment
    print("\n2. Setting up environment...")
    setup_environment()
    print("✓ Environment configured")
    
    # Check Tesseract
    print("\n3. Checking OCR capabilities...")
    check_tesseract()
    
    # Start the application
    print("\n4. Starting the AI model service...")
    print("-" * 40)
    
    try:
        # Import and run the main application
        from index import main as app_main
        app_main()
        
    except KeyboardInterrupt:
        print("\n\nService stopped by user")
    except Exception as e:
        print(f"\nError starting service: {e}")
        sys.exit(1)

if __name__ == "__main__":
    main()