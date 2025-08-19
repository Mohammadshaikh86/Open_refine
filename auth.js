/**
 * OpenRefine Website Authentication System
 * 
 * This class handles all authentication-related functionality including:
 * - User login/logout
 * - Session management
 * - Protected page access
 * - UI state management based on authentication status
 * 
 * @author OpenRefine Team
 * @version 1.0.0
 * @since 2024
 */
class Auth {
    /**
     * Initialize the authentication system
     * Sets up login status, current user, and initializes the system
     */
    constructor() {
        this.isLoggedIn = this.checkLoginStatus();
        this.currentUser = this.getCurrentUser();
        this.init();
    }

    /**
     * Initialize the authentication system
     * Checks current page, redirects if necessary, and sets up UI
     */
    init() {
        // Check if user is on login pages or welcome page
        const currentPage = window.location.pathname.split('/').pop();
        const authPages = ['signin.html', 'signup.html'];
        const isAuthPage = authPages.includes(currentPage);

        // If not logged in and not on auth page, redirect to welcome
        if (!this.isLoggedIn && !isAuthPage) {
            this.redirectToWelcome();
            return;
        }

        // If logged in and on auth page, redirect to dashboard
        if (this.isLoggedIn && isAuthPage) {
            this.redirectToDashboard();
            return;
        }

        // Set up logout functionality
        this.setupLogout();
        
        // Update UI based on login status
        this.updateUI();

        // Set up session timeout warning (warn 30 minutes before expiry)
        if (this.isLoggedIn) {
            this.setupSessionWarning();
        }
    }

    /**
     * Check if user is currently logged in
     * Validates session and checks for expiration (24-hour timeout)
     * @returns {boolean} True if user is logged in and session is valid
     */
    checkLoginStatus() {
        // Check localStorage for login status
        const loginStatus = localStorage.getItem('openrefine_logged_in');
        const loginTime = localStorage.getItem('openrefine_login_time');
        
        if (!loginStatus || !loginTime) {
            return false;
        }

        // Check if login has expired (24 hours)
        const now = new Date().getTime();
        const loginTimestamp = parseInt(loginTime);
        const twentyFourHours = 24 * 60 * 60 * 1000;

        if (now - loginTimestamp > twentyFourHours) {
            this.logout();
            return false;
        }

        return loginStatus === 'true';
    }

    /**
     * Get current user data from localStorage
     * @returns {Object|null} User object or null if not logged in
     */
    getCurrentUser() {
        return JSON.parse(localStorage.getItem('openrefine_user') || '{}');
    }

    /**
     * Log in the user
     * @param {Object} userData - User data object containing email and name
     */
    login(userData) {
        localStorage.setItem('openrefine_logged_in', 'true');
        localStorage.setItem('openrefine_login_time', new Date().getTime().toString());
        localStorage.setItem('openrefine_user', JSON.stringify(userData));
        this.isLoggedIn = true;
        this.currentUser = userData;
        this.redirectToDashboard();
    }

    /**
     * Log out the user
     * Clears user data and redirects to welcome page
     */
    logout() {
        localStorage.removeItem('openrefine_logged_in');
        localStorage.removeItem('openrefine_login_time');
        localStorage.removeItem('openrefine_user');
        this.isLoggedIn = false;
        this.currentUser = {};
        this.redirectToWelcome();
    }

    /**
     * Redirect user to signin page
     * Used when authentication is required
     */
    redirectToWelcome() {
        // Store the current page to redirect back after login
        const currentPage = window.location.pathname.split('/').pop();
        if (currentPage !== 'signin.html' && currentPage !== 'signup.html') {
            localStorage.setItem('openrefine_redirect_after_login', currentPage);
        }
        
        // Show a brief message before redirecting
        this.showRedirectMessage('Please sign in to access OpenRefine', 'signin.html');
    }

    /**
     * Redirect authenticated user to dashboard
     * Used when user is already logged in
     */
    redirectToDashboard() {
        // Check if there's a stored redirect page
        const redirectPage = localStorage.getItem('openrefine_redirect_after_login');
        if (redirectPage) {
            localStorage.removeItem('openrefine_redirect_after_login');
            window.location.href = redirectPage;
        } else {
            window.location.href = 'index.html';
        }
    }

    /**
     * Set up logout functionality for logout buttons
     * Adds event listeners and handles logout process
     */
    setupLogout() {
        // Create logout button and add to navigation
        const authLink = document.querySelector('.auth-link');
        if (authLink && this.isLoggedIn) {
            authLink.innerHTML = `
                <i class="fas fa-user"></i>
                ${this.currentUser.name || this.currentUser.email || 'User'}
            `;
            authLink.href = '#';
            authLink.addEventListener('click', (e) => {
                e.preventDefault();
                this.showUserMenu(e);
            });
        }
    }

    showUserMenu(e) {
        // Remove existing menu
        const existingMenu = document.querySelector('.user-menu');
        if (existingMenu) {
            existingMenu.remove();
        }

        // Create user menu
        const menu = document.createElement('div');
        menu.className = 'user-menu';
        menu.innerHTML = `
            <div class="user-menu-content">
                <div class="user-info">
                    <div class="user-name">${this.currentUser.name || 'User'}</div>
                    <div class="user-email">${this.currentUser.email || ''}</div>
                </div>
                <hr>
                <a href="profile.html" class="menu-item">
                    <i class="fas fa-user"></i> Profile
                </a>
                <a href="#" class="menu-item logout-btn">
                    <i class="fas fa-sign-out-alt"></i> Logout
                </a>
            </div>
        `;

        // Position menu
        const rect = e.target.getBoundingClientRect();
        menu.style.position = 'absolute';
        menu.style.top = (rect.bottom + 5) + 'px';
        menu.style.right = '20px';
        menu.style.zIndex = '1000';

        document.body.appendChild(menu);

        // Add logout functionality
        menu.querySelector('.logout-btn').addEventListener('click', (e) => {
            e.preventDefault();
            this.logout();
        });

        // Close menu when clicking outside
        setTimeout(() => {
            document.addEventListener('click', function closeMenu(e) {
                if (!menu.contains(e.target)) {
                    menu.remove();
                    document.removeEventListener('click', closeMenu);
                }
            });
        }, 100);
    }

    updateUI() {
        if (this.isLoggedIn) {
            // Update any UI elements that should show user info
            const userElements = document.querySelectorAll('.user-name-display');
            userElements.forEach(el => {
                el.textContent = this.currentUser.name || this.currentUser.email || 'User';
            });
        }
    }

    // Method to handle form submissions
    handleSignin(email, password) {
        // Simulate authentication (in real app, this would be an API call)
        return new Promise((resolve) => {
            setTimeout(() => {
                // For demo purposes, accept any valid email/password combination
                if (email && password && email.includes('@')) {
                    const userData = {
                        email: email,
                        name: email.split('@')[0],
                        loginTime: new Date()
                    };
                    this.login(userData);
                    resolve({ success: true, user: userData });
                } else {
                    resolve({ success: false, message: 'Invalid email or password' });
                }
            }, 1000);
        });
    }

    handleSignup(userData) {
        // Simulate user registration (in real app, this would be an API call)
        return new Promise((resolve) => {
            setTimeout(() => {
                if (userData.email && userData.password && userData.firstName) {
                    const newUser = {
                        email: userData.email,
                        name: `${userData.firstName} ${userData.lastName || ''}`.trim(),
                        loginTime: new Date()
                    };
                    this.login(newUser);
                    resolve({ success: true, user: newUser });
                } else {
                    resolve({ success: false, message: 'Please fill in all required fields' });
                }
            }, 1000);
        });
    }
}

// CSS for user menu
const userMenuStyles = `
<style>
.user-menu {
    background: white;
    border: 1px solid #ddd;
    border-radius: 8px;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
    min-width: 200px;
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Arial, sans-serif;
}

.user-menu-content {
    padding: 12px 0;
}

.user-info {
    padding: 8px 16px;
    border-bottom: 1px solid #eee;
    margin-bottom: 8px;
}

.user-name {
    font-weight: 600;
    color: #333;
    font-size: 14px;
}

.user-email {
    color: #666;
    font-size: 12px;
    margin-top: 2px;
}

.menu-item {
    display: flex;
    align-items: center;
    padding: 8px 16px;
    color: #333;
    text-decoration: none;
    font-size: 14px;
    transition: background-color 0.2s;
}

.menu-item:hover {
    background-color: #f5f5f5;
}

.menu-item i {
    margin-right: 8px;
    width: 16px;
}

.logout-btn {
    color: #dc3545 !important;
}

.logout-btn:hover {
    background-color: #fff5f5 !important;
}

hr {
    margin: 8px 0;
    border: none;
    border-top: 1px solid #eee;
}
</style>
`;

// Add styles to head
document.head.insertAdjacentHTML('beforeend', userMenuStyles);

// Add session warning methods to Auth class
Auth.prototype.setupSessionWarning = function() {
    const loginTime = parseInt(localStorage.getItem('openrefine_login_time'));
    const twentyThreeAndHalfHours = 23.5 * 60 * 60 * 1000; // 23.5 hours in milliseconds
    const warningTime = loginTime + twentyThreeAndHalfHours;
    const now = new Date().getTime();

    if (now < warningTime) {
        const timeToWarning = warningTime - now;
        setTimeout(() => {
            this.showSessionWarning();
        }, timeToWarning);
    }
};

Auth.prototype.showSessionWarning = function() {
    const result = confirm(
        'Your session will expire in 30 minutes. Would you like to extend your session?\n\n' +
        'Click OK to extend, or Cancel to continue (you\'ll be logged out when it expires).'
    );
    
    if (result) {
        // Extend session
        localStorage.setItem('openrefine_login_time', new Date().getTime().toString());
        this.setupSessionWarning(); // Set up the next warning
    }
};

// Initialize authentication system
const auth = new Auth();

// Make auth available globally
window.openRefineAuth = auth;
