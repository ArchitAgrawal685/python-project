let loginModal;
let addTransactionModal;
let trendChartInstance = null;

document.addEventListener('DOMContentLoaded', () => {
    loginModal = new bootstrap.Modal(document.getElementById('loginModal'));
    addTransactionModal = new bootstrap.Modal(document.getElementById('addTransactionModal'));
    
    // Check Auth
    if (!API.getToken()) {
        loginModal.show();
    } else {
        initApp();
    }

    // Login Form Submit
    document.getElementById('loginForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        try {
            const res = await API.post('/auth/login/', {
                username: document.getElementById('loginUser').value,
                password: document.getElementById('loginPass').value
            });
            localStorage.setItem('token', res.access);
            loginModal.hide();
            initApp();
        } catch (err) {
            const errorDiv = document.getElementById('loginError');
            errorDiv.textContent = 'Invalid credentials. Try demo / password';
            errorDiv.classList.remove('d-none');
        }
    });

    // Logout
    document.getElementById('logoutBtn').addEventListener('click', () => {
        localStorage.removeItem('token');
        document.getElementById('appWrapper').style.display = 'none';
        loginModal.show();
    });

    // Export CSV
    document.getElementById('exportCsvBtn').addEventListener('click', async () => {
        if (CONFIG.backendUrl === 'local') {
            const txs = await API.get('/transactions/');
            let csvContent = "Date,Description,Type,Amount,Status\n";
            (txs.results || txs).forEach(t => {
                csvContent += `${t.date},${t.description},${t.type},${t.amount},${t.status}\n`;
            });
            const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = 'transactions_offline.csv';
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            return;
        }

        try {
            const response = await fetch(`${CONFIG.backendUrl}/export/csv/`, {
                headers: API.headers()
            });
            if (!response.ok) throw new Error('Failed to export CSV');
            
            const blob = await response.blob();
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = 'transactions.csv';
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
        } catch (e) {
            alert('Export failed.');
        }
    });

    // SPA Routing Logic
    document.querySelectorAll('.sidebar .nav-link').forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            // Remove active classes
            document.querySelectorAll('.sidebar .nav-link').forEach(l => l.classList.remove('active'));
            document.querySelectorAll('.view-section').forEach(v => v.classList.remove('active'));
            
            // Add active to clicked
            link.classList.add('active');
            const targetId = link.getAttribute('data-target');
            document.getElementById(targetId).classList.add('active');
            
            // Update Title
            document.getElementById('pageTitle').textContent = link.textContent.trim();
        });
    });

    // Save Transaction
    document.getElementById('saveTransactionBtn').addEventListener('click', async () => {
        const type = document.getElementById('transType').value;
        const amount = document.getElementById('transAmount').value;
        const date = document.getElementById('transDate').value;
        const category_id = document.getElementById('transCategory').value || null;
        const description = document.getElementById('transDesc').value;

        try {
            await API.post('/transactions/', {
                type, amount, date, category_id, description
            });
            addTransactionModal.hide();
            document.getElementById('addTransactionForm').reset();
            // Refresh data
            initApp();
        } catch (err) {
            alert('Failed to save transaction');
        }
    });

    // Theme toggle
    const themeToggle = document.getElementById('themeToggle');
    const html = document.documentElement;
    const currentTheme = localStorage.getItem('theme') || 'light';
    html.setAttribute('data-bs-theme', currentTheme);

    themeToggle.addEventListener('click', () => {
        const newTheme = html.getAttribute('data-bs-theme') === 'light' ? 'dark' : 'light';
        html.setAttribute('data-bs-theme', newTheme);
        localStorage.setItem('theme', newTheme);
    });
});

async function initApp() {
    document.getElementById('appWrapper').style.display = 'flex';
    await Promise.all([
        renderDashboard(),
        renderTransactions()
    ]);
}

async function renderDashboard() {
    try {
        const data = await API.get('/dashboard/');
        
        document.getElementById('totalBalance').textContent = `₹${data.balance.toFixed(2)}`;
        document.getElementById('totalIncome').textContent = `₹${data.total_income.toFixed(2)}`;
        document.getElementById('totalExpenses').textContent = `₹${data.total_expense.toFixed(2)}`;
        
        initCharts(data);
    } catch (err) {
        console.error("Dashboard error:", err);
        if (err.message && err.message.includes('401')) {
            localStorage.removeItem('token');
            document.getElementById('appWrapper').style.display = 'none';
            loginModal.show();
        }
    }
}

async function renderTransactions() {
    try {
        // Fetch from API
        const transactions = await API.get('/transactions/');
        const tbody = document.getElementById('transactionsTableBody');
        tbody.innerHTML = '';
        
        // Handle Django potentially wrapping in 'results'
        const dataList = transactions.results || transactions;

        dataList.forEach(t => {
            const isIncome = t.type === 'income';
            const amountColor = isIncome ? 'text-success' : 'text-danger';
            const amountPrefix = isIncome ? '+' : '-';
            
            // Status badge logic
            let statusBadge = '<span class="badge badge-pending">Pending</span>';
            if (t.status === 'approved') statusBadge = '<span class="badge badge-approved">Approved</span>';
            if (t.status === 'rejected') statusBadge = '<span class="badge badge-rejected">Rejected</span>';

            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td class="text-secondary">${t.date}</td>
                <td class="fw-medium">${t.description || 'No description'}</td>
                <td><span class="badge bg-secondary bg-opacity-25 text-secondary border border-secondary-subtle">${t.type.toUpperCase()}</span></td>
                <td class="fw-bold ${amountColor}">${amountPrefix}₹${parseFloat(t.amount).toFixed(2)}</td>
                <td>${statusBadge}</td>
                <td>
                    <button class="btn btn-sm btn-light rounded-circle" title="View Receipt"><i class="bi bi-paperclip text-muted"></i></button>
                </td>
            `;
            tbody.appendChild(tr);
        });
    } catch (err) {
        console.error("Transactions error:", err);
    }
}

function initCharts(data) {
    const trendCtx = document.getElementById('trendChart');
    if (trendCtx) {
        if (trendChartInstance) {
            trendChartInstance.destroy();
        }
        trendChartInstance = new Chart(trendCtx, {
            type: 'bar',
            data: {
                labels: ['Current Month Overview'],
                datasets: [
                    { 
                        label: 'Income', 
                        data: [data.total_income], 
                        backgroundColor: 'rgba(16, 185, 129, 0.8)',
                        borderRadius: 8
                    },
                    { 
                        label: 'Expenses', 
                        data: [data.total_expense], 
                        backgroundColor: 'rgba(239, 68, 68, 0.8)',
                        borderRadius: 8
                    }
                ]
            },
            options: { 
                responsive: true, 
                maintainAspectRatio: false,
                plugins: {
                    legend: { position: 'bottom' }
                },
                scales: {
                    y: { beginAtZero: true, grid: { display: false } },
                    x: { grid: { display: false } }
                }
            }
        });
    }
}
