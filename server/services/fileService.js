const fs = require('fs').promises;
const path = require('path');

class FileService {
    constructor() {
        this.uploadDir = process.env.UPLOAD_PATH || './uploads';
        this.ensureUploadDir();
    }

    /**
     * Ensure upload directory exists
     */
    async ensureUploadDir() {
        try {
            await fs.access(this.uploadDir);
        } catch (error) {
            // Directory doesn't exist, create it
            await fs.mkdir(this.uploadDir, { recursive: true });
            console.log(`📁 Created upload directory: ${this.uploadDir}`);
        }
    }

    /**
     * Delete a file
     */
    async deleteFile(filePath) {
        try {
            await fs.access(filePath);
            await fs.unlink(filePath);
            console.log(`🗑️  Deleted file: ${filePath}`);
            return true;
        } catch (error) {
            if (error.code === 'ENOENT') {
                console.log(`⚠️  File not found for deletion: ${filePath}`);
                return true; // File doesn't exist, consider it deleted
            }
            console.error(`❌ Error deleting file ${filePath}:`, error.message);
            throw error;
        }
    }

    /**
     * Get file information
     */
    async getFileInfo(filePath) {
        try {
            const stats = await fs.stat(filePath);
            return {
                exists: true,
                size: stats.size,
                created: stats.birthtime,
                modified: stats.mtime,
                isFile: stats.isFile(),
                isDirectory: stats.isDirectory()
            };
        } catch (error) {
            if (error.code === 'ENOENT') {
                return { exists: false };
            }
            throw error;
        }
    }

    /**
     * Clean up old files (older than specified days)
     */
    async cleanupOldFiles(days = 30) {
        try {
            const files = await fs.readdir(this.uploadDir);
            const cutoffDate = new Date(Date.now() - (days * 24 * 60 * 60 * 1000));
            
            let deletedCount = 0;
            
            for (const file of files) {
                const filePath = path.join(this.uploadDir, file);
                const stats = await fs.stat(filePath);
                
                if (stats.isFile() && stats.mtime < cutoffDate) {
                    await this.deleteFile(filePath);
                    deletedCount++;
                }
            }
            
            console.log(`🧹 Cleaned up ${deletedCount} old files`);
            return deletedCount;
        } catch (error) {
            console.error('❌ Error during file cleanup:', error.message);
            throw error;
        }
    }

    /**
     * Get upload directory stats
     */
    async getUploadStats() {
        try {
            const files = await fs.readdir(this.uploadDir);
            let totalSize = 0;
            let fileCount = 0;
            
            for (const file of files) {
                const filePath = path.join(this.uploadDir, file);
                const stats = await fs.stat(filePath);
                
                if (stats.isFile()) {
                    totalSize += stats.size;
                    fileCount++;
                }
            }
            
            return {
                fileCount,
                totalSize,
                totalSizeMB: Math.round(totalSize / 1024 / 1024 * 100) / 100,
                directory: this.uploadDir
            };
        } catch (error) {
            console.error('❌ Error getting upload stats:', error.message);
            throw error;
        }
    }

    /**
     * Validate file type
     */
    isValidFileType(filename, allowedTypes = null) {
        const defaultAllowedTypes = process.env.ALLOWED_FILE_TYPES?.split(',') || 
            ['pdf', 'docx', 'txt', 'jpg', 'jpeg', 'png', 'gif'];
        
        const types = allowedTypes || defaultAllowedTypes;
        const extension = path.extname(filename).toLowerCase().substring(1);
        
        return types.includes(extension);
    }

    /**
     * Get file extension
     */
    getFileExtension(filename) {
        return path.extname(filename).toLowerCase().substring(1);
    }

    /**
     * Generate unique filename
     */
    generateUniqueFilename(originalName) {
        const extension = path.extname(originalName);
        const baseName = path.basename(originalName, extension);
        const timestamp = Date.now();
        const randomString = Math.random().toString(36).substring(2, 8);
        
        return `${baseName}_${timestamp}_${randomString}${extension}`;
    }

    /**
     * Move file to upload directory
     */
    async moveToUploadDir(sourcePath, filename) {
        const destinationPath = path.join(this.uploadDir, filename);
        
        try {
            await fs.rename(sourcePath, destinationPath);
            return destinationPath;
        } catch (error) {
            // If rename fails, try copy and delete
            await fs.copyFile(sourcePath, destinationPath);
            await fs.unlink(sourcePath);
            return destinationPath;
        }
    }

    /**
     * Check available disk space
     */
    async checkDiskSpace() {
        try {
            const stats = await fs.statvfs ? fs.statvfs(this.uploadDir) : null;
            
            if (stats) {
                const free = stats.bavail * stats.frsize;
                const total = stats.blocks * stats.frsize;
                const used = total - free;
                
                return {
                    total: total,
                    used: used,
                    free: free,
                    totalGB: Math.round(total / 1024 / 1024 / 1024 * 100) / 100,
                    usedGB: Math.round(used / 1024 / 1024 / 1024 * 100) / 100,
                    freeGB: Math.round(free / 1024 / 1024 / 1024 * 100) / 100,
                    usagePercentage: Math.round((used / total) * 100)
                };
            }
            
            return { error: 'Disk space check not available on this system' };
        } catch (error) {
            return { error: error.message };
        }
    }
}

// Export singleton instance
module.exports = new FileService();