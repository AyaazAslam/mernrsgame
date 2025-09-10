// Success Page Functionality
class SuccessManager {
    constructor() {
        this.initializePage();
        this.createConfetti();
        this.loadEntryDetails();
    }

    initializePage() {
        // Add entrance animations
        this.addEntranceAnimations();
        
        // Set up auto-refresh for confetti
        setInterval(() => {
            this.createConfetti();
        }, 2000);
    }

    addEntranceAnimations() {
        // Stagger the animation of detail cards
        const detailCards = document.querySelectorAll('.detail-card');
        detailCards.forEach((card, index) => {
            card.style.animationDelay = `${1.2 + (index * 0.2)}s`;
        });
    }

    createConfetti() {
        const confettiContainer = document.getElementById('confettiContainer');
        const confettiCount = 50;
        
        for (let i = 0; i < confettiCount; i++) {
            const confetti = document.createElement('div');
            confetti.className = 'confetti';
            
            // Random position
            confetti.style.left = Math.random() * 100 + '%';
            confetti.style.animationDuration = (Math.random() * 3 + 2) + 's';
            confetti.style.animationDelay = Math.random() * 2 + 's';
            
            // Random rotation
            confetti.style.transform = `rotate(${Math.random() * 360}deg)`;
            
            confettiContainer.appendChild(confetti);
            
            // Remove confetti after animation
            setTimeout(() => {
                if (confetti.parentNode) {
                    confetti.parentNode.removeChild(confetti);
                }
            }, 5000);
        }
    }

    loadEntryDetails() {
        // Get invoice number from URL
        const urlParams = new URLSearchParams(window.location.search);
        const invoiceNumber = urlParams.get('invoice');
        
        if (invoiceNumber) {
            // Load entry details from localStorage
            const submissions = JSON.parse(localStorage.getItem('submissions') || '[]');
            const entry = submissions.find(sub => sub.invoiceNumber === invoiceNumber);
            
            if (entry) {
                this.displayEntryDetails(entry);
            } else {
                this.displayDefaultDetails();
            }
        } else {
            this.displayDefaultDetails();
        }
    }

    displayEntryDetails(entry) {
        const entryDetails = document.getElementById('entryDetails');
        const ticketTypeText = entry.ticketType === 'pkr10' ? 'PKR 10' : 'PKR 50';
        
        entryDetails.innerHTML = `
            <strong>${ticketTypeText} Ticket${entry.ticketQuantity > 1 ? 's' : ''}</strong><br>
            Quantity: ${entry.ticketQuantity}<br>
            Total: PKR ${entry.totalAmount}<br>
            Invoice: ${entry.invoiceNumber}
        `;
    }

    displayDefaultDetails() {
        const entryDetails = document.getElementById('entryDetails');
        entryDetails.innerHTML = `
            <strong>Lottery Entry</strong><br>
            You have successfully entered our lucky draw
        `;
    }
}

// Navigation Functions
function goToHome() {
    window.location.href = 'index.html';
}

function viewWinners() {
    window.location.href = 'winners.html';
}

// Social Sharing Functions
function shareOnFacebook() {
    const url = encodeURIComponent(window.location.href);
    const text = encodeURIComponent('I just entered the 50 Rs Game lottery! Wish me luck!');
    const facebookUrl = `https://www.facebook.com/sharer/sharer.php?u=${url}&quote=${text}`;
    window.open(facebookUrl, '_blank', 'width=600,height=400');
}

function shareOnTwitter() {
    const url = encodeURIComponent(window.location.href);
    const text = encodeURIComponent('I just entered the 50 Rs Game lottery! Wish me luck! #50RsGame #Lottery');
    const twitterUrl = `https://twitter.com/intent/tweet?url=${url}&text=${text}`;
    window.open(twitterUrl, '_blank', 'width=600,height=400');
}

function shareOnWhatsApp() {
    const text = encodeURIComponent('I just entered the 50 Rs Game lottery! Wish me luck! Check it out: ' + window.location.href);
    const whatsappUrl = `https://wa.me/?text=${text}`;
    window.open(whatsappUrl, '_blank');
}

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    window.successManager = new SuccessManager();
});

// Add some interactive effects
document.addEventListener('DOMContentLoaded', function() {
    // Add hover effects to detail cards
    const detailCards = document.querySelectorAll('.detail-card');
    detailCards.forEach(card => {
        card.addEventListener('mouseenter', function() {
            this.style.transform = 'translateY(-5px) scale(1.02)';
        });
        
        card.addEventListener('mouseleave', function() {
            this.style.transform = 'translateY(0) scale(1)';
        });
    });
    
    // Add click effects to buttons
    const buttons = document.querySelectorAll('.btn-primary, .btn-secondary');
    buttons.forEach(btn => {
        btn.addEventListener('click', function() {
            this.style.transform = 'translateY(-1px) scale(0.98)';
            setTimeout(() => {
                this.style.transform = '';
            }, 150);
        });
    });
    
    // Add click effects to share buttons
    const shareButtons = document.querySelectorAll('.share-btn');
    shareButtons.forEach(btn => {
        btn.addEventListener('click', function() {
            this.style.transform = 'translateY(-3px) scale(1.1)';
            setTimeout(() => {
                this.style.transform = '';
            }, 200);
        });
    });
});
