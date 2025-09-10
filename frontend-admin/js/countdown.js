// Countdown Management
class CountdownManager {
    constructor() {
        this.checkAuth();
        this.currentEndTime = null;
        this.countdownInterval = null;
        this.initializeCountdown();
    }

    checkAuth() {
        const token = localStorage.getItem('adminToken');
        const tokenExpiry = localStorage.getItem('adminTokenExpiry');
        
        if (!token || !tokenExpiry || new Date().getTime() >= parseInt(tokenExpiry)) {
            window.location.href = 'index.html';
            return;
        }
        
        // Load user info
        const user = JSON.parse(localStorage.getItem('adminUser') || '{}');
        document.getElementById('adminUsername').textContent = user.username || 'Admin';
    }

    initializeCountdown() {
        this.loadCountdownSettings();
        this.setupEventListeners();
        this.startCountdownPreview();
    }

    setupEventListeners() {
        // Global functions
        window.updateCountdown = (event) => this.updateCountdown(event);
        window.setCountdown = (amount, unit) => this.setCountdown(amount, unit);
        window.stopCountdown = () => this.stopCountdown();
    }

    async loadCountdownSettings() {
        try {
            // Load from localStorage
            const countdownEndTime = localStorage.getItem('countdownEndTime');
            if (countdownEndTime) {
                this.currentEndTime = new Date(countdownEndTime);
                this.updateCountdownDisplay();
            } else {
                // Set default countdown (30 days from now)
                this.currentEndTime = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
                localStorage.setItem('countdownEndTime', this.currentEndTime.toISOString());
            }
        } catch (error) {
            console.error('Error loading countdown settings:', error);
        }
    }

    startCountdownPreview() {
        this.countdownInterval = setInterval(() => {
            this.updateCountdownDisplay();
        }, 1000);
    }

    updateCountdownDisplay() {
        if (!this.currentEndTime) {
            this.showCountdownExpired();
            return;
        }

        const now = new Date();
        const distance = this.currentEndTime.getTime() - now.getTime();

        if (distance < 0) {
            this.showCountdownExpired();
            return;
        }

        const days = Math.floor(distance / (1000 * 60 * 60 * 24));
        const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((distance % (1000 * 60)) / 1000);

        document.getElementById('previewDays').textContent = this.padZero(days);
        document.getElementById('previewHours').textContent = this.padZero(hours);
        document.getElementById('previewMinutes').textContent = this.padZero(minutes);
        document.getElementById('previewSeconds').textContent = this.padZero(seconds);

        // Update status
        const statusElement = document.getElementById('countdownStatus');
        statusElement.innerHTML = `
            <span class="status-indicator active"></span>
            <span class="status-text">Active - ${this.formatTimeRemaining(distance)}</span>
        `;
    }

    showCountdownExpired() {
        document.getElementById('previewDays').textContent = '00';
        document.getElementById('previewHours').textContent = '00';
        document.getElementById('previewMinutes').textContent = '00';
        document.getElementById('previewSeconds').textContent = '00';

        const statusElement = document.getElementById('countdownStatus');
        statusElement.innerHTML = `
            <span class="status-indicator expired"></span>
            <span class="status-text">Expired</span>
        `;
    }

    async updateCountdown(event) {
        event.preventDefault();
        
        const formData = new FormData(event.target);
        const endTime = new Date(formData.get('endTime'));
        const description = formData.get('description') || 'Lottery countdown';

        if (endTime <= new Date()) {
            this.showError('End time must be in the future');
            return;
        }

        try {
            // Save to localStorage
            this.currentEndTime = endTime;
            localStorage.setItem('countdownEndTime', endTime.toISOString());
            
            this.showToast('Countdown updated successfully!');
            this.addToHistory(`Countdown set to ${endTime.toLocaleString()}`, description);
            
            // Update user page if it exists
            if (typeof updateCountdown === 'function') {
                updateCountdown(endTime.toISOString());
            }
        } catch (error) {
            console.error('Error updating countdown:', error);
            this.showError('Error updating countdown');
        }
    }

    setCountdown(amount, unit) {
        const now = new Date();
        let newEndTime;

        switch (unit) {
            case 'day':
            case 'days':
                newEndTime = new Date(now.getTime() + (amount * 24 * 60 * 60 * 1000));
                break;
            case 'hour':
            case 'hours':
                newEndTime = new Date(now.getTime() + (amount * 60 * 60 * 1000));
                break;
            case 'minute':
            case 'minutes':
                newEndTime = new Date(now.getTime() + (amount * 60 * 1000));
                break;
            default:
                this.showError('Invalid time unit');
                return;
        }

        // Set the form value
        document.getElementById('countdownDate').value = this.formatDateTimeLocal(newEndTime);
        
        // Auto-submit
        document.getElementById('countdownForm').dispatchEvent(new Event('submit'));
    }

    async stopCountdown() {
        if (!confirm('Are you sure you want to stop the countdown? This will end the lottery period immediately.')) {
            return;
        }

        try {
            // Stop countdown by setting it to current time
            this.currentEndTime = new Date();
            localStorage.setItem('countdownEndTime', this.currentEndTime.toISOString());
            
            this.showToast('Countdown stopped successfully!');
            this.addToHistory('Countdown stopped', 'Admin stopped the countdown');
            
            // Update user page if it exists
            if (typeof updateCountdown === 'function') {
                updateCountdown(this.currentEndTime.toISOString());
            }
        } catch (error) {
            console.error('Error stopping countdown:', error);
            this.showError('Error stopping countdown');
        }
    }

    addToHistory(action, description = '') {
        const historyElement = document.getElementById('countdownHistory');
        const now = new Date();
        const user = JSON.parse(localStorage.getItem('adminUser') || '{}');
        
        const historyItem = document.createElement('div');
        historyItem.className = 'history-item';
        historyItem.innerHTML = `
            <div class="history-date">${now.toLocaleString()}</div>
            <div class="history-action">${action}</div>
            <div class="history-user">${user.username || 'admin'}</div>
        `;
        
        historyElement.insertBefore(historyItem, historyElement.firstChild);
        
        // Keep only last 10 items
        while (historyElement.children.length > 10) {
            historyElement.removeChild(historyElement.lastChild);
        }
    }

    padZero(num) {
        return num.toString().padStart(2, '0');
    }

    formatTimeRemaining(distance) {
        const days = Math.floor(distance / (1000 * 60 * 60 * 24));
        const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        
        if (days > 0) {
            return `${days} day${days > 1 ? 's' : ''} remaining`;
        } else if (hours > 0) {
            return `${hours} hour${hours > 1 ? 's' : ''} remaining`;
        } else {
            return 'Less than 1 hour remaining';
        }
    }

    formatDateTimeLocal(date) {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        const hours = String(date.getHours()).padStart(2, '0');
        const minutes = String(date.getMinutes()).padStart(2, '0');
        
        return `${year}-${month}-${day}T${hours}:${minutes}`;
    }

    showToast(message, type = 'success') {
        const toast = document.getElementById('toast');
        const toastMessage = document.getElementById('toastMessage');
        
        toastMessage.textContent = message;
        toast.className = `toast ${type}`;
        toast.classList.add('show');
        
        setTimeout(() => {
            toast.classList.remove('show');
        }, 3000);
    }

    showError(message) {
        this.showToast(message, 'error');
    }
}

// Global functions
function logout() {
    if (confirm('Are you sure you want to logout?')) {
        localStorage.removeItem('adminToken');
        localStorage.removeItem('adminTokenExpiry');
        localStorage.removeItem('adminUser');
        window.location.href = 'index.html';
    }
}

function updateCountdown(event) {
    window.countdownManager.updateCountdown(event);
}

function setCountdown(amount, unit) {
    window.countdownManager.setCountdown(amount, unit);
}

function stopCountdown() {
    window.countdownManager.stopCountdown();
}

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    window.countdownManager = new CountdownManager();
});
