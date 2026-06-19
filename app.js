// ================= SYSTEM CONFIGURATION & CONFIGS =================
const CATEGORIES = {
    income: [
        { value: 'gaji', label: 'Gaji Bulanan' },
        { value: 'investasi', label: 'Investasi' },
        { value: 'usaha', label: 'Usaha / Sampingan' },
        { value: 'hadiah', label: 'Hadiah / Bonus' },
        { value: 'lain-lain', label: 'Lain-lain (Masuk)' }
    ],
    expense: [
        { value: 'makanan', label: 'Makanan & Minuman' },
        { value: 'belanja', label: 'Belanja / Kebutuhan' },
        { value: 'transportasi', label: 'Transportasi' },
        { value: 'tagihan', label: 'Tagihan / Utilitas' },
        { value: 'hiburan', label: 'Hiburan / Rekreasi' },
        { value: 'kesehatan', label: 'Kesehatan' },
        { value: 'pendidikan', label: 'Pendidikan' },
        { value: 'lain-lain', label: 'Lain-lain (Keluar)' }
    ]
};

// Storage Keys
const USERS_KEY = 'aras_ledger_users';
const SESSION_KEY = 'aras_ledger_current_user';
const TRANSACTIONS_PREFIX = 'aras_ledger_tx_';

// App State
let currentUser = null;
let transactions = [];
let myChart = null;

// ================= DOM ELEMENTS =================
// Auth Containers & Forms
const authContainer = document.getElementById('auth-container');
const loginCard = document.getElementById('login-card');
const registerCard = document.getElementById('register-card');
const loginForm = document.getElementById('login-form');
const registerForm = document.getElementById('register-form');

// App Container & Layout
const appContainer = document.getElementById('app-container');
const displayUsername = document.getElementById('display-username');
const userAvatar = document.getElementById('user-avatar');
const btnLogout = document.getElementById('btn-logout');

// Summary Stats
const totalBalanceEl = document.getElementById('total-balance');
const totalIncomeEl = document.getElementById('total-income');
const totalExpenseEl = document.getElementById('total-expense');
const balanceStatusEl = document.getElementById('balance-status');

// Transaction Form & Inputs
const transactionForm = document.getElementById('transaction-form');
const typeIncomeRadio = document.getElementById('type-income');
const typeExpenseRadio = document.getElementById('type-expense');
const txAmountInput = document.getElementById('tx-amount');
const txCategorySelect = document.getElementById('tx-category');
const txDateInput = document.getElementById('tx-date');
const txDescInput = document.getElementById('tx-desc');

// History, Search & Filters
const transactionsListEl = document.getElementById('transactions-list');
const searchTxInput = document.getElementById('search-tx');
const filterTypeSelect = document.getElementById('filter-type');

// Toast Notification
const toastEl = document.getElementById('toast');
const toastMessageEl = document.getElementById('toast-message');

// ================= INITIALIZATION & ROUTING =================
document.addEventListener('DOMContentLoaded', () => {
    // Set default date to today in transaction form
    const today = new Date().toISOString().split('T')[0];
    txDateInput.value = today;

    // Check if user session exists
    checkSession();
    
    // Register View Navigation Toggles
    document.getElementById('to-register').addEventListener('click', (e) => {
        e.preventDefault();
        toggleAuthForms(true);
    });
    
    document.getElementById('to-login').addEventListener('click', (e) => {
        e.preventDefault();
        toggleAuthForms(false);
    });

    // Form Submissions
    loginForm.addEventListener('submit', handleLogin);
    registerForm.addEventListener('submit', handleRegister);
    transactionForm.addEventListener('submit', handleAddTransaction);

    // Logout Click
    btnLogout.addEventListener('click', handleLogout);

    // Radio Toggle Events (Income/Expense category changes)
    typeIncomeRadio.addEventListener('change', () => populateCategories('income'));
    typeExpenseRadio.addEventListener('change', () => populateCategories('expense'));

    // Search and Filter Events
    searchTxInput.addEventListener('input', filterAndRender);
    filterTypeSelect.addEventListener('change', filterAndRender);
});

// ================= AUTHENTICATION LOGIC =================

function checkSession() {
    const sessionData = localStorage.getItem(SESSION_KEY);
    if (sessionData) {
        currentUser = JSON.parse(sessionData);
        showDashboardView();
    } else {
        showAuthView();
    }
}

function toggleAuthForms(showRegister) {
    if (showRegister) {
        loginCard.classList.add('hidden');
        registerCard.classList.remove('hidden');
    } else {
        registerCard.classList.add('hidden');
        loginCard.classList.remove('hidden');
    }
}

function handleRegister(e) {
    e.preventDefault();
    const username = document.getElementById('register-username').value.trim();
    const email = document.getElementById('register-email').value.trim();
    const password = document.getElementById('register-password').value;

    // Retrieve existing users
    const users = JSON.parse(localStorage.getItem(USERS_KEY)) || [];

    // Validations
    if (users.some(u => u.username.toLowerCase() === username.toLowerCase())) {
        showToast('Username sudah terdaftar!', 'error');
        return;
    }

    if (users.some(u => u.email.toLowerCase() === email.toLowerCase())) {
        showToast('Email sudah terdaftar!', 'error');
        return;
    }

    // Register user
    const newUser = {
        id: 'usr_' + Date.now(),
        username,
        email,
        password // In production, hash this password. For task/pemrograman 1, plain text is fine.
    };

    users.push(newUser);
    localStorage.setItem(USERS_KEY, JSON.stringify(users));

    showToast('Pendaftaran berhasil! Silakan masuk.', 'success');
    registerForm.reset();
    toggleAuthForms(false);
}

function handleLogin(e) {
    e.preventDefault();
    const usernameInput = document.getElementById('login-username').value.trim().toLowerCase();
    const passwordInput = document.getElementById('login-password').value;

    const users = JSON.parse(localStorage.getItem(USERS_KEY)) || [];

    // Find matching user
    const user = users.find(u => u.username.toLowerCase() === usernameInput || u.email.toLowerCase() === usernameInput);

    if (!user || user.password !== passwordInput) {
        showToast('Username atau password salah!', 'error');
        return;
    }

    // Create session
    currentUser = {
        id: user.id,
        username: user.username,
        email: user.email
    };
    localStorage.setItem(SESSION_KEY, JSON.stringify(currentUser));

    showToast(`Selamat datang kembali, ${user.username}!`, 'success');
    loginForm.reset();
    showDashboardView();
}

function handleLogout() {
    localStorage.removeItem(SESSION_KEY);
    currentUser = null;
    transactions = [];
    if (myChart) {
        myChart.destroy();
        myChart = null;
    }
    showToast('Anda telah keluar dari aplikasi.', 'success');
    showAuthView();
}

function showAuthView() {
    appContainer.classList.add('hidden');
    authContainer.classList.remove('hidden');
    document.title = "Ara's Ledger - Masuk atau Daftar";
}

function showDashboardView() {
    authContainer.classList.add('hidden');
    appContainer.classList.remove('hidden');
    document.title = `Ara's Ledger - Dashboard (${currentUser.username})`;

    // Display Name and Avatar letter
    displayUsername.textContent = currentUser.username;
    userAvatar.textContent = currentUser.username.charAt(0).toUpperCase();

    // Reset Forms
    transactionForm.reset();
    typeIncomeRadio.checked = true;
    populateCategories('income');

    // Load User Transactions
    loadTransactions();
}

// ================= TOAST NOTIFICATION HELPERS =================
function showToast(message, type = 'success') {
    toastMessageEl.textContent = message;
    
    // Reset toast classes
    toastEl.className = 'toast';
    if (type === 'error') {
        toastEl.classList.add('toast-error');
    } else {
        toastEl.classList.add('toast-success');
    }

    // Show Toast
    toastEl.classList.remove('hidden');

    // Auto Hide
    setTimeout(() => {
        toastEl.classList.add('hidden');
    }, 3500);
}

// ================= CATEGORIES BINDINGS =================
function populateCategories(type) {
    txCategorySelect.innerHTML = '';
    const list = CATEGORIES[type] || [];
    list.forEach(cat => {
        const option = document.createElement('option');
        option.value = cat.value;
        option.textContent = cat.label;
        txCategorySelect.appendChild(option);
    });
}

// ================= TRANSACTION MANAGEMENT (CRUD) =================

function loadTransactions() {
    const userTxKey = TRANSACTIONS_PREFIX + currentUser.id;
    transactions = JSON.parse(localStorage.getItem(userTxKey)) || [];
    
    // Sort transactions by date descending, then ID descending
    transactions.sort((a, b) => {
        const dateDiff = new Date(b.date) - new Date(a.date);
        return dateDiff !== 0 ? dateDiff : b.id.localeCompare(a.id);
    });

    updateDashboardUI();
}

function saveTransactions() {
    const userTxKey = TRANSACTIONS_PREFIX + currentUser.id;
    localStorage.setItem(userTxKey, JSON.stringify(transactions));
}

function handleAddTransaction(e) {
    e.preventDefault();

    const type = typeIncomeRadio.checked ? 'income' : 'expense';
    const amount = parseFloat(txAmountInput.value);
    const category = txCategorySelect.value;
    const date = txDateInput.value;
    const description = txDescInput.value.trim();

    if (isNaN(amount) || amount <= 0) {
        showToast('Masukkan jumlah nominal yang valid!', 'error');
        return;
    }

    const newTx = {
        id: 'tx_' + Date.now() + '_' + Math.random().toString(36).substr(2, 4),
        type,
        amount,
        category,
        date,
        description
    };

    transactions.unshift(newTx);
    saveTransactions();
    
    showToast('Transaksi berhasil disimpan!', 'success');
    
    // Reset fields, except date which retains user's preferred select or current date
    txAmountInput.value = '';
    txDescInput.value = '';
    
    // Refresh UI
    updateDashboardUI();
}

function deleteTransaction(id) {
    if (confirm('Apakah Anda yakin ingin menghapus transaksi ini?')) {
        transactions = transactions.filter(tx => tx.id !== id);
        saveTransactions();
        showToast('Transaksi telah dihapus.', 'success');
        updateDashboardUI();
    }
}

// ================= UI RENDERING & COMPUTATION =================

function updateDashboardUI() {
    // 1. Calculate and update stats summaries
    updateSummaries();

    // 2. Render Transaction list
    filterAndRender();

    // 3. Update Chart
    updateChart();
    
    // Re-trigger Lucide Icons
    lucide.createIcons();
}

function updateSummaries() {
    let totalIncome = 0;
    let totalExpense = 0;

    transactions.forEach(tx => {
        if (tx.type === 'income') {
            totalIncome += tx.amount;
        } else {
            totalExpense += tx.amount;
        }
    });

    const totalBalance = totalIncome - totalExpense;

    // Display numbers formatted to Rupiah
    totalIncomeEl.textContent = formatRupiah(totalIncome);
    totalExpenseEl.textContent = formatRupiah(totalExpense);
    totalBalanceEl.textContent = formatRupiah(totalBalance);

    // Dynamic Balance Status & Styling
    if (totalBalance < 0) {
        totalBalanceEl.className = "amount balance-amount text-danger";
        balanceStatusEl.className = "trend text-danger";
        balanceStatusEl.innerHTML = `<i data-lucide="trending-down"></i><span>Defisit (Negatif)</span>`;
    } else if (totalBalance > 0) {
        totalBalanceEl.className = "amount balance-amount text-success";
        balanceStatusEl.className = "trend text-success";
        balanceStatusEl.innerHTML = `<i data-lucide="trending-up"></i><span>Surplus (Sehat)</span>`;
    } else {
        totalBalanceEl.className = "amount balance-amount";
        balanceStatusEl.className = "trend";
        balanceStatusEl.innerHTML = `<i data-lucide="minus"></i><span>Imbang (Nol)</span>`;
    }
}

function filterAndRender() {
    const query = searchTxInput.value.toLowerCase().trim();
    const filterType = filterTypeSelect.value;

    const filtered = transactions.filter(tx => {
        const matchesQuery = tx.description.toLowerCase().includes(query) || 
                             getCategoryLabel(tx.type, tx.category).toLowerCase().includes(query);
        
        const matchesType = filterType === 'all' || tx.type === filterType;

        return matchesQuery && matchesType;
    });

    renderList(filtered);
}

function renderList(list) {
    transactionsListEl.innerHTML = '';

    if (list.length === 0) {
        transactionsListEl.innerHTML = `
            <div class="empty-state">
                <i data-lucide="search-code"></i>
                <p>Tidak ada transaksi yang cocok dengan kriteria pencarian Anda.</p>
            </div>
        `;
        lucide.createIcons();
        return;
    }

    list.forEach(tx => {
        const isIncome = tx.type === 'income';
        const typeClass = isIncome ? 'income' : 'expense';
        const amountSign = isIncome ? '+' : '-';
        const amountColor = isIncome ? 'text-success' : 'text-danger';
        const iconName = isIncome ? 'trending-up' : 'trending-down';

        const txItem = document.createElement('div');
        txItem.className = 'tx-item';
        txItem.innerHTML = `
            <div class="tx-left">
                <div class="tx-icon-circle tx-icon-circle-${typeClass}">
                    <i data-lucide="${iconName}"></i>
                </div>
                <div class="tx-details">
                    <span class="tx-desc" title="${tx.description}">${tx.description}</span>
                    <div class="tx-meta">
                        <span class="tx-category-badge">${getCategoryLabel(tx.type, tx.category)}</span>
                        <span class="tx-date">${formatDate(tx.date)}</span>
                    </div>
                </div>
            </div>
            <div class="tx-right">
                <span class="tx-amount ${amountColor}">${amountSign} ${formatRupiah(tx.amount)}</span>
                <button class="btn-delete-tx" onclick="deleteTransaction('${tx.id}')" title="Hapus Transaksi">
                    <i data-lucide="trash-2"></i>
                </button>
            </div>
        `;
        transactionsListEl.appendChild(txItem);
    });
}

// ================= CHART INTEGRATION =================

function updateChart() {
    const ctx = document.getElementById('chart-comparison').getContext('2d');
    
    let totalIncome = 0;
    let totalExpense = 0;

    transactions.forEach(tx => {
        if (tx.type === 'income') {
            totalIncome += tx.amount;
        } else {
            totalExpense += tx.amount;
        }
    });

    // Destroy existing chart to avoid overlay issues
    if (myChart) {
        myChart.destroy();
    }

    // If no transactions, we don't render a chart or show a message
    if (totalIncome === 0 && totalExpense === 0) {
        document.querySelector('.charts-container').classList.add('hidden');
        return;
    }

    document.querySelector('.charts-container').classList.remove('hidden');

    // Create new Chart.js Doughnut Chart
    myChart = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: ['Total Pemasukan', 'Total Pengeluaran'],
            datasets: [{
                data: [totalIncome, totalExpense],
                backgroundColor: [
                    '#10b981', // Teal / Green for income
                    '#f43f5e'  // Rose / Red for expense
                ],
                borderColor: 'rgba(9, 13, 22, 0.9)',
                borderWidth: 3,
                hoverOffset: 8
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: {
                        color: '#f8fafc',
                        font: {
                            family: 'Outfit',
                            size: 13,
                            weight: '500'
                        },
                        padding: 18
                    }
                },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            let label = context.label || '';
                            if (label) {
                                label += ': ';
                            }
                            if (context.parsed !== null) {
                                label += formatRupiah(context.parsed);
                            }
                            return label;
                        }
                    }
                }
            },
            cutout: '70%'
        }
    });
}

// ================= HELPER FUNCTIONS =================

function formatRupiah(amount) {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0
    }).format(amount);
}

function formatDate(dateString) {
    const options = { year: 'numeric', month: 'short', day: 'numeric' };
    const date = new Date(dateString);
    return date.toLocaleDateString('id-ID', options);
}

function getCategoryLabel(type, value) {
    const list = CATEGORIES[type] || [];
    const cat = list.find(c => c.value === value);
    return cat ? cat.label : value;
}
