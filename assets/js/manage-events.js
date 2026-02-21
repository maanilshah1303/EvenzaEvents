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

    // Initialize components
    initializeDataTable();
    initializeDatePicker();
    loadEvents();
    initializeTheme();

    // Setup event listeners
    setupEventListeners();
});

// Initialize DataTable
function initializeDataTable() {
    $('#events-table').DataTable({
        pageLength: 10,
        order: [[3, 'desc']], // Sort by date by default
        responsive: true,
        columns: [
            { data: 'eventId' },
            { data: 'eventName' },
            { data: 'category' },
            { data: 'date' },
            { data: 'location' },
            { data: 'capacity' },
            { data: 'registrations' },
            { 
                data: 'status',
                render: function(data) {
                    const statusClasses = {
                        'draft': 'bg-secondary',
                        'published': 'bg-success',
                        'cancelled': 'bg-danger',
                        'completed': 'bg-info'
                    };
                    return `<span class="badge ${statusClasses[data.toLowerCase()]}">${data}</span>`;
                }
            },
            { 
                data: null,
                render: function(data) {
                    return `
                        <div class="btn-group">
                            <button class="btn btn-sm btn-info view-btn" data-id="${data.eventId}">
                                <i class="fas fa-eye"></i>
                            </button>
                            <button class="btn btn-sm btn-primary edit-btn" data-id="${data.eventId}">
                                <i class="fas fa-edit"></i>
                            </button>
                            <button class="btn btn-sm btn-danger delete-btn" data-id="${data.eventId}">
                                <i class="fas fa-trash"></i>
                            </button>
                        </div>
                    `;
                }
            }
        ]
    });
}

// Initialize Flatpickr date picker
function initializeDatePicker() {
    flatpickr('#date-filter', {
        mode: 'range',
        dateFormat: 'Y-m-d',
        onChange: function(selectedDates) {
            applyFilters();
        }
    });
}

// Load events data
function loadEvents() {
    // Mock data - replace with API call
    const mockEvents = [
        {
            eventId: 'EVT001',
            eventName: 'Tech Conference 2024',
            category: 'Conference',
            date: '2024-06-15',
            location: 'Convention Center',
            capacity: 500,
            registrations: 350,
            status: 'published'
        },
        // Add more mock events
    ];

    const table = $('#events-table').DataTable();
    table.clear().rows.add(mockEvents).draw();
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

    // Filters
    document.getElementById('status-filter').addEventListener('change', applyFilters);
    document.getElementById('category-filter').addEventListener('change', applyFilters);
    document.getElementById('search-btn').addEventListener('click', applyFilters);

    // Table action buttons
    $('#events-table').on('click', '.view-btn', function() {
        const eventId = $(this).data('id');
        showEventActions(eventId);
    });

    $('#events-table').on('click', '.edit-btn', function() {
        const eventId = $(this).data('id');
        window.location.href = `create-event.html?id=${eventId}`;
    });

    $('#events-table').on('click', '.delete-btn', function() {
        const eventId = $(this).data('id');
        showDeleteConfirmation(eventId);
    });

    // Modal action buttons
    document.getElementById('publish-btn').addEventListener('click', function() {
        handleEventAction('publish');
    });

    document.getElementById('unpublish-btn').addEventListener('click', function() {
        handleEventAction('unpublish');
    });

    document.getElementById('cancel-event-btn').addEventListener('click', function() {
        handleEventAction('cancel');
    });

    document.getElementById('confirm-delete-btn').addEventListener('click', function() {
        handleEventAction('delete');
    });

    // Quick action buttons
    document.getElementById('view-registrations-btn').addEventListener('click', function() {
        const eventId = document.querySelector('#event-actions-modal').dataset.eventId;
        window.location.href = `organizer-registrations.html?event=${eventId}`;
    });

    document.getElementById('duplicate-event-btn').addEventListener('click', function() {
        const eventId = document.querySelector('#event-actions-modal').dataset.eventId;
        duplicateEvent(eventId);
    });

    document.getElementById('export-data-btn').addEventListener('click', function() {
        const eventId = document.querySelector('#event-actions-modal').dataset.eventId;
        exportEventData(eventId);
    });
}

// Apply filters to the table
function applyFilters() {
    const statusFilter = document.getElementById('status-filter').value;
    const categoryFilter = document.getElementById('category-filter').value;
    const dateFilter = document.getElementById('date-filter').value;
    const searchTerm = document.getElementById('search-input').value.toLowerCase();

    const table = $('#events-table').DataTable();
    
    table.search(searchTerm);
    
    // Custom filtering
    $.fn.dataTable.ext.search.push(function(settings, data) {
        const status = data[7]; // Status column
        const category = data[2]; // Category column
        const date = new Date(data[3]); // Date column

        // Status filter
        if (statusFilter !== 'all' && !status.toLowerCase().includes(statusFilter)) return false;

        // Category filter
        if (categoryFilter !== 'all' && category !== categoryFilter) return false;

        // Date filter
        if (dateFilter) {
            const [start, end] = dateFilter.split(' to ').map(d => new Date(d));
            if (start && end) {
                if (date < start || date > end) return false;
            }
        }

        return true;
    });

    table.draw();
}

// Show event actions modal
function showEventActions(eventId) {
    // Mock data - replace with API call
    const mockEventDetails = {
        eventId: eventId,
        registrations: 350,
        capacity: 500,
        revenue: 17500,
        status: 'published'
    };

    // Update modal content
    document.getElementById('total-registrations').textContent = mockEventDetails.registrations;
    document.getElementById('available-seats').textContent = 
        mockEventDetails.capacity - mockEventDetails.registrations;
    document.getElementById('total-revenue').textContent = 
        `$${mockEventDetails.revenue.toLocaleString()}`;

    // Show/hide buttons based on status
    const publishBtn = document.getElementById('publish-btn');
    const unpublishBtn = document.getElementById('unpublish-btn');
    const cancelBtn = document.getElementById('cancel-event-btn');

    if (mockEventDetails.status === 'published') {
        publishBtn.style.display = 'none';
        unpublishBtn.style.display = 'block';
        cancelBtn.style.display = 'block';
    } else if (mockEventDetails.status === 'draft') {
        publishBtn.style.display = 'block';
        unpublishBtn.style.display = 'none';
        cancelBtn.style.display = 'block';
    } else {
        publishBtn.style.display = 'none';
        unpublishBtn.style.display = 'none';
        cancelBtn.style.display = 'none';
    }

    // Store event ID in modal
    document.querySelector('#event-actions-modal').dataset.eventId = eventId;

    // Show modal
    const modal = new bootstrap.Modal(document.getElementById('event-actions-modal'));
    modal.show();
}

// Show delete confirmation modal
function showDeleteConfirmation(eventId) {
    document.querySelector('#delete-confirm-modal').dataset.eventId = eventId;
    const modal = new bootstrap.Modal(document.getElementById('delete-confirm-modal'));
    modal.show();
}

// Handle event actions
function handleEventAction(action) {
    const eventId = document.querySelector('#event-actions-modal').dataset.eventId;
    
    // Mock API call
    console.log(`${action} event ${eventId}`);
    
    // Update table status
    const table = $('#events-table').DataTable();
    const row = table.row(`[data-event-id="${eventId}"]`);
    
    switch(action) {
        case 'publish':
            row.data().status = 'published';
            break;
        case 'unpublish':
            row.data().status = 'draft';
            break;
        case 'cancel':
            row.data().status = 'cancelled';
            break;
        case 'delete':
            table.row(row).remove();
            break;
    }
    
    table.draw();

    // Close modals
    const actionsModal = bootstrap.Modal.getInstance(document.getElementById('event-actions-modal'));
    const deleteModal = bootstrap.Modal.getInstance(document.getElementById('delete-confirm-modal'));
    if (actionsModal) actionsModal.hide();
    if (deleteModal) deleteModal.hide();

    // Show success message
    alert(`Event ${eventId} has been ${action}ed successfully!`);
}

// Duplicate event
function duplicateEvent(eventId) {
    // Mock API call
    console.log(`Duplicating event ${eventId}`);
    alert('Event duplicated successfully! Redirecting to edit page...');
    window.location.href = `create-event.html?duplicate=${eventId}`;
}

// Export event data
function exportEventData(eventId) {
    // Mock export functionality
    console.log(`Exporting data for event ${eventId}`);
    alert('Event data exported successfully!');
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