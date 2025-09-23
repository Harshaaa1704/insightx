#!/usr/bin/env python3
"""
Deployment and Setup Script for Kochi Metro Document Processing AI Model
"""

import os
import sys
import subprocess
import platform
import shutil
from pathlib import Path

class DocumentAIDeployer:
    def __init__(self):
        self.base_dir = Path(__file__).parent
        self.python_executable = sys.executable
        self.system = platform.system()
        
    def log(self, message, level="INFO"):
        """Print formatted log message"""
        print(f"[{level}] {message}")
    
    def run_command(self, command, check=True, shell=False):
        """Run shell command with error handling"""
        try:
            if isinstance(command, str):
                command = command.split() if not shell else command
            
            self.log(f"Running: {' '.join(command) if isinstance(command, list) else command}")
            result = subprocess.run(command, check=check, shell=shell, 
                                  capture_output=True, text=True)
            
            if result.stdout:
                print(result.stdout)
            
            return result
        except subprocess.CalledProcessError as e:
            self.log(f"Command failed: {e}", "ERROR")
            if e.stderr:
                print(e.stderr)
            raise
    
    def check_python_version(self):
        """Check if Python version is compatible"""
        version = sys.version_info
        if version.major < 3 or (version.major == 3 and version.minor < 8):
            self.log("Python 3.8 or higher is required", "ERROR")
            return False
        
        self.log(f"Python version: {version.major}.{version.minor}.{version.micro}")
        return True
    
    def check_node_version(self):
        """Check if Node.js is installed"""
        try:
            result = self.run_command(["node", "--version"], check=False)
            if result.returncode == 0:
                self.log(f"Node.js version: {result.stdout.strip()}")
                return True
        except FileNotFoundError:
            pass
        
        self.log("Node.js not found or not compatible", "WARNING")
        return False
    
    def install_tesseract(self):
        """Install Tesseract OCR based on system"""
        self.log("Checking Tesseract OCR installation...")
        
        try:
            result = self.run_command(["tesseract", "--version"], check=False)
            if result.returncode == 0:
                self.log("Tesseract OCR is already installed")
                return True
        except FileNotFoundError:
            pass
        
        self.log("Installing Tesseract OCR...")
        
        if self.system == "Windows":
            self.log("Please install Tesseract from: https://github.com/UB-Mannheim/tesseract/wiki", "WARNING")
            return False
        elif self.system == "Linux":
            try:
                self.run_command(["sudo", "apt-get", "update"])
                self.run_command(["sudo", "apt-get", "install", "-y", "tesseract-ocr"])
                return True
            except:
                self.log("Failed to install Tesseract. Please install manually.", "ERROR")
                return False
        elif self.system == "Darwin":  # macOS
            try:
                self.run_command(["brew", "install", "tesseract"])
                return True
            except:
                self.log("Failed to install Tesseract. Please install using: brew install tesseract", "ERROR")
                return False
        
        return False
    
    def create_virtual_environment(self):
        """Create Python virtual environment"""
        venv_path = self.base_dir / "venv"
        
        if venv_path.exists():
            self.log("Virtual environment already exists")
            return str(venv_path)
        
        self.log("Creating virtual environment...")
        self.run_command([self.python_executable, "-m", "venv", str(venv_path)])
        
        return str(venv_path)
    
    def get_venv_python(self, venv_path):
        """Get Python executable from virtual environment"""
        if self.system == "Windows":
            return str(Path(venv_path) / "Scripts" / "python.exe")
        else:
            return str(Path(venv_path) / "bin" / "python")
    
    def install_python_dependencies(self, venv_python):
        """Install Python dependencies"""
        self.log("Installing Python dependencies...")
        
        requirements_file = self.base_dir / "requirements.txt"
        if not requirements_file.exists():
            self.log("requirements.txt not found", "ERROR")
            return False
        
        self.run_command([venv_python, "-m", "pip", "install", "--upgrade", "pip"])
        self.run_command([venv_python, "-m", "pip", "install", "-r", str(requirements_file)])
        
        return True
    
    def install_node_dependencies(self):
        """Install Node.js dependencies"""
        package_json = self.base_dir / "package.json"
        if not package_json.exists():
            self.log("package.json not found, skipping Node.js setup", "WARNING")
            return False
        
        self.log("Installing Node.js dependencies...")
        os.chdir(self.base_dir)
        self.run_command(["npm", "install"])
        
        return True
    
    def setup_directories(self):
        """Create necessary directories"""
        dirs_to_create = [
            self.base_dir / "uploads",
            self.base_dir / "logs",
            self.base_dir / "data",
            self.base_dir / "models"
        ]
        
        for directory in dirs_to_create:
            directory.mkdir(exist_ok=True)
            self.log(f"Created directory: {directory}")
    
    def setup_environment_file(self):
        """Setup environment configuration"""
        env_example = self.base_dir / ".env.example"
        env_file = self.base_dir / ".env"
        
        if env_example.exists() and not env_file.exists():
            shutil.copy(env_example, env_file)
            self.log("Created .env file from .env.example")
            self.log("Please review and update .env file with your settings", "WARNING")
        
        # Also setup Python .env
        python_env_example = self.base_dir / ".env.example"
        python_env_file = self.base_dir / ".env"
        
        if python_env_example.exists():
            self.log("Environment template is available")
    
    def test_installation(self, venv_python):
        """Test the installation"""
        self.log("Testing installation...")
        
        # Test Python imports
        test_script = """
import sys
print(f"Python: {sys.version}")

try:
    import torch
    print(f"PyTorch: {torch.__version__}")
except ImportError as e:
    print(f"PyTorch import failed: {e}")

try:
    import transformers
    print(f"Transformers: {transformers.__version__}")
except ImportError as e:
    print(f"Transformers import failed: {e}")

try:
    import flask
    print(f"Flask: {flask.__version__}")
except ImportError as e:
    print(f"Flask import failed: {e}")

try:
    import cv2
    print(f"OpenCV: {cv2.__version__}")
except ImportError as e:
    print(f"OpenCV import failed: {e}")

try:
    import pytesseract
    pytesseract.get_tesseract_version()
    print("Tesseract OCR: Available")
except Exception as e:
    print(f"Tesseract OCR: Not available - {e}")

print("Installation test completed!")
"""
        
        try:
            result = self.run_command([venv_python, "-c", test_script])
            self.log("Installation test passed!")
            return True
        except Exception as e:
            self.log(f"Installation test failed: {e}", "ERROR")
            return False
    
    def print_usage_instructions(self):
        """Print usage instructions"""
        print("\n" + "="*60)
        print("🎉 SETUP COMPLETED SUCCESSFULLY!")
        print("="*60)
        print("\n📋 NEXT STEPS:")
        print("\n1. Activate virtual environment:")
        if self.system == "Windows":
            print("   .\\venv\\Scripts\\activate")
        else:
            print("   source venv/bin/activate")
        
        print("\n2. Start the Python AI service:")
        print("   python start_service.py")
        
        print("\n3. In another terminal, start Node.js integration layer:")
        print("   npm start")
        
        print("\n4. Test the service:")
        print("   curl http://localhost:5000/api/health  # Python service")
        print("   curl http://localhost:3000/api/health  # Node.js service")
        
        print("\n📚 DOCUMENTATION:")
        print("   - API docs: http://localhost:5000/api/docs")
        print("   - README: ./README.md")
        
        print("\n🔧 CONFIGURATION:")
        print("   - Update .env file with your settings")
        print("   - Check Python service: ./src/config.py")
        
        print("\n" + "="*60)
    
    def deploy(self):
        """Main deployment function"""
        print("🚄 Kochi Metro Railway Station")
        print("📄 Document Processing AI Model - Setup")
        print("="*50)
        
        # Pre-checks
        if not self.check_python_version():
            return False
        
        node_available = self.check_node_version()
        
        # Setup steps
        try:
            # 1. Install system dependencies
            self.install_tesseract()
            
            # 2. Create virtual environment
            venv_path = self.create_virtual_environment()
            venv_python = self.get_venv_python(venv_path)
            
            # 3. Install Python dependencies
            self.install_python_dependencies(venv_python)
            
            # 4. Install Node.js dependencies (if available)
            if node_available:
                self.install_node_dependencies()
            
            # 5. Setup directories and configuration
            self.setup_directories()
            self.setup_environment_file()
            
            # 6. Test installation
            if self.test_installation(venv_python):
                self.print_usage_instructions()
                return True
            else:
                self.log("Setup completed with warnings", "WARNING")
                return False
                
        except Exception as e:
            self.log(f"Deployment failed: {e}", "ERROR")
            return False

def main():
    deployer = DocumentAIDeployer()
    success = deployer.deploy()
    
    if not success:
        sys.exit(1)

if __name__ == "__main__":
    main()