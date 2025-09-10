// Countdown Timer Functionality
class CountdownTimer {
    constructor() {
        this.endTime = null;
        this.timerInterval = null;
        this.isRunning = false;
        this.initializeTimer();
    }

    initializeTimer() {
        // Load saved countdown time from localStorage or set default
        const savedTime = localStorage.getItem('countdownEndTime');
        if (savedTime) {
            this.endTime = new Date(savedTime);
            if (this.endTime > new Date()) {
                this.startTimer();
            } else {
                this.setDefaultTimer();
            }
        } else {
            this.setDefaultTimer();
        }
    }

    setDefaultTimer() {
        // Set default timer to 30 days from now
        this.endTime = new Date();
        this.endTime.setDate(this.endTime.getDate() + 30);
        this.startTimer();
    }

    startTimer() {
        if (this.timerInterval) {
            clearInterval(this.timerInterval);
        }
        
        this.isRunning = true;
        this.timerInterval = setInterval(() => {
            this.updateDisplay();
        }, 1000);
        
        this.updateDisplay();
    }

    stopTimer() {
        if (this.timerInterval) {
            clearInterval(this.timerInterval);
            this.timerInterval = null;
        }
        this.isRunning = false;
    }

    updateDisplay() {
        const now = new Date().getTime();
        const distance = this.endTime.getTime() - now;

        if (distance < 0) {
            this.stopTimer();
            this.showExpiredMessage();
            return;
        }

        const days = Math.floor(distance / (1000 * 60 * 60 * 24));
        const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((distance % (1000 * 60)) / 1000);

        document.getElementById('days').textContent = this.padZero(days);
        document.getElementById('hours').textContent = this.padZero(hours);
        document.getElementById('minutes').textContent = this.padZero(minutes);
        document.getElementById('seconds').textContent = this.padZero(seconds);

        // Add pulse animation when time is running low
        if (days === 0 && hours < 1) {
            document.getElementById('countdownTimer').classList.add('urgent');
        }
    }

    padZero(num) {
        return num.toString().padStart(2, '0');
    }

    showExpiredMessage() {
        const timerElement = document.getElementById('countdownTimer');
        timerElement.innerHTML = `
            <div class="expired-message">
                <h3>Time's Up!</h3>
                <p>New round starting soon...</p>
            </div>
        `;
    }

    // Method to set new countdown time (for admin)
    setNewTime(newEndTime) {
        this.endTime = new Date(newEndTime);
        localStorage.setItem('countdownEndTime', this.endTime.toISOString());
        this.startTimer();
    }

    // Method to pause/resume timer (for admin)
    toggleTimer() {
        if (this.isRunning) {
            this.stopTimer();
        } else {
            this.startTimer();
        }
    }
}

// Prize Image Management
class PrizeManager {
    constructor() {
        this.loadPrizeImages();
    }

    loadPrizeImages() {
        // Load saved prize images from localStorage
        const pkr10Image = localStorage.getItem('pkr10PrizeImage');
        const pkr50Image = localStorage.getItem('pkr50PrizeImage');

        if (pkr10Image) {
            document.getElementById('pkr10-prize-image').src = pkr10Image;
        }
        if (pkr50Image) {
            document.getElementById('pkr50-prize-image').src = pkr50Image;
        }
    }

    updatePrizeImage(ticketType, imageUrl) {
        const imageElement = document.getElementById(`${ticketType}-prize-image`);
        if (imageElement) {
            imageElement.src = imageUrl;
            localStorage.setItem(`${ticketType}PrizeImage`, imageUrl);
        }
    }
}

// Winners Management
class WinnersManager {
    constructor() {
        this.loadWinners();
    }

    loadWinners() {
        // Load saved winners from localStorage
        const winners = JSON.parse(localStorage.getItem('winners') || '{}');
        
        Object.keys(winners).forEach(winnerId => {
            const winnerElement = document.getElementById(winnerId);
            if (winnerElement) {
                winnerElement.textContent = winners[winnerId];
                winnerElement.classList.add('winner-announced');
            }
        });
    }

    updateWinner(winnerId, winnerName) {
        const winnerElement = document.getElementById(winnerId);
        if (winnerElement) {
            winnerElement.textContent = winnerName;
            winnerElement.classList.add('winner-announced');
            
            // Save to localStorage
            const winners = JSON.parse(localStorage.getItem('winners') || '{}');
            winners[winnerId] = winnerName;
            localStorage.setItem('winners', JSON.stringify(winners));
            
            // Add announcement animation
            this.announceWinner(winnerElement);
        }
    }

    announceWinner(element) {
        element.style.animation = 'winnerAnnounce 2s ease-in-out';
        setTimeout(() => {
            element.style.animation = '';
        }, 2000);
    }
}

// Social Media Management
class SocialManager {
    constructor() {
        this.loadSocialLinks();
    }

    loadSocialLinks() {
        const instagramLink = localStorage.getItem('instagramLink');
        if (instagramLink) {
            document.getElementById('instagramLink').href = instagramLink;
        }
    }

    updateInstagramLink(link) {
        const instagramElement = document.getElementById('instagramLink');
        if (instagramElement) {
            instagramElement.href = link;
            localStorage.setItem('instagramLink', link);
        }
    }
}

// Ticket Purchase Handler
function buyTickets(ticketType) {
    const ticketSelect = document.getElementById(`${ticketType}-tickets`);
    const selectedTickets = parseInt(ticketSelect.value);
    
    // Add purchase animation
    const buyBtn = document.querySelector(`.${ticketType}-btn`);
    buyBtn.style.animation = 'purchaseClick 0.5s ease-in-out';
    setTimeout(() => {
        buyBtn.style.animation = '';
    }, 500);
    
    // Show purchase confirmation
    showPurchaseModal(ticketType, selectedTickets);
}

function showPurchaseModal(ticketType, quantity) {
    const ticketPrice = ticketType === 'pkr10' ? 10 : 50;
    const totalPrice = ticketPrice * quantity;
    
    // Create modal
    const modal = document.createElement('div');
    modal.className = 'purchase-modal';
    modal.innerHTML = `
        <div class="modal-content">
            <div class="modal-header">
                <h3>Purchase Confirmation</h3>
                <button class="close-modal" onclick="closeModal()">&times;</button>
            </div>
            <div class="modal-body">
                <p>You are about to purchase:</p>
                <div class="purchase-details">
                    <span>${quantity} x PKR ${ticketPrice} Ticket${quantity > 1 ? 's' : ''}</span>
                    <span class="total-price">Total: PKR ${totalPrice}</span>
                </div>
                <p class="note">This will redirect you to the payment page.</p>
            </div>
            <div class="modal-footer">
                <button class="btn-cancel" onclick="closeModal()">Cancel</button>
                <button class="btn-confirm" onclick="proceedToPayment('${ticketType}', ${quantity})">Proceed to Payment</button>
            </div>
        </div>
    `;
    
    document.body.appendChild(modal);
    
    // Add modal styles
    const style = document.createElement('style');
    style.textContent = `
        .purchase-modal {
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(0, 0, 0, 0.8);
            display: flex;
            justify-content: center;
            align-items: center;
            z-index: 1000;
            animation: modalFadeIn 0.3s ease-out;
        }
        
        .modal-content {
            background: white;
            border-radius: 20px;
            padding: 30px;
            max-width: 400px;
            width: 90%;
            box-shadow: 0 20px 40px rgba(0, 0, 0, 0.3);
            animation: modalSlideIn 0.3s ease-out;
        }
        
        .modal-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-bottom: 20px;
            padding-bottom: 15px;
            border-bottom: 2px solid #f0f0f0;
        }
        
        .modal-header h3 {
            color: #333;
            font-size: 1.5rem;
        }
        
        .close-modal {
            background: none;
            border: none;
            font-size: 1.5rem;
            cursor: pointer;
            color: #999;
        }
        
        .purchase-details {
            background: #f8f9fa;
            padding: 20px;
            border-radius: 10px;
            margin: 20px 0;
            text-align: center;
        }
        
        .total-price {
            display: block;
            font-size: 1.2rem;
            font-weight: bold;
            color: #2ed573;
            margin-top: 10px;
        }
        
        .modal-footer {
            display: flex;
            gap: 15px;
            margin-top: 20px;
        }
        
        .btn-cancel, .btn-confirm {
            flex: 1;
            padding: 12px 20px;
            border: none;
            border-radius: 10px;
            font-size: 1rem;
            font-weight: 600;
            cursor: pointer;
            transition: all 0.3s ease;
        }
        
        .btn-cancel {
            background: #f8f9fa;
            color: #666;
        }
        
        .btn-confirm {
            background: linear-gradient(45deg, #2ed573, #4ecdc4);
            color: white;
        }
        
        .btn-cancel:hover, .btn-confirm:hover {
            transform: translateY(-2px);
            box-shadow: 0 4px 15px rgba(0, 0, 0, 0.2);
        }
        
        @keyframes modalFadeIn {
            from { opacity: 0; }
            to { opacity: 1; }
        }
        
        @keyframes modalSlideIn {
            from { transform: translateY(-50px); opacity: 0; }
            to { transform: translateY(0); opacity: 1; }
        }
        
        @keyframes purchaseClick {
            0% { transform: scale(1); }
            50% { transform: scale(0.95); }
            100% { transform: scale(1); }
        }
        
        @keyframes winnerAnnounce {
            0% { transform: scale(1); color: #fff; }
            50% { transform: scale(1.1); color: #ffd700; }
            100% { transform: scale(1); color: #fff; }
        }
    `;
    document.head.appendChild(style);
}

function closeModal() {
    const modal = document.querySelector('.purchase-modal');
    if (modal) {
        modal.remove();
    }
}

function proceedToPayment(ticketType, quantity) {
    closeModal();
    window.location.href = `buy.html?type=${ticketType}&quantity=${quantity}`;
}

// Initialize all components when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    // Initialize all managers
    window.countdownTimer = new CountdownTimer();
    window.prizeManager = new PrizeManager();
    window.winnersManager = new WinnersManager();
    window.socialManager = new SocialManager();
    
    // Add some interactive effects
    addInteractiveEffects();
});

function addInteractiveEffects() {
    // Add hover effects to ticket boxes
    const ticketBoxes = document.querySelectorAll('.ticket-box');
    ticketBoxes.forEach(box => {
        box.addEventListener('mouseenter', function() {
            this.style.transform = 'translateY(-10px) scale(1.02)';
        });
        
        box.addEventListener('mouseleave', function() {
            this.style.transform = 'translateY(0) scale(1)';
        });
    });
    
    // Add click effects to buttons
    const buttons = document.querySelectorAll('.buy-btn');
    buttons.forEach(btn => {
        btn.addEventListener('click', function() {
            this.style.animation = 'purchaseClick 0.5s ease-in-out';
            setTimeout(() => {
                this.style.animation = '';
            }, 500);
        });
    });
}

// WebSocket connection for real-time updates (will be implemented with backend)
function connectWebSocket() {
    // This will be implemented when we set up the backend
    console.log('WebSocket connection will be established with backend');
}

// Export functions for admin panel integration
window.updateCountdown = function(newTime) {
    if (window.countdownTimer) {
        window.countdownTimer.setNewTime(newTime);
    }
};

window.updatePrizeImage = function(ticketType, imageUrl) {
    if (window.prizeManager) {
        window.prizeManager.updatePrizeImage(ticketType, imageUrl);
    }
};

window.updateWinner = function(winnerId, winnerName) {
    if (window.winnersManager) {
        window.winnersManager.updateWinner(winnerId, winnerName);
    }
};

window.updateInstagramLink = function(link) {
    if (window.socialManager) {
        window.socialManager.updateInstagramLink(link);
    }
};
