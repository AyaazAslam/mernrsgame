// Settings Management
class SettingsManager {
    constructor() {
        this.checkAuth();
        this.initializeSettings();
        this.loadSettings();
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

    initializeSettings() {
        this.setupTabSwitching();
        this.setupFormHandlers();
    }

    setupTabSwitching() {
        // Tab switching functionality
        window.showTab = (tabName) => {
            // Hide all tabs
            document.querySelectorAll('.tab-content').forEach(tab => {
                tab.classList.remove('active');
            });
            
            // Remove active class from all buttons
            document.querySelectorAll('.tab-btn').forEach(btn => {
                btn.classList.remove('active');
            });
            
            // Show selected tab
            document.getElementById(`${tabName}-tab`).classList.add('active');
            
            // Add active class to clicked button
            event.target.classList.add('active');
        };
    }

    setupFormHandlers() {
        // File input handlers for image previews
        document.getElementById('pkr10File').addEventListener('change', (e) => {
            this.previewImage(e, 'pkr10Image');
        });
        
        document.getElementById('pkr50File').addEventListener('change', (e) => {
            this.previewImage(e, 'pkr50Image');
        });
    }

    previewImage(input, imageId) {
        const file = input.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (e) => {
                document.getElementById(imageId).src = e.target.result;
            };
            reader.readAsDataURL(file);
        }
    }

    async loadSettings() {
        try {
            // For now, load from localStorage or use defaults
            this.loadDefaultSettings();
        } catch (error) {
            console.error('Error loading settings:', error);
            this.loadDefaultSettings();
        }
    }

    populateSettings(settings) {
        // Bank details
        const bankDetails = settings.find(s => s.key === 'bank_details')?.value || {};
        document.getElementById('bankName').value = bankDetails.bankName || 'HBL Bank';
        document.getElementById('accountTitle').value = bankDetails.accountTitle || '50 Rs Game Official';
        document.getElementById('accountNumber').value = bankDetails.accountNumber || '1234567890123456';

        // Prize images
        const pkr10Image = settings.find(s => s.key === 'prize_image_pkr10')?.value || '/assets/default-prize.png';
        const pkr50Image = settings.find(s => s.key === 'prize_image_pkr50')?.value || '/assets/default-prize.png';
        document.getElementById('pkr10Image').src = pkr10Image;
        document.getElementById('pkr50Image').src = pkr50Image;

        // Social media
        document.getElementById('instagramLink').value = settings.find(s => s.key === 'instagram_link')?.value || '';
        document.getElementById('facebookLink').value = settings.find(s => s.key === 'facebook_link')?.value || '';
        document.getElementById('twitterLink').value = settings.find(s => s.key === 'twitter_link')?.value || '';

        // General settings
        document.getElementById('websiteTitle').value = settings.find(s => s.key === 'website_title')?.value || '50 Rs Game - Pakistan Official Website';
        document.getElementById('maxTickets').value = settings.find(s => s.key === 'max_tickets_per_user')?.value || 3;
        
        const ticketPrices = settings.find(s => s.key === 'ticket_prices')?.value || { pkr10: 10, pkr50: 50 };
        document.getElementById('pkr10Price').value = ticketPrices.pkr10 || 10;
        document.getElementById('pkr50Price').value = ticketPrices.pkr50 || 50;
        
        document.getElementById('winnerDay').value = settings.find(s => s.key === 'winner_announcement_day')?.value || 30;
    }

    loadDefaultSettings() {
        // Load from localStorage as fallback
        const bankDetails = JSON.parse(localStorage.getItem('bankDetails') || '{}');
        if (bankDetails.bankName) {
            document.getElementById('bankName').value = bankDetails.bankName;
            document.getElementById('accountTitle').value = bankDetails.accountTitle;
            document.getElementById('accountNumber').value = bankDetails.accountNumber;
        }
    }

    async updateBankDetails(event) {
        event.preventDefault();
        
        const formData = new FormData(event.target);
        const bankDetails = {
            bankName: formData.get('bankName'),
            accountTitle: formData.get('accountTitle'),
            accountNumber: formData.get('accountNumber')
        };

        try {
            // Save to localStorage for now
            localStorage.setItem('bankDetails', JSON.stringify(bankDetails));
            this.showToast('Bank details updated successfully!');
            
            // Update user page if it exists
            if (typeof updateBankDetails === 'function') {
                updateBankDetails(bankDetails);
            }
        } catch (error) {
            console.error('Error updating bank details:', error);
            this.showToast('Error updating bank details', 'error');
        }
    }

    async uploadPrizeImage(event, ticketType) {
        event.preventDefault();
        
        const fileInput = document.getElementById(`${ticketType}File`);
        const file = fileInput.files[0];
        
        if (!file) {
            this.showToast('Please select an image file', 'error');
            return;
        }

        try {
            // Create a local URL for the image
            const imageUrl = URL.createObjectURL(file);
            
            // Save to localStorage
            localStorage.setItem(`${ticketType}PrizeImage`, imageUrl);
            
            this.showToast('Prize image uploaded successfully!');
            
            // Update image preview
            document.getElementById(`${ticketType}Image`).src = imageUrl;
            
            // Update user page if it exists
            if (typeof updatePrizeImage === 'function') {
                updatePrizeImage(ticketType, imageUrl);
            }
        } catch (error) {
            console.error('Error uploading image:', error);
            this.showToast('Error uploading image', 'error');
        }
    }

    async updateSocialLinks(event) {
        event.preventDefault();
        
        const formData = new FormData(event.target);
        const socialLinks = {
            instagram: formData.get('instagramLink'),
            facebook: formData.get('facebookLink'),
            twitter: formData.get('twitterLink')
        };

        try {
            // Save to localStorage
            localStorage.setItem('socialLinks', JSON.stringify(socialLinks));
            this.showToast('Social links updated successfully!');
            
            // Update user page if it exists
            if (typeof updateInstagramLink === 'function' && socialLinks.instagram) {
                updateInstagramLink(socialLinks.instagram);
            }
        } catch (error) {
            console.error('Error updating social links:', error);
            this.showToast('Error updating social links', 'error');
        }
    }

    async updateGeneralSettings(event) {
        event.preventDefault();
        
        const formData = new FormData(event.target);
        const settings = {
            websiteTitle: formData.get('websiteTitle'),
            maxTickets: formData.get('maxTickets'),
            pkr10Price: formData.get('pkr10Price'),
            pkr50Price: formData.get('pkr50Price'),
            winnerDay: formData.get('winnerDay')
        };

        try {
            // Save to localStorage
            localStorage.setItem('generalSettings', JSON.stringify(settings));
            this.showToast('General settings updated successfully!');
        } catch (error) {
            console.error('Error updating general settings:', error);
            this.showToast('Error updating general settings', 'error');
        }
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

// Form submission handlers
function updateBankDetails(event) {
    window.settingsManager.updateBankDetails(event);
}

function uploadPrizeImage(event, ticketType) {
    window.settingsManager.uploadPrizeImage(event, ticketType);
}

function updateSocialLinks(event) {
    window.settingsManager.updateSocialLinks(event);
}

function updateGeneralSettings(event) {
    window.settingsManager.updateGeneralSettings(event);
}

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    window.settingsManager = new SettingsManager();
});
