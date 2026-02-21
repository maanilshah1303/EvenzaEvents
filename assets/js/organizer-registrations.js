// Check authentication on page load
document.addEventListener('DOMContentLoaded', function() {
    // Check if user is logged in and is an organizer
    const userRole = localStorage.getItem('userRole');
    const isLoggedIn = localStorage.getItem('isLoggedIn');

    if (!isLoggedIn || userRole !== 'organizer') {
        window.location.href = 'login.html';
        return;
    }

    // Set organizer name in navigation
    const organizerName = localStorage.getItem('userName');
    document.getElementById('organizer-name').textContent = organizerName || 'Organizer';

    // Initialize DataTable
    initializeDataTable();

    // Load initial data
    loadRegistrations();

    // Initialize theme
    initializeTheme();

    // Setup event listeners
    setupEventListeners();
});

// Initialize DataTable with custom configuration
function initializeDataTable() {
    $('#registrations-table').DataTable({
        pageLength: 10,
        order: [[7, 'desc']], // Sort by registration date by default
        responsive: true,
        columns: [
            { data: 'registrationId' },
            { data: 'eventName' },
            { data: 'attendeeName' },
            { data: 'email' },
            { data: 'ticketType' },
            { data: 'quantity' },
            { data: 'totalAmount' },
            { data: 'registrationDate' },
            { data: 'status' },
            { 
                data: null,
                render: function(data, type, row) {
                    return `
                        <button class="btn btn-sm btn-info view-btn" data-id="${row.registrationId}">
                            <i class="fas fa-eye"></i>
                        </button>
                    `;
                }
            }
        ]
    });
}

// Load registrations data
function loadRegistrations() {
    // Mock data - replace with API call
    const mockRegistrations = [
        {
            registrationId: 'REG001',
            eventName: 'Tech Conference 2024',
            attendeeName: 'John Doe',
            email: 'john@example.com',
            ticketType: 'VIP',
            quantity: 2,
            totalAmount: '$200',
            registrationDate: '2024-03-15',
            status: 'confirmed'
        },
        // Add more mock data as needed
    ];

    const table = $('#registrations-table').DataTable();
    table.clear().rows.add(mockRegistrations).draw();

    // Populate event filter
    populateEventFilter(mockRegistrations);
}

// Populate event filter dropdown
function populateEventFilter(registrations) {
    const events = [...new Set(registrations.map(reg => reg.eventName))];
    const eventFilter = document.getElementById('event-filter');
    
    events.forEach(event => {
        const option = document.createElement('option');
        option.value = event;
        option.textContent = event;
        eventFilter.appendChild(option);
    });
}

// Setup event listeners
function setupEventListeners() {
    // Logout button
    document.getElementById('logout-btn').addEventListener('click', function() {
        localStorage.clear();
        window.location.href = 'login.html';
    });

    // Theme toggle
    document.getElementById('theme-toggle').addEventListener('click', toggleTheme);

    // Filter changes
    document.getElementById('event-filter').addEventListener('change', applyFilters);
    document.getElementById('status-filter').addEventListener('change', applyFilters);
    document.getElementById('date-filter').addEventListener('change', applyFilters);

    // Search button
    document.getElementById('search-btn').addEventListener('click', applyFilters);

    // View registration details
    $('#registrations-table').on('click', '.view-btn', function() {
        const registrationId = $(this).data('id');
        showRegistrationDetails(registrationId);
    });

    // Modal action buttons
    document.getElementById('approve-btn').addEventListener('click', function() {
        handleRegistrationAction('approve');
    });

    document.getElementById('cancel-btn').addEventListener('click', function() {
        handleRegistrationAction('cancel');
    });
}

// Apply filters to the table
function applyFilters() {
    const eventFilter = document.getElementById('event-filter').value;
    const statusFilter = document.getElementById('status-filter').value;
    const dateFilter = document.getElementById('date-filter').value;
    const searchTerm = document.getElementById('search-input').value.toLowerCase();

    const table = $('#registrations-table').DataTable();
    
    table.search(searchTerm);
    
    // Custom filtering
    $.fn.dataTable.ext.search.push(function(settings, data) {
        const event = data[1]; // Event Name column
        const status = data[8]; // Status column
        const date = new Date(data[7]); // Registration Date column

        // Event filter
        if (eventFilter !== 'all' && event !== eventFilter) return false;

        // Status filter
        if (statusFilter !== 'all' && status.toLowerCase() !== statusFilter) return false;

        // Date filter
        if (dateFilter !== 'all') {
            const today = new Date();
            const weekAgo = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);
            const monthAgo = new Date(today.getTime() - 30 * 24 * 60 * 60 * 1000);

            switch(dateFilter) {
                case 'today':
                    if (date.toDateString() !== today.toDateString()) return false;
                    break;
                case 'week':
                    if (date < weekAgo) return false;
                    break;
                case 'month':
                    if (date < monthAgo) return false;
                    break;
            }
        }

        return true;
    });

    table.draw();
}

// Show registration details in modal
function showRegistrationDetails(registrationId) {
    // Mock data - replace with API call
    const mockDetails = {
        registrationId: registrationId,
        eventName: 'Tech Conference 2024',
        attendeeName: 'John Doe',
        email: 'john@example.com',
        phone: '+1234567890',
        ticketType: 'VIP',
        quantity: 2,
        totalAmount: '$200',
        registrationDate: '2024-03-15',
        status: 'confirmed',
        specialRequirements: 'Vegetarian meal preference',
        paymentStatus: 'Paid',
        paymentMethod: 'Credit Card'
    };

    const modalBody = document.querySelector('#registration-modal .modal-body');
    modalBody.innerHTML = `
        <div class="row">
            <div class="col-md-6">
                <p><strong>Registration ID:</strong> ${mockDetails.registrationId}</p>
                <p><strong>Event:</strong> ${mockDetails.eventName}</p>
                <p><strong>Attendee Name:</strong> ${mockDetails.attendeeName}</p>
                <p><strong>Email:</strong> ${mockDetails.email}</p>
                <p><strong>Phone:</strong> ${mockDetails.phone}</p>
                <p><strong>Special Requirements:</strong> ${mockDetails.specialRequirements}</p>
            </div>
            <div class="col-md-6">
                <p><strong>Ticket Type:</strong> ${mockDetails.ticketType}</p>
                <p><strong>Quantity:</strong> ${mockDetails.quantity}</p>
                <p><strong>Total Amount:</strong> ${mockDetails.totalAmount}</p>
                <p><strong>Registration Date:</strong> ${mockDetails.registrationDate}</p>
                <p><strong>Payment Status:</strong> ${mockDetails.paymentStatus}</p>
                <p><strong>Payment Method:</strong> ${mockDetails.paymentMethod}</p>
            </div>
        </div>
    `;

    // Show/hide action buttons based on status
    const approveBtn = document.getElementById('approve-btn');
    const cancelBtn = document.getElementById('cancel-btn');
    
    if (mockDetails.status === 'pending') {
        approveBtn.style.display = 'block';
        cancelBtn.style.display = 'block';
    } else if (mockDetails.status === 'confirmed') {
        approveBtn.style.display = 'none';
        cancelBtn.style.display = 'block';
    } else {
        approveBtn.style.display = 'none';
        cancelBtn.style.display = 'none';
    }

    // Store current registration ID
    modalBody.dataset.registrationId = registrationId;

    // Show modal
    const modal = new bootstrap.Modal(document.getElementById('registration-modal'));
    modal.show();
}

// Handle registration actions (approve/cancel)
function handleRegistrationAction(action) {
    const registrationId = document.querySelector('#registration-modal .modal-body').dataset.registrationId;
    
    // Mock API call
    console.log(`${action} registration ${registrationId}`);
    
    // Update table status
    const table = $('#registrations-table').DataTable();
    const row = table.row(`[data-registration-id="${registrationId}"]`);
    
    if (action === 'approve') {
        row.data().status = 'confirmed';
    } else if (action === 'cancel') {
        row.data().status = 'cancelled';
    }
    
    row.draw();

    // Close modal
    const modal = bootstrap.Modal.getInstance(document.getElementById('registration-modal'));
    modal.hide();

    // Show success message
    alert(`Registration ${registrationId} has been ${action}d successfully!`);
}

// Theme management
function initializeTheme() {
    const theme = localStorage.getItem('theme') || 'light';
    document.body.setAttribute('data-theme', theme);
    updateThemeToggleButton(theme);
}

function toggleTheme() {
    const currentTheme = document.body.getAttribute('data-theme');
    const newTheme = currentTheme === 'light' ? 'dark' : 'light';
    document.body.setAttribute('data-theme', newTheme);
    localStorage.setItem('theme', newTheme);
    updateThemeToggleButton(newTheme);
}

function updateThemeToggleButton(theme) {
    const button = document.getElementById('theme-toggle');
    const icon = button.querySelector('i');
    if (theme === 'dark') {
        icon.classList.remove('fa-moon');
        icon.classList.add('fa-sun');
    } else {
        icon.classList.remove('fa-sun');
        icon.classList.add('fa-moon');
    }
}