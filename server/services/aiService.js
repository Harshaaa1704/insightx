const axios = require('axios');
const fs = require('fs');

class AIService {
    constructor() {
        this.baseURL = process.env.AI_SERVICE_URL || 'http://localhost:5001';
        this.timeout = parseInt(process.env.AI_SERVICE_TIMEOUT) || 120000; // 2 minutes
        
        this.client = axios.create({
            baseURL: this.baseURL,
            timeout: this.timeout,
            headers: {
                'Content-Type': 'application/json'
            }
        });

        // Add request interceptor for logging
        this.client.interceptors.request.use(
            (config) => {
                console.log(`🤖 AI Service Request: ${config.method?.toUpperCase()} ${config.url}`);
                return config;
            },
            (error) => {
                console.error('🤖 AI Service Request Error:', error.message);
                return Promise.reject(error);
            }
        );

        // Add response interceptor for logging
        this.client.interceptors.response.use(
            (response) => {
                console.log(`🤖 AI Service Response: ${response.status} ${response.config.url}`);
                return response;
            },
            (error) => {
                console.error('🤖 AI Service Response Error:', error.message);
                return Promise.reject(error);
            }
        );
    }

    /**
     * Check if AI service is healthy
     */
    async checkHealth() {
        try {
            const response = await this.client.get('/api/health');
            return {
                success: true,
                data: response.data
            };
        } catch (error) {
            return {
                success: false,
                error: this.handleError(error),
                message: 'AI service health check failed'
            };
        }
    }

    /**
     * Get AI model information
     */
    async getModelInfo() {
        try {
            const response = await this.client.get('/api/model/info');
            return {
                success: true,
                data: response.data
            };
        } catch (error) {
            return {
                success: false,
                error: this.handleError(error),
                message: 'Failed to get model information'
            };
        }
    }

    /**
     * Process a document file
     */
    async processDocument(filePath) {
        try {
            if (!fs.existsSync(filePath)) {
                throw new Error(`File not found: ${filePath}`);
            }

            const FormData = require('form-data');
            const formData = new FormData();
            formData.append('file', fs.createReadStream(filePath));

            const response = await this.client.post('/api/documents/process', formData, {
                headers: {
                    ...formData.getHeaders()
                },
                timeout: this.timeout
            });

            return {
                success: true,
                data: response.data.data || response.data
            };
        } catch (error) {
            return {
                success: false,
                error: this.handleError(error),
                message: 'Document processing failed'
            };
        }
    }

    /**
     * Test model with sample data
     */
    async testModel(testData) {
        try {
            // Create a temporary file for testing
            const tempFilePath = await this.createTempFile(testData);
            
            try {
                const result = await this.processDocument(tempFilePath);
                return result;
            } finally {
                // Clean up temp file
                if (fs.existsSync(tempFilePath)) {
                    fs.unlinkSync(tempFilePath);
                }
            }
        } catch (error) {
            return {
                success: false,
                error: this.handleError(error),
                message: 'Model test failed'
            };
        }
    }

    /**
     * Get model performance metrics
     */
    async getModelPerformance() {
        try {
            // This endpoint might not exist in the Python service yet
            // Return a default response for now
            return {
                success: true,
                data: {
                    status: 'No performance endpoint available',
                    message: 'Performance metrics would be available here'
                }
            };
        } catch (error) {
            return {
                success: false,
                error: this.handleError(error),
                message: 'Failed to get performance metrics'
            };
        }
    }

    /**
     * Get model capabilities
     */
    async getModelCapabilities() {
        try {
            // This endpoint might not exist in the Python service yet
            // Return a default response for now
            return {
                success: true,
                data: {
                    status: 'No capabilities endpoint available',
                    message: 'Model capabilities would be available here'
                }
            };
        } catch (error) {
            return {
                success: false,
                error: this.handleError(error),
                message: 'Failed to get model capabilities'
            };
        }
    }

    /**
     * Create a temporary file for testing
     */
    async createTempFile(content) {
        const path = require('path');
        const os = require('os');
        
        const tempDir = os.tmpdir();
        const tempFileName = `ai_test_${Date.now()}_${Math.random().toString(36).substring(2)}.txt`;
        const tempFilePath = path.join(tempDir, tempFileName);
        
        fs.writeFileSync(tempFilePath, content, 'utf8');
        return tempFilePath;
    }

    /**
     * Handle and format errors
     */
    handleError(error) {
        if (error.response) {
            // Server responded with error status
            return {
                status: error.response.status,
                statusText: error.response.statusText,
                message: error.response.data?.message || error.response.data?.error || 'Unknown server error',
                data: error.response.data
            };
        } else if (error.request) {
            // Request was made but no response received
            return {
                type: 'connection_error',
                message: 'No response from AI service',
                details: error.message,
                code: error.code
            };
        } else {
            // Something else happened
            return {
                type: 'unknown_error',
                message: error.message || 'Unknown error occurred',
                details: error.toString()
            };
        }
    }

    /**
     * Check if AI service is available
     */
    async isAvailable() {
        try {
            const health = await this.checkHealth();
            return health.success;
        } catch (error) {
            return false;
        }
    }

    /**
     * Get service status with retry logic
     */
    async getServiceStatus(retries = 3) {
        for (let i = 0; i < retries; i++) {
            try {
                const health = await this.checkHealth();
                if (health.success) {
                    return {
                        available: true,
                        status: 'healthy',
                        attempt: i + 1,
                        data: health.data
                    };
                }
            } catch (error) {
                if (i === retries - 1) {
                    return {
                        available: false,
                        status: 'unhealthy',
                        attempt: i + 1,
                        error: this.handleError(error)
                    };
                }
                // Wait before retry
                await new Promise(resolve => setTimeout(resolve, 1000 * (i + 1)));
            }
        }
    }
}

// Export singleton instance
module.exports = new AIService();