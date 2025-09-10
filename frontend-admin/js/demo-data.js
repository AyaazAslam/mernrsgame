// Demo Data Initialization
class DemoData {
    constructor() {
        this.initializeDemoData();
    }

    initializeDemoData() {
        // Initialize bank details if not exists
        if (!localStorage.getItem('bankDetails')) {
            const bankDetails = {
                bankName: 'HBL Bank',
                accountTitle: '50 Rs Game Pakistan',
                accountNumber: '1234567890123456'
            };
            localStorage.setItem('bankDetails', JSON.stringify(bankDetails));
        }

        // Initialize prize images if not exists
        if (!localStorage.getItem('pkr10PrizeImage')) {
            localStorage.setItem('pkr10PrizeImage', 'assets/default-prize.png');
        }
        if (!localStorage.getItem('pkr50PrizeImage')) {
            localStorage.setItem('pkr50PrizeImage', 'assets/default-prize.png');
        }

        // Initialize social links if not exists
        if (!localStorage.getItem('socialLinks')) {
            const socialLinks = {
                instagram: 'https://instagram.com/50rsgamepk',
                facebook: 'https://facebook.com/50rsgamepk',
                twitter: 'https://twitter.com/50rsgamepk'
            };
            localStorage.setItem('socialLinks', JSON.stringify(socialLinks));
        }

        // Initialize general settings if not exists
        if (!localStorage.getItem('generalSettings')) {
            const generalSettings = {
                websiteTitle: '50 Rs Game - Pakistan Official Website',
                maxTickets: 3,
                pkr10Price: 10,
                pkr50Price: 50,
                winnerDay: 30
            };
            localStorage.setItem('generalSettings', JSON.stringify(generalSettings));
        }

        // Initialize countdown if not exists
        if (!localStorage.getItem('countdownEndTime')) {
            const countdownEndTime = new Date();
            countdownEndTime.setDate(countdownEndTime.getDate() + 30);
            localStorage.setItem('countdownEndTime', countdownEndTime.toISOString());
        }

        // Initialize some demo submissions
        if (!localStorage.getItem('submissions') || JSON.parse(localStorage.getItem('submissions')).length === 0) {
            const demoSubmissions = [
                {
                    _id: '1',
                    userName: 'Ahmed Ali',
                    userEmail: 'ahmed@example.com',
                    userPhone: '+92-300-1234567',
                    ticketType: 'pkr10',
                    quantity: 2,
                    totalAmount: 20,
                    invoiceNumber: 'INV-001',
                    transactionProof: 'proof1.jpg',
                    status: 'verified',
                    submissionDate: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString()
                },
                {
                    _id: '2',
                    userName: 'Sara Khan',
                    userEmail: 'sara@example.com',
                    userPhone: '+92-301-2345678',
                    ticketType: 'pkr50',
                    quantity: 1,
                    totalAmount: 50,
                    invoiceNumber: 'INV-002',
                    transactionProof: 'proof2.jpg',
                    status: 'pending',
                    submissionDate: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString()
                },
                {
                    _id: '3',
                    userName: 'Muhammad Hassan',
                    userEmail: 'hassan@example.com',
                    userPhone: '+92-302-3456789',
                    ticketType: 'pkr10',
                    quantity: 3,
                    totalAmount: 30,
                    invoiceNumber: 'INV-003',
                    transactionProof: 'proof3.jpg',
                    status: 'verified',
                    submissionDate: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString()
                }
            ];
            localStorage.setItem('submissions', JSON.stringify(demoSubmissions));
        }

        // Initialize some demo winners
        if (!localStorage.getItem('winners') || JSON.parse(localStorage.getItem('winners')).length === 0) {
            const demoWinners = [
                {
                    _id: '1',
                    ticketType: 'pkr10',
                    month: 'SEP',
                    winnerName: 'Fatima Ahmed',
                    winnerEmail: 'fatima@example.com',
                    winnerPhone: '+92-303-4567890',
                    prizeAmount: 1000,
                    announcedDate: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
                    isClaimed: true
                },
                {
                    _id: '2',
                    ticketType: 'pkr50',
                    month: 'SEP',
                    winnerName: 'Ali Raza',
                    winnerEmail: 'ali@example.com',
                    winnerPhone: '+92-304-5678901',
                    prizeAmount: 5000,
                    announcedDate: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString(),
                    isClaimed: false
                }
            ];
            localStorage.setItem('winners', JSON.stringify(demoWinners));
        }
    }
}

// Initialize demo data when the script loads
document.addEventListener('DOMContentLoaded', function() {
    new DemoData();
});
