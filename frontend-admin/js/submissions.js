// Submissions Management
class SubmissionsManager {
    constructor() {
        this.checkAuth();
        this.currentPage = 1;
        this.currentFilters = {};
        this.currentSubmission = null;
        this.initializeSubmissions();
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

    initializeSubmissions() {
        this.loadSubmissions();
        this.setupEventListeners();
    }

    setupEventListeners() {
        // Global functions
        window.filterSubmissions = () => this.filterSubmissions();
        window.refreshSubmissions = () => this.loadSubmissions();
        window.closeModal = () => this.closeModal();
        window.verifySubmission = () => this.verifySubmission();
        window.rejectSubmission = () => this.rejectSubmission();
    }

    async loadSubmissions() {
        try {
            // Load from localStorage for demo
            const submissions = JSON.parse(localStorage.getItem('submissions') || '[]');
            
            // Apply filters
            let filteredSubmissions = submissions;
            
            if (this.currentFilters.status) {
                filteredSubmissions = filteredSubmissions.filter(sub => sub.status === this.currentFilters.status);
            }
            
            if (this.currentFilters.ticketType) {
                filteredSubmissions = filteredSubmissions.filter(sub => sub.ticketType === this.currentFilters.ticketType);
            }
            
            if (this.currentFilters.search) {
                const searchTerm = this.currentFilters.search.toLowerCase();
                filteredSubmissions = filteredSubmissions.filter(sub => 
                    sub.userName.toLowerCase().includes(searchTerm) ||
                    sub.userEmail.toLowerCase().includes(searchTerm) ||
                    sub.invoiceNumber.toLowerCase().includes(searchTerm)
                );
            }
            
            // Pagination
            const startIndex = (this.currentPage - 1) * 10;
            const endIndex = startIndex + 10;
            const paginatedSubmissions = filteredSubmissions.slice(startIndex, endIndex);
            
            const pagination = {
                current: this.currentPage,
                pages: Math.ceil(filteredSubmissions.length / 10),
                total: filteredSubmissions.length
            };
            
            this.displaySubmissions(paginatedSubmissions);
            this.displayPagination(pagination);
        } catch (error) {
            console.error('Error loading submissions:', error);
            this.showError('Error loading submissions');
        }
    }

    displaySubmissions(submissions) {
        const tbody = document.getElementById('submissionsTableBody');
        
        if (submissions.length === 0) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="9" class="no-data">
                        <i class="fas fa-inbox"></i>
                        No submissions found
                    </td>
                </tr>
            `;
            return;
        }

        tbody.innerHTML = submissions.map(submission => `
            <tr>
                <td class="invoice-number">${submission.invoiceNumber}</td>
                <td class="user-info">
                    <div class="user-name">${submission.userName}</div>
                    <div class="user-email">${submission.userEmail}</div>
                </td>
                <td class="contact-info">
                    <div class="phone">${submission.userPhone}</div>
                </td>
                <td class="ticket-type">
                    <span class="ticket-badge ${submission.ticketType}">
                        ${submission.ticketType === 'pkr10' ? 'PKR 10' : 'PKR 50'}
                    </span>
                </td>
                <td class="quantity">${submission.ticketQuantity}</td>
                <td class="amount">PKR ${submission.totalAmount}</td>
                <td class="status">
                    <span class="status-badge ${submission.status}">${submission.status}</span>
                </td>
                <td class="date">${this.formatDate(submission.submissionDate)}</td>
                <td class="actions">
                    <button class="btn-view" onclick="viewSubmission('${submission._id}')" title="View Details">
                        <i class="fas fa-eye"></i>
                    </button>
                    ${submission.status === 'pending' ? `
                        <button class="btn-verify" onclick="verifySubmission('${submission._id}')" title="Verify">
                            <i class="fas fa-check"></i>
                        </button>
                        <button class="btn-reject" onclick="rejectSubmission('${submission._id}')" title="Reject">
                            <i class="fas fa-times"></i>
                        </button>
                    ` : ''}
                </td>
            </tr>
        `).join('');
    }

    displayPagination(pagination) {
        const paginationDiv = document.getElementById('pagination');
        
        if (pagination.pages <= 1) {
            paginationDiv.innerHTML = '';
            return;
        }

        let paginationHTML = '<div class="pagination-controls">';
        
        // Previous button
        if (pagination.current > 1) {
            paginationHTML += `<button class="page-btn" onclick="goToPage(${pagination.current - 1})">
                <i class="fas fa-chevron-left"></i> Previous
            </button>`;
        }

        // Page numbers
        const startPage = Math.max(1, pagination.current - 2);
        const endPage = Math.min(pagination.pages, pagination.current + 2);

        for (let i = startPage; i <= endPage; i++) {
            paginationHTML += `<button class="page-btn ${i === pagination.current ? 'active' : ''}" 
                onclick="goToPage(${i})">${i}</button>`;
        }

        // Next button
        if (pagination.current < pagination.pages) {
            paginationHTML += `<button class="page-btn" onclick="goToPage(${pagination.current + 1})">
                Next <i class="fas fa-chevron-right"></i>
            </button>`;
        }

        paginationHTML += '</div>';
        paginationDiv.innerHTML = paginationHTML;
    }

    filterSubmissions() {
        this.currentFilters = {
            status: document.getElementById('statusFilter').value,
            ticketType: document.getElementById('ticketFilter').value,
            search: document.getElementById('searchFilter').value
        };
        
        // Remove empty filters
        Object.keys(this.currentFilters).forEach(key => {
            if (!this.currentFilters[key]) {
                delete this.currentFilters[key];
            }
        });

        this.currentPage = 1;
        this.loadSubmissions();
    }

    async viewSubmission(submissionId) {
        try {
            const token = localStorage.getItem('adminToken');
            const response = await fetch(`/api/admin/submissions/${submissionId}`, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            });

            if (response.ok) {
                const data = await response.json();
                this.currentSubmission = data.data;
                this.showSubmissionModal(data.data);
            } else {
                this.showError('Failed to load submission details');
            }
        } catch (error) {
            console.error('Error loading submission:', error);
            this.showError('Error loading submission details');
        }
    }

    showSubmissionModal(submission) {
        const modal = document.getElementById('submissionModal');
        const details = document.getElementById('submissionDetails');
        
        details.innerHTML = `
            <div class="submission-detail">
                <div class="detail-section">
                    <h4>User Information</h4>
                    <div class="detail-grid">
                        <div class="detail-item">
                            <label>Name:</label>
                            <span>${submission.userName}</span>
                        </div>
                        <div class="detail-item">
                            <label>Email:</label>
                            <span>${submission.userEmail}</span>
                        </div>
                        <div class="detail-item">
                            <label>Phone:</label>
                            <span>${submission.userPhone}</span>
                        </div>
                    </div>
                </div>
                
                <div class="detail-section">
                    <h4>Order Information</h4>
                    <div class="detail-grid">
                        <div class="detail-item">
                            <label>Invoice Number:</label>
                            <span>${submission.invoiceNumber}</span>
                        </div>
                        <div class="detail-item">
                            <label>Ticket Type:</label>
                            <span class="ticket-badge ${submission.ticketType}">
                                ${submission.ticketType === 'pkr10' ? 'PKR 10' : 'PKR 50'}
                            </span>
                        </div>
                        <div class="detail-item">
                            <label>Quantity:</label>
                            <span>${submission.ticketQuantity}</span>
                        </div>
                        <div class="detail-item">
                            <label>Total Amount:</label>
                            <span>PKR ${submission.totalAmount}</span>
                        </div>
                        <div class="detail-item">
                            <label>Status:</label>
                            <span class="status-badge ${submission.status}">${submission.status}</span>
                        </div>
                        <div class="detail-item">
                            <label>Submission Date:</label>
                            <span>${this.formatDate(submission.submissionDate)}</span>
                        </div>
                    </div>
                </div>
                
                <div class="detail-section">
                    <h4>Transaction Proof</h4>
                    <div class="transaction-proof">
                        <img src="${submission.transactionImage}" alt="Transaction Proof" 
                             onclick="window.open('${submission.transactionImage}', '_blank')">
                    </div>
                </div>
                
                ${submission.notes ? `
                    <div class="detail-section">
                        <h4>Admin Notes</h4>
                        <p>${submission.notes}</p>
                    </div>
                ` : ''}
            </div>
        `;
        
        // Update action buttons based on status
        const verifyBtn = document.getElementById('verifyBtn');
        const rejectBtn = document.getElementById('rejectBtn');
        
        if (submission.status === 'pending') {
            verifyBtn.style.display = 'inline-block';
            rejectBtn.style.display = 'inline-block';
        } else {
            verifyBtn.style.display = 'none';
            rejectBtn.style.display = 'none';
        }
        
        modal.style.display = 'flex';
    }

    closeModal() {
        document.getElementById('submissionModal').style.display = 'none';
        this.currentSubmission = null;
    }

    async verifySubmission(submissionId = null) {
        const id = submissionId || this.currentSubmission?._id;
        if (!id) return;

        try {
            const token = localStorage.getItem('adminToken');
            const response = await fetch(`/api/admin/submissions/${id}/status`, {
                method: 'PATCH',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    status: 'verified',
                    notes: 'Verified by admin'
                })
            });

            if (response.ok) {
                this.showToast('Submission verified successfully!');
                this.closeModal();
                this.loadSubmissions();
            } else {
                this.showError('Failed to verify submission');
            }
        } catch (error) {
            console.error('Error verifying submission:', error);
            this.showError('Error verifying submission');
        }
    }

    async rejectSubmission(submissionId = null) {
        const id = submissionId || this.currentSubmission?._id;
        if (!id) return;

        const reason = prompt('Please provide a reason for rejection:');
        if (!reason) return;

        try {
            const token = localStorage.getItem('adminToken');
            const response = await fetch(`/api/admin/submissions/${id}/status`, {
                method: 'PATCH',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    status: 'rejected',
                    notes: reason
                })
            });

            if (response.ok) {
                this.showToast('Submission rejected successfully!');
                this.closeModal();
                this.loadSubmissions();
            } else {
                this.showError('Failed to reject submission');
            }
        } catch (error) {
            console.error('Error rejecting submission:', error);
            this.showError('Error rejecting submission');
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

function viewSubmission(submissionId) {
    window.submissionsManager.viewSubmission(submissionId);
}

function verifySubmission(submissionId) {
    window.submissionsManager.verifySubmission(submissionId);
}

function rejectSubmission(submissionId) {
    window.submissionsManager.rejectSubmission(submissionId);
}

function goToPage(page) {
    window.submissionsManager.currentPage = page;
    window.submissionsManager.loadSubmissions();
}

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    window.submissionsManager = new SubmissionsManager();
});
