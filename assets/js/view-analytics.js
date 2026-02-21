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
    initializeCharts();
    loadAnalyticsData();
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

// Initialize all charts
function initializeCharts() {
    // Registration Trends Chart
    const registrationTrendsOptions = {
        series: [{
            name: 'Registrations',
            data: [30, 40, 35, 50, 49, 60, 70]
        }],
        chart: {
            type: 'area',
            height: 300,
            toolbar: {
                show: false
            }
        },
        stroke: {
            curve: 'smooth'
        },
        xaxis: {
            categories: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul']
        },
        tooltip: {
            y: {
                formatter: function(val) {
                    return val + " registrations";
                }
            }
        }
    };
    new ApexCharts(document.querySelector('#registrationTrendsChart'), registrationTrendsOptions).render();

    // Event Categories Chart
    const eventCategoriesOptions = {
        series: [44, 55, 13, 43, 22],
        chart: {
            type: 'donut',
            height: 300
        },
        labels: ['Conference', 'Workshop', 'Seminar', 'Webinar', 'Other'],
        responsive: [{
            breakpoint: 480,
            options: {
                chart: {
                    width: 200
                },
                legend: {
                    position: 'bottom'
                }
            }
        }]
    };
    new ApexCharts(document.querySelector('#eventCategoriesChart'), eventCategoriesOptions).render();

    // Revenue by Event Chart
    const revenueByEventOptions = {
        series: [{
            data: [400, 430, 448, 470, 540]
        }],
        chart: {
            type: 'bar',
            height: 300
        },
        plotOptions: {
            bar: {
                borderRadius: 4,
                horizontal: true,
            }
        },
        dataLabels: {
            enabled: false
        },
        xaxis: {
            categories: ['Event A', 'Event B', 'Event C', 'Event D', 'Event E'],
        }
    };
    new ApexCharts(document.querySelector('#revenueByEventChart'), revenueByEventOptions).render();

    // Attendee Demographics Chart
    const attendeeDemographicsOptions = {
        series: [{
            name: 'Age Groups',
            data: [20, 35, 25, 15, 5]
        }],
        chart: {
            type: 'pie',
            height: 300
        },
        labels: ['18-24', '25-34', '35-44', '45-54', '55+'],
        responsive: [{
            breakpoint: 480,
            options: {
                chart: {
                    width: 200
                },
                legend: {
                    position: 'bottom'
                }
            }
        }]
    };
    new ApexCharts(document.querySelector('#attendeeDemographicsChart'), attendeeDemographicsOptions).render();
}

// Load analytics data
async function loadAnalyticsData() {
    try {
        const user = JSON.parse(localStorage.getItem('user'));
        const token = localStorage.getItem('token');

        // Fetch dashboard analytics
        const dashboardResponse = await fetch('/api/analytics/dashboard', {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
        const dashboardData = await dashboardResponse.json();

        if (!dashboardData.success) {
            throw new Error(dashboardData.message);
        }

        updateDashboardStats(dashboardData.metrics);
        updateCharts(dashboardData.metrics);

        // Load top events data
        const events = dashboardData.metrics.events;
        const topEvents = events.sort((a, b) => b.registrations - a.registrations).slice(0, 5);
        updateTopEventsTable(topEvents);

    } catch (error) {
        console.error('Error loading analytics:', error);
        showToast('error', 'Failed to load analytics data');
    }
}

// Update dashboard statistics
function updateDashboardStats(metrics) {
    document.getElementById('totalEvents').textContent = metrics.events.total_events;
    document.getElementById('totalRegistrations').textContent = metrics.registration.total_registrations;
    document.getElementById('totalRevenue').textContent = `$${metrics.revenue.total_revenue.toLocaleString()}`;
    document.getElementById('avgTicketPrice').textContent = `$${(metrics.revenue.total_revenue / metrics.registration.total_tickets).toFixed(2)}`;

    // Calculate trends
    const eventsTrend = ((metrics.events.upcoming_events / metrics.events.total_events) * 100).toFixed(1);
    const registrationsTrend = ((metrics.registration.confirmed_registrations / metrics.registration.total_registrations) * 100).toFixed(1);
    const revenueTrend = ((metrics.revenue.total_revenue / metrics.revenue.average_transaction) * 100).toFixed(1);

    document.getElementById('eventsTrend').textContent = `${eventsTrend}% upcoming`;
    document.getElementById('registrationsTrend').textContent = `${registrationsTrend}% confirmed`;
    document.getElementById('revenueTrend').textContent = `${revenueTrend}% growth`;
}

// Update charts with real data
function updateCharts(metrics) {
    // Registration Trends Chart
    const registrationTrendsChart = new ApexCharts(document.querySelector('#registrationTrendsChart'), {
        series: [{
            name: 'Registrations',
            data: metrics.trends.map(trend => trend.registrations)
        }],
        chart: {
            type: 'area',
            height: 300,
            toolbar: { show: false }
        },
        stroke: { curve: 'smooth' },
        xaxis: {
            categories: metrics.trends.map(trend => trend.month)
        },
        tooltip: {
            y: {
                formatter: val => `${val} registrations`
            }
        }
    });
    registrationTrendsChart.render();

    // Revenue by Event Chart
    const revenueByEventChart = new ApexCharts(document.querySelector('#revenueByEventChart'), {
        series: [{
            data: metrics.events.map(event => event.revenue)
        }],
        chart: {
            type: 'bar',
            height: 300
        },
        plotOptions: {
            bar: {
                borderRadius: 4,
                horizontal: true
            }
        },
        dataLabels: { enabled: false },
        xaxis: {
            categories: metrics.events.map(event => event.title)
        }
    });
    revenueByEventChart.render();

    // Event Categories Chart
    const eventCategories = {};
    metrics.events.forEach(event => {
        eventCategories[event.category] = (eventCategories[event.category] || 0) + 1;
    });

    const eventCategoriesChart = new ApexCharts(document.querySelector('#eventCategoriesChart'), {
        series: Object.values(eventCategories),
        chart: {
            type: 'donut',
            height: 300
        },
        labels: Object.keys(eventCategories),
        responsive: [{
            breakpoint: 480,
            options: {
                chart: { width: 200 },
                legend: { position: 'bottom' }
            }
        }]
    });
    eventCategoriesChart.render();
}

// Update top events table
function updateTopEventsTable(events) {
    const tableBody = document.getElementById('topEventsTable');
    tableBody.innerHTML = '';

    events.forEach(event => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${event.title}</td>
            <td>${new Date(event.start_date).toLocaleDateString()}</td>
            <td>${event.total_registrations}</td>
            <td>$${event.total_revenue.toLocaleString()}</td>
            <td>${((event.confirmed_registrations / event.total_registrations) * 100).toFixed(1)}%</td>
        `;
        tableBody.appendChild(row);
    });
}

// Setup event listeners
function setupEventListeners() {
    // Date range filter
    document.getElementById('applyDateFilter').addEventListener('click', async () => {
        const startDate = document.getElementById('startDate').value;
        const endDate = document.getElementById('endDate').value;

        if (!startDate || !endDate) {
            showToast('error', 'Please select both start and end dates');
            return;
        }

        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`/api/analytics/dashboard?start_date=${startDate}&end_date=${endDate}`, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });
            const data = await response.json();

            if (!data.success) {
                throw new Error(data.message);
            }

            updateDashboardStats(data.metrics);
            updateCharts(data.metrics);
            updateTopEventsTable(data.metrics.events);

        } catch (error) {
            console.error('Error applying date filter:', error);
            showToast('error', 'Failed to update analytics data');
        }
    });

    // Export data
    document.getElementById('exportData').addEventListener('click', async () => {
        try {
            const token = localStorage.getItem('token');
            const response = await fetch('/api/analytics/export', {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            });

            const blob = await response.blob();
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = 'analytics_export.csv';
            document.body.appendChild(a);
            a.click();
            window.URL.revokeObjectURL(url);
            a.remove();

        } catch (error) {
            console.error('Error exporting data:', error);
            showToast('error', 'Failed to export analytics data');
        }
    });
}