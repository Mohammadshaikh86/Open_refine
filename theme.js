/**
 * OpenRefine Website Theme System
 * 
 * Provides dark/light theme switching with persistence
 * Includes smooth transitions and system preference detection
 * 
 * @author OpenRefine Team
 * @version 1.0.0
 */
class ThemeSystem {
    constructor() {
        this.currentTheme = this.getStoredTheme() || this.getSystemTheme();
        this.init();
    }

    /**
     * Initialize theme system
     * Sets up event listeners and applies stored theme
     */
    init() {
        this.applyTheme(this.currentTheme);
        this.setupThemeToggle();
        this.setupSystemThemeListener();
    }

    /**
     * Get stored theme from localStorage
     * @returns {string|null} Stored theme or null
     */
    getStoredTheme() {
        return localStorage.getItem('openrefine_theme');
    }

    /**
     * Get system theme preference
     * @returns {string} 'dark' or 'light'
     */
    getSystemTheme() {
        return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    }

    /**
     * Apply theme to document
     * @param {string} theme - 'dark' or 'light'
     */
    applyTheme(theme) {
        document.documentElement.setAttribute('data-theme', theme);
        document.body.classList.toggle('dark-theme', theme === 'dark');
        
        // Update theme toggle icon
        this.updateThemeIcon(theme);
        
        // Store preference
        localStorage.setItem('openrefine_theme', theme);
        this.currentTheme = theme;
    }

    /**
     * Update theme toggle icon
     * @param {string} theme - Current theme
     */
    updateThemeIcon(theme) {
        const themeToggle = document.getElementById('themeToggle');
        if (themeToggle) {
            const icon = themeToggle.querySelector('i');
            if (icon) {
                // Add transition class for smooth rotation
                themeToggle.classList.add('theme-toggle-transition');
                
                setTimeout(() => {
                    icon.className = theme === 'dark' ? 'fas fa-moon' : 'fas fa-sun';
                    themeToggle.setAttribute('aria-label', 
                        theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'
                    );
                }, 150);
                
                setTimeout(() => {
                    themeToggle.classList.remove('theme-toggle-transition');
                }, 300);
            }
        }
    }

    /**
     * Set up theme toggle button
     */
    setupThemeToggle() {
        const themeToggle = document.getElementById('themeToggle');
        if (themeToggle) {
            themeToggle.addEventListener('click', () => {
                this.toggleTheme();
            });
            
            // Set initial state
            this.updateThemeIcon(this.currentTheme);
        }
    }

    /**
     * Set up system theme change listener
     */
    setupSystemThemeListener() {
        const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
        
        mediaQuery.addEventListener('change', (e) => {
            // Only auto-switch if user hasn't manually set a preference
            if (!this.getStoredTheme()) {
                this.applyTheme(e.matches ? 'dark' : 'light');
            }
        });
    }

    /**
     * Toggle between dark and light themes
     */
    toggleTheme() {
        const newTheme = this.currentTheme === 'dark' ? 'light' : 'dark';
        this.applyTheme(newTheme);
        
        // Analytics/tracking (if needed)
        this.trackThemeChange(newTheme);
    }

    /**
     * Track theme changes for analytics
     * @param {string} theme - New theme
     */
    trackThemeChange(theme) {
        // Could be used for analytics
        console.log(`Theme changed to: ${theme}`);
    }

    /**
     * Get current theme
     * @returns {string} Current theme
     */
    getCurrentTheme() {
        return this.currentTheme;
    }

    /**
     * Force set theme (useful for external controls)
     * @param {string} theme - Theme to set
     */
    setTheme(theme) {
        if (theme === 'dark' || theme === 'light') {
            this.applyTheme(theme);
        }
    }
}

// Initialize theme system when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.themeSystem = new ThemeSystem();
});
