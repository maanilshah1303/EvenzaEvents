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

    // Initialize Flatpickr for date/time inputs
    const dateConfig = {
        enableTime: true,
        dateFormat: "Y-m-d H:i",
        minDate: "today",
        time_24hr: true
    };
    flatpickr("#start-date", dateConfig);
    flatpickr("#end-date", dateConfig);

    // Handle form submission
    const form = document.getElementById('create-event-form');
    form.addEventListener('submit', handleSubmit);

    // Handle draft saving
    document.getElementById('save-draft').addEventListener('click', saveDraft);

    // Handle ticket type management
    document.getElementById('add-ticket').addEventListener('click', addTicketType);
    document.addEventListener('click', function(e) {
        if (e.target.classList.contains('remove-ticket')) {
            removeTicketType(e.target);
        }
    });

    // Handle live preview
    const previewableInputs = form.querySelectorAll('input, textarea, select');
    previewableInputs.forEach(input => {
        input.addEventListener('input', updatePreview);
    });

    // Form submission handler
    function handleSubmit(e) {
        e.preventDefault();

        if (!form.checkValidity()) {
            e.stopPropagation();
            form.classList.add('was-validated');
            return;
        }

        const eventData = collectFormData();
        createEvent(eventData);
    }

    // Collect form data
    function collectFormData() {
        const ticketTypes = [];
        document.querySelectorAll('.ticket-type').forEach(ticket => {
            const inputs = ticket.querySelectorAll('input');
            ticketTypes.push({
                name: inputs[0].value,
                price: parseFloat(inputs[1].value),
                quantity: parseInt(inputs[2].value)
            });
        });

        return {
            title: document.getElementById('event-title').value,
            category: document.getElementById('event-category').value,
            type: document.getElementById('event-type').value,
            startDate: document.getElementById('start-date').value,
            endDate: document.getElementById('end-date').value,
            venueName: document.getElementById('venue-name').value,
            address: document.getElementById('venue-address').value,
            city: document.getElementById('city').value,
            state: document.getElementById('state').value,
            description: document.getElementById('event-description').value,
            tickets: ticketTypes,
            organizerId: localStorage.getItem('userId'),
            status: 'published'
        };
    }

    // Create event
    function createEvent(eventData) {
        // In a real application, this would be an API call
        console.log('Creating event:', eventData);

        // Mock API call
        setTimeout(() => {
            alert('Event created successfully!');
            window.location.href = 'organizer-events.html';
        }, 1000);
    }

    // Save as draft
    function saveDraft() {
        const eventData = collectFormData();
        eventData.status = 'draft';

        // In a real application, this would be an API call
        console.log('Saving draft:', eventData);

        // Mock API call
        setTimeout(() => {
            alert('Draft saved successfully!');
            window.location.href = 'organizer-events.html';
        }, 1000);
    }

    // Add ticket type
    function addTicketType() {
        const ticketTypes = document.getElementById('ticket-types');
        const newTicket = document.createElement('div');
        newTicket.className = 'ticket-type mb-3 border p-3 rounded';
        newTicket.innerHTML = `
            <div class="row">
                <div class="col-md-4">
                    <label class="form-label">Ticket Name*</label>
                    <input type="text" class="form-control" required>
                </div>
                <div class="col-md-3">
                    <label class="form-label">Price (₹)*</label>
                    <input type="number" class="form-control" required>
                </div>
                <div class="col-md-3">
                    <label class="form-label">Quantity*</label>
                    <input type="number" class="form-control" required>
                </div>
                <div class="col-md-2 d-flex align-items-end">
                    <button type="button" class="btn btn-danger remove-ticket w-100">Remove</button>
                </div>
            </div>
        `;
        ticketTypes.appendChild(newTicket);
        updatePreview();
    }

    // Remove ticket type
    function removeTicketType(button) {
        const ticketType = button.closest('.ticket-type');
        ticketType.remove();
        updatePreview();
    }

    // Update preview
    function updatePreview() {
        const preview = document.getElementById('event-preview');
        const eventData = collectFormData();

        const startDate = new Date(eventData.startDate);
        const endDate = new Date(eventData.endDate);

        preview.innerHTML = `
            <div class="event-preview-card">
                <h4>${eventData.title || 'Event Title'}</h4>
                <div class="mb-3">
                    <span class="badge bg-primary">${eventData.category || 'Category'}</span>
                    <span class="badge bg-secondary">${eventData.type || 'Type'}</span>
                </div>
                <p class="mb-2">
                    <i class="fas fa-calendar"></i> ${startDate.toLocaleString()} - ${endDate.toLocaleString()}
                </p>
                <p class="mb-2">
                    <i class="fas fa-map-marker-alt"></i> ${eventData.venueName || 'Venue'}, ${eventData.city || 'City'}
                </p>
                <p class="mb-3">${eventData.description || 'Event description'}</p>
                <div class="tickets-preview">
                    <h5>Tickets</h5>
                    ${eventData.tickets.map(ticket => `
                        <div class="ticket-preview-item">
                            <span>${ticket.name}</span>
                            <span>₹${ticket.price}</span>
                        </div>
                    `).join('')}
                </div>
            </div>
        `;
    }

    // Handle logout
    document.getElementById('logout-btn').addEventListener('click', function(e) {
        e.preventDefault();
        localStorage.clear();
        window.location.href = '../pages/login.html';
    });
});