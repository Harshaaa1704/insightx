const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { v4: uuidv4 } = require('uuid');

// Ensure upload directory exists
const uploadPath = process.env.UPLOAD_PATH || './uploads';
if (!fs.existsSync(uploadPath)) {
    fs.mkdirSync(uploadPath, { recursive: true });
}

// Configure storage
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, uploadPath);
    },
    filename: (req, file, cb) => {
        // Generate unique filename
        const ext = path.extname(file.originalname);
        const uniqueName = `${uuidv4()}_${Date.now()}${ext}`;
        cb(null, uniqueName);
    }
});

// File filter
const fileFilter = (req, file, cb) => {
    // Check file type
    const allowedTypes = (process.env.ALLOWED_FILE_TYPES?.split(',') || 
        ['pdf', 'docx', 'txt', 'jpg', 'jpeg', 'png', 'gif']).map(type => type.trim().toLowerCase());
    
    const fileExt = path.extname(file.originalname).toLowerCase().replace('.', '');
    
    if (allowedTypes.includes(fileExt)) {
        cb(null, true);
    } else {
        cb(new Error(`Invalid file type. Allowed types: ${allowedTypes.join(', ')}`), false);
    }
};

// Configure multer
const upload = multer({
    storage: storage,
    limits: {
        fileSize: parseInt(process.env.MAX_FILE_SIZE) || 10 * 1024 * 1024, // 10MB default
        files: 1 // Only allow 1 file per request
    },
    fileFilter: fileFilter
});

// Error handling middleware for multer
const handleMulterError = (error, req, res, next) => {
    if (error instanceof multer.MulterError) {
        if (error.code === 'LIMIT_FILE_SIZE') {
            return res.status(400).json({
                success: false,
                message: 'File too large',
                error: `Maximum file size is ${Math.round((parseInt(process.env.MAX_FILE_SIZE) || 10485760) / 1024 / 1024)}MB`
            });
        }
        if (error.code === 'LIMIT_UNEXPECTED_FILE') {
            return res.status(400).json({
                success: false,
                message: 'Unexpected field name',
                error: 'Please use "file" as the field name for file uploads'
            });
        }
        return res.status(400).json({
            success: false,
            message: 'File upload error',
            error: error.message
        });
    }
    
    if (error.message && error.message.includes('Invalid file type')) {
        return res.status(400).json({
            success: false,
            message: 'Invalid file type',
            error: error.message
        });
    }
    
    next(error);
};

// Export the upload object with all methods
module.exports = upload;