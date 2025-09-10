// Winners Management
class WinnersManager {
    constructor() {
        this.checkAuth();
        this.currentMonth = 'current';
        this.initializeWinners();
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

    initializeWinners() {
        this.loadWinners();
        this.setupEventListeners();
    }

    setupEventListeners() {
        // Global functions
        window.showMonth = (month) => this.showMonth(month);
        window.loadWinners = () => this.loadWinners();
        window.showAnnounceWinnerModal = () => this.showAnnounceWinnerModal();
        window.closeAnnounceModal = () => this.closeAnnounceModal();
        window.announceWinner = () => this.announceWinner();
    }

    async loadWinners() {
        try {
            // Load from localStorage for demo
            const winners = JSON.parse(localStorage.getItem('winners') || '[]');
            
            // Filter by month if not current
            let filteredWinners = winners;
            if (this.currentMonth !== 'current') {
                filteredWinners = winners.filter(winner => winner.month === this.currentMonth);
            }
            
            this.displayWinners(filteredWinners);
        } catch (error) {
            console.error('Error loading winners:', error);
            this.showError('Error loading winners');
        }
    }

    displayWinners(winners) {
        const display = document.getElementById('winnersDisplay');
        
        if (winners.length === 0) {
            display.innerHTML = `
                <div class="no-winners">
                    <i class="fas fa-trophy"></i>
                    <h3>No winners announced yet</h3>
                    <p>Click "Announce Winner" to add the first winner for this period.</p>
                </div>
            `;
            return;
        }

        // Group winners by ticket type
        const pkr10Winners = winners.filter(w => w.ticketType === 'pkr10');
        const pkr50Winners = winners.filter(w => w.ticketType === 'pkr50');

        display.innerHTML = `
            <div class="winners-grid">
                <div class="winner-category">
                    <h3 class="category-title pkr10">
                        <i class="fas fa-ticket-alt"></i>
                        PKR 10 Winners
                    </h3>
                    <div class="winners-list">
                        ${pkr10Winners.length > 0 ? 
                            pkr10Winners.map(winner => this.createWinnerCard(winner)).join('') :
                            '<div class="no-winners-category">No PKR 10 winners yet</div>'
                        }
                    </div>
                </div>
                
                <div class="winner-category">
                    <h3 class="category-title pkr50">
                        <i class="fas fa-ticket-alt"></i>
                        PKR 50 Winners
                    </h3>
                    <div class="winners-list">
                        ${pkr50Winners.length > 0 ? 
                            pkr50Winners.map(winner => this.createWinnerCard(winner)).join('') :
                            '<div class="no-winners-category">No PKR 50 winners yet</div>'
                        }
                    </div>
                </div>
            </div>
        `;
    }

    createWinnerCard(winner) {
        return `
            <div class="winner-card">
                <div class="winner-info">
                    <h4 class="winner-name">${winner.winnerName}</h4>
                    ${winner.winnerEmail ? `<p class="winner-email">${winner.winnerEmail}</p>` : ''}
                    ${winner.winnerPhone ? `<p class="winner-phone">${winner.winnerPhone}</p>` : ''}
                </div>
                <div class="winner-details">
                    <div class="prize-amount">PKR ${winner.prizeAmount}</div>
                    <div class="announce-date">${this.formatDate(winner.announcedDate)}</div>
                    <div class="winner-status ${winner.isClaimed ? 'claimed' : 'unclaimed'}">
                        ${winner.isClaimed ? 'Claimed' : 'Unclaimed'}
                    </div>
                </div>
                <div class="winner-actions">
                    <button class="btn-edit" onclick="editWinner('${winner._id}')" title="Edit Winner">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn-delete" onclick="deleteWinner('${winner._id}')" title="Delete Winner">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </div>
        `;
    }

    showMonth(month) {
        this.currentMonth = month;
        
        // Update active tab
        document.querySelectorAll('.month-tab').forEach(tab => {
            tab.classList.remove('active');
        });
        event.target.classList.add('active');
        
        this.loadWinners();
    }

    showAnnounceWinnerModal() {
        document.getElementById('announceWinnerModal').style.display = 'flex';
        
        // Set current month as default
        const currentDate = new Date();
        const months = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
        document.getElementById('winnerMonth').value = months[currentDate.getMonth()];
    }

    closeAnnounceModal() {
        document.getElementById('announceWinnerModal').style.display = 'none';
        document.getElementById('announceWinnerForm').reset();
    }

    async announceWinner() {
        const form = document.getElementById('announceWinnerForm');
        const formData = new FormData(form);
        
        const winnerData = {
            _id: Date.now().toString(),
            ticketType: formData.get('ticketType'),
            month: formData.get('month'),
            winnerName: formData.get('winnerName'),
            winnerEmail: formData.get('winnerEmail'),
            winnerPhone: formData.get('winnerPhone'),
            prizeAmount: parseInt(formData.get('prizeAmount')),
            announcedDate: new Date().toISOString(),
            isClaimed: false
        };

        // Validate required fields
        if (!winnerData.ticketType || !winnerData.month || !winnerData.winnerName || !winnerData.prizeAmount) {
            this.showError('Please fill in all required fields');
            return;
        }

        try {
            // Save to localStorage
            const winners = JSON.parse(localStorage.getItem('winners') || '[]');
            winners.push(winnerData);
            localStorage.setItem('winners', JSON.stringify(winners));
            
            this.showToast('Winner announced successfully!');
            this.closeAnnounceModal();
            this.loadWinners();
            
            // Update user page if it exists
            if (typeof updateWinner === 'function') {
                const winnerId = `${winnerData.month.toLowerCase()}-${winnerData.ticketType}-winner`;
                updateWinner(winnerId, winnerData.winnerName);
            }
        } catch (error) {
            console.error('Error announcing winner:', error);
            this.showError('Error announcing winner');
        }
    }

    formatDate(dateString) {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-GB', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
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

function showMonth(month) {
    window.winnersManager.showMonth(month);
}

function loadWinners() {
    window.winnersManager.loadWinners();
}

function showAnnounceWinnerModal() {
    window.winnersManager.showAnnounceWinnerModal();
}

function closeAnnounceModal() {
    window.winnersManager.closeAnnounceModal();
}

function announceWinner() {
    window.winnersManager.announceWinner();
}

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    window.winnersManager = new WinnersManager();
});
