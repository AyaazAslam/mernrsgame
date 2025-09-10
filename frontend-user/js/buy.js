// Buy Page Functionality
class InvoiceManager {
    constructor() {
        this.ticketType = '';
        this.ticketQuantity = 1;
        this.ticketPrice = 0;
        this.totalAmount = 0;
        this.initializePage();
    }

    initializePage() {
        this.loadURLParameters();
        this.loadBankDetails();
        this.generateInvoiceNumber();
        this.setInvoiceDate();
        this.updateOrderSummary();
        this.setupFileUpload();
        this.setupFormValidation();
    }

    loadURLParameters() {
        const urlParams = new URLSearchParams(window.location.search);
        this.ticketType = urlParams.get('type') || 'pkr10';
        this.ticketQuantity = parseInt(urlParams.get('quantity')) || 1;
        
        // Set ticket price based on type
        this.ticketPrice = this.ticketType === 'pkr10' ? 10 : 50;
        this.totalAmount = this.ticketPrice * this.ticketQuantity;
    }

    loadBankDetails() {
        // Load bank details from localStorage (set by admin)
        const bankDetails = JSON.parse(localStorage.getItem('bankDetails') || '{}');
        
        document.getElementById('bankName').textContent = bankDetails.bankName || 'HBL Bank';
        document.getElementById('accountTitle').textContent = bankDetails.accountTitle || '50 Rs Game Official';
        document.getElementById('accountNumber').querySelector('span').textContent = bankDetails.accountNumber || '1234567890123456';
    }

    generateInvoiceNumber() {
        const timestamp = Date.now();
        const random = Math.floor(Math.random() * 1000);
        const invoiceNumber = `INV-${timestamp.toString().slice(-6)}-${random}`;
        document.getElementById('invoiceNumber').textContent = invoiceNumber;
    }

    setInvoiceDate() {
        const now = new Date();
        const dateString = now.toLocaleDateString('en-GB', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric'
        });
        document.getElementById('invoiceDate').textContent = dateString;
    }

    updateOrderSummary() {
        const ticketTypeText = this.ticketType === 'pkr10' ? 'PKR 10 Ticket' : 'PKR 50 Ticket';
        
        document.getElementById('ticketType').textContent = ticketTypeText;
        document.getElementById('ticketQuantity').textContent = `x ${this.ticketQuantity}`;
        document.getElementById('ticketPrice').textContent = `PKR ${this.ticketPrice}`;
        document.getElementById('totalAmount').textContent = `PKR ${this.totalAmount}`;
    }

    setupFileUpload() {
        const fileInput = document.getElementById('transactionImage');
        const fileDisplay = document.querySelector('.file-upload-display');
        
        fileInput.addEventListener('change', function(e) {
            const file = e.target.files[0];
            if (file) {
                // Validate file type
                const allowedTypes = ['image/png', 'image/jpeg', 'image/jpg', 'application/pdf'];
                if (!allowedTypes.includes(file.type)) {
                    alert('Please upload a valid file (PNG, JPG, JPEG, or PDF)');
                    fileInput.value = '';
                    return;
                }
                
                // Validate file size (5MB max)
                if (file.size > 5 * 1024 * 1024) {
                    alert('File size must be less than 5MB');
                    fileInput.value = '';
                    return;
                }
                
                // Update display
                fileDisplay.querySelector('.file-text').textContent = file.name;
                fileDisplay.querySelector('.file-info').textContent = `${(file.size / 1024 / 1024).toFixed(2)} MB`;
                fileDisplay.style.borderColor = '#28a745';
                fileDisplay.style.backgroundColor = '#d4edda';
            }
        });
    }

    setupFormValidation() {
        const form = document.getElementById('userForm');
        const inputs = form.querySelectorAll('input[required]');
        
        inputs.forEach(input => {
            input.addEventListener('blur', function() {
                validateField(this);
            });
        });
    }

    validateField(field) {
        const value = field.value.trim();
        const fieldName = field.name;
        let isValid = true;
        let errorMessage = '';

        switch (fieldName) {
            case 'userName':
                if (value.length < 2) {
                    isValid = false;
                    errorMessage = 'Name must be at least 2 characters long';
                }
                break;
            case 'userEmail':
                const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
                if (!emailRegex.test(value)) {
                    isValid = false;
                    errorMessage = 'Please enter a valid email address';
                }
                break;
            case 'userPhone':
                const phoneRegex = /^[\+]?[0-9\s\-\(\)]{10,}$/;
                if (!phoneRegex.test(value)) {
                    isValid = false;
                    errorMessage = 'Please enter a valid phone number';
                }
                break;
        }

        // Remove existing error styling
        field.classList.remove('error');
        const existingError = field.parentNode.querySelector('.error-message');
        if (existingError) {
            existingError.remove();
        }

        if (!isValid) {
            field.classList.add('error');
            const errorDiv = document.createElement('div');
            errorDiv.className = 'error-message';
            errorDiv.textContent = errorMessage;
            field.parentNode.appendChild(errorDiv);
        }

        return isValid;
    }

    validateForm() {
        const form = document.getElementById('userForm');
        const inputs = form.querySelectorAll('input[required]');
        let isFormValid = true;

        inputs.forEach(input => {
            if (!this.validateField(input)) {
                isFormValid = false;
            }
        });

        // Check if file is uploaded
        const fileInput = document.getElementById('transactionImage');
        if (!fileInput.files[0]) {
            isFormValid = false;
            const fileDisplay = document.querySelector('.file-upload-display');
            fileDisplay.style.borderColor = '#dc3545';
            fileDisplay.style.backgroundColor = '#f8d7da';
        }

        return isFormValid;
    }

    checkTicketLimits() {
        const userEmail = document.getElementById('userEmail').value.trim();
        const submissions = JSON.parse(localStorage.getItem('submissions') || '[]');
        
        // Count existing tickets for this email
        const userSubmissions = submissions.filter(sub => sub.userEmail === userEmail);
        
        let pkr10Count = 0;
        let pkr50Count = 0;
        
        userSubmissions.forEach(sub => {
            if (sub.ticketType === 'pkr10') {
                pkr10Count += parseInt(sub.ticketQuantity);
            } else if (sub.ticketType === 'pkr50') {
                pkr50Count += parseInt(sub.ticketQuantity);
            }
        });
        
        // Check limits
        if (this.ticketType === 'pkr10') {
            if (pkr10Count + this.ticketQuantity > 3) {
                this.showToast(`You can only buy 3 PKR 10 tickets total. You have already bought ${pkr10Count} tickets.`, 'error');
                return false;
            }
        } else if (this.ticketType === 'pkr50') {
            if (pkr50Count + this.ticketQuantity > 3) {
                this.showToast(`You can only buy 3 PKR 50 tickets total. You have already bought ${pkr50Count} tickets.`, 'error');
                return false;
            }
        }
        
        return true;
    }

    async submitForm(event) {
        event.preventDefault();
        
        if (!this.validateForm()) {
            this.showToast('Please fill all required fields correctly', 'error');
            return;
        }

        // Check email-based ticket limits
        if (!this.checkTicketLimits()) {
            return;
        }

        const submitBtn = document.querySelector('.btn-submit');
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Submitting...';

        try {
            // Prepare form data
            const formData = new FormData();
            formData.append('userName', document.getElementById('userName').value);
            formData.append('userEmail', document.getElementById('userEmail').value);
            formData.append('userPhone', document.getElementById('userPhone').value);
            formData.append('ticketType', this.ticketType);
            formData.append('ticketQuantity', this.ticketQuantity);
            formData.append('totalAmount', this.totalAmount);
            formData.append('invoiceNumber', document.getElementById('invoiceNumber').textContent);
            formData.append('transactionImage', document.getElementById('transactionImage').files[0]);

            // Simulate API call (replace with actual API endpoint)
            await this.submitToAPI(formData);
            
            // Redirect to success page
            setTimeout(() => {
                window.location.href = `success.html?invoice=${document.getElementById('invoiceNumber').textContent}`;
            }, 1000);

        } catch (error) {
            console.error('Submission error:', error);
            this.showToast('Submission failed. Please try again.', 'error');
            submitBtn.disabled = false;
            submitBtn.innerHTML = '<i class="fas fa-check"></i> Submit Entry';
        }
    }

    async submitToAPI(formData) {
        // This will be replaced with actual API call to backend
        return new Promise((resolve, reject) => {
            setTimeout(() => {
                // Simulate successful submission
                console.log('Form data submitted:', Object.fromEntries(formData));
                
                // Store in localStorage for demo purposes
                const submissionData = {
                    invoiceNumber: formData.get('invoiceNumber'),
                    userName: formData.get('userName'),
                    userEmail: formData.get('userEmail'),
                    userPhone: formData.get('userPhone'),
                    ticketType: formData.get('ticketType'),
                    ticketQuantity: formData.get('ticketQuantity'),
                    totalAmount: formData.get('totalAmount'),
                    submissionDate: new Date().toISOString()
                };
                
                const submissions = JSON.parse(localStorage.getItem('submissions') || '[]');
                submissions.push(submissionData);
                localStorage.setItem('submissions', JSON.stringify(submissions));
                
                resolve(submissionData);
            }, 2000);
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
}

// Copy account number functionality
function copyAccountNumber() {
    const accountNumber = document.getElementById('accountNumber').querySelector('span').textContent;
    
    navigator.clipboard.writeText(accountNumber).then(() => {
        window.invoiceManager.showToast('Account number copied to clipboard!', 'success');
    }).catch(err => {
        console.error('Failed to copy: ', err);
        window.invoiceManager.showToast('Failed to copy account number', 'error');
    });
}

// Go back functionality
function goBack() {
    window.history.back();
}

// Submit form function (called from HTML)
function submitForm(event) {
    window.invoiceManager.submitForm(event);
}

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    window.invoiceManager = new InvoiceManager();
});

// Add CSS for error states
const errorStyles = `
    .form-group input.error {
        border-color: #dc3545;
        box-shadow: 0 0 10px rgba(220, 53, 69, 0.2);
    }
    
    .error-message {
        color: #dc3545;
        font-size: 0.9rem;
        margin-top: 5px;
        font-weight: 500;
    }
    
    .toast.error {
        background: linear-gradient(45deg, #dc3545, #c82333);
    }
`;

const styleSheet = document.createElement('style');
styleSheet.textContent = errorStyles;
document.head.appendChild(styleSheet);
