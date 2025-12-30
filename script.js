// Currency Formatter for Ethiopian Birr
function formatCurrency(amount) {
    return new Intl.NumberFormat('et-ET', {
        style: 'currency',
        currency: 'ETB',
        minimumFractionDigits: 2
    }).format(amount);
}

// Main Application Logic
document.addEventListener('DOMContentLoaded', function() {
    // Navigation
    const navButtons = document.querySelectorAll('.nav-btn');
    const contentSections = document.querySelectorAll('.content-section');
    
    navButtons.forEach(button => {
        button.addEventListener('click', function() {
            const sectionId = this.getAttribute('data-section');
            
            // Update active button
            navButtons.forEach(btn => btn.classList.remove('active'));
            this.classList.add('active');
            
            // Show selected section
            contentSections.forEach(section => {
                section.style.display = 'none';
            });
            document.getElementById(sectionId).style.display = 'block';
            
            // Load specific content if needed
            if (sectionId === 'status-section') {
                updateStatusView();
            } else if (sectionId === 'calendar-section') {
                generateCalendar();
            }
        });
    });
    
    // Transaction Modal
    const modal = document.getElementById('transaction-modal');
    const addBtn = document.getElementById('add-transaction-btn');
    const closeBtn = document.querySelector('.close-btn');

    addBtn.addEventListener('click', () => {
        modal.style.display = 'block';
    });

    closeBtn.addEventListener('click', () => {
        modal.style.display = 'none';
    });

    window.addEventListener('click', (event) => {
        if (event.target === modal) {
            modal.style.display = 'none';
        }
    });

    // Transaction Form Submission
    document.getElementById('transaction-form-modal').addEventListener('submit', function(e) {
        e.preventDefault();
        
        const description = document.getElementById('modal-description').value;
        const amount = parseFloat(document.getElementById('modal-amount').value);
        const type = document.getElementById('modal-type').value;
        const date = document.getElementById('modal-date').value;
        
        if (!description || isNaN(amount)) {
            alert('Please fill all fields correctly!');
            return;
        }
        
        addTransaction(description, amount, type, date);
        
        // Reset form and close modal
        this.reset();
        document.getElementById('modal-date').valueAsDate = new Date();
        modal.style.display = 'none';
    });

    // Set default date to today for modal form
    document.getElementById('modal-date').valueAsDate = new Date();

    // Initialize
    loadTransactions();
    generateCalendar();
});

// Transaction Functions
function addTransaction(description, amount, type, date) {
    const activeUser = JSON.parse(sessionStorage.getItem('activeUser'));
    if (!activeUser) return;
    
    const users = JSON.parse(localStorage.getItem('users')) || [];
    const userIndex = users.findIndex(user => user.email === activeUser.email);
    
    if (userIndex === -1) return;
    
    const transaction = {
        id: Date.now(),
        description,
        amount,
        type,
        date
    };
    
    users[userIndex].transactions.push(transaction);
    localStorage.setItem('users', JSON.stringify(users));
    
    loadTransactions();
}

function deleteTransaction(transactionId) {
    const activeUser = JSON.parse(sessionStorage.getItem('activeUser'));
    if (!activeUser) return;
    
    const users = JSON.parse(localStorage.getItem('users')) || [];
    const userIndex = users.findIndex(user => user.email === activeUser.email);
    
    if (userIndex === -1) return;
    
    users[userIndex].transactions = users[userIndex].transactions.filter(
        t => t.id !== transactionId
    );
    
    localStorage.setItem('users', JSON.stringify(users));
    loadTransactions();
}

function loadTransactions() {
    const activeUser = JSON.parse(sessionStorage.getItem('activeUser'));
    if (!activeUser) return;
    
    const users = JSON.parse(localStorage.getItem('users')) || [];
    const user = users.find(user => user.email === activeUser.email);
    
    if (!user) return;
    
    const transactionsList = document.getElementById('transactions-list');
    transactionsList.innerHTML = '';
    
    let totalIncome = 0;
    let totalExpense = 0;
    
    // Sort transactions by date (newest first)
    const sortedTransactions = user.transactions.sort((a, b) => new Date(b.date) - new Date(a.date));
    
    sortedTransactions.forEach(transaction => {
        const transactionElement = document.createElement('div');
        transactionElement.className = 'transaction-item';
        
        const amountClass = transaction.type === 'income' ? 'income' : 'expense';
        const amountSign = transaction.type === 'income' ? '+' : '-';
        
        transactionElement.innerHTML = `
            <div>
                <strong>${transaction.description}</strong>
                <div class="small-text">${new Date(transaction.date).toLocaleDateString()}</div>
            </div>
            <div class="${amountClass}">${amountSign}${formatCurrency(Math.abs(transaction.amount))}</div>
            <button class="delete-btn" data-id="${transaction.id}">Delete</button>
        `;
        
        transactionsList.appendChild(transactionElement);
        
        // Update totals
        if (transaction.type === 'income') {
            totalIncome += transaction.amount;
        } else {
            totalExpense += transaction.amount;
        }
        
        // Add event listener to delete button
        transactionElement.querySelector('.delete-btn').addEventListener('click', function() {
            const id = parseInt(this.getAttribute('data-id'));
            deleteTransaction(id);
        });
    });
    
    // Update summary with ETB formatting
    const totalBalance = totalIncome - totalExpense;
    
    document.getElementById('total-balance').textContent = formatCurrency(totalBalance);
    document.getElementById('total-income').textContent = formatCurrency(totalIncome);
    document.getElementById('total-expense').textContent = formatCurrency(totalExpense);
}

// Status View with Charts
function updateStatusView() {
    const activeUser = JSON.parse(sessionStorage.getItem('activeUser'));
    if (!activeUser) return;
    const users = JSON.parse(localStorage.getItem('users')) || [];
    const user = users.find(user => user.email === activeUser.email);
    
    if (!user || !user.transactions || user.transactions.length === 0) {
        document.getElementById('status-content').innerHTML = `
            <div class="no-data">
                <p>No transaction data available. Add some transactions to see charts and insights.</p>
            </div>
        `;
        return;
    }

    // Prepare monthly data
    const monthlyData = {};
    user.transactions.forEach(transaction => {
        const date = new Date(transaction.date);
        const monthYear = `${date.toLocaleString('default', { month: 'short' })} ${date.getFullYear()}`;
        
        if (!monthlyData[monthYear]) {
            monthlyData[monthYear] = { income: 0, expense: 0 };
        }
        
        if (transaction.type === 'income') {
            monthlyData[monthYear].income += transaction.amount;
        } else {
            monthlyData[monthYear].expense += transaction.amount;
        }
    });

    // Monthly Chart
    const monthlyCtx = document.getElementById('monthly-chart').getContext('2d');
    if (window.monthlyChart) window.monthlyChart.destroy();
    window.monthlyChart = new Chart(monthlyCtx, {
        type: 'bar',
        data: {
            labels: Object.keys(monthlyData),
            datasets: [
                {
                    label: 'Income',
                    data: Object.values(monthlyData).map(d => d.income),
                    backgroundColor: '#2ecc71',
                    borderColor: '#27ae60',
                    borderWidth: 1
                },
                {
                    label: 'Expenses',
                    data: Object.values(monthlyData).map(d => d.expense),
                    backgroundColor: '#e74c3c',
                    borderColor: '#c0392b',
                    borderWidth: 1
                }
            ]
        },
        options: {
            responsive: true,
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        callback: function(value) {
                            return formatCurrency(value);
                        }
                    }
                }
            },
            plugins: {
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            return `${context.dataset.label}: ${formatCurrency(context.raw)}`;
                        }
                    }
                }
            }
        }
    });

    // Prepare category data
    const categoryData = {};
    const commonCategories = ['food', 'shopping', 'transport', 'housing', 'entertainment', 'utilities', 'health'];
    
    user.transactions.forEach(transaction => {
        if (transaction.type === 'expense') {
            let foundCategory = false;
            const descLower = transaction.description.toLowerCase();
            
            // Check against common categories
            for (const category of commonCategories) {
                if (descLower.includes(category)) {
                    categoryData[category] = (categoryData[category] || 0) + transaction.amount;
                    foundCategory = true;
                    break;
                }
            }
            
            // If no category matched, use first word as fallback
            if (!foundCategory) {
                const fallbackCategory = transaction.description.split(' ')[0].toLowerCase();
                categoryData[fallbackCategory] = (categoryData[fallbackCategory] || 0) + transaction.amount;
            }
        }
    });

    // Category Chart
    if (Object.keys(categoryData).length > 0) {
        const categoryCtx = document.getElementById('category-chart').getContext('2d');
        if (window.categoryChart) window.categoryChart.destroy();
        window.categoryChart = new Chart(categoryCtx, {
            type: 'pie',
            data: {
                labels: Object.keys(categoryData).map(cat => 
                    cat.charAt(0).toUpperCase() + cat.slice(1)
                ),
                datasets: [{
                    data: Object.values(categoryData),
                    backgroundColor: [
                        '#3498db', '#9b59b6', '#1abc9c', '#f1c40f', 
                        '#e67e22', '#e74c3c', '#34495e', '#16a085'
                    ],
                    borderWidth: 1
                }]
            },
            options: {
                responsive: true,
                plugins: {
                    legend: {
                        position: 'right',
                    },
                    tooltip: {
                        callbacks: {
                            label: function(context) {
                                return `${context.label}: ${formatCurrency(context.raw)}`;
                            }
                        }
                    }
                }
            }
        });
    } else {
        document.getElementById('category-chart').innerHTML = `
            <p class="no-data">No expense data available for categories</p>
        `;
    }
     // Generate insights
    const insightsContent = document.getElementById('insights-content');
    insightsContent.innerHTML = '';
    
    // Calculate total income and expenses
    let totalIncome = 0;
    let totalExpense = 0;
    user.transactions.forEach(t => {
        if (t.type === 'income') totalIncome += t.amount;
        else totalExpense += t.amount;
    });

    // Insight 1: Balance status
    const balanceInsight = document.createElement('div');
    balanceInsight.className = 'insight-item';
    const balance = totalIncome - totalExpense;
    if (balance > 0) {
        balanceInsight.innerHTML = `<strong>Positive Balance:</strong> You're spending less than you earn (${formatCurrency(balance)}). Good job!`;
    } else if (balance < 0) {
        balanceInsight.innerHTML = `<strong>Negative Balance:</strong> You're spending more than you earn (${formatCurrency(Math.abs(balance))}). Consider reducing expenses.`;
    } else {
        balanceInsight.innerHTML = `<strong>Break-even:</strong> Your income and expenses are equal.`;
    }
    insightsContent.appendChild(balanceInsight);

    // Insight 2: Largest expense category
    if (Object.keys(categoryData).length > 0) {
        const largestCategory = Object.entries(categoryData).reduce((a, b) => a[1] > b[1] ? a : b);
        const categoryInsight = document.createElement('div');
        categoryInsight.className = 'insight-item';
        categoryInsight.innerHTML = `<strong>Biggest Expense:</strong> Your largest spending category is "${largestCategory[0].charAt(0).toUpperCase() + largestCategory[0].slice(1)}" (${formatCurrency(largestCategory[1])}).`;
        insightsContent.appendChild(categoryInsight);
    }

    // Insight 3: Savings rate
    if (totalIncome > 0) {
        const savingsRate = ((totalIncome - totalExpense) / totalIncome * 100).toFixed(1);
        const savingsInsight = document.createElement('div');
        savingsInsight.className = 'insight-item';
        savingsInsight.innerHTML = `<strong>Savings Rate:</strong> You're saving ${savingsRate}% of your income.`;
        insightsContent.appendChild(savingsInsight);
    }
}

// Calendar Functionality
let currentMonth = new Date().getMonth();
let currentYear = new Date().getFullYear();

function generateCalendar() {
    const calendar = document.getElementById('calendar');
    if (!calendar) return;
    
    // Update month/year display
    document.getElementById('current-month-year').textContent = 
        new Date(currentYear, currentMonth).toLocaleDateString('default', { 
            month: 'long', 
            year: 'numeric' 
        });
    
    const firstDay = new Date(currentYear, currentMonth, 1);
    const lastDay = new Date(currentYear, currentMonth + 1, 0);
    
    const daysInMonth = lastDay.getDate();
    const startingDay = firstDay.getDay();
    
    calendar.innerHTML = '';
    
    // Add day headers
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    days.forEach(day => {
        const dayHeader = document.createElement('div');
        dayHeader.className = 'calendar-header';
        dayHeader.textContent = day;
        calendar.appendChild(dayHeader);
    });
    
    // Add empty cells for days before the first day of the month
    for (let i = 0; i < startingDay; i++) {
        const emptyDay = document.createElement('div');
        emptyDay.className = 'calendar-day empty';
        calendar.appendChild(emptyDay);
    }
    
    // Add days of the month
    const activeUser = JSON.parse(sessionStorage.getItem('activeUser'));
    const users = JSON.parse(localStorage.getItem('users')) || [];
    const user = users.find(user => user.email === activeUser?.email);
    const transactions = user?.transactions || [];
    
    for (let day = 1; day <= daysInMonth; day++) {
        const dateStr = `${currentYear}-${(currentMonth + 1).toString().padStart(2, '0')}-${day.toString().padStart(2, '0')}`;
        const dayTransactions = transactions.filter(t => t.date === dateStr);
        
        const dayElement = document.createElement('div');
        dayElement.className = 'calendar-day';
        if (dayTransactions.length > 0) {
            dayElement.classList.add('has-transactions');
        }
        
        dayElement.innerHTML = `
            <div class="day-number">${day}</div>
            ${dayTransactions.length > 0 ? 
                `<div class="transaction-summary">
                    <span class="income">+${formatCurrency(dayTransactions
                        .filter(t => t.type === 'income')
                        .reduce((sum, t) => sum + t.amount, 0))}
                    </span>
                    <span class="expense">-${formatCurrency(dayTransactions
                        .filter(t => t.type === 'expense')
                        .reduce((sum, t) => sum + t.amount, 0))}
                    </span>
                </div>` : ''
            }
        `;
        
        dayElement.addEventListener('click', () => showDateTransactions(dateStr, dayTransactions));
        calendar.appendChild(dayElement);
    }
    
    // Add event listeners for month navigation
    document.getElementById('prev-month').addEventListener('click', () => {
        currentMonth--;
        if (currentMonth < 0) {
            currentMonth = 11;
            currentYear--;
        }
        generateCalendar();
    });
    
    document.getElementById('next-month').addEventListener('click', () => {
        currentMonth++;
        if (currentMonth > 11) {
            currentMonth = 0;
            currentYear++;
        }
        generateCalendar();
    });
}

function showDateTransactions(dateStr, transactions) {
    const dateDisplay = document.getElementById('selected-date');
    const transactionsList = document.getElementById('transactions-list-date');
    
    const date = new Date(dateStr);
    dateDisplay.textContent = date.toLocaleDateString('default', { 
        weekday: 'long', 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric' 
    });
    
    transactionsList.innerHTML = '';
    
    if (transactions.length === 0) {
        transactionsList.innerHTML = '<p>No transactions for this date.</p>';
        return;
    }
    
    transactions.forEach(transaction => {
        const transactionElement = document.createElement('div');
        transactionElement.className = 'transaction-item-date';
        
        const amountClass = transaction.type === 'income' ? 'income' : 'expense';
        const amountSign = transaction.type === 'income' ? '+' : '-';
        
        transactionElement.innerHTML = `
            <div>
                <strong>${transaction.description}</strong>
            </div>
            <div class="${amountClass}">${amountSign}${formatCurrency(Math.abs(transaction.amount))}</div>
        `;
        
        transactionsList.appendChild(transactionElement);
    });
}
// PDF Export Function
document.getElementById('export-pdf')?.addEventListener('click', function() {
    const activeUser = JSON.parse(sessionStorage.getItem('activeUser'));
    if (!activeUser) return;
    
    const users = JSON.parse(localStorage.getItem('users')) || [];
    const user = users.find(user => user.email === activeUser.email);
    
    if (!user || !user.transactions || user.transactions.length === 0) {
        alert('No transactions to export!');
        return;
    }

    // Create a new jsPDF instance
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();
    
    // Add title
    doc.setFontSize(18);
    doc.text('Budget Tracker Transactions', 14, 15);
    doc.setFontSize(12);
    doc.text(`User: ${activeUser.name}`, 14, 22);
    doc.text(`Generated on: ${new Date().toLocaleDateString()}`, 14, 29);
    
    // Prepare data for the table
    const tableData = user.transactions.map(t => [
        t.description,
        t.type === 'income' ? 'Income' : 'Expense',
        formatCurrency(t.amount),
        new Date(t.date).toLocaleDateString()
    ]);
    
    // Add table
    doc.autoTable({
        head: [['Description', 'Type', 'Amount', 'Date']],
        body: tableData,
        startY: 35,
        styles: {
            cellPadding: 3,
            fontSize: 10,
            valign: 'middle'
        },
        headStyles: {
            fillColor: [52, 152, 219],
            textColor: 255,
            fontStyle: 'bold'
        },
        columnStyles: {
            2: { halign: 'right' } // Right-align amount column
        }
    });
    
    // Save the PDF
    doc.save(`BudgetTracker_${new Date().toISOString().split('T')[0]}.pdf`);
});

// CSV Export Function
document.getElementById('export-csv')?.addEventListener('click', function() {
    const activeUser = JSON.parse(sessionStorage.getItem('activeUser'));
    if (!activeUser) return;
    
    const users = JSON.parse(localStorage.getItem('users')) || [];
    const user = users.find(user => user.email === activeUser.email);
    
    if (!user || !user.transactions || user.transactions.length === 0) {
        alert('No transactions to export!');
        return;
    }

    // Create CSV headers
    let csv = 'Description,Type,Amount,Date\n';
    
    // Add transaction data
    user.transactions.forEach(t => {
        csv += `"${t.description.replace(/"/g, '""')}",`;
        csv += `${t.type === 'income' ? 'Income' : 'Expense'},`;
        csv += `${t.amount},`;
        csv += `${new Date(t.date).toISOString().split('T')[0]}\n`;
    });
    
    // Create download link
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `BudgetTracker_${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
});

// Initialize logout button
document.addEventListener('DOMContentLoaded', function() {
    const logoutBtn = document.getElementById('logout-btn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', function(e) {
            e.preventDefault();
            
            // Visual feedback
            const originalHTML = logoutBtn.innerHTML;
            logoutBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Logging out...';
            logoutBtn.disabled = true;
            
            // Fade out animation
            document.body.style.transition = 'opacity 0.5s ease';
            document.body.style.opacity = '0';
            
            // Clear session and redirect
            setTimeout(() => {
                sessionStorage.removeItem('activeUser');
                window.location.href = 'login.html';
            }, 500);
        });
    }
});