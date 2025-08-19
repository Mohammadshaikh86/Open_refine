/**
 * OpenRefine Work Page Manager
 * 
 * Handles all functionality for the work page including:
 * - File upload and drag & drop
 * - Multiple data source handling
 * - Data preview and validation
 * - Project creation and management
 * - Local storage integration
 * 
 * @author OpenRefine Team
 * @version 1.0.0
 */
class WorkManager {
    constructor() {
        this.currentDataSource = 'computer';
        this.uploadedFiles = [];
        this.fileAnalysis = [];
        this.webUrls = [];
        this.projects = this.loadProjects();
        this.init();
    }

    /**
     * Initialize the work manager
     */
    init() {
        console.log('Initializing WorkManager...');
        this.setupFileUpload();
        this.setupDataSourceSwitching();
        this.setupNextButton();
        this.setupSidebarNavigation();
        this.loadStoredData();
        console.log('WorkManager initialized successfully');
    }

    /**
     * Setup file upload functionality
     */
    setupFileUpload() {
        const fileInput = this.createFileInput();
        const chooseFilesBtn = document.querySelector('.choose-files-btn');
        const uploadBox = document.querySelector('.upload-box');

        if (!chooseFilesBtn || !uploadBox) {
            console.warn('Upload interface elements not found');
            return;
        }

        // File input change handler
        fileInput.addEventListener('change', (e) => {
            this.handleFileSelection(e.target.files);
        });

        // Choose files button
        chooseFilesBtn.addEventListener('click', () => {
            fileInput.click();
        });

        // Drag and drop
        uploadBox.addEventListener('dragover', (e) => {
            e.preventDefault();
            uploadBox.classList.add('drag-over');
        });

        uploadBox.addEventListener('dragleave', (e) => {
            e.preventDefault();
            uploadBox.classList.remove('drag-over');
        });

        uploadBox.addEventListener('drop', (e) => {
            e.preventDefault();
            uploadBox.classList.remove('drag-over');
            this.handleFileSelection(e.dataTransfer.files);
        });
    }

    /**
     * Create hidden file input
     */
    createFileInput() {
        // Remove existing file input if it exists
        const existingInput = document.getElementById('file-input');
        if (existingInput) {
            existingInput.remove();
        }

        const fileInput = document.createElement('input');
        fileInput.type = 'file';
        fileInput.accept = '.csv,.tsv,.txt,.xls,.xlsx,.json,.xml,.rdf,.ods';
        fileInput.multiple = true;
        fileInput.style.display = 'none';
        fileInput.id = 'file-input';
        document.body.appendChild(fileInput);
        return fileInput;
    }

    /**
     * Handle file selection with enhanced analysis
     */
    async handleFileSelection(files) {
        const fileArray = Array.from(files);
        
        if (fileArray.length === 0) {
            this.showMessage('No files selected', 'warning');
            return;
        }

        this.showMessage('Analyzing files...', 'info');
        
        try {
            const validFiles = this.validateFiles(fileArray);
            
            if (validFiles.length === 0) {
                this.showMessage('No valid files selected. Please choose supported file formats.', 'error');
                return;
            }

            // Analyze files for enhanced display
            const fileAnalysis = await this.analyzeFiles(validFiles);

            this.uploadedFiles = validFiles;
            this.fileAnalysis = fileAnalysis;
            this.updateFileDisplay();
            this.storeUploadedFiles();
            
            if (validFiles.length < fileArray.length) {
                const invalidCount = fileArray.length - validFiles.length;
                this.showMessage(`${validFiles.length} valid files selected. ${invalidCount} files were rejected.`, 'warning');
            } else {
                this.showMessage(`${validFiles.length} file(s) analyzed and ready!`, 'success');
            }
        } catch (error) {
            console.error('Error analyzing files:', error);
            this.showMessage('Error analyzing files. Please try again.', 'error');
        }
    }

    /**
     * Validate file types and sizes
     */
    validateFiles(files) {
        const supportedExtensions = [
            '.csv', '.tsv', '.txt', '.tab',
            '.xls', '.xlsx',
            '.json',
            '.xml', '.rdf',
            '.ods'
        ];

        return files.filter(file => {
            const fileName = file.name.toLowerCase();
            const hasValidExtension = supportedExtensions.some(ext => fileName.endsWith(ext));
            const hasValidSize = file.size <= 100 * 1024 * 1024; // 100MB limit
            
            return hasValidExtension && hasValidSize;
        });
    }

    /**
     * Analyze files for enhanced display
     */
    async analyzeFiles(files) {
        const analysis = [];
        
        for (const file of files) {
            try {
                const fileAnalysis = await this.analyzeFile(file);
                analysis.push({
                    file: file,
                    analysis: fileAnalysis
                });
            } catch (error) {
                console.warn(`Failed to analyze ${file.name}:`, error);
                analysis.push({
                    file: file,
                    analysis: {
                        preview: 'Preview not available',
                        rows: 0,
                        columns: 0,
                        size: file.size
                    }
                });
            }
        }
        
        return analysis;
    }

    /**
     * Analyze individual file
     */
    analyzeFile(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            
            reader.onload = (e) => {
                try {
                    const content = e.target.result;
                    let preview = '';
                    let rows = 0;
                    let columns = 0;
                    
                    if (file.type === 'application/json' || file.name.toLowerCase().endsWith('.json')) {
                        try {
                            const jsonData = JSON.parse(content);
                            preview = JSON.stringify(jsonData, null, 2).substring(0, 500);
                            if (Array.isArray(jsonData)) {
                                rows = jsonData.length;
                                columns = jsonData.length > 0 ? Object.keys(jsonData[0]).length : 0;
                            }
                        } catch (error) {
                            preview = content.substring(0, 500);
                        }
                    } else {
                        // CSV, TSV, or other text files
                        const lines = content.split('\n');
                        rows = lines.length;
                        if (rows > 0) {
                            const firstLine = lines[0];
                            columns = firstLine.split(/[,\t;|]/).length;
                        }
                        preview = lines.slice(0, 10).join('\n');
                    }
                    
                    resolve({
                        preview: preview,
                        rows: rows,
                        columns: columns,
                        size: file.size,
                        type: this.getFileTypeDescription(file)
                    });
                } catch (error) {
                    reject(error);
                }
            };
            
            reader.onerror = () => reject(new Error('Failed to read file'));
            reader.readAsText(file, 'UTF-8');
        });
    }

    /**
     * Get file type description
     */
    getFileTypeDescription(file) {
        const extension = file.name.split('.').pop().toLowerCase();
        const typeMap = {
            'csv': 'Comma Separated Values',
            'tsv': 'Tab Separated Values',
            'txt': 'Text File',
            'json': 'JSON Data',
            'xml': 'XML Document',
            'xlsx': 'Excel Spreadsheet',
            'xls': 'Excel Spreadsheet (Legacy)',
            'ods': 'OpenDocument Spreadsheet'
        };
        return typeMap[extension] || 'Unknown Format';
    }

    /**
     * Update file display with enhanced information
     */
    updateFileDisplay() {
        const noFileText = document.querySelector('.no-file-text');
        const dragDropText = document.querySelector('.drag-drop-text');

        if (this.uploadedFiles.length > 0) {
            const fileNames = this.uploadedFiles.map(file => file.name).join(', ');
            noFileText.textContent = `${this.uploadedFiles.length} file(s) selected`;
            noFileText.title = fileNames;
            dragDropText.textContent = 'Drop more files to add them';

            this.createEnhancedFileListDisplay();
        } else {
            noFileText.textContent = 'No file chosen';
            dragDropText.textContent = 'Drag files here';
            this.removeFileListDisplay();
        }
    }

    /**
     * Create enhanced file list display
     */
    createEnhancedFileListDisplay() {
        let fileList = document.querySelector('.file-list');
        if (!fileList) {
            fileList = document.createElement('div');
            fileList.className = 'file-list enhanced';
            document.querySelector('.file-upload-area').appendChild(fileList);
        }

        fileList.innerHTML = '';
        
        this.fileAnalysis.forEach((item, index) => {
            const { file, analysis } = item;
            const fileItem = document.createElement('div');
            fileItem.className = 'file-item enhanced';
            
            fileItem.innerHTML = `
                <div class="file-main-info">
                    <span class="file-name" title="${file.name}">${file.name}</span>
                    <span class="file-size">${this.formatFileSize(file.size)}</span>
                    <button class="remove-file-btn" data-index="${index}" title="Remove file">×</button>
                </div>
                <div class="file-details">
                    <span class="file-type">${analysis.type}</span>
                    ${analysis.rows > 0 ? `<span class="file-rows">${analysis.rows} rows</span>` : ''}
                    ${analysis.columns > 0 ? `<span class="file-columns">${analysis.columns} columns</span>` : ''}
                    <button class="preview-btn" data-index="${index}">Preview</button>
                </div>
                <div class="file-preview" id="preview-${index}" style="display: none;">
                    <pre>${analysis.preview}</pre>
                </div>
            `;
            
            fileList.appendChild(fileItem);
        });

        // Add event listeners
        this.setupFileListEventListeners();
        this.addEnhancedFileListCSS();
    }

    /**
     * Setup event listeners for file list
     */
    setupFileListEventListeners() {
        document.querySelectorAll('.remove-file-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const index = parseInt(e.target.dataset.index);
                this.removeFile(index);
            });
        });

        document.querySelectorAll('.preview-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const index = parseInt(e.target.dataset.index);
                this.toggleFilePreview(index);
            });
        });
    }

    /**
     * Toggle file preview display
     */
    toggleFilePreview(index) {
        const preview = document.getElementById(`preview-${index}`);
        const btn = document.querySelector(`[data-index="${index}"].preview-btn`);
        
        if (preview && btn) {
            if (preview.style.display === 'none') {
                preview.style.display = 'block';
                btn.textContent = 'Hide Preview';
            } else {
                preview.style.display = 'none';
                btn.textContent = 'Preview';
            }
        }
    }

    /**
     * Remove file from uploaded files
     */
    removeFile(index) {
        this.uploadedFiles.splice(index, 1);
        this.fileAnalysis.splice(index, 1);
        this.updateFileDisplay();
        this.storeUploadedFiles();
        this.showMessage('File removed', 'info');
    }

    /**
     * Remove file list display
     */
    removeFileListDisplay() {
        const fileList = document.querySelector('.file-list');
        if (fileList) {
            fileList.remove();
        }
    }

    /**
     * Format file size for display
     */
    formatFileSize(bytes) {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    }

    /**
     * Setup data source switching - now functional
     */
    setupDataSourceSwitching() {
        const sourceOptions = document.querySelectorAll('.source-option');
        
        sourceOptions.forEach(option => {
            option.addEventListener('click', (e) => {
                e.preventDefault();
                
                // Remove active class from all options
                sourceOptions.forEach(opt => opt.classList.remove('active'));
                
                // Add active class to clicked option
                option.classList.add('active');
                
                // Determine which option was clicked
                const optionText = option.textContent.trim().toLowerCase();
                
                if (optionText.includes('computer')) {
                    this.currentDataSource = 'computer';
                    this.showComputerUpload();
                    this.showNotification('File upload from computer selected', 'info');
                } else if (optionText.includes('web') || optionText.includes('url')) {
                    this.currentDataSource = 'web';
                    this.showWebUpload();
                    this.showNotification('Web URL data source selected', 'info');
                } else if (optionText.includes('clipboard')) {
                    this.currentDataSource = 'clipboard';
                    this.showClipboardUpload();
                    this.showNotification('Clipboard data source selected', 'info');
                } else if (optionText.includes('database')) {
                    this.currentDataSource = 'database';
                    this.showDatabaseUpload();
                    this.showNotification('Database connection selected', 'info');
                }
                
                this.storeDataSource();
            });
        });
    }

    /**
     * Show computer upload interface
     */
    showComputerUpload() {
        const uploadSection = document.querySelector('.upload-section');
        uploadSection.innerHTML = `
            <p class="upload-instruction">Locate one or more files on your computer to upload:</p>
            <div class="file-upload-area">
                <div class="upload-box">
                    <button class="choose-files-btn">Choose Files</button>
                    <span class="no-file-text">No file chosen</span>
                    <div class="drag-drop-text">Drag files here</div>
                </div>
            </div>
            <button class="next-btn">Next »</button>
        `;
        this.setupFileUpload();
        this.setupNextButton();
    }

    /**
     * Show web URL upload interface
     */
    showWebUpload() {
        const uploadSection = document.querySelector('.upload-section');
        uploadSection.innerHTML = `
            <p class="upload-instruction">Enter one or more web addresses (URLs) to fetch data:</p>
            <div class="web-upload-area">
                <div class="url-input-container">
                    <textarea id="url-input" placeholder="Enter URLs, one per line:
https://example.com/data.csv
https://example.com/data.json
https://example.com/data.xml" 
                        style="width: 100%; height: 120px; padding: 10px; border: 1px solid #ccc; border-radius: 4px; font-family: monospace; font-size: 13px; resize: vertical;"></textarea>
                </div>
                <div style="margin-top: 10px;">
                    <button onclick="workManager.validateUrls()" class="btn-secondary" style="margin-right: 10px;">Validate URLs</button>
                    <button onclick="workManager.addUrlsToProject()" class="btn-primary">Add URLs</button>
                </div>
            </div>
            <button class="next-btn">Next »</button>
        `;
        this.setupNextButton();
    }

    /**
     * Show clipboard upload interface
     */
    showClipboardUpload() {
        const uploadSection = document.querySelector('.upload-section');
        uploadSection.innerHTML = `
            <p class="upload-instruction">Paste your data directly from clipboard:</p>
            <div class="clipboard-upload-area">
                <div class="clipboard-input-container">
                    <textarea id="clipboard-input" placeholder="Paste your data here (CSV, TSV, JSON, etc.):
Company,Symbol,Sector
Apple Inc,AAPL,Technology
Microsoft,MSFT,Technology
Amazon,AMZN,Consumer Discretionary" 
                        style="width: 100%; height: 150px; padding: 10px; border: 1px solid #ccc; border-radius: 4px; font-family: monospace; font-size: 12px; resize: vertical;"></textarea>
                </div>
                <div style="margin-top: 10px; display: flex; gap: 10px;">
                    <select id="data-format" style="padding: 6px; border: 1px solid #ccc; border-radius: 4px;">
                        <option value="auto">Auto-detect format</option>
                        <option value="csv">CSV</option>
                        <option value="tsv">TSV</option>
                        <option value="json">JSON</option>
                        <option value="xml">XML</option>
                    </select>
                    <button onclick="workManager.parseClipboardData()" class="btn-secondary">Parse Data</button>
                    <button onclick="workManager.clearClipboard()" class="btn-outline">Clear</button>
                </div>
            </div>
            <button class="next-btn">Next »</button>
        `;
        this.setupNextButton();
    }

    /**
     * Show database connection interface
     */
    showDatabaseUpload() {
        const uploadSection = document.querySelector('.upload-section');
        uploadSection.innerHTML = `
            <p class="upload-instruction">Connect to a database to import data:</p>
            <div class="database-upload-area">
                <div class="connection-form" style="background: #f9f9f9; padding: 20px; border-radius: 6px; border: 1px solid #ddd;">
                    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 15px; margin-bottom: 15px;">
                        <div>
                            <label style="display: block; margin-bottom: 5px; font-weight: 500; color: #333;">Database Type:</label>
                            <select id="db-type" style="width: 100%; padding: 8px; border: 1px solid #ccc; border-radius: 4px;">
                                <option value="mysql">MySQL</option>
                                <option value="postgresql">PostgreSQL</option>
                                <option value="sqlite">SQLite</option>
                                <option value="mongodb">MongoDB</option>
                                <option value="mssql">SQL Server</option>
                            </select>
                        </div>
                        <div>
                            <label style="display: block; margin-bottom: 5px; font-weight: 500; color: #333;">Host:</label>
                            <input type="text" id="db-host" placeholder="localhost" style="width: 100%; padding: 8px; border: 1px solid #ccc; border-radius: 4px;">
                        </div>
                        <div>
                            <label style="display: block; margin-bottom: 5px; font-weight: 500; color: #333;">Port:</label>
                            <input type="number" id="db-port" placeholder="3306" style="width: 100%; padding: 8px; border: 1px solid #ccc; border-radius: 4px;">
                        </div>
                        <div>
                            <label style="display: block; margin-bottom: 5px; font-weight: 500; color: #333;">Database:</label>
                            <input type="text" id="db-name" placeholder="database_name" style="width: 100%; padding: 8px; border: 1px solid #ccc; border-radius: 4px;">
                        </div>
                        <div>
                            <label style="display: block; margin-bottom: 5px; font-weight: 500; color: #333;">Username:</label>
                            <input type="text" id="db-username" placeholder="username" style="width: 100%; padding: 8px; border: 1px solid #ccc; border-radius: 4px;">
                        </div>
                        <div>
                            <label style="display: block; margin-bottom: 5px; font-weight: 500; color: #333;">Password:</label>
                            <input type="password" id="db-password" placeholder="password" style="width: 100%; padding: 8px; border: 1px solid #ccc; border-radius: 4px;">
                        </div>
                    </div>
                    <div style="margin-bottom: 15px;">
                        <label style="display: block; margin-bottom: 5px; font-weight: 500; color: #333;">SQL Query:</label>
                        <textarea id="sql-query" placeholder="SELECT * FROM table_name LIMIT 100;" style="width: 100%; height: 80px; padding: 8px; border: 1px solid #ccc; border-radius: 4px; font-family: monospace; font-size: 12px;"></textarea>
                    </div>
                    <div style="display: flex; gap: 10px;">
                        <button onclick="workManager.testConnection()" class="btn-secondary">Test Connection</button>
                        <button onclick="workManager.executeQuery()" class="btn-primary">Execute Query</button>
                    </div>
                </div>
            </div>
            <button class="next-btn">Next »</button>
        `;
        this.setupNextButton();
    }

    /**
     * Validate URLs for web upload
     */
    validateUrls() {
        const urlInput = document.getElementById('url-input');
        const urls = urlInput.value.split('\n').filter(url => url.trim());
        
        if (urls.length === 0) {
            this.showNotification('Please enter at least one URL', 'warning');
            return;
        }
        
        const validUrls = [];
        const invalidUrls = [];
        
        urls.forEach(url => {
            try {
                new URL(url.trim());
                validUrls.push(url.trim());
            } catch {
                invalidUrls.push(url.trim());
            }
        });
        
        if (invalidUrls.length > 0) {
            this.showNotification(`Found ${invalidUrls.length} invalid URLs. Please check and correct them.`, 'warning');
        } else {
            this.showNotification(`All ${validUrls.length} URLs are valid!`, 'success');
        }
    }

    /**
     * Add URLs to project
     */
    addUrlsToProject() {
        const urlInput = document.getElementById('url-input');
        const urls = urlInput.value.split('\n').filter(url => url.trim());
        
        if (urls.length === 0) {
            this.showNotification('Please enter at least one URL', 'warning');
            return;
        }
        
        this.webUrls = urls.map(url => url.trim());
        this.showNotification(`Added ${this.webUrls.length} URLs to project`, 'success');
    }

    /**
     * Parse clipboard data
     */
    parseClipboardData() {
        const clipboardInput = document.getElementById('clipboard-input');
        const format = document.getElementById('data-format').value;
        const data = clipboardInput.value.trim();
        
        if (!data) {
            this.showNotification('Please paste some data first', 'warning');
            return;
        }
        
        try {
            // Simple parsing simulation
            let parsedData;
            if (format === 'csv' || format === 'auto') {
                const lines = data.split('\n');
                parsedData = {
                    rows: lines.length,
                    columns: lines[0] ? lines[0].split(',').length : 0
                };
            } else if (format === 'json') {
                parsedData = JSON.parse(data);
            }
            
            this.showNotification(`Data parsed successfully! Format: ${format.toUpperCase()}`, 'success');
        } catch (error) {
            this.showNotification('Error parsing data. Please check the format.', 'error');
        }
    }

    /**
     * Clear clipboard input
     */
    clearClipboard() {
        const clipboardInput = document.getElementById('clipboard-input');
        clipboardInput.value = '';
        this.showNotification('Clipboard cleared', 'info');
    }

    /**
     * Test database connection
     */
    testConnection() {
        const dbType = document.getElementById('db-type').value;
        const host = document.getElementById('db-host').value;
        const port = document.getElementById('db-port').value;
        
        if (!host) {
            this.showNotification('Please enter a host address', 'warning');
            return;
        }
        
        // Simulate connection test
        setTimeout(() => {
            this.showNotification(`Connection test to ${dbType} database successful! (simulated)`, 'success');
        }, 1000);
        
        this.showNotification('Testing connection...', 'info');
    }

    /**
     * Execute database query
     */
    executeQuery() {
        const query = document.getElementById('sql-query').value.trim();
        
        if (!query) {
            this.showNotification('Please enter a SQL query', 'warning');
            return;
        }
        
        // Simulate query execution
        setTimeout(() => {
            this.showNotification(`Query executed successfully! Found sample results. (simulated)`, 'success');
        }, 1500);
        
        this.showNotification('Executing query...', 'info');
    }

    /**
     * Setup next button functionality
     */
    setupNextButton() {
        const nextBtn = document.querySelector('.next-btn');
        if (nextBtn) {
            nextBtn.addEventListener('click', () => {
                this.proceedToNextStep();
            });
        }
    }

    /**
     * Setup sidebar navigation
     */
    setupSidebarNavigation() {
        const sidebarItems = document.querySelectorAll('.sidebar-item');
        
        sidebarItems.forEach(item => {
            item.addEventListener('click', (event) => {
                const action = item.textContent.trim();
                this.handleSidebarAction(action, item);
            });
        });
    }

    /**
     * Handle sidebar actions
     */
    handleSidebarAction(action, clickedItem) {
        // Remove active class from all items
        document.querySelectorAll('.sidebar-item').forEach(item => {
            item.classList.remove('active');
        });

        // Add active class to clicked item
        if (clickedItem) {
            clickedItem.classList.add('active');
        }

        switch(action) {
            case 'Create project':
                this.showCreateProject();
                break;
            case 'Open project':
                this.showOpenProject();
                break;
            case 'Import project':
                this.showImportProject();
                break;
            case 'Language settings':
                this.showLanguageSettings();
                break;
            case 'Extensions':
                this.showExtensions();
                break;
        }
    }

    /**
     * Show create project interface (current page)
     */
    showCreateProject() {
        const contentArea = document.querySelector('.content-area');
        this.resetInterface();
        contentArea.innerHTML = this.getCreateProjectHTML();
        this.attachEventListeners();
    }

    /**
     * Reset interface to initial state
     */
    resetInterface() {
        this.uploadedFiles = [];
        this.fileAnalysis = [];
        this.webUrls = [];
        this.currentDataSource = 'computer';
    }

    /**
     * Get create project HTML content
     */
    getCreateProjectHTML() {
        return `
            <div class="project-creation">
                <h2 class="section-title">Create a project by importing data. What kinds of data files can I import?</h2>
                <p class="section-description">
                    TSV, CSV, *SV, Excel (.xls and .xlsx), JSON, XML, RDF as XML, and Google Data documents are all supported. Support for other formats can be added with OpenRefine extensions.
                </p>

                <div class="data-source-section">
                    <h3 class="source-title">Get data from</h3>
                    <div class="source-options">
                        <div class="source-option active">
                            <span class="option-label">This Computer</span>
                        </div>
                        <div class="source-option">
                            <span class="option-label">Web Addresses (URLs)</span>
                        </div>
                        <div class="source-option">
                            <span class="option-label">Clipboard</span>
                        </div>
                        <div class="source-option">
                            <span class="option-label">Database</span>
                        </div>
                    </div>
                </div>

                <div class="upload-section">
                    <p class="upload-instruction">Locate one or more files on your computer to upload:</p>
                    <div class="file-upload-area">
                        <div class="upload-box">
                            <button class="choose-files-btn">Choose Files</button>
                            <span class="no-file-text">No file chosen</span>
                            <div class="drag-drop-text">Drag files here</div>
                        </div>
                    </div>
                    <button class="next-btn">Next »</button>
                </div>

                <!-- Demo Section with Sample Data -->
                <div class="demo-section" style="margin: 30px 0; padding: 20px; background: #f8f9fa; border-radius: 8px; border-left: 4px solid #006699;">
                    <h3 style="margin: 0 0 15px 0; color: #006699; display: flex; align-items: center; gap: 10px;">
                        <i class="fas fa-play-circle"></i>
                        Try OpenRefine with Sample Data
                    </h3>
                    <p style="margin: 0 0 15px 0; color: #666;">
                        Get started quickly with our sample companies dataset. Click below to load and explore data cleaning features.
                    </p>
                    <div style="display: flex; gap: 10px; margin-bottom: 20px;">
                        <button class="btn btn-primary" onclick="loadSampleData()" style="background: #006699; color: white; border: none; padding: 10px 20px; border-radius: 6px; cursor: pointer;">
                            <i class="fas fa-database" style="margin-right: 8px;"></i>
                            Load Sample Companies Data
                        </button>
                        <button class="btn btn-secondary" onclick="showDataPreview()" style="background: #6c757d; color: white; border: none; padding: 10px 20px; border-radius: 6px; cursor: pointer;">
                            <i class="fas fa-eye" style="margin-right: 8px;"></i>
                            Preview Data
                        </button>
                    </div>
                    
                    <!-- Data Preview Table -->
                    <div id="dataPreview" style="margin-top: 20px;">
                        <h4 style="margin: 0 0 15px 0; color: #333;">Sample Companies Dataset Preview</h4>
                        <div style="overflow-x: auto; border: 1px solid #ddd; border-radius: 6px;">
                            <table style="width: 100%; border-collapse: collapse; background: white;">
                                <thead style="background: #f8f9fa;">
                                    <tr>
                                        <th style="padding: 12px; text-align: left; border-bottom: 2px solid #ddd; font-weight: 600;">Company</th>
                                        <th style="padding: 12px; text-align: left; border-bottom: 2px solid #ddd; font-weight: 600;">Symbol</th>
                                        <th style="padding: 12px; text-align: left; border-bottom: 2px solid #ddd; font-weight: 600;">Sector</th>
                                        <th style="padding: 12px; text-align: left; border-bottom: 2px solid #ddd; font-weight: 600;">Market Cap</th>
                                        <th style="padding: 12px; text-align: left; border-bottom: 2px solid #ddd; font-weight: 600;">Employees</th>
                                        <th style="padding: 12px; text-align: left; border-bottom: 2px solid #ddd; font-weight: 600;">Founded</th>
                                    </tr>
                                </thead>
                                <tbody id="sampleDataBody">
                                    <tr>
                                        <td style="padding: 12px; border-bottom: 1px solid #eee;">Apple Inc.</td>
                                        <td style="padding: 12px; border-bottom: 1px solid #eee;">AAPL</td>
                                        <td style="padding: 12px; border-bottom: 1px solid #eee;">Technology</td>
                                        <td style="padding: 12px; border-bottom: 1px solid #eee;">$2.8T</td>
                                        <td style="padding: 12px; border-bottom: 1px solid #eee;">154,000</td>
                                        <td style="padding: 12px; border-bottom: 1px solid #eee;">1976</td>
                                    </tr>
                                    <tr>
                                        <td style="padding: 12px; border-bottom: 1px solid #eee;">Microsoft Corporation</td>
                                        <td style="padding: 12px; border-bottom: 1px solid #eee;">MSFT</td>
                                        <td style="padding: 12px; border-bottom: 1px solid #eee;">Technology</td>
                                        <td style="padding: 12px; border-bottom: 1px solid #eee;">$2.5T</td>
                                        <td style="padding: 12px; border-bottom: 1px solid #eee;">221,000</td>
                                        <td style="padding: 12px; border-bottom: 1px solid #eee;">1975</td>
                                    </tr>
                                    <tr>
                                        <td style="padding: 12px; border-bottom: 1px solid #eee;">Amazon.com Inc.</td>
                                        <td style="padding: 12px; border-bottom: 1px solid #eee;">AMZN</td>
                                        <td style="padding: 12px; border-bottom: 1px solid #eee;">Consumer Discretionary</td>
                                        <td style="padding: 12px; border-bottom: 1px solid #eee;">$1.6T</td>
                                        <td style="padding: 12px; border-bottom: 1px solid #eee;">1,608,000</td>
                                        <td style="padding: 12px; border-bottom: 1px solid #eee;">1994</td>
                                    </tr>
                                    <tr>
                                        <td style="padding: 12px; border-bottom: 1px solid #eee;">Google (Alphabet Inc.)</td>
                                        <td style="padding: 12px; border-bottom: 1px solid #eee;">GOOGL</td>
                                        <td style="padding: 12px; border-bottom: 1px solid #eee;">Technology</td>
                                        <td style="padding: 12px; border-bottom: 1px solid #eee;">$1.8T</td>
                                        <td style="padding: 12px; border-bottom: 1px solid #eee;">174,014</td>
                                        <td style="padding: 12px; border-bottom: 1px solid #eee;">1998</td>
                                    </tr>
                                    <tr>
                                        <td style="padding: 12px; border-bottom: 1px solid #eee;">Tesla Inc.</td>
                                        <td style="padding: 12px; border-bottom: 1px solid #eee;">TSLA</td>
                                        <td style="padding: 12px; border-bottom: 1px solid #eee;">Automotive</td>
                                        <td style="padding: 12px; border-bottom: 1px solid #eee;">$800B</td>
                                        <td style="padding: 12px; border-bottom: 1px solid #eee;">127,855</td>
                                        <td style="padding: 12px; border-bottom: 1px solid #eee;">2003</td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>

                <!-- Enhanced Data Operations Section -->
                <div class="operations-section" style="margin: 30px 0;">
                    <h3 style="margin: 0 0 20px 0; color: #333; display: flex; align-items: center; gap: 10px;">
                        <i class="fas fa-tools"></i>
                        Common Data Operations
                    </h3>
                    <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 20px;">
                        <div class="operation-card" style="background: white; border: 1px solid #ddd; border-radius: 8px; padding: 20px;">
                            <h4 style="margin: 0 0 10px 0; color: #006699;">
                                <i class="fas fa-broom" style="margin-right: 8px;"></i>
                                Data Cleaning
                            </h4>
                            <p style="margin: 0 0 15px 0; color: #666; font-size: 14px;">Remove duplicates, fix inconsistencies, and standardize formats</p>
                            <ul style="margin: 0; padding-left: 20px; color: #555; font-size: 13px;">
                                <li>Remove leading/trailing whitespace</li>
                                <li>Fix inconsistent capitalization</li>
                                <li>Remove or replace special characters</li>
                                <li>Standardize date formats</li>
                            </ul>
                        </div>
                        <div class="operation-card" style="background: white; border: 1px solid #ddd; border-radius: 8px; padding: 20px;">
                            <h4 style="margin: 0 0 10px 0; color: #28a745;">
                                <i class="fas fa-exchange-alt" style="margin-right: 8px;"></i>
                                Data Transformation
                            </h4>
                            <p style="margin: 0 0 15px 0; color: #666; font-size: 14px;">Convert and reshape data to meet your requirements</p>
                            <ul style="margin: 0; padding-left: 20px; color: #555; font-size: 13px;">
                                <li>Split and merge columns</li>
                                <li>Extract data using regex</li>
                                <li>Create calculated fields</li>
                                <li>Transpose rows and columns</li>
                            </ul>
                        </div>
                        <div class="operation-card" style="background: white; border: 1px solid #ddd; border-radius: 8px; padding: 20px;">
                            <h4 style="margin: 0 0 10px 0; color: #ff9800;">
                                <i class="fas fa-link" style="margin-right: 8px;"></i>
                                Data Reconciliation
                            </h4>
                            <p style="margin: 0 0 15px 0; color: #666; font-size: 14px;">Match and link your data with external knowledge bases</p>
                            <ul style="margin: 0; padding-left: 20px; color: #555; font-size: 13px;">
                                <li>Connect to Wikidata</li>
                                <li>Reconcile company names</li>
                                <li>Add geographic coordinates</li>
                                <li>Enrich with external data</li>
                            </ul>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    /**
     * Attach event listeners after HTML is created
     */
    attachEventListeners() {
        this.setupFileUpload();
        this.setupDataSourceSwitching();
        this.setupNextButton();
        this.setupSampleDataFunctions();
    }

    /**
     * Setup global functions for sample data functionality
     */
    setupSampleDataFunctions() {
        // Make functions available globally for onclick handlers
        window.loadSampleData = this.loadSampleData.bind(this);
        window.showDataPreview = this.showDataPreview.bind(this);
        window.selectRow = this.selectRow.bind(this);
    }

    /**
     * Load sample data functionality
     */
    loadSampleData() {
        this.showNotification('Loading sample companies data...', 'info');
        
        try {
            // Initialize dataLoader if not available
            if (typeof window.dataLoader === 'undefined' || !window.dataLoader) {
                window.dataLoader = new SampleDataLoader();
            }
            
            window.dataLoader.loadSampleData();
            const project = window.dataLoader.createProject();
            
            this.showNotification(`Sample data loaded successfully! ${project.rows} records imported.`, 'success');
            
            // Don't enable operation card interactions to keep styles consistent
            // this.enableOperationCards(); // Removed to prevent style changes
            
        } catch (error) {
            this.showNotification('Error loading sample data. Please try again.', 'error');
            console.error('Error:', error);
        }
    }

    /**
     * Show/hide data preview
     */
    showDataPreview() {
        const preview = document.getElementById('dataPreview');
        if (preview) {
            if (preview.style.display === 'none') {
                preview.style.display = 'block';
                this.showNotification('Data preview shown', 'info');
            } else {
                preview.style.display = 'none';
                this.showNotification('Data preview hidden', 'info');
            }
        }
    }

    /**
     * Handle table row selection
     */
    selectRow(index) {
        const rows = document.querySelectorAll('#dataPreview tbody tr');
        if (rows[index]) {
            // Reset all rows
            rows.forEach(row => row.style.background = '');
            // Highlight selected row
            rows[index].style.background = '#e3f2fd';
            this.showNotification(`Row ${index + 1} selected. In OpenRefine, you could now apply transformations to this record.`, 'info');
        }
    }

    /**
     * Enable operation card interactions - no visual changes to maintain consistent styling
     */
    enableOperationCards() {
        const operationCards = document.querySelectorAll('.operation-card');
        operationCards.forEach(card => {
            // Only add click handler for functionality, no visual changes
            card.addEventListener('click', function() {
                const operation = this.querySelector('h4').textContent.trim();
                workManager.showNotification(`${operation} operation noted. Styling remains unchanged.`, 'info');
                
                // No visual feedback to keep styles consistent
                // All hover effects and style changes removed
            });
        });
    }

    /**
     * Show notification to user
     */
    showNotification(message, type = 'info') {
        const notification = document.createElement('div');
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            padding: 15px 20px;
            border-radius: 6px;
            color: white;
            font-weight: 500;
            z-index: 10000;
            box-shadow: 0 4px 15px rgba(0,0,0,0.2);
            transition: all 0.3s ease;
            max-width: 300px;
            word-wrap: break-word;
        `;
        
        // Set background color based on type
        switch(type) {
            case 'success':
                notification.style.background = '#28a745';
                break;
            case 'error':
                notification.style.background = '#dc3545';
                break;
            case 'warning':
                notification.style.background = '#ffc107';
                notification.style.color = '#212529';
                break;
            default:
                notification.style.background = '#17a2b8';
                break;
        }
        
        notification.textContent = message;
        document.body.appendChild(notification);
        
        // Remove after 4 seconds
        setTimeout(() => {
            if (notification.parentNode) {
                notification.style.opacity = '0';
                setTimeout(() => {
                    document.body.removeChild(notification);
                }, 300);
            }
        }, 4000);
    }

    /**
     * Get project by ID
     */
    getProject(projectId) {
        if (window.dataStorage) {
            return window.dataStorage.getProject(projectId);
        }
        return null;
    }

    /**
     * Show project view
     */
    showProjectView(project) {
        const contentArea = document.querySelector('.content-area');
        contentArea.innerHTML = `
            <div class="project-view">
                <h2>Project: ${project.name}</h2>
                
                <div class="project-info">
                    <p><strong>ID:</strong> ${project.id}</p>
                    <p><strong>Source:</strong> ${project.source}</p>
                    <p><strong>Created:</strong> ${new Date(project.created).toLocaleString()}</p>
                    ${project.files ? `<p><strong>Files:</strong> ${project.files.length}</p>` : ''}
                    ${project.urls ? `<p><strong>URLs:</strong> ${project.urls.length}</p>` : ''}
                </div>

                <div class="project-actions">
                    <button onclick="workManager.openDataGrid('${project.id}')" class="btn-primary">
                        <i class="fas fa-table"></i> Open Data Grid
                    </button>
                    <button onclick="workManager.exportProject('${project.id}')" class="btn-secondary">
                        <i class="fas fa-download"></i> Export
                    </button>
                    <button onclick="workManager.deleteProjectConfirm('${project.id}')" class="btn-secondary">
                        <i class="fas fa-trash"></i> Delete
                    </button>
                    <button onclick="workManager.showCreateProject()" class="btn-link">
                        ← Back to Create Project
                    </button>
                </div>

                <div class="project-preview">
                    <h3>Data Preview</h3>
                    <div class="preview-container">
                        ${this.generateProjectPreview(project)}
                    </div>
                </div>
            </div>
        `;
    }

    /**
     * Generate project preview content
     */
    generateProjectPreview(project) {
        switch (project.source) {
            case 'computer':
                if (project.fileAnalysis && project.fileAnalysis.length > 0) {
                    const firstFile = project.fileAnalysis[0];
                    return `
                        <div class="file-preview-content">
                            <h4>${firstFile.file.name}</h4>
                            <pre>${firstFile.analysis.preview}</pre>
                        </div>
                    `;
                }
                return '<p class="preview-placeholder">File preview will be displayed here</p>';
            case 'clipboard':
                return `<pre>${project.data}</pre>`;
            case 'web':
                return `<p>URLs: ${project.urls.join(', ')}</p>`;
            case 'database':
                return `<p>Database: ${project.database.type} - ${project.database.host}/${project.database.database}</p>`;
            default:
                return '<p class="preview-placeholder">No preview available</p>';
        }
    }

    /**
     * Open data grid (placeholder)
     */
    openDataGrid(projectId) {
        this.showMessage('Opening data grid interface...', 'info');
        // In a real implementation, this would open the main OpenRefine data editing interface
    }

    /**
     * Export project (placeholder)
     */
    exportProject(projectId) {
        this.showMessage('Exporting project...', 'info');
        // In a real implementation, this would handle project export
    }

    /**
     * Delete project with confirmation
     */
    deleteProjectConfirm(projectId) {
        if (confirm('Are you sure you want to delete this project? This action cannot be undone.')) {
            this.deleteProject(projectId);
        }
    }

    /**
     * Delete project
     */
    deleteProject(projectId) {
        if (window.dataStorage) {
            window.dataStorage.deleteProject(projectId);
            this.projects = this.loadProjects();
            this.showMessage('Project deleted successfully!', 'success');
            this.showOpenProject(); // Refresh the project list
        }
    }

    /**
     * Show open project interface
     */
    showOpenProject() {
        const contentArea = document.querySelector('.content-area');
        const projects = this.loadProjects();
        
        contentArea.innerHTML = `
            <div class="open-project">
                <h2 class="section-title">Open Project</h2>
                <p class="section-description">Select an existing project to continue working with your data.</p>
                
                <div class="projects-list">
                    ${projects.length > 0 ? 
                        projects.map(project => `
                            <div class="project-item" style="padding: 15px; border: 1px solid #ddd; border-radius: 8px; margin-bottom: 10px; display: flex; justify-content: space-between; align-items: center;">
                                <div>
                                    <h4 style="margin: 0 0 5px 0; color: #333;">${project.name}</h4>
                                    <p style="margin: 0; color: #666; font-size: 14px;">Created: ${new Date(project.created).toLocaleDateString()}</p>
                                    <p style="margin: 5px 0 0 0; color: #666; font-size: 14px;">Rows: ${project.rowCount || 0}</p>
                                </div>
                                <div style="display: flex; gap: 10px;">
                                    <button onclick="workManager.openProject('${project.id}')" class="btn btn-primary" style="background: #006699; color: white; border: none; padding: 8px 16px; border-radius: 4px; cursor: pointer;">
                                        Open
                                    </button>
                                    <button onclick="workManager.deleteProject('${project.id}')" class="btn btn-danger" style="background: #dc3545; color: white; border: none; padding: 8px 16px; border-radius: 4px; cursor: pointer;">
                                        Delete
                                    </button>
                                </div>
                            </div>
                        `).join('') : 
                        `<div style="text-align: center; padding: 40px; color: #666;">
                            <i class="fas fa-folder-open" style="font-size: 48px; margin-bottom: 15px; opacity: 0.5;"></i>
                            <p>No projects found. Create a new project to get started.</p>
                            <button onclick="workManager.showCreateProject()" class="btn-link">
                                Create New Project
                            </button>
                        </div>`
                    }
                </div>
            </div>
        `;
    }

    /**
     * Show import project interface
     */
    showImportProject() {
        const contentArea = document.querySelector('.content-area');
        contentArea.innerHTML = `
            <div class="import-project">
                <h2 class="section-title">Import Project</h2>
                <p class="section-description">Import an existing OpenRefine project from a file.</p>
                
                <div class="import-area">
                    <div class="upload-box">
                        <button class="choose-files-btn">Choose Project File</button>
                        <span class="no-file-text">No project file chosen</span>
                        <div class="drag-drop-text">Drag project files here</div>
                    </div>
                </div>
                
                <p style="margin-top: 15px; font-size: 12px; color: #666;">
                    Supported formats: .openrefine-project, .tar.gz
                </p>
            </div>
        `;
    }

    /**
     * Show language settings
     */
    showLanguageSettings() {
        const contentArea = document.querySelector('.content-area');
        contentArea.innerHTML = `
            <div class="language-settings">
                <h2 class="section-title">Language Settings</h2>
                <p class="section-description">Choose your preferred language for the OpenRefine interface.</p>
                
                <div class="language-options">
                    <label><input type="radio" name="language" value="en" checked> English</label>
                    <label><input type="radio" name="language" value="es"> Español</label>
                    <label><input type="radio" name="language" value="fr"> Français</label>
                    <label><input type="radio" name="language" value="de"> Deutsch</label>
                    <label><input type="radio" name="language" value="zh"> 中文</label>
                </div>
                
                <button class="btn-primary" style="margin-top: 20px;">Save Settings</button>
            </div>
        `;
    }

    /**
     * Show extensions management
     */
    showExtensions() {
        const contentArea = document.querySelector('.content-area');
        contentArea.innerHTML = `
            <div class="extensions">
                <h2 class="section-title">Extensions</h2>
                <p class="section-description">Manage OpenRefine extensions to add new functionality.</p>
                
                <div class="extensions-list">
                    <div class="extension-item">
                        <h3>VIB-BITS NER Extension</h3>
                        <p>Named Entity Recognition for biological data</p>
                        <span class="status installed">Installed</span>
                    </div>
                    
                    <div class="extension-item">
                        <h3>OpenRefine Database Extension</h3>
                        <p>Enhanced database connectivity</p>
                        <span class="status available">Available</span>
                    </div>
                    
                    <div class="extension-item">
                        <h3>Stats Extension</h3>
                        <p>Statistical analysis and visualization</p>
                        <span class="status available">Available</span>
                    </div>
                </div>
            </div>
        `;
    }

    /**
     * Generate unique project ID
     */
    generateProjectId() {
        return 'proj_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    }

    /**
     * Save project to storage
     */
    saveProject(project) {
        if (window.dataStorage) {
            window.dataStorage.saveProject(project.id, project);
            this.projects = this.loadProjects();
            console.log('Project saved:', project.id, 'Total projects:', this.projects.length);
        } else {
            console.error('DataStorage not available');
        }
    }

    /**
     * Load projects from storage
     */
    loadProjects() {
        if (window.dataStorage) {
            const projects = Object.values(window.dataStorage.getAllProjects());
            console.log('Loaded projects:', projects.length);
            return projects;
        }
        console.warn('DataStorage not available');
        return [];
    }

    /**
     * Storage methods
     */
    storeUploadedFiles() {
        if (window.dataStorage) {
            const fileData = this.uploadedFiles.map(file => ({
                name: file.name,
                size: file.size,
                type: file.type,
                lastModified: file.lastModified
            }));
            window.dataStorage.setItem('uploaded_files', fileData);
        }
    }

    storeDataSource() {
        if (window.dataStorage) {
            window.dataStorage.setItem('current_data_source', this.currentDataSource);
        }
    }

    loadStoredData() {
        if (window.dataStorage) {
            const storedSource = window.dataStorage.getItem('current_data_source');
            if (storedSource && storedSource !== this.currentDataSource) {
                this.currentDataSource = storedSource;
                // Update UI to reflect stored source
                const sourceOptions = document.querySelectorAll('.source-option');
                sourceOptions.forEach(option => {
                    const text = option.textContent.trim().toLowerCase();
                    option.classList.remove('active');
                    if (text.includes(storedSource)) {
                        option.classList.add('active');
                    }
                });
            }
        }
    }

    /**
     * Show message to user
     */
    showMessage(message, type = 'info') {
        // Remove existing message
        const existingMessage = document.querySelector('.message');
        if (existingMessage) {
            existingMessage.remove();
        }

        // Create new message
        const messageEl = document.createElement('div');
        messageEl.className = `message message-${type}`;
        messageEl.textContent = message;
        
        // Style the message
        messageEl.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            padding: 12px 20px;
            border-radius: 4px;
            font-size: 14px;
            font-weight: 500;
            z-index: 1000;
            max-width: 300px;
            word-wrap: break-word;
            animation: slideIn 0.3s ease-out;
            box-shadow: 0 2px 8px rgba(0,0,0,0.1);
        `;

        // Add type-specific styling
        switch(type) {
            case 'success':
                messageEl.style.background = '#d4edda';
                messageEl.style.color = '#155724';
                messageEl.style.border = '1px solid #c3e6cb';
                break;
            case 'error':
                messageEl.style.background = '#f8d7da';
                messageEl.style.color = '#721c24';
                messageEl.style.border = '1px solid #f5c6cb';
                break;
            case 'warning':
                messageEl.style.background = '#fff3cd';
                messageEl.style.color = '#856404';
                messageEl.style.border = '1px solid #ffeaa7';
                break;
            default:
                messageEl.style.background = '#d1ecf1';
                messageEl.style.color = '#0c5460';
                messageEl.style.border = '1px solid #bee5eb';
        }

        document.body.appendChild(messageEl);

        // Auto remove after 5 seconds
        setTimeout(() => {
            if (messageEl.parentNode) {
                messageEl.style.animation = 'slideOut 0.3s ease-in';
                setTimeout(() => {
                    if (messageEl.parentNode) {
                        messageEl.parentNode.removeChild(messageEl);
                    }
                }, 300);
            }
        }, 5000);
    }

    /**
     * Add enhanced file list CSS
     */
    addEnhancedFileListCSS() {
        if (document.getElementById('enhanced-file-list-css')) return;
        
        const style = document.createElement('style');
        style.id = 'enhanced-file-list-css';
        style.textContent = `
            .file-list.enhanced {
                background: #f8f9fa;
                border: 1px solid #dee2e6;
                border-radius: 6px;
                padding: 15px;
                margin-top: 15px;
            }
            
            .file-item.enhanced {
                background: white;
                border: 1px solid #e9ecef;
                border-radius: 4px;
                padding: 12px;
                margin-bottom: 10px;
                box-shadow: 0 1px 3px rgba(0,0,0,0.1);
            }
            
            .file-item.enhanced:last-child {
                margin-bottom: 0;
            }
            
            .file-main-info {
                display: flex;
                align-items: center;
                justify-content: space-between;
                margin-bottom: 8px;
            }
            
            .file-name {
                flex: 1;
                font-weight: 500;
                color: #333;
                margin-right: 10px;
                overflow: hidden;
                text-overflow: ellipsis;
                white-space: nowrap;
            }
            
            .file-size {
                color: #666;
                font-size: 12px;
                margin-right: 10px;
                background: #e9ecef;
                padding: 2px 6px;
                border-radius: 3px;
            }
            
            .remove-file-btn {
                background: #dc3545;
                color: white;
                border: none;
                border-radius: 50%;
                width: 24px;
                height: 24px;
                font-size: 16px;
                line-height: 1;
                cursor: pointer;
                display: flex;
                align-items: center;
                justify-content: center;
                transition: all 0.2s;
            }
            
            .remove-file-btn:hover {
                background: #c82333;
                transform: scale(1.1);
            }
            
            .file-details {
                display: flex;
                align-items: center;
                gap: 10px;
                font-size: 12px;
                color: #666;
                margin-bottom: 8px;
                flex-wrap: wrap;
            }
            
            .file-type {
                background: #007bff;
                color: white;
                padding: 2px 6px;
                border-radius: 3px;
                font-size: 11px;
            }
            
            .file-rows {
                background: #28a745;
                color: white;
                padding: 2px 6px;
                border-radius: 3px;
                font-size: 11px;
            }
            
            .file-columns {
                background: #17a2b8;
                color: white;
                padding: 2px 6px;
                border-radius: 3px;
                font-size: 11px;
            }
            
            .preview-btn {
                background: #6c757d;
                color: white;
                border: none;
                padding: 4px 8px;
                border-radius: 3px;
                font-size: 11px;
                cursor: pointer;
                transition: background-color 0.2s;
            }
            
            .preview-btn:hover {
                background: #5a6268;
            }
            
            .file-preview {
                margin-top: 10px;
                padding: 12px;
                background: #f8f9fa;
                border: 1px solid #e9ecef;
                border-radius: 4px;
                max-height: 200px;
                overflow: auto;
            }
            
            .file-preview pre {
                margin: 0;
                font-size: 11px;
                line-height: 1.4;
                white-space: pre-wrap;
                word-break: break-word;
                color: #495057;
            }

            .projects-grid {
                display: grid;
                grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
                gap: 20px;
                margin-top: 20px;
            }

            .project-card {
                background: white;
                border: 1px solid #dee2e6;
                border-radius: 6px;
                padding: 20px;
                box-shadow: 0 2px 4px rgba(0,0,0,0.1);
                transition: box-shadow 0.2s;
            }

            .project-card:hover {
                box-shadow: 0 4px 8px rgba(0,0,0,0.15);
            }

            .project-card h3 {
                margin: 0 0 10px 0;
                color: #333;
                font-size: 16px;
            }

            .project-source, .project-date {
                font-size: 12px;
                color: #666;
                margin: 5px 0;
            }

            .project-actions {
                margin-top: 15px;
                display: flex;
                gap: 8px;
            }

            .no-projects {
                text-align: center;
                padding: 40px;
                color: #666;
            }

            .language-options {
                display: flex;
                flex-direction: column;
                gap: 10px;
                margin: 20px 0;
            }

            .language-options label {
                display: flex;
                align-items: center;
                gap: 8px;
                padding: 8px;
                cursor: pointer;
                border-radius: 4px;
                transition: background-color 0.2s;
            }

            .language-options label:hover {
                background: #f8f9fa;
            }

            .extensions-list {
                margin-top: 20px;
            }

            .extension-item {
                background: white;
                border: 1px solid #dee2e6;
                border-radius: 6px;
                padding: 15px;
                margin-bottom: 10px;
                display: flex;
                justify-content: space-between;
                align-items: center;
            }

            .extension-item h3 {
                margin: 0 0 5px 0;
                font-size: 14px;
                color: #333;
            }

            .extension-item p {
                margin: 0;
                font-size: 12px;
                color: #666;
            }

            .status {
                padding: 4px 8px;
                border-radius: 3px;
                font-size: 11px;
                font-weight: 500;
            }

            .status.installed {
                background: #d4edda;
                color: #155724;
            }

            .status.available {
                background: #d1ecf1;
                color: #0c5460;
            }
        `;
        document.head.appendChild(style);

        // Add animation keyframes
        const animationStyle = document.createElement('style');
        animationStyle.textContent = `
            @keyframes slideIn {
                from {
                    opacity: 0;
                    transform: translateX(100%);
                }
                to {
                    opacity: 1;
                    transform: translateX(0);
                }
            }
            
            @keyframes slideOut {
                from {
                    opacity: 1;
                    transform: translateX(0);
                }
                to {
                    opacity: 0;
                    transform: translateX(100%);
                }
            }
        `;
        document.head.appendChild(animationStyle);
    }

    /**
     * Debug storage functionality
     */
    debugStorage() {
        console.log('=== STORAGE DEBUG ===');
        console.log('DataStorage available:', !!window.dataStorage);
        
        if (window.dataStorage) {
            const allProjects = window.dataStorage.getAllProjects();
            console.log('All projects in storage:', allProjects);
            
            const storageInfo = window.dataStorage.getStorageInfo();
            console.log('Storage info:', storageInfo);
            
            // Try to manually get localStorage data
            const keys = Object.keys(localStorage).filter(key => key.startsWith('openrefine_'));
            console.log('OpenRefine localStorage keys:', keys);
            
            keys.forEach(key => {
                try {
                    const value = JSON.parse(localStorage.getItem(key));
                    console.log(`${key}:`, value);
                } catch (e) {
                    console.log(`${key}:`, localStorage.getItem(key));
                }
            });
        }
        
        console.log('WorkManager projects array:', this.projects);
        console.log('=== END DEBUG ===');
        
        this.showMessage('Check console for storage debug info', 'info');
    }

    /**
     * Refresh project list
     */
    refreshProjects() {
        this.projects = this.loadProjects();
        this.showMessage(`Refreshed: Found ${this.projects.length} projects`, 'info');
        this.showOpenProject(); // Refresh the display
    }
}

// Initialize WorkManager when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    console.log('DOM loaded, initializing WorkManager...');
    try {
        window.workManager = new WorkManager();
        console.log('WorkManager initialized successfully');
    } catch (error) {
        console.error('Error initializing WorkManager:', error);
    }
});

// Export for global access
window.WorkManager = WorkManager;
