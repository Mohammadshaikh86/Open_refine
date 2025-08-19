/**
 * OpenRefine Data Storage Manager
 * 
 * Handles local storage operations for OpenRefine data including:
 * - Project data persistence
 * - User settings storage
 * - File upload cache
 * - Session management
 * 
 * @author OpenRefine Team
 * @version 1.0.0
 */
class DataStorage {
    constructor() {
        this.storagePrefix = 'openrefine_';
        this.init();
    }

    /**
     * Initialize storage with default structure
     */
    init() {
        this.ensureStorageStructure();
    }

    /**
     * Ensure basic storage structure exists
     */
    ensureStorageStructure() {
        if (!this.getItem('projects')) {
            this.setItem('projects', {});
        }
        if (!this.getItem('settings')) {
            this.setItem('settings', {
                theme: 'light',
                language: 'en',
                autoSave: true
            });
        }
        if (!this.getItem('sessions')) {
            this.setItem('sessions', {});
        }
    }

    /**
     * Get item from localStorage with prefix
     * @param {string} key - Storage key
     * @returns {any} Stored value or null
     */
    getItem(key) {
        try {
            const item = localStorage.getItem(this.storagePrefix + key);
            return item ? JSON.parse(item) : null;
        } catch (error) {
            console.error('Error getting item from storage:', error);
            return null;
        }
    }

    /**
     * Set item in localStorage with prefix
     * @param {string} key - Storage key
     * @param {any} value - Value to store
     */
    setItem(key, value) {
        try {
            localStorage.setItem(this.storagePrefix + key, JSON.stringify(value));
        } catch (error) {
            console.error('Error setting item in storage:', error);
        }
    }

    /**
     * Remove item from localStorage
     * @param {string} key - Storage key
     */
    removeItem(key) {
        try {
            localStorage.removeItem(this.storagePrefix + key);
        } catch (error) {
            console.error('Error removing item from storage:', error);
        }
    }

    /**
     * Clear all OpenRefine data from storage
     */
    clearAll() {
        try {
            Object.keys(localStorage).forEach(key => {
                if (key.startsWith(this.storagePrefix)) {
                    localStorage.removeItem(key);
                }
            });
            this.init();
        } catch (error) {
            console.error('Error clearing storage:', error);
        }
    }

    // Project Management Methods

    /**
     * Save project data
     * @param {string} projectId - Project identifier  
     * @param {Object} projectData - Project data object
     */
    saveProject(projectId, projectData) {
        const projects = this.getItem('projects') || {};
        projects[projectId] = {
            ...projectData,
            id: projectId,
            lastModified: new Date().toISOString(),
            version: '1.0.0'
        };
        this.setItem('projects', projects);
    }

    /**
     * Get project data
     * @param {string} projectId - Project identifier
     * @returns {Object|null} Project data or null if not found
     */
    getProject(projectId) {
        const projects = this.getItem('projects') || {};
        return projects[projectId] || null;
    }

    /**
     * Get all projects
     * @returns {Object} All stored projects
     */
    getAllProjects() {
        return this.getItem('projects') || {};
    }

    /**
     * Delete project
     * @param {string} projectId - Project identifier
     */
    deleteProject(projectId) {
        const projects = this.getItem('projects') || {};
        delete projects[projectId];
        this.setItem('projects', projects);
    }

    /**
     * Generate unique project ID
     * @returns {string} Unique project identifier
     */
    generateProjectId() {
        return 'project_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    }

    // Settings Management Methods

    /**
     * Save user settings
     * @param {Object} settings - Settings object
     */
    saveSettings(settings) {
        const currentSettings = this.getItem('settings') || {};
        this.setItem('settings', { ...currentSettings, ...settings });
    }

    /**
     * Get user settings
     * @returns {Object} User settings
     */
    getSettings() {
        return this.getItem('settings') || {};
    }

    /**
     * Get specific setting value
     * @param {string} key - Setting key
     * @param {any} defaultValue - Default value if not found
     * @returns {any} Setting value
     */
    getSetting(key, defaultValue = null) {
        const settings = this.getSettings();
        return settings[key] !== undefined ? settings[key] : defaultValue;
    }

    // Session Management Methods

    /**
     * Save session data
     * @param {string} sessionId - Session identifier
     * @param {Object} sessionData - Session data
     */
    saveSession(sessionId, sessionData) {
        const sessions = this.getItem('sessions') || {};
        sessions[sessionId] = {
            ...sessionData,
            timestamp: new Date().toISOString()
        };
        this.setItem('sessions', sessions);
    }

    /**
     * Get session data
     * @param {string} sessionId - Session identifier
     * @returns {Object|null} Session data or null
     */
    getSession(sessionId) {
        const sessions = this.getItem('sessions') || {};
        return sessions[sessionId] || null;
    }

    /**
     * Clean old sessions (older than 24 hours)
     */
    cleanOldSessions() {
        const sessions = this.getItem('sessions') || {};
        const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
        
        Object.keys(sessions).forEach(sessionId => {
            if (sessions[sessionId].timestamp < oneDayAgo) {
                delete sessions[sessionId];
            }
        });
        
        this.setItem('sessions', sessions);
    }

    // Utility Methods

    /**
     * Get storage usage information
     * @returns {Object} Storage usage stats
     */
    getStorageInfo() {
        let totalSize = 0;
        let itemCount = 0;
        
        Object.keys(localStorage).forEach(key => {
            if (key.startsWith(this.storagePrefix)) {
                totalSize += localStorage.getItem(key).length;
                itemCount++;
            }
        });
        
        return {
            totalSize,
            itemCount,
            totalSizeFormatted: this.formatBytes(totalSize),
            available: this.getAvailableStorage()
        };
    }

    /**
     * Format bytes to human readable format
     * @param {number} bytes - Number of bytes
     * @returns {string} Formatted string
     */
    formatBytes(bytes) {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    }

    /**
     * Get available storage space (estimate)
     * @returns {number} Available storage in bytes (estimate)
     */
    getAvailableStorage() {
        try {
            let i = 0;
            let testKey = 'test_storage_' + Date.now();
            let testData = '0'.repeat(1024); // 1KB chunks
            
            while (i < 10000) { // Max 10MB test
                try {
                    localStorage.setItem(testKey + i, testData);
                    i++;
                } catch (e) {
                    // Storage full, clean up test data
                    for (let j = 0; j < i; j++) {
                        localStorage.removeItem(testKey + j);
                    }
                    return i * 1024; // Return available space in bytes
                }
            }
            
            // Clean up test data
            for (let j = 0; j < i; j++) {
                localStorage.removeItem(testKey + j);
            }
            
            return i * 1024;
        } catch (error) {
            console.error('Error checking storage availability:', error);
            return 0;
        }
    }
}

// Initialize global data storage instance
window.dataStorage = new DataStorage();

// Export for module systems
if (typeof module !== 'undefined' && module.exports) {
    module.exports = DataStorage;
}
