document.addEventListener('DOMContentLoaded', function() {
    // Check if user is logged in and is an attendee
    const isLoggedIn = localStorage.getItem('isLoggedIn') === 'true';
    const userRole = localStorage.getItem('userRole');
    
    if (!isLoggedIn) {
        // Redirect to login page if not logged in
        window.location.href = '../pages/login.html';
        return;
    }
    
    // Set attendee name
    const attendeeName = localStorage.getItem('firstName') || 'Attendee';
    document.getElementById('attendee-name').textContent = attendeeName;
    document.getElementById('welcome-name').textContent = attendeeName;
    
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
            
            fetch(`${API_URL}/api/dashboard/attendee`, {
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
        document.getElementById('total-registrations').textContent = data.totalRegistrations;
        document.getElementById('upcoming-events-count').textContent = data.upcomingEvents.length;
        document.getElementById('past-events-count').textContent = data.pastEvents.length;
        
        // Populate upcoming events
        populateUpcomingEvents(data.upcomingEvents);
        
        // Populate recommended events
        populateRecommendedEvents(data.recommendedEvents);
        
        // Populate payment history
        populatePaymentHistory(data.paymentHistory);
    }
    
    // Function to populate upcoming events
    function populateUpcomingEvents(events) {
        const container = document.getElementById('upcoming-events');
        container.innerHTML = '';
        
        if (events.length === 0) {
            container.innerHTML = '<div class="col-12 text-center"><p>You have no upcoming events. <a href="events.html">Browse events</a> to register.</p></div>';
            return;
        }
        
        events.forEach(event => {
            // Format date
            const startDate = new Date(event.start_date);
            const formattedDate = startDate.toLocaleDateString('en-IN', { 
                day: '2-digit', 
                month: 'short', 
                year: 'numeric' 
            });
            
            const eventCard = document.createElement('div');
            eventCard.className = 'col-md-4 mb-4';
            eventCard.innerHTML = `
                <div class="card h-100">
                    <div class="card-header bg-primary text-white">
                        <h5 class="card-title mb-0">${event.title}</h5>
                    </div>
                    <div class="card-body">
                        <p><i class="fas fa-calendar-alt me-2"></i> ${formattedDate}</p>
                        <p><i class="fas fa-map-marker-alt me-2"></i> ${event.location}</p>
                        <p><i class="fas fa-clock me-2"></i> ${event.start_time} - ${event.end_time}</p>
                    </div>
                    <div class="card-footer">
                        <a href="event-details.html?id=${event.event_id}" class="btn btn-primary">View Details</a>
                        <a href="ticket.html?id=${event.registration_id}" class="btn btn-success">View Ticket</a>
                    </div>
                </div>
            `;
            
            container.appendChild(eventCard);
        });
    }
    
    // Function to populate recommended events
    function populateRecommendedEvents(events) {
        const container = document.getElementById('recommended-events');
        container.innerHTML = '';
        
        if (events.length === 0) {
            container.innerHTML = '<div class="col-12 text-center"><p>No recommendations available at this time.</p></div>';
            return;
        }
        
        events.forEach(event => {
            // Format date
            const startDate = new Date(event.start_date);
            const formattedDate = startDate.toLocaleDateString('en-IN', { 
                day: '2-digit', 
                month: 'short', 
                year: 'numeric' 
            });
            
            const eventCard = document.createElement('div');
            eventCard.className = 'col-md-4 mb-4';
            eventCard.innerHTML = `
                <div class="card h-100">
                    <div class="card-header bg-info text-white">
                        <h5 class="card-title mb-0">${event.title}</h5>
                    </div>
                    <div class="card-body">
                        <p><i class="fas fa-calendar-alt me-2"></i> ${formattedDate}</p>
                        <p><i class="fas fa-map-marker-alt me-2"></i> ${event.location}</p>
                        <p><i class="fas fa-rupee-sign me-2"></i> ${event.price}</p>
                    </div>
                    <div class="card-footer">
                        <a href="event-details.html?id=${event.event_id}" class="btn btn-primary">View Details</a>
                        <a href="register-event.html?id=${event.event_id}" class="btn btn-success">Register</a>
                    </div>
                </div>
            `;
            
            container.appendChild(eventCard);
        });
    }
    
    // Function to populate payment history
    function populatePaymentHistory(payments) {
        const tableBody = document.getElementById('payment-history-table');
        tableBody.innerHTML = '';
        
        if (payments.length === 0) {
            tableBody.innerHTML = '<tr><td colspan="5" class="text-center">No payment history found</td></tr>';
            return;
        }
        
        payments.forEach(payment => {
            const row = document.createElement('tr');
            
            // Format date
            const paymentDate = new Date(payment.payment_date);
            const formattedDate = paymentDate.toLocaleDateString('en-IN', { 
                day: '2-digit', 
                month: 'short', 
                year: 'numeric' 
            });
            
            // Create status badge
            let statusBadgeClass = payment.status === 'completed' ? 'bg-success' : 'bg-warning';
            
            row.innerHTML = `
                <td>${payment.event_title}</td>
                <td>${formattedDate}</td>
                <td>₹${payment.amount.toLocaleString()}</td>
                <td><span class="badge ${statusBadgeClass}">${payment.status}</span></td>
                <td>
                    <a href="payment-details.html?id=${payment.payment_id}" class="btn btn-sm btn-info"><i class="fas fa-eye"></i></a>
                    <a href="ticket.html?code=${payment.ticket_code}" class="btn btn-sm btn-success"><i class="fas fa-ticket-alt"></i></a>
                </td>
            `;
            
            tableBody.appendChild(row);
        });
    }
    
    // Function to get mock dashboard data
    function getMockDashboardData() {
        return {
            totalRegistrations: 5,
            upcomingEvents: [
                {
                    event_id: 1,
                    registration_id: 101,
                    title: 'Tech Conference 2023',
                    start_date: '2023-12-15T09:00:00',
                    start_time: '9:00 AM',
                    end_time: '5:00 PM',
                    location: 'Mumbai Convention Center'
                },
                {
                    event_id: 2,
                    registration_id: 102,
                    title: 'Music Festival',
                    start_date: '2023-11-20T18:00:00',
                    start_time: '6:00 PM',
                    end_time: '11:00 PM',
                    location: 'Juhu Beach'
                }
            ],
            pastEvents: [
                {
                    event_id: 3,
                    title: 'Business Workshop',
                    start_date: '2023-10-05T10:00:00',
                    location: 'Taj Hotel',
                    rating: 4,
                    comments: 'Great workshop, learned a lot!'
                },
                {
                    event_id: 5,
                    title: 'Art Exhibition',
                    start_date: '2023-09-10T11:00:00',
                    location: 'National Gallery',
                    rating: 5,
                    comments: 'Amazing exhibition, loved the artwork!'
                },
                {
                    event_id: 6,
                    title: 'Food Festival',
                    start_date: '2023-08-15T12:00:00',
                    location: 'Marine Drive',
                    rating: null,
                    comments: null
                }
            ],
            recommendedEvents: [
                {
                    event_id: 7,
                    title: 'Photography Workshop',
                    start_date: '2023-12-20T10:00:00',
                    location: 'Creative Studios',
                    price: 1500
                },
                {
                    event_id: 8,
                    title: 'Yoga Retreat',
                    start_date: '2023-12-10T07:00:00',
                    location: 'Lonavala',
                    price: 3000
                },
                {
                    event_id: 9,
                    title: 'Startup Networking',
                    start_date: '2023-11-25T18:00:00',
                    location: 'WeWork BKC',
                    price: 500
                }
            ],
            paymentHistory: [
                {
                    payment_id: 1,
                    event_title: 'Tech Conference 2023',
                    payment_date: '2023-10-01T14:30:00',
                    amount: 2000,
                    status: 'completed',
                    ticket_code: 'TECH-2023-001'
                },
                {
                    payment_id: 2,
                    event_title: 'Music Festival',
                    payment_date: '2023-10-02T10:15:00',
                    amount: 1500,
                    status: 'completed',
                    ticket_code: 'MUSIC-2023-045'
                },
                {
                    payment_id: 3,
                    event_title: 'Business Workshop',
                    payment_date: '2023-09-28T09:45:00',
                    amount: 3000,
                    status: 'completed',
                    ticket_code: 'BIZ-2023-012'
                }
            ]
        };
    }
});