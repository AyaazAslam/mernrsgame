// Admin Login Functionality
class AdminAuth {
    constructor() {
        this.isAuthenticated = false;
        this.checkAuthStatus();
        this.setupEventListeners();
    }

    checkAuthStatus() {
        // Check if user is already logged in
        const token = localStorage.getItem('adminToken');
        const tokenExpiry = localStorage.getItem('adminTokenExpiry');
        
        if (token && tokenExpiry && new Date().getTime() < parseInt(tokenExpiry)) {
            this.isAuthenticated = true;
            this.redirectToDashboard();
        }
    }

    setupEventListeners() {
        const form = document.getElementById('loginForm');
        const usernameInput = document.getElementById('username');
        const passwordInput = document.getElementById('password');

        // Real-time validation
        usernameInput.addEventListener('input', () => this.validateField('username'));
        passwordInput.addEventListener('input', () => this.validateField('password'));

        // Form submission
        form.addEventListener('submit', (e) => this.handleLogin(e));
    }

    validateField(fieldName) {
        const field = document.getElementById(fieldName);
        const value = field.value.trim();
        let isValid = true;
        let errorMessage = '';

        switch (fieldName) {
            case 'username':
                if (value.length < 3) {
                    isValid = false;
                    errorMessage = 'Username must be at least 3 characters';
                }
                break;
            case 'password':
                if (value.length < 6) {
                    isValid = false;
                    errorMessage = 'Password must be at least 6 characters';
                }
                break;
        }

        // Remove existing error styling
        field.classList.remove('error');
        const existingError = field.parentNode.querySelector('.field-error');
        if (existingError) {
            existingError.remove();
        }

        if (!isValid) {
            field.classList.add('error');
            const errorDiv = document.createElement('div');
            errorDiv.className = 'field-error';
            errorDiv.textContent = errorMessage;
            field.parentNode.appendChild(errorDiv);
        }

        return isValid;
    }

    async handleLogin(event) {
        event.preventDefault();
        
        const username = document.getElementById('username').value.trim();
        const password = document.getElementById('password').value;
        const rememberMe = document.getElementById('rememberMe').checked;

        // Validate fields
        if (!this.validateField('username') || !this.validateField('password')) {
            this.showError('Please fix the errors above');
            return;
        }

        // Show loading
        this.showLoading(true);
        this.hideError();

        try {
            // Simulate API call (replace with actual API)
            const response = await this.authenticateUser(username, password);
            
            if (response.success) {
                // Store authentication token
                const token = response.token;
                const expiry = rememberMe ? 
                    new Date().getTime() + (30 * 24 * 60 * 60 * 1000) : // 30 days
                    new Date().getTime() + (24 * 60 * 60 * 1000); // 1 day
                
                localStorage.setItem('adminToken', token);
                localStorage.setItem('adminTokenExpiry', expiry.toString());
                localStorage.setItem('adminUser', JSON.stringify(response.user));
                
                this.isAuthenticated = true;
                
                // Show success message
                this.showSuccess('Login successful! Redirecting...');
                
                // Redirect to dashboard
                setTimeout(() => {
                    this.redirectToDashboard();
                }, 1500);
                
            } else {
                this.showError(response.message || 'Invalid credentials');
            }
            
        } catch (error) {
            console.error('Login error:', error);
            this.showError('Login failed. Please try again.');
        } finally {
            this.showLoading(false);
        }
    }

    async authenticateUser(username, password) {
        // Simulate API call - replace with actual backend API
        return new Promise((resolve) => {
            setTimeout(() => {
                // Default admin credentials (in production, this would be handled by backend)
                if (username === 'admin' && password === 'admin123') {
                    resolve({
                        success: true,
                        token: 'admin_token_' + Date.now(),
                        user: {
                            username: 'admin',
                            role: 'super_admin',
                            lastLogin: new Date().toISOString()
                        }
                    });
                } else {
                    resolve({
                        success: false,
                        message: 'Invalid username or password'
                    });
                }
            }, 2000);
        });
    }

    showLoading(show) {
        const overlay = document.getElementById('loadingOverlay');
        const loginBtn = document.getElementById('loginBtn');
        
        if (show) {
            overlay.classList.add('show');
            loginBtn.disabled = true;
            loginBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> <span>Logging in...</span>';
        } else {
            overlay.classList.remove('show');
            loginBtn.disabled = false;
            loginBtn.innerHTML = '<i class="fas fa-sign-in-alt"></i> <span>Login</span>';
        }
    }

    showError(message) {
        const errorDiv = document.getElementById('loginError');
        errorDiv.textContent = message;
        errorDiv.classList.add('show');
        
        // Auto-hide after 5 seconds
        setTimeout(() => {
            this.hideError();
        }, 5000);
    }

    showSuccess(message) {
        const errorDiv = document.getElementById('loginError');
        errorDiv.textContent = message;
        errorDiv.style.background = '#d4edda';
        errorDiv.style.color = '#155724';
        errorDiv.style.borderColor = '#c3e6cb';
        errorDiv.classList.add('show');
    }

    hideError() {
        const errorDiv = document.getElementById('loginError');
        errorDiv.classList.remove('show');
        errorDiv.style.background = '#f8d7da';
        errorDiv.style.color = '#721c24';
        errorDiv.style.borderColor = '#f5c6cb';
    }

    redirectToDashboard() {
        window.location.href = 'dashboard.html';
    }

    logout() {
        localStorage.removeItem('adminToken');
        localStorage.removeItem('adminTokenExpiry');
        localStorage.removeItem('adminUser');
        this.isAuthenticated = false;
        window.location.href = 'index.html';
    }
}

// Toggle password visibility
function togglePassword() {
    const passwordInput = document.getElementById('password');
    const toggleBtn = document.querySelector('.toggle-password i');
    
    if (passwordInput.type === 'password') {
        passwordInput.type = 'text';
        toggleBtn.classList.remove('fa-eye');
        toggleBtn.classList.add('fa-eye-slash');
    } else {
        passwordInput.type = 'password';
        toggleBtn.classList.remove('fa-eye-slash');
        toggleBtn.classList.add('fa-eye');
    }
}

// Handle login form submission
function handleLogin(event) {
    window.adminAuth.handleLogin(event);
}

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    window.adminAuth = new AdminAuth();
});

// Add CSS for error states
const errorStyles = `
    .input-container input.error {
        border-color: #dc3545;
        box-shadow: 0 0 10px rgba(220, 53, 69, 0.2);
    }
    
    .field-error {
        color: #dc3545;
        font-size: 0.8rem;
        margin-top: 5px;
        font-weight: 500;
    }
`;

const styleSheet = document.createElement('style');
styleSheet.textContent = errorStyles;
document.head.appendChild(styleSheet);
