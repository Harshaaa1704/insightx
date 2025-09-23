"""
Configuration settings for the Document Processing AI Model
"""

import os
from dataclasses import dataclass
from typing import List, Dict, Any

@dataclass
class ModelConfig:
    """AI Model configuration"""
    model_name: str = "facebook/bart-large-cnn"
    max_chunk_length: int = 1024
    max_summary_length: int = 150
    min_summary_length: int = 50
    device: str = "auto"  # auto, cpu, cuda
    
@dataclass
class ProcessingConfig:
    """Document processing configuration"""
    max_file_size_mb: int = 16
    allowed_extensions: List[str] = None
    temp_dir: str = None
    cache_enabled: bool = True
    cache_max_size: int = 100
    cache_ttl_hours: int = 24
    
    def __post_init__(self):
        if self.allowed_extensions is None:
            self.allowed_extensions = ['pdf', 'docx', 'doc', 'txt', 'png', 'jpg', 'jpeg', 'tiff', 'bmp']
        
        if self.temp_dir is None:
            self.temp_dir = os.environ.get('TEMP_DIR', '/tmp')

@dataclass
class APIConfig:
    """API configuration"""
    host: str = "0.0.0.0"
    port: int = 5000
    debug: bool = False
    cors_origins: List[str] = None
    secret_key: str = None
    
    def __post_init__(self):
        if self.cors_origins is None:
            self.cors_origins = ["http://localhost:3000", "http://localhost:3001"]
        
        if self.secret_key is None:
            self.secret_key = os.environ.get('SECRET_KEY', 'dev-secret-key-change-in-production')

class Config:
    """Main configuration class"""
    
    def __init__(self, environment: str = 'development'):
        self.environment = environment
        self.model = ModelConfig()
        self.processing = ProcessingConfig()
        self.api = APIConfig()
        
        # Load environment-specific settings
        self._load_environment_config()
    
    def _load_environment_config(self):
        """Load configuration based on environment"""
        
        if self.environment == 'development':
            self.api.debug = True
            self.api.host = "127.0.0.1"
            
        elif self.environment == 'production':
            self.api.debug = False
            self.model.device = "cuda" if os.environ.get('USE_GPU', 'false').lower() == 'true' else "cpu"
            self.processing.cache_enabled = True
            
        elif self.environment == 'testing':
            self.api.debug = False
            self.processing.max_file_size_mb = 1  # Smaller for testing
            self.processing.cache_enabled = False
        
        # Override with environment variables
        self._load_from_env()
    
    def _load_from_env(self):
        """Load configuration from environment variables"""
        
        # Model configuration
        if os.environ.get('AI_MODEL_NAME'):
            self.model.model_name = os.environ.get('AI_MODEL_NAME')
        
        if os.environ.get('MAX_CHUNK_LENGTH'):
            self.model.max_chunk_length = int(os.environ.get('MAX_CHUNK_LENGTH'))
        
        if os.environ.get('MAX_SUMMARY_LENGTH'):
            self.model.max_summary_length = int(os.environ.get('MAX_SUMMARY_LENGTH'))
        
        # Processing configuration
        if os.environ.get('MAX_FILE_SIZE_MB'):
            self.processing.max_file_size_mb = int(os.environ.get('MAX_FILE_SIZE_MB'))
        
        if os.environ.get('CACHE_ENABLED'):
            self.processing.cache_enabled = os.environ.get('CACHE_ENABLED').lower() == 'true'
        
        # API configuration
        if os.environ.get('HOST'):
            self.api.host = os.environ.get('HOST')
        
        if os.environ.get('PORT'):
            self.api.port = int(os.environ.get('PORT'))
        
        if os.environ.get('SECRET_KEY'):
            self.api.secret_key = os.environ.get('SECRET_KEY')
    
    def to_dict(self) -> Dict[str, Any]:
        """Convert configuration to dictionary"""
        return {
            "environment": self.environment,
            "model": {
                "model_name": self.model.model_name,
                "max_chunk_length": self.model.max_chunk_length,
                "max_summary_length": self.model.max_summary_length,
                "min_summary_length": self.model.min_summary_length,
                "device": self.model.device
            },
            "processing": {
                "max_file_size_mb": self.processing.max_file_size_mb,
                "allowed_extensions": self.processing.allowed_extensions,
                "temp_dir": self.processing.temp_dir,
                "cache_enabled": self.processing.cache_enabled,
                "cache_max_size": self.processing.cache_max_size,
                "cache_ttl_hours": self.processing.cache_ttl_hours
            },
            "api": {
                "host": self.api.host,
                "port": self.api.port,
                "debug": self.api.debug,
                "cors_origins": self.api.cors_origins
            }
        }

# Global configuration instance
config = None

def get_config(environment: str = None) -> Config:
    """Get global configuration instance"""
    global config
    
    if config is None:
        env = environment or os.environ.get('FLASK_ENV', 'development')
        config = Config(env)
    
    return config