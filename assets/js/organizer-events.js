document.addEventListener('DOMContentLoaded', function() {
    // Check authentication
    const isLoggedIn = localStorage.getItem('isLoggedIn') === 'true';
    const userRole = localStorage.getItem('userRole');
    
    if (!isLoggedIn || (userRole !== 'organizer' && userRole !== 'admin')) {
        window.location.href = '../pages/login.html';
        return;
    }

    // Set organizer name
    const organizerName = localStorage.getItem('firstName') || 'Organizer';
    document.getElementById('organizer-name').textContent = organizerName;

    // Initialize variables
    let currentPage = 1;
    let eventsPerPage = 10;
    let currentFilters = {
        search: '',
        status: '',
        date: ''
    };

    // Event listeners
    document.getElementById('search-events').addEventListener('input', handleFiltersChange);
    document.getElementById('status-filter').addEventListener('change', handleFiltersChange);
    document.getElementById('date-filter').addEventListener('change', handleFiltersChange);
    document.getElementById('reset-filters').addEventListener('click', resetFilters);
    document.getElementById('logout-btn').addEventListener('click', handleLogout);

    // Load initial data
    loadEvents();

    // Handle filter changes
    function handleFiltersChange() {
        currentFilters = {
            search: document.getElementById('search-events').value,
            status: document.getElementById('status-filter').value,
            date: document.getElementById('date-filter').value
        };
        currentPage = 1;
        loadEvents();
    }

    // Reset filters
    function resetFilters() {
        document.getElementById('search-events').value = '';
        document.getElementById('status-filter').value = '';
        document.getElementById('date-filter').value = '';
        handleFiltersChange();
    }

    // Load events
    function loadEvents() {
        const token = localStorage.getItem('token');
        const organizerId = localStorage.getItem('userId');

        // In a real application, this would be an API call
        // For demo, we'll use mock data
        const mockEvents = getMockEvents();
        displayEvents(mockEvents);
    }

    // Display events
    function displayEvents(events) {
        const tableBody = document.getElementById('events-table-body');
        tableBody.innerHTML = '';

        if (events.length === 0) {
            tableBody.innerHTML = '<tr><td colspan="7" class="text-center">No events found</td></tr>';
            return;
        }

        events.forEach(event => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${event.title}</td>
                <td>${formatDate(event.start_date)}</td>
                <td>${event.location}</td>
                <td><span class="badge ${getStatusBadgeClass(event.status)}">${event.status}</span></td>
                <td>${event.registrations}</td>
                <td>₹${event.revenue.toLocaleString()}</td>
                <td>
                    <div class="btn-group">
                        <button class="btn btn-sm btn-primary" onclick="viewEvent(${event.id})">
                            <i class="fas fa-eye"></i>
                        </button>
                        <button class="btn btn-sm btn-info" onclick="editEvent(${event.id})">
                            <i class="fas fa-edit"></i>
                        </button>
                        <button class="btn btn-sm btn-danger" onclick="deleteEvent(${event.id})">
                            <i class="fas fa-trash"></i>
                        </button>
                        <button class="btn btn-sm btn-secondary" onclick="showEventActions(${event.id})">
                            <i class="fas fa-ellipsis-v"></i>
                        </button>
                    </div>
                </td>
            `;
            tableBody.appendChild(row);
        });

        updatePagination(events.length);
    }

    // Helper functions
    function formatDate(dateString) {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-IN', { 
            day: '2-digit', 
            month: 'short', 
            year: 'numeric' 
        });
    }

    function getStatusBadgeClass(status) {
        const classes = {
            'published': 'bg-success',
            'draft': 'bg-secondary',
            'completed': 'bg-info',
            'cancelled': 'bg-danger'
        };
        return classes[status] || 'bg-secondary';
    }

    function updatePagination(totalEvents) {
        const totalPages = Math.ceil(totalEvents / eventsPerPage);
        const pagination = document.getElementById('events-pagination');
        pagination.innerHTML = '';

        // Generate pagination links
        for (let i = 1; i <= totalPages; i++) {
            const li = document.createElement('li');
            li.className = `page-item ${i === currentPage ? 'active' : ''}`;
            li.innerHTML = `
                <button class="page-link" onclick="changePage(${i})">${i}</button>
            `;
            pagination.appendChild(li);
        }
    }

    // Event actions
    window.viewEvent = function(eventId) {
        // Implement view event functionality
        window.location.href = `event-details.html?id=${eventId}`;
    };

    window.editEvent = function(eventId) {
        // Implement edit event functionality
        window.location.href = `edit-event.html?id=${eventId}`;
    };

    window.deleteEvent = function(eventId) {
        // Implement delete event functionality
        if (confirm('Are you sure you want to delete this event?')) {
            // Delete event logic here
            loadEvents(); // Reload events after deletion
        }
    };

    window.showEventActions = function(eventId) {
        // Implement show actions modal functionality
        const modal = document.getElementById('event-actions-modal');
        const modalBody = modal.querySelector('.modal-body');

        // Get event details and populate modal with relevant actions
        const event = getMockEventById(eventId);
        const actions = getEventActions(event);

        modalBody.innerHTML = actions.map(action => `
            <button class="btn btn-${action.type} w-100 mb-2" onclick="${action.handler}(${eventId})">
                <i class="fas fa-${action.icon}"></i> ${action.label}
            </button>
        `).join('');

        new bootstrap.Modal(modal).show();
    };

    // Mock data functions
    function getMockEvents() {
        return [
            {
                id: 1,
                title: 'Tech Conference 2024',
                start_date: '2024-04-15',
                location: 'Mumbai',
                status: 'published',
                registrations: 150,
                revenue: 75000
            },
            // Add more mock events as needed
        ];
    }

    function getMockEventById(id) {
        return getMockEvents().find(event => event.id === id);
    }

    function getEventActions(event) {
        const actions = [];
        switch(event.status) {
            case 'draft':
                actions.push(
                    { type: 'success', icon: 'globe', label: 'Publish', handler: 'publishEvent' },
                    { type: 'info', icon: 'eye', label: 'Preview', handler: 'previewEvent' }
                );
                break;
            case 'published':
                actions.push(
                    { type: 'warning', icon: 'pause', label: 'Unpublish', handler: 'unpublishEvent' },
                    { type: 'info', icon: 'copy', label: 'Duplicate', handler: 'duplicateEvent' },
                    { type: 'danger', icon: 'times', label: 'Cancel', handler: 'cancelEvent' }
                );
                break;
            // Add more status cases as needed
        }
        return actions;
    }

    // Logout handler
    function handleLogout(e) {
        e.preventDefault();
        localStorage.clear();
        window.location.href = '../pages/login.html';
    }
});