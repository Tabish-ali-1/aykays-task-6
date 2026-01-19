// Transaction management
let transactions = [];

// Load transactions from localStorage on page load
function loadTransactions() {
    const storedTransactions = localStorage.getItem('transactions');
    if (storedTransactions) {
        transactions = JSON.parse(storedTransactions);
        renderTransactions();
        updateBalance();
    }
}

// Save transactions to localStorage
function saveTransactions() {
    localStorage.setItem('transactions', JSON.stringify(transactions));
}

// Add transaction
function addTransaction(description, amount, type, category) {
    const transaction = {
        id: Date.now(),
        description,
        amount: parseFloat(amount),
        type,
        category,
        date: new Date().toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        })
    };
    
    transactions.push(transaction);
    saveTransactions();
    renderTransactions();
    updateBalance();
}

// Delete transaction
function deleteTransaction(id) {
    transactions = transactions.filter(transaction => transaction.id !== id);
    saveTransactions();
    renderTransactions();
    updateBalance();
}

// Calculate and update balance
function updateBalance() {
    const totalIncome = transactions
        .filter(t => t.type === 'income')
        .reduce((sum, t) => sum + t.amount, 0);
    
    const totalExpense = transactions
        .filter(t => t.type === 'expense')
        .reduce((sum, t) => sum + t.amount, 0);
    
    const balance = totalIncome - totalExpense;
    
    document.getElementById('balance').textContent = formatCurrency(balance);
    document.getElementById('totalIncome').textContent = formatCurrency(totalIncome);
    document.getElementById('totalExpense').textContent = formatCurrency(totalExpense);
    
    // Update balance color based on positive/negative
    const balanceElement = document.getElementById('balance');
    if (balance >= 0) {
        balanceElement.style.color = '#10b981';
    } else {
        balanceElement.style.color = '#ef4444';
    }
}

// Format currency
function formatCurrency(amount) {
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD'
    }).format(amount);
}

// Render transactions
function renderTransactions() {
    const transactionsList = document.getElementById('transactionsList');
    const filterType = document.getElementById('filterType').value;
    const filterCategory = document.getElementById('filterCategory').value;
    
    // Filter transactions
    let filteredTransactions = transactions;
    
    if (filterType !== 'all') {
        filteredTransactions = filteredTransactions.filter(t => t.type === filterType);
    }
    
    if (filterCategory !== 'all') {
        filteredTransactions = filteredTransactions.filter(t => t.category === filterCategory);
    }
    
    // Sort by date (newest first)
    filteredTransactions.sort((a, b) => b.id - a.id);
    
    if (filteredTransactions.length === 0) {
        transactionsList.innerHTML = '<li class="empty-state"><p>No transactions found. Add one to get started!</p></li>';
        return;
    }
    
    transactionsList.innerHTML = filteredTransactions.map(transaction => `
        <li class="transaction-item ${transaction.type}">
            <div class="transaction-info">
                <div class="transaction-description">${transaction.description}</div>
                <div class="transaction-meta">
                    <span class="transaction-category">${formatCategory(transaction.category)}</span>
                    <span class="transaction-date">${transaction.date}</span>
                </div>
            </div>
            <div class="transaction-amount">
                ${transaction.type === 'income' ? '+' : '-'}${formatCurrency(transaction.amount)}
            </div>
            <button class="delete-btn" onclick="deleteTransaction(${transaction.id})">Delete</button>
        </li>
    `).join('');
}

// Format category name
function formatCategory(category) {
    return category.charAt(0).toUpperCase() + category.slice(1);
}

// Form submission handler
document.getElementById('transactionForm').addEventListener('submit', (e) => {
    e.preventDefault();
    
    const description = document.getElementById('description').value.trim();
    const amount = document.getElementById('amount').value;
    const type = document.getElementById('type').value;
    const category = document.getElementById('category').value;
    
    if (!description || !amount || !type || !category) {
        alert('Please fill in all fields');
        return;
    }
    
    addTransaction(description, amount, type, category);
    
    // Reset form
    document.getElementById('transactionForm').reset();
});

// Filter change handlers
document.getElementById('filterType').addEventListener('change', renderTransactions);
document.getElementById('filterCategory').addEventListener('change', renderTransactions);

// Initialize app
loadTransactions();

