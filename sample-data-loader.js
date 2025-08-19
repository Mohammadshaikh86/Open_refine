/**
 * Sample Data Loader for OpenRefine Demo
 * Contains inline sample data - no external JSON files needed
 * Works with pure HTML, CSS, and JavaScript
 */

class SampleDataLoader {
    constructor() {
        // Inline sample data - no external JSON file needed
        this.sampleData = [
            {
                id: 1,
                name: "Apple Inc.",
                symbol: "AAPL",
                sector: "Technology",
                market_cap: 2800000000000,
                employees: 154000,
                founded: 1976,
                headquarters: "Cupertino, CA",
                revenue: 394328000000,
                ceo: "Tim Cook",
                website: "apple.com",
                description: "Designs, manufactures and markets smartphones, personal computers, tablets, wearables and accessories"
            },
            {
                id: 2,
                name: "Microsoft Corporation",
                symbol: "MSFT",
                sector: "Technology",
                market_cap: 2500000000000,
                employees: 221000,
                founded: 1975,
                headquarters: "Redmond, WA",
                revenue: 198270000000,
                ceo: "Satya Nadella",
                website: "microsoft.com",
                description: "Develops, licenses, and supports software, services, devices and solutions worldwide"
            },
            {
                id: 3,
                name: "Amazon.com Inc.",
                symbol: "AMZN",
                sector: "Consumer Discretionary",
                market_cap: 1600000000000,
                employees: 1608000,
                founded: 1994,
                headquarters: "Seattle, WA",
                revenue: 513983000000,
                ceo: "Andy Jassy",
                website: "amazon.com",
                description: "Online retailer and cloud computing services provider"
            },
            {
                id: 4,
                name: "Alphabet Inc.",
                symbol: "GOOGL",
                sector: "Technology",
                market_cap: 1700000000000,
                employees: 190234,
                founded: 1998,
                headquarters: "Mountain View, CA",
                revenue: 307394000000,
                ceo: "Sundar Pichai",
                website: "abc.xyz",
                description: "Multinational technology conglomerate and parent company of Google"
            },
            {
                id: 5,
                name: "Tesla Inc.",
                symbol: "TSLA",
                sector: "Automotive",
                market_cap: 800000000000,
                employees: 127855,
                founded: 2003,
                headquarters: "Austin, TX",
                revenue: 96773000000,
                ceo: "Elon Musk",
                website: "tesla.com",
                description: "Electric vehicle and clean energy company"
            },
            {
                id: 6,
                name: "Meta Platforms Inc.",
                symbol: "META",
                sector: "Technology",
                market_cap: 750000000000,
                employees: 77805,
                founded: 2004,
                headquarters: "Menlo Park, CA",
                revenue: 134902000000,
                ceo: "Mark Zuckerberg",
                website: "meta.com",
                description: "Builds technology that helps people connect, find communities and grow businesses"
            },
            {
                id: 7,
                name: "NVIDIA Corporation",
                symbol: "NVDA",
                sector: "Technology",
                market_cap: 1100000000000,
                employees: 29600,
                founded: 1993,
                headquarters: "Santa Clara, CA",
                revenue: 81462000000,
                ceo: "Jensen Huang",
                website: "nvidia.com",
                description: "Designs graphics processing units for gaming and professional markets"
            },
            {
                id: 8,
                name: "Berkshire Hathaway Inc.",
                symbol: "BRK.A",
                sector: "Financial Services",
                market_cap: 890000000000,
                employees: 383000,
                founded: 1955,
                headquarters: "Omaha, NE",
                revenue: 364482000000,
                ceo: "Warren Buffett",
                website: "berkshirehathaway.com",
                description: "Multinational conglomerate holding company"
            },
            {
                id: 9,
                name: "Johnson & Johnson",
                symbol: "JNJ",
                sector: "Healthcare",
                market_cap: 450000000000,
                employees: 152700,
                founded: 1886,
                headquarters: "New Brunswick, NJ",
                revenue: 85159000000,
                ceo: "Joaquin Duato",
                website: "jnj.com",
                description: "Multinational pharmaceutical, biotechnology, and medical technologies corporation"
            },
            {
                id: 10,
                name: "Procter & Gamble Co.",
                symbol: "PG",
                sector: "Consumer Goods",
                market_cap: 380000000000,
                employees: 101000,
                founded: 1837,
                headquarters: "Cincinnati, OH",
                revenue: 80187000000,
                ceo: "Jon Moeller",
                website: "pg.com",
                description: "Multinational consumer goods corporation"
            }
        ];
        this.currentProject = null;
    }

    /**
     * Load sample data (synchronous - no external files needed)
     * @returns {Array} Sample companies data
     */
    loadSampleData() {
        console.log('Sample data loaded:', this.sampleData);
        return this.sampleData;
    }

    /**
     * Create a new project with the sample data
     * @param {Array} data - Optional data to use, defaults to sample data
     * @returns {Object} Project object
     */
    createProject(data = null) {
        const projectData = data || this.sampleData;
        if (!projectData) {
            throw new Error('No data available to create project');
        }

        this.currentProject = {
            id: Date.now(),
            name: 'Sample Companies Project',
            created: new Date().toISOString(),
            rows: projectData.length,
            columns: Object.keys(projectData[0] || {}).length,
            data: projectData
        };

        return this.currentProject;
    }

    /**
     * Format currency values for display
     * @param {number} amount - Currency amount
     * @returns {string} Formatted currency string
     */
    formatCurrency(amount) {
        if (amount >= 1000000000000) {
            return `$${(amount / 1000000000000).toFixed(1)}T`;
        } else if (amount >= 1000000000) {
            return `$${(amount / 1000000000).toFixed(1)}B`;
        } else if (amount >= 1000000) {
            return `$${(amount / 1000000).toFixed(1)}M`;
        } else {
            return `$${amount.toLocaleString()}`;
        }
    }

    /**
     * Format large numbers for display
     * @param {number} num - Number to format
     * @returns {string} Formatted number string
     */
    formatNumber(num) {
        if (num >= 1000000) {
            return `${(num / 1000000).toFixed(1)}M`;
        } else if (num >= 1000) {
            return `${(num / 1000).toFixed(1)}K`;
        } else {
            return num.toLocaleString();
        }
    }

    /**
     * Get formatted table data for display
     * @returns {Object} Table configuration and data
     */
    getTableData() {
        const data = this.loadSampleData();
        
        return {
            headers: [
                { key: 'name', label: 'Company Name', type: 'text' },
                { key: 'symbol', label: 'Symbol', type: 'text' },
                { key: 'sector', label: 'Sector', type: 'text' },
                { key: 'market_cap', label: 'Market Cap', type: 'currency' },
                { key: 'employees', label: 'Employees', type: 'number' },
                { key: 'founded', label: 'Founded', type: 'year' },
                { key: 'headquarters', label: 'Headquarters', type: 'text' },
                { key: 'ceo', label: 'CEO', type: 'text' }
            ],
            rows: data.map(item => ({
                ...item,
                market_cap_formatted: this.formatCurrency(item.market_cap),
                employees_formatted: this.formatNumber(item.employees),
                revenue_formatted: this.formatCurrency(item.revenue)
            }))
        };
    }

    /**
     * Generate HTML table from data
     * @returns {string} HTML table string
     */
    generateTable() {
        const tableData = this.getTableData();
        
        let html = '<div class="data-table-container">';
        html += '<table class="data-table" style="width: 100%; border-collapse: collapse; margin-top: 20px;">';
        
        // Headers
        html += '<thead><tr style="background: #f8f9fa; border-bottom: 2px solid #dee2e6;">';
        tableData.headers.forEach(header => {
            html += `<th style="padding: 12px; text-align: left; font-weight: 600; color: #495057; border-bottom: 1px solid #dee2e6;">${header.label}</th>`;
        });
        html += '</tr></thead>';
        
        // Rows
        html += '<tbody>';
        tableData.rows.forEach((row, index) => {
            const bgColor = index % 2 === 0 ? '#ffffff' : '#f8f9fa';
            html += `<tr style="background: ${bgColor}; cursor: pointer;" onmouseover="this.style.background='#e3f2fd'" onmouseout="this.style.background='${bgColor}'" onclick="selectRow(${index})">`;
            
            tableData.headers.forEach(header => {
                let value = row[header.key];
                
                // Format values based on type
                if (header.type === 'currency') {
                    value = row[header.key + '_formatted'] || this.formatCurrency(value);
                } else if (header.type === 'number') {
                    value = row[header.key + '_formatted'] || this.formatNumber(value);
                }
                
                html += `<td style="padding: 12px; border-bottom: 1px solid #dee2e6; color: #495057;">${value}</td>`;
            });
            html += '</tr>';
        });
        html += '</tbody></table>';
        html += '</div>';
        
        return html;
    }

    /**
     * Export data in specified format
     * @param {string} format - Export format ('csv', 'json')
     * @param {Array} data - Data to export (optional)
     */
    exportData(format = 'csv', data = null) {
        const exportData = data || this.sampleData;
        let exportContent = '';
        let filename = '';
        let mimeType = '';

        switch (format.toLowerCase()) {
            case 'csv':
                const headers = Object.keys(exportData[0]);
                exportContent = headers.join(',') + '\n';
                exportContent += exportData.map(row => 
                    headers.map(header => {
                        const value = row[header];
                        // Escape quotes and wrap in quotes if contains comma
                        if (typeof value === 'string' && (value.includes(',') || value.includes('"'))) {
                            return `"${value.replace(/"/g, '""')}"`;
                        }
                        return value;
                    }).join(',')
                ).join('\n');
                filename = 'sample-companies.csv';
                mimeType = 'text/csv';
                break;
            case 'json':
            default:
                exportContent = JSON.stringify(exportData, null, 2);
                filename = 'sample-companies.json';
                mimeType = 'application/json';
                break;
        }

        // Create download link
        const blob = new Blob([exportContent], { type: mimeType });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    }

    /**
     * Simulate data cleaning operations
     * @param {string} operation - Type of operation
     * @param {Array} data - Data to operate on
     * @returns {Object} Operation result
     */
    simulateOperation(operation, data = null) {
        const workingData = data || this.sampleData;
        
        switch (operation) {
            case 'remove_duplicates':
                return {
                    operation: 'Remove Duplicates',
                    before: workingData.length,
                    after: workingData.length, // No duplicates in sample data
                    message: 'No duplicate rows found.'
                };
                
            case 'standardize_text':
                return {
                    operation: 'Standardize Text',
                    before: workingData.length,
                    after: workingData.length,
                    message: 'Text formatting standardized across all text fields.'
                };
                
            case 'fill_empty':
                return {
                    operation: 'Fill Empty Cells',
                    before: workingData.length,
                    after: workingData.length,
                    message: 'No empty cells found in the dataset.'
                };
                
            case 'validate_data':
                return {
                    operation: 'Validate Data',
                    before: workingData.length,
                    after: workingData.length,
                    message: 'All data validated successfully. No errors found.'
                };
                
            default:
                return {
                    operation: 'Unknown Operation',
                    before: workingData.length,
                    after: workingData.length,
                    message: 'Operation not recognized.'
                };
        }
    }
}

// Global functions for table interactions
function selectRow(index) {
    // Remove previous selections
    document.querySelectorAll('.data-table tr').forEach(row => {
        row.style.background = '';
    });
    
    // Highlight selected row
    const rows = document.querySelectorAll('.data-table tbody tr');
    if (rows[index]) {
        rows[index].style.background = '#e3f2fd';
        showNotification(`Row ${index + 1} selected. In OpenRefine, you could now apply transformations to this record.`, 'info');
    }
}

function showNotification(message, type = 'info') {
    // Create notification element
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 15px 20px;
        border-radius: 6px;
        font-size: 14px;
        font-weight: 500;
        z-index: 1000;
        max-width: 300px;
        word-wrap: break-word;
        animation: slideIn 0.3s ease-out;
        box-shadow: 0 4px 12px rgba(0,0,0,0.15);
    `;

    // Style based on type
    switch (type) {
        case 'success':
            notification.style.background = '#d4edda';
            notification.style.color = '#155724';
            notification.style.border = '1px solid #c3e6cb';
            break;
        case 'error':
            notification.style.background = '#f8d7da';
            notification.style.color = '#721c24';
            notification.style.border = '1px solid #f5c6cb';
            break;
        case 'warning':
            notification.style.background = '#fff3cd';
            notification.style.color = '#856404';
            notification.style.border = '1px solid #ffeaa7';
            break;
        default:
            notification.style.background = '#d1ecf1';
            notification.style.color = '#0c5460';
            notification.style.border = '1px solid #bee5eb';
            break;
    }

    notification.textContent = message;
    document.body.appendChild(notification);

    // Remove after 4 seconds
    setTimeout(() => {
        if (notification.parentNode) {
            notification.style.animation = 'slideOut 0.3s ease-in';
            setTimeout(() => {
                document.body.removeChild(notification);
            }, 300);
        }
    }, 4000);
}

// Make SampleDataLoader available globally
window.SampleDataLoader = SampleDataLoader;

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    window.dataLoader = new SampleDataLoader();
    console.log('Sample Data Loader initialized with inline data - no external files needed');
});
