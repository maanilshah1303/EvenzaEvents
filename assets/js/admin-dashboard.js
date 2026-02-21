document.addEventListener('DOMContentLoaded', function() {
    // Check if user is logged in and is an admin
    const isLoggedIn = localStorage.getItem('isLoggedIn') === 'true';
    const userRole = localStorage.getItem('userRole');
    
    if (!isLoggedIn || userRole !== 'admin') {
        // Redirect to login page if not logged in or not an admin
        window.location.href = '../pages/login.html';
        return;
    }
    
    // Set admin name
    const adminName = localStorage.getItem('firstName') || 'Admin';
    document.getElementById('admin-name').textContent = adminName;
    
    // Handle logout
    document.getElementById('logout-btn').addEventListener('click', function(e) {
        e.preventDefault();
        // Clear local storage
        localStorage.removeItem('isLoggedIn');
        localStorage.removeItem('userRole');
        localStorage.removeItem('userId');
        localStorage.removeItem('firstName');
        localStorage.removeItem('token');
        
        // Redirect to login page
        window.location.href = '../pages/login.html';
    });
    
    // Fetch dashboard data
    fetchDashboardData();
    
    // Function to fetch dashboard data
    function fetchDashboardData() {
        // In a real application, this would be an API call to the backend
        // For demo purposes, we'll use mock data
        if (typeof API_URL !== 'undefined') {
            // Real API call
            const token = localStorage.getItem('token');
            
            fetch(`${API_URL}/api/dashboard/admin`, {
                method: 'GET',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            })
            .then(response => response.json())
            .then(data => {
                if (data.success) {
                    updateDashboard(data.dashboardData);
                } else {
                    console.error('Failed to fetch dashboard data:', data.message);
                }
            })
            .catch(error => {
                console.error('Error fetching dashboard data:', error);
            });
        } else {
            // Mock data
            const mockData = getMockDashboardData();
            updateDashboard(mockData);
        }
    }
    
    // Function to update dashboard with data
    function updateDashboard(data) {
        // Update stats
        document.getElementById('total-users').textContent = data.totalUsers;
        document.getElementById('total-events').textContent = data.totalEvents;
        document.getElementById('total-registrations').textContent = data.totalRegistrations;
        document.getElementById('total-revenue').textContent = '₹' + data.totalRevenue.toLocaleString();
        
        // Create users chart
        createUsersChart(data.usersByRole);
        
        // Create events chart
        createEventsChart(data.eventsByStatus);
        
        // Populate recent events table
        populateRecentEvents(data.recentEvents);
        
        // Populate recent registrations table
        populateRecentRegistrations(data.recentRegistrations);
    }
    
    // Function to create users chart
    function createUsersChart(usersByRole) {
        const ctx = document.getElementById('users-chart').getContext('2d');
        
        const labels = usersByRole.map(item => item.role.charAt(0).toUpperCase() + item.role.slice(1));
        const data = usersByRole.map(item => item.count);
        
        new Chart(ctx, {
            type: 'pie',
            data: {
                labels: labels,
                datasets: [{
                    data: data,
                    backgroundColor: [
                        '#4e73df',
                        '#1cc88a',
                        '#36b9cc'
                    ],
                    hoverBackgroundColor: [
                        '#2e59d9',
                        '#17a673',
                        '#2c9faf'
                    ],
                    hoverBorderColor: 'rgba(234, 236, 244, 1)',
                }]
            },
            options: {
                maintainAspectRatio: false,
                tooltips: {
                    backgroundColor: 'rgb(255,255,255)',
                    bodyFontColor: '#858796',
                    borderColor: '#dddfeb',
                    borderWidth: 1,
                    xPadding: 15,
                    yPadding: 15,
                    displayColors: false,
                    caretPadding: 10,
                },
                legend: {
                    display: true,
                    position: 'bottom'
                },
                cutoutPercentage: 0,
            },
        });
    }
    
    // Function to create events chart
    function createEventsChart(eventsByStatus) {
        const ctx = document.getElementById('events-chart').getContext('2d');
        
        const labels = eventsByStatus.map(item => item.status.charAt(0).toUpperCase() + item.status.slice(1));
        const data = eventsByStatus.map(item => item.count);
        
        new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: labels,
                datasets: [{
                    data: data,
                    backgroundColor: [
                        '#1cc88a',
                        '#4e73df',
                        '#f6c23e',
                        '#e74a3b'
                    ],
                    hoverBackgroundColor: [
                        '#17a673',
                        '#2e59d9',
                        '#dda20a',
                        '#be2617'
                    ],
                    hoverBorderColor: 'rgba(234, 236, 244, 1)',
                }]
            },
            options: {
                maintainAspectRatio: false,
                tooltips: {
                    backgroundColor: 'rgb(255,255,255)',
                    bodyFontColor: '#858796',
                    borderColor: '#dddfeb',
                    borderWidth: 1,
                    xPadding: 15,
                    yPadding: 15,
                    displayColors: false,
                    caretPadding: 10,
                },
                legend: {
                    display: true,
                    position: 'bottom'
                },
                cutoutPercentage: 60,
            },
        });
    }
    
    // Function to populate recent events table
    function populateRecentEvents(events) {
        const tableBody = document.getElementById('recent-events-table');
        tableBody.innerHTML = '';
        
        if (events.length === 0) {
            tableBody.innerHTML = '<tr><td colspan="6" class="text-center">No events found</td></tr>';
            return;
        }
        
        events.forEach(event => {
            const row = document.createElement('tr');
            
            // Format date
            const startDate = new Date(event.start_date);
            const formattedDate = startDate.toLocaleDateString('en-IN', { 
                day: '2-digit', 
                month: 'short', 
                year: 'numeric' 
            });
            
            // Create status badge
            let statusBadgeClass = '';
            switch(event.status) {
                case 'published':
                    statusBadgeClass = 'bg-success';
                    break;
                case 'draft':
                    statusBadgeClass = 'bg-secondary';
                    break;
                case 'cancelled':
                    statusBadgeClass = 'bg-danger';
                    break;
                case 'completed':
                    statusBadgeClass = 'bg-info';
                    break;
                default:
                    statusBadgeClass = 'bg-primary';
            }
            
            row.innerHTML = `
                <td>${event.title}</td>
                <td>${event.organizer_name || 'Admin'}</td>
                <td>${formattedDate}</td>
                <td><span class="badge ${statusBadgeClass}">${event.status}</span></td>
                <td>${event.registration_count || 0}/${event.capacity}</td>
                <td>
                    <a href="event-details.html?id=${event.event_id}" class="btn btn-sm btn-info"><i class="fas fa-eye"></i></a>
                    <a href="edit-event.html?id=${event.event_id}" class="btn btn-sm btn-primary"><i class="fas fa-edit"></i></a>
                    <button class="btn btn-sm btn-danger delete-event" data-id="${event.event_id}"><i class="fas fa-trash"></i></button>
                </td>
            `;
            
            tableBody.appendChild(row);
        });
        
        // Add event listeners for delete buttons
        document.querySelectorAll('.delete-event').forEach(button => {
            button.addEventListener('click', function() {
                const eventId = this.getAttribute('data-id');
                if (confirm('Are you sure you want to delete this event?')) {
                    deleteEvent(eventId);
                }
            });
        });
    }
    
    // Function to populate recent registrations table
    function populateRecentRegistrations(registrations) {
        const tableBody = document.getElementById('recent-registrations-table');
        tableBody.innerHTML = '';
        
        if (registrations.length === 0) {
            tableBody.innerHTML = '<tr><td colspan="6" class="text-center">No registrations found</td></tr>';
            return;
        }
        
        registrations.forEach(registration => {
            const row = document.createElement('tr');
            
            // Format date
            const regDate = new Date(registration.registration_date);
            const formattedDate = regDate.toLocaleDateString('en-IN', { 
                day: '2-digit', 
                month: 'short', 
                year: 'numeric' 
            });
            
            // Create status badge
            let statusBadgeClass = registration.status === 'confirmed' ? 'bg-success' : 'bg-warning';
            
            row.innerHTML = `
                <td>${registration.first_name} ${registration.last_name}</td>
                <td>${registration.event_title}</td>
                <td>${formattedDate}</td>
                <td><code>${registration.ticket_code}</code></td>
                <td><span class="badge ${statusBadgeClass}">${registration.status}</span></td>
                <td>
                    <a href="registration-details.html?id=${registration.registration_id}" class="btn btn-sm btn-info"><i class="fas fa-eye"></i></a>
                    <button class="btn btn-sm btn-danger cancel-registration" data-id="${registration.registration_id}"><i class="fas fa-times"></i></button>
                </td>
            `;
            
            tableBody.appendChild(row);
        });
        
        // Add event listeners for cancel buttons
        document.querySelectorAll('.cancel-registration').forEach(button => {
            button.addEventListener('click', function() {
                const registrationId = this.getAttribute('data-id');
                if (confirm('Are you sure you want to cancel this registration?')) {
                    cancelRegistration(registrationId);
                }
            });
        });
    }
    
    // Function to delete event
    function deleteEvent(eventId) {
        // In a real application, this would be an API call to the backend
        console.log('Deleting event:', eventId);
        // Refresh dashboard data after deletion
        fetchDashboardData();
    }
    
    // Function to cancel registration
    function cancelRegistration(registrationId) {
        // In a real application, this would be an API call to the backend
        console.log('Cancelling registration:', registrationId);
        // Refresh dashboard data after cancellation
        fetchDashboardData();
    }
    
    // Function to get mock dashboard data
    function getMockDashboardData() {
        return {
            totalUsers: 156,
            totalEvents: 42,
            totalRegistrations: 328,
            totalRevenue: 245000,
            usersByRole: [
                { role: 'admin', count: 3 },
                { role: 'organizer', count: 25 },
                { role: 'attendee', count: 128 }
            ],
            eventsByStatus: [
                { status: 'published', count: 28 },
                { status: 'draft', count: 7 },
                { status: 'cancelled', count: 2 },
                { status: 'completed', count: 5 }
            ],
            recentEvents: [
                {
                    event_id: 1,
                    title: 'Tech Conference 2023',
                    organizer_name: 'TechOrg',
                    start_date: '2023-12-15T09:00:00',
                    status: 'published',
                    registration_count: 45,
                    capacity: 100
                },
                {
                    event_id: 2,
                    title: 'Music Festival',
                    organizer_name: 'MusicEvents',
                    start_date: '2023-11-20T18:00:00',
                    status: 'published',
                    registration_count: 78,
                    capacity: 200
                },
                {
                    event_id: 3,
                    title: 'Business Workshop',
                    organizer_name: 'BizNetwork',
                    start_date: '2023-10-05T10:00:00',
                    status: 'completed',
                    registration_count: 25,
                    capacity: 30
                },
                {
                    event_id: 4,
                    title: 'Charity Gala',
                    organizer_name: 'HelpingHands',
                    start_date: '2023-12-25T19:00:00',
                    status: 'draft',
                    registration_count: 0,
                    capacity: 150
                },
                {
                    event_id: 5,
                    title: 'Art Exhibition',
                    organizer_name: 'ArtistCollective',
                    start_date: '2023-11-10T11:00:00',
                    status: 'cancelled',
                    registration_count: 12,
                    capacity: 50
                }
            ],
            recentRegistrations: [
                {
                    registration_id: 1,
                    first_name: 'Rahul',
                    last_name: 'Sharma',
                    event_title: 'Tech Conference 2023',
                    registration_date: '2023-10-01T14:30:00',
                    ticket_code: 'TECH-2023-001',
                    status: 'confirmed'
                },
                {
                    registration_id: 2,
                    first_name: 'Priya',
                    last_name: 'Patel',
                    event_title: 'Music Festival',
                    registration_date: '2023-10-02T10:15:00',
                    ticket_code: 'MUSIC-2023-045',
                    status: 'confirmed'
                },
                {
                    registration_id: 3,
                    first_name: 'Amit',
                    last_name: 'Singh',
                    event_title: 'Business Workshop',
                    registration_date: '2023-09-28T09:45:00',
                    ticket_code: 'BIZ-2023-012',
                    status: 'confirmed'
                },
                {
                    registration_id: 4,
                    first_name: 'Neha',
                    last_name: 'Gupta',
                    event_title: 'Tech Conference 2023',
                    registration_date: '2023-10-03T16:20:00',
                    ticket_code: 'TECH-2023-052',
                    status: 'pending'
                },
                {
                    registration_id: 5,
                    first_name: 'Vikram',
                    last_name: 'Desai',
                    event_title: 'Music Festival',
                    registration_date: '2023-10-01T11:30:00',
                    ticket_code: 'MUSIC-2023-078',
                    status: 'confirmed'
                }
            ]
        };
    }
});