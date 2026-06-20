// Configurable base URL
const CONFIG = {
    // Setting this to 'local' bypasses the Python servers entirely.
    // The app will run 100% offline in your browser using LocalStorage 24/7.
    backendUrl: 'local', 
    
    // Uncomment these to use the real Python backends again:
    // backendUrl: 'http://localhost:8000/api', // Django
    // backendUrl: 'http://localhost:5000/api', // Flask
};

// --- OFFLINE MOCK BACKEND ---
const LocalBackend = {
    init() {
        if (!localStorage.getItem('transactions')) {
            const today = new Date().toISOString().split('T')[0];
            const sampleData = [
                { id: 1, type: 'income', amount: 5000, date: today, description: 'Initial Setup Balance', status: 'approved' },
                { id: 2, type: 'expense', amount: 45.50, date: today, description: 'Coffee & Snacks', status: 'approved' }
            ];
            localStorage.setItem('transactions', JSON.stringify(sampleData));
        }
    },
    getTransactions() {
        return JSON.parse(localStorage.getItem('transactions') || '[]');
    },
    saveTransaction(data) {
        const txs = this.getTransactions();
        data.id = Date.now();
        data.status = 'pending';
        txs.push(data);
        localStorage.setItem('transactions', JSON.stringify(txs));
        return data;
    },
    getDashboardData() {
        const txs = this.getTransactions();
        let income = 0;
        let expense = 0;
        txs.forEach(t => {
            if (t.type === 'income') income += parseFloat(t.amount);
            if (t.type === 'expense') expense += parseFloat(t.amount);
        });
        return {
            balance: income - expense,
            total_income: income,
            total_expense: expense
        };
    }
};

LocalBackend.init();

// --- MAIN API HANDLER ---
const API = {
    getToken: () => {
        if (CONFIG.backendUrl === 'local') return 'offline-mode-token';
        return localStorage.getItem('token');
    },
    
    headers: () => ({
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${API.getToken()}`
    }),

    async get(endpoint) {
        // Intercept for offline mode
        if (CONFIG.backendUrl === 'local') {
            return new Promise((resolve) => {
                setTimeout(() => {
                    if (endpoint.includes('/dashboard/')) resolve(LocalBackend.getDashboardData());
                    if (endpoint.includes('/transactions/')) resolve(LocalBackend.getTransactions().reverse());
                }, 50); // slight delay to simulate network
            });
        }

        const response = await fetch(`${CONFIG.backendUrl}${endpoint}`, {
            headers: API.headers()
        });
        if (!response.ok) throw new Error('API request failed');
        return response.json();
    },

    async post(endpoint, data) {
        // Intercept for offline mode
        if (CONFIG.backendUrl === 'local') {
            return new Promise((resolve, reject) => {
                setTimeout(() => {
                    if (endpoint.includes('/auth/login/')) {
                        resolve({ access: 'offline-mode-token' });
                    }
                    if (endpoint.includes('/transactions/')) {
                        resolve(LocalBackend.saveTransaction(data));
                    }
                }, 50);
            });
        }

        const response = await fetch(`${CONFIG.backendUrl}${endpoint}`, {
            method: 'POST',
            headers: API.headers(),
            body: JSON.stringify(data)
        });
        if (!response.ok) throw new Error('API request failed');
        return response.json();
    }
};
