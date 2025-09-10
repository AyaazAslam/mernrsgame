// Admin Dashboard Functionality
class AdminDashboard {
    constructor() {
        this.checkAuth();
        this.initializeDashboard();
        this.loadStats();
        this.setupEventListeners();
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

    initializeDashboard() {
        this.updateTimeRemaining();
        this.loadRecentActivity();
        this.checkSystemStatus();
        
        // Update time every second
        setInterval(() => {
            this.updateTimeRemaining();
        }, 1000);
    }

    async loadStats() {
        try {
            // Simulate API call - replace with actual API
            const stats = await this.fetchStats();
            
            document.getElementById('totalTickets').textContent = stats.totalTickets || 0;
            document.getElementById('totalUsers').textContent = stats.totalUsers || 0;
            document.getElementById('totalRevenue').textContent = `PKR ${stats.totalRevenue || 0}`;
            
        } catch (error) {
            console.error('Error loading stats:', error);
        }
    }

    async fetchStats() {
        // Simulate API call - replace with actual backend API
        return new Promise((resolve) => {
            setTimeout(() => {
                // Load from localStorage for demo
                const submissions = JSON.parse(localStorage.getItem('submissions') || '[]');
                
                const totalTickets = submissions.reduce((sum, sub) => sum + parseInt(sub.ticketQuantity), 0);
                const totalUsers = new Set(submissions.map(sub => sub.userEmail)).size;
                const totalRevenue = submissions.reduce((sum, sub) => sum + parseInt(sub.totalAmount), 0);
                
                resolve({
                    totalTickets,
                    totalUsers,
                    totalRevenue
                });
            }, 1000);
        });
    }

    updateTimeRemaining() {
        const countdownEndTime = localStorage.getItem('countdownEndTime');
        if (countdownEndTime) {
            const endTime = new Date(countdownEndTime);
            const now = new Date();
            const distance = endTime.getTime() - now.getTime();

            if (distance > 0) {
                const days = Math.floor(distance / (1000 * 60 * 60 * 24));
                const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
                const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
                const seconds = Math.floor((distance % (1000 * 60)) / 1000);

                const timeString = `${days.toString().padStart(2, '0')}:${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
                document.getElementById('timeRemaining').textContent = timeString;
            } else {
                document.getElementById('timeRemaining').textContent = '00:00:00:00';
            }
        } else {
            document.getElementById('timeRemaining').textContent = 'Not Set';
        }
    }

    loadRecentActivity() {
        const submissions = JSON.parse(localStorage.getItem('submissions') || '[]');
        const activityList = document.getElementById('activityList');
        
        if (submissions.length === 0) {
            activityList.innerHTML = `
                <div class="activity-item">
                    <div class="activity-icon">
                        <i class="fas fa-info-circle"></i>
                    </div>
                    <div class="activity-content">
                        <p class="activity-text">No recent activity</p>
                        <span class="activity-time">-</span>
                    </div>
                </div>
            `;
            return;
        }

        // Show last 5 activities
        const recentSubmissions = submissions.slice(-5).reverse();
        activityList.innerHTML = recentSubmissions.map(sub => {
            const timeAgo = this.getTimeAgo(new Date(sub.submissionDate));
            return `
                <div class="activity-item">
                    <div class="activity-icon">
                        <i class="fas fa-shopping-cart"></i>
                    </div>
                    <div class="activity-content">
                        <p class="activity-text">New ${sub.ticketType === 'pkr10' ? 'PKR 10' : 'PKR 50'} ticket purchase by ${sub.userName}</p>
                        <span class="activity-time">${timeAgo}</span>
                    </div>
                </div>
            `;
        }).join('');
    }

    getTimeAgo(date) {
        const now = new Date();
        const diffInSeconds = Math.floor((now - date) / 1000);
        
        if (diffInSeconds < 60) return 'Just now';
        if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)} minutes ago`;
        if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)} hours ago`;
        return `${Math.floor(diffInSeconds / 86400)} days ago`;
    }

    checkSystemStatus() {
        // Simulate system status check
        const statusItems = document.querySelectorAll('.status-indicator');
        statusItems.forEach(item => {
            item.classList.add('online');
        });
    }

    setupEventListeners() {
        // Add click effects to action buttons
        const actionBtns = document.querySelectorAll('.action-btn');
        actionBtns.forEach(btn => {
            btn.addEventListener('click', function() {
                this.style.transform = 'translateY(-1px) scale(0.98)';
                setTimeout(() => {
                    this.style.transform = '';
                }, 150);
            });
        });
    }
}

// Navigation Functions
function openSettings() {
    window.location.href = 'settings.html';
}

function openCountdown() {
    window.location.href = 'countdown.html';
}

function openWinners() {
    window.location.href = 'winners.html';
}

function openSubmissions() {
    window.location.href = 'submissions.html';
}

function logout() {
    if (confirm('Are you sure you want to logout?')) {
        localStorage.removeItem('adminToken');
        localStorage.removeItem('adminTokenExpiry');
        localStorage.removeItem('adminUser');
        window.location.href = 'index.html';
    }
}

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    window.adminDashboard = new AdminDashboard();
});
