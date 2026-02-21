// Check authentication on page load
document.addEventListener('DOMContentLoaded', function() {
    // Check if user is logged in and has organizer role
    const user = JSON.parse(localStorage.getItem('user'));
    if (!user || user.role !== 'organizer') {
        window.location.href = 'login.html';
        return;
    }

    // Initialize components
    initializeDatePickers();
    initializeDataTables();
    initializeCharts();
    loadFinanceData();
    setupEventListeners();
});

// Initialize Flatpickr date pickers
function initializeDatePickers() {
    flatpickr('#startDate', {
        enableTime: false,
        dateFormat: 'Y-m-d',
        maxDate: 'today'
    });

    flatpickr('#endDate', {
        enableTime: false,
        dateFormat: 'Y-m-d',
        maxDate: 'today'
    });
}

// Initialize DataTables
function initializeDataTables() {
    $('#transactionsTable').DataTable({
        order: [[1, 'desc']],
        pageLength: 10,
        responsive: true
    });

    $('#payoutsTable').DataTable({
        order: [[1, 'desc']],
        pageLength: 5,
        responsive: true
    });
}

// Initialize Charts
function initializeCharts() {
    const revenueChartOptions = {
        series: [{
            name: 'Revenue',
            data: []
        }, {
            name: 'Net Earnings',
            data: []
        }],
        chart: {
            type: 'area',
            height: 300,
            toolbar: {
                show: false
            },
            zoom: {
                enabled: false
            }
        },
        dataLabels: {
            enabled: false
        },
        stroke: {
            curve: 'smooth',
            width: 2
        },
        xaxis: {
            type: 'datetime'
        },
        yaxis: {
            labels: {
                formatter: function(val) {
                    return '$' + val.toFixed(2);
                }
            }
        },
        tooltip: {
            x: {
                format: 'dd MMM yyyy'
            },
            y: {
                formatter: function(val) {
                    return '$' + val.toFixed(2);
                }
            }
        },
        fill: {
            type: 'gradient',
            gradient: {
                shadeIntensity: 1,
                opacityFrom: 0.7,
                opacityTo: 0.9,
                stops: [0, 90, 100]
            }
        }
    };

    const revenueChart = new ApexCharts(document.querySelector('#revenueChart'), revenueChartOptions);
    revenueChart.render();

    // Store chart instance for later updates
    window.revenueChart = revenueChart;
}

// Load finance data
function loadFinanceData() {
    // Mock data - replace with actual API calls
    const financeData = {
        overview: {
            totalRevenue: 75000,
            pendingPayouts: 12500,
            processingFees: 2250,
            netEarnings: 60250,
            trends: {
                revenue: '+15%',
                earnings: '+12%'
            }
        },
        transactions: [
            {
                id: 'TRX-001',
                date: '2024-03-15',
                event: 'Tech Conference 2024',
                type: 'Payment',
                amount: 499.99,
                status: 'Completed'
            },
            {
                id: 'TRX-002',
                date: '2024-03-14',
                event: 'Digital Marketing Workshop',
                type: 'Refund',
                amount: -99.99,
                status: 'Processed'
            }
        ],
        payouts: [
            {
                id: 'PYT-001',
                date: '2024-03-01',
                amount: 5000,
                status: 'Completed',
                bankAccount: '**** 1234'
            },
            {
                id: 'PYT-002',
                date: '2024-02-01',
                amount: 4500,
                status: 'Completed',
                bankAccount: '**** 1234'
            }
        ],
        chartData: {
            revenue: [
                [1646092800000, 30000],
                [1648771200000, 45000],
                [1651363200000, 55000],
                [1654041600000, 75000]
            ],
            earnings: [
                [1646092800000, 24000],
                [1648771200000, 36000],
                [1651363200000, 44000],
                [1654041600000, 60250]
            ]
        }
    };

    updateFinanceOverview(financeData.overview);
    updateTransactionsTable(financeData.transactions);
    updatePayoutsTable(financeData.payouts);
    updateRevenueChart(financeData.chartData);
}

// Update finance overview cards
function updateFinanceOverview(data) {
    document.getElementById('totalRevenue').textContent = `$${data.totalRevenue.toLocaleString()}`;
    document.getElementById('pendingPayouts').textContent = `$${data.pendingPayouts.toLocaleString()}`;
    document.getElementById('processingFees').textContent = `$${data.processingFees.toLocaleString()}`;
    document.getElementById('netEarnings').textContent = `$${data.netEarnings.toLocaleString()}`;

    document.getElementById('revenueTrend').textContent = data.trends.revenue + ' from last period';
    document.getElementById('earningsTrend').textContent = data.trends.earnings + ' from last period';
}

// Update transactions table
function updateTransactionsTable(transactions) {
    const table = $('#transactionsTable').DataTable();
    table.clear();

    transactions.forEach(transaction => {
        table.row.add([
            transaction.id,
            transaction.date,
            transaction.event,
            transaction.type,
            `$${Math.abs(transaction.amount).toLocaleString()}`,
            `<span class="badge bg-${transaction.status.toLowerCase() === 'completed' ? 'success' : 'info'}">${transaction.status}</span>`,
            `<button class="btn btn-sm btn-outline-primary" onclick="viewTransaction('${transaction.id}')"><i class="bi bi-eye"></i></button>`
        ]);
    });

    table.draw();
}

// Update payouts table
function updatePayoutsTable(payouts) {
    const table = $('#payoutsTable').DataTable();
    table.clear();

    payouts.forEach(payout => {
        table.row.add([
            payout.id,
            payout.date,
            `$${payout.amount.toLocaleString()}`,
            `<span class="badge bg-${payout.status.toLowerCase() === 'completed' ? 'success' : 'warning'}">${payout.status}</span>`,
            payout.bankAccount,
            `<button class="btn btn-sm btn-outline-primary" onclick="viewPayout('${payout.id}')"><i class="bi bi-file-text"></i></button>`
        ]);
    });

    table.draw();
}

// Update revenue chart
function updateRevenueChart(data) {
    window.revenueChart.updateSeries([
        {
            name: 'Revenue',
            data: data.revenue
        },
        {
            name: 'Net Earnings',
            data: data.earnings
        }
    ]);
}

// Setup event listeners
function setupEventListeners() {
    // Time range dropdown
    document.querySelectorAll('[data-range]').forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            const range = e.target.dataset.range;
            if (range === 'custom') {
                const modal = new bootstrap.Modal(document.getElementById('dateRangeModal'));
                modal.show();
            } else {
                updateDateRange(range);
            }
        });
    });

    // Apply custom date range
    document.getElementById('applyDateRange').addEventListener('click', () => {
        const startDate = document.getElementById('startDate').value;
        const endDate = document.getElementById('endDate').value;
        if (startDate && endDate) {
            updateDateRange('custom', startDate, endDate);
            bootstrap.Modal.getInstance(document.getElementById('dateRangeModal')).hide();
        }
    });

    // Export finance report
    document.getElementById('exportFinanceReport').addEventListener('click', exportFinanceReport);

    // Download receipt
    document.getElementById('downloadReceipt').addEventListener('click', downloadReceipt);

    // Theme toggle
    const themeToggle = document.querySelector('.theme-toggle');
    themeToggle.addEventListener('click', () => {
        document.body.classList.toggle('dark-theme');
        const isDark = document.body.classList.contains('dark-theme');
        localStorage.setItem('theme', isDark ? 'dark' : 'light');
        updateThemeIcon(isDark);
    });

    // Logout button
    document.getElementById('logoutBtn').addEventListener('click', () => {
        localStorage.removeItem('user');
        window.location.href = 'login.html';
    });
}

// Update date range and refresh data
function updateDateRange(range, startDate = null, endDate = null) {
    let start, end;
    const today = new Date();

    switch(range) {
        case '7':
            start = new Date(today.setDate(today.getDate() - 7));
            end = new Date();
            break;
        case '30':
            start = new Date(today.setDate(today.getDate() - 30));
            end = new Date();
            break;
        case '90':
            start = new Date(today.setDate(today.getDate() - 90));
            end = new Date();
            break;
        case 'custom':
            start = new Date(startDate);
            end = new Date(endDate);
            break;
    }

    // Refresh finance data with new date range
    loadFinanceData(); // In real implementation, pass date range to API
}

// View transaction details
function viewTransaction(transactionId) {
    // Implementation for viewing transaction details
    const modal = new bootstrap.Modal(document.getElementById('transactionModal'));
    // Populate modal with transaction details
    document.querySelector('#transactionModal .modal-body').innerHTML = `
        <p><strong>Transaction ID:</strong> ${transactionId}</p>
        <p><strong>Date:</strong> 2024-03-15</p>
        <p><strong>Event:</strong> Tech Conference 2024</p>
        <p><strong>Amount:</strong> $499.99</p>
        <p><strong>Status:</strong> Completed</p>
        <p><strong>Payment Method:</strong> Visa **** 1234</p>
        <p><strong>Customer:</strong> John Doe</p>
        <p><strong>Email:</strong> john.doe@example.com</p>
    `;
    modal.show();
}

// View payout details
function viewPayout(payoutId) {
    // Implementation for viewing payout details
    console.log(`Viewing payout details for ${payoutId}...`);
}

// Export finance report
function exportFinanceReport() {
    // Implementation for exporting finance report
    console.log('Exporting finance report...');
}

// Download transaction receipt
function downloadReceipt() {
    // Implementation for downloading receipt
    console.log('Downloading receipt...');
}

// Update theme icon
function updateThemeIcon(isDark) {
    const icon = document.querySelector('.theme-icon-active');
    icon.classList.remove('bi-sun-fill', 'bi-moon-fill');
    icon.classList.add(isDark ? 'bi-moon-fill' : 'bi-sun-fill');
}

// Apply saved theme on page load
const savedTheme = localStorage.getItem('theme') || 'light';
if (savedTheme === 'dark') {
    document.body.classList.add('dark-theme');
    updateThemeIcon(true);
}