/**
 * OpenRefine Website Search Functionality
 * 
 * Provides comprehensive search across documentation, blog posts, and content
 * Includes keyboard shortcuts and real-time search suggestions
 * 
 * @author OpenRefine Team
 * @version 1.0.0
 */
class SearchSystem {
    constructor() {
        this.searchData = this.initializeSearchData();
        this.isSearchOpen = false;
        this.currentFocus = -1;
        this.init();
    }

    /**
     * Initialize search system
     * Sets up event listeners and keyboard shortcuts
     */
    init() {
        this.setupSearchBox();
        this.setupKeyboardShortcuts();
        this.setupSearchResults();
    }

    /**
     * Initialize searchable content data
     * @returns {Array} Array of searchable content objects
     */
    initializeSearchData() {
        return [
            {
                title: "Getting Started",
                content: "Download and install OpenRefine to start cleaning your data",
                url: "documentation.html#getting-started",
                category: "Documentation"
            },
            {
                title: "Data Import",
                content: "Learn how to import CSV, Excel, and JSON files into OpenRefine",
                url: "documentation.html#data-import",
                category: "Documentation"
            },
            {
                title: "Faceting and Filtering",
                content: "Use facets to explore and filter your data effectively",
                url: "documentation.html#faceting",
                category: "Documentation"
            },
            {
                title: "Text Clustering",
                content: "Clean up inconsistent text entries using clustering algorithms",
                url: "documentation.html#clustering",
                category: "Documentation"
            },
            {
                title: "GREL Expressions",
                content: "Use Google Refine Expression Language for advanced transformations",
                url: "documentation.html#grel",
                category: "Documentation"
            },
            {
                title: "Download OpenRefine",
                content: "Get the latest version of OpenRefine for Windows, Mac, or Linux",
                url: "download.html",
                category: "Download"
            },
            {
                title: "Community Forum",
                content: "Join discussions, ask questions, and share knowledge with other users",
                url: "forum.html",
                category: "Community"
            },
            {
                title: "Blog - Latest Updates",
                content: "Read about new features, tutorials, and community highlights",
                url: "blog.html",
                category: "Blog"
            },
            {
                title: "GitHub Repository",
                content: "Access source code, report issues, and contribute to development",
                url: "github.html",
                category: "Development"
            },
            {
                title: "Donate",
                content: "Support OpenRefine development through donations",
                url: "donate.html",
                category: "Support"
            }
        ];
    }

    /**
     * Set up search box functionality
     */
    setupSearchBox() {
        const searchInputs = document.querySelectorAll('.search-input');
        
        searchInputs.forEach(input => {
            input.addEventListener('input', (e) => this.handleSearch(e));
            input.addEventListener('focus', () => this.showSearchResults());
            input.addEventListener('blur', () => this.hideSearchResults());
            input.addEventListener('keydown', (e) => this.handleSearchNavigation(e));
        });

        // Close search when clicking outside
        document.addEventListener('click', (e) => {
            if (!e.target.closest('.search-container')) {
                this.hideSearchResults();
            }
        });
    }

    /**
     * Set up keyboard shortcuts (Cmd+K / Ctrl+K)
     */
    setupKeyboardShortcuts() {
        document.addEventListener('keydown', (e) => {
            // Check for Cmd+K (Mac) or Ctrl+K (Windows/Linux)
            if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
                e.preventDefault();
                this.focusSearch();
            }
            
            // Escape to close search
            if (e.key === 'Escape') {
                this.hideSearchResults();
                document.querySelector('.search-input')?.blur();
            }
        });
    }

    /**
     * Set up search results container
     */
    setupSearchResults() {
        const searchContainers = document.querySelectorAll('.search-container');
        
        searchContainers.forEach(container => {
            if (!container.querySelector('.search-results')) {
                const resultsContainer = document.createElement('div');
                resultsContainer.className = 'search-results';
                resultsContainer.setAttribute('role', 'listbox');
                resultsContainer.setAttribute('aria-label', 'Search results');
                container.appendChild(resultsContainer);
            }
        });
    }

    /**
     * Focus on search input
     */
    focusSearch() {
        const searchInput = document.querySelector('.search-input');
        if (searchInput) {
            searchInput.focus();
            searchInput.select();
        }
    }

    /**
     * Handle search input
     * @param {Event} e - Input event
     */
    handleSearch(e) {
        const query = e.target.value.trim();
        
        if (query.length < 2) {
            this.hideSearchResults();
            return;
        }

        const results = this.performSearch(query);
        this.displayResults(results, e.target);
    }

    /**
     * Perform search on data
     * @param {string} query - Search query
     * @returns {Array} Array of matching results
     */
    performSearch(query) {
        const searchTerm = query.toLowerCase();
        
        return this.searchData
            .filter(item => 
                item.title.toLowerCase().includes(searchTerm) ||
                item.content.toLowerCase().includes(searchTerm) ||
                item.category.toLowerCase().includes(searchTerm)
            )
            .sort((a, b) => {
                // Prioritize title matches
                const aTitleMatch = a.title.toLowerCase().includes(searchTerm);
                const bTitleMatch = b.title.toLowerCase().includes(searchTerm);
                
                if (aTitleMatch && !bTitleMatch) return -1;
                if (!aTitleMatch && bTitleMatch) return 1;
                
                return a.title.localeCompare(b.title);
            })
            .slice(0, 8); // Limit to 8 results
    }

    /**
     * Display search results
     * @param {Array} results - Search results
     * @param {Element} searchInput - Search input element
     */
    displayResults(results, searchInput) {
        const container = searchInput.closest('.search-container');
        const resultsContainer = container.querySelector('.search-results');
        
        if (!results.length) {
            resultsContainer.innerHTML = `
                <div class="search-result no-results">
                    <i class="fas fa-search" aria-hidden="true"></i>
                    <span>No results found</span>
                </div>
            `;
        } else {
            resultsContainer.innerHTML = results.map((result, index) => `
                <a href="${result.url}" class="search-result" role="option" data-index="${index}">
                    <div class="result-header">
                        <span class="result-title">${this.highlightMatch(result.title, searchInput.value)}</span>
                        <span class="result-category">${result.category}</span>
                    </div>
                    <div class="result-content">${this.highlightMatch(result.content, searchInput.value)}</div>
                </a>
            `).join('');
        }
        
        this.showSearchResults();
        this.currentFocus = -1;
    }

    /**
     * Highlight matching text in search results
     * @param {string} text - Text to highlight
     * @param {string} query - Search query
     * @returns {string} Text with highlighted matches
     */
    highlightMatch(text, query) {
        if (!query.trim()) return text;
        
        const regex = new RegExp(`(${query.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi');
        return text.replace(regex, '<mark>$1</mark>');
    }

    /**
     * Handle keyboard navigation in search results
     * @param {Event} e - Keyboard event
     */
    handleSearchNavigation(e) {
        const resultsContainer = e.target.closest('.search-container').querySelector('.search-results');
        const results = resultsContainer.querySelectorAll('.search-result:not(.no-results)');
        
        if (!results.length) return;
        
        switch (e.key) {
            case 'ArrowDown':
                e.preventDefault();
                this.currentFocus = Math.min(this.currentFocus + 1, results.length - 1);
                this.updateFocus(results);
                break;
                
            case 'ArrowUp':
                e.preventDefault();
                this.currentFocus = Math.max(this.currentFocus - 1, -1);
                this.updateFocus(results);
                break;
                
            case 'Enter':
                e.preventDefault();
                if (this.currentFocus >= 0 && results[this.currentFocus]) {
                    results[this.currentFocus].click();
                }
                break;
        }
    }

    /**
     * Update focus styling for keyboard navigation
     * @param {NodeList} results - Search result elements
     */
    updateFocus(results) {
        results.forEach((result, index) => {
            result.classList.toggle('focused', index === this.currentFocus);
        });
    }

    /**
     * Show search results container
     */
    showSearchResults() {
        const resultsContainers = document.querySelectorAll('.search-results');
        resultsContainers.forEach(container => {
            container.style.display = 'block';
        });
        this.isSearchOpen = true;
    }

    /**
     * Hide search results container
     */
    hideSearchResults() {
        setTimeout(() => {
            const resultsContainers = document.querySelectorAll('.search-results');
            resultsContainers.forEach(container => {
                container.style.display = 'none';
            });
            this.isSearchOpen = false;
            this.currentFocus = -1;
        }, 200); // Delay to allow click events
    }
}

// Initialize search system when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new SearchSystem();
});
