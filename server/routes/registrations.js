const express = require('express');
const router = express.Router();
const db = require('../server');
const { authenticateToken } = require('../middleware/auth');

// Get registrations for an event
router.get('/event/:eventId', authenticateToken, (req, res) => {
    const eventId = req.params.eventId;
    
    // Check if user is the organizer or admin
    db.query('SELECT * FROM events WHERE event_id = ?', [eventId], (err, events) => {
        if (err) {
            console.error('Database error:', err);
            return res.status(500).json({ success: false, message: 'Database error' });
        }
        
        if (events.length === 0) {
            return res.status(404).json({ success: false, message: 'Event not found' });
        }
        
        const event = events[0];
        
        // Only allow organizer or admin to see all registrations
        if (event.organizer_id !== req.user.id && req.user.role !== 'admin') {
            return res.status(403).json({ success: false, message: 'Access denied' });
        }
        
        const query = `
            SELECT r.*, u.first_name, u.last_name, u.email, u.phone 
            FROM registrations r
            JOIN users u ON r.user_id = u.user_id
            WHERE r.event_id = ?
            ORDER BY r.registration_date DESC
        `;
        
        db.query(query, [eventId], (err, results) => {
            if (err) {
                console.error('Database error:', err);
                return res.status(500).json({ success: false, message: 'Database error' });
            }
            
            res.json({
                success: true,
                registrations: results
            });
        });
    });
});

// Get registrations for a user
router.get('/user', authenticateToken, (req, res) => {
    const userId = req.user.id;
    
    const query = `
        SELECT r.*, e.title, e.start_date, e.end_date, e.location, e.image_url 
        FROM registrations r
        JOIN events e ON r.event_id = e.event_id
        WHERE r.user_id = ?
        ORDER BY e.start_date ASC
    `;
    
    db.query(query, [userId], (err, results) => {
        if (err) {
            console.error('Database error:', err);
            return res.status(500).json({ success: false, message: 'Database error' });
        }
        
        res.json({
            success: true,
            registrations: results
        });
    });
});

// Register for an event
router.post('/', authenticateToken, (req, res) => {
    const { eventId, ticketQuantity, ticketType } = req.body;
    const userId = req.user.id;
    
    // Check if event exists and has available capacity
    db.query('SELECT * FROM events WHERE event_id = ?', [eventId], (err, events) => {
        if (err) {
            console.error('Database error:', err);
            return res.status(500).json({ success: false, message: 'Database error' });
        }
        
        if (events.length === 0) {
            return res.status(404).json({ success: false, message: 'Event not found' });
        }
        
        const event = events[0];
        
        // Check if event is published
        if (event.status !== 'published') {
            return res.status(400).json({ success: false, message: 'Event is not available for registration' });
        }
        
        // Check if event date has passed
        if (new Date(event.start_date) < new Date()) {
            return res.status(400).json({ success: false, message: 'Event has already started or ended' });
        }
        
        // Check if there's available capacity
        db.query('SELECT COUNT(*) as registered FROM registrations WHERE event_id = ?', [eventId], (err, result) => {
            if (err) {
                console.error('Database error:', err);
                return res.status(500).json({ success: false, message: 'Database error' });
            }
            
            const registeredCount = result[0].registered;
            const availableCapacity = event.capacity - registeredCount;
            
            if (ticketQuantity > availableCapacity) {
                return res.status(400).json({ 
                    success: false, 
                    message: `Not enough tickets available. Only ${availableCapacity} tickets left.` 
                });
            }
            
            // Check if user is already registered
            db.query('SELECT * FROM registrations WHERE event_id = ? AND user_id = ?', [eventId, userId], (err, registrations) => {
                if (err) {
                    console.error('Database error:', err);
                    return res.status(500).json({ success: false, message: 'Database error' });
                }
                
                if (registrations.length > 0) {
                    return res.status(400).json({ success: false, message: 'You are already registered for this event' });
                }
                
                // Create registration
                const ticketCode = generateTicketCode();
                const totalAmount = event.ticket_price * ticketQuantity;
                
                const query = `
                    INSERT INTO registrations (
                        event_id, user_id, ticket_quantity, ticket_type, 
                        ticket_code, total_amount, registration_date, status
                    ) VALUES (?, ?, ?, ?, ?, ?, NOW(), 'confirmed')
                `;
                
                db.query(
                    query, 
                    [eventId, userId, ticketQuantity, ticketType, ticketCode, totalAmount],
                    (err, result) => {
                        if (err) {
                            console.error('Error creating registration:', err);
                            return res.status(500).json({ success: false, message: 'Error creating registration' });
                        }
                        
                        res.status(201).json({
                            success: true,
                            message: 'Registration successful',
                            registrationId: result.insertId,
                            ticketCode
                        });
                    }
                );
            });
        });
    });
});

// Cancel registration
router.put('/cancel/:id', authenticateToken, (req, res) => {
    const registrationId = req.params.id;
    const userId = req.user.id;
    
    // Check if registration exists and belongs to the user
    db.query('SELECT * FROM registrations WHERE registration_id = ?', [registrationId], (err, registrations) => {
        if (err) {
            console.error('Database error:', err);
            return res.status(500).json({ success: false, message: 'Database error' });
        }
        
        if (registrations.length === 0) {
            return res.status(404).json({ success: false, message: 'Registration not found' });
        }
        
        const registration = registrations[0];
        
        // Check if registration belongs to the user or user is admin
        if (registration.user_id !== userId && req.user.role !== 'admin') {
            return res.status(403).json({ success: false, message: 'Access denied' });
        }
        
        // Check if event has already started
        db.query('SELECT * FROM events WHERE event_id = ?', [registration.event_id], (err, events) => {
            if (err) {
                console.error('Database error:', err);
                return res.status(500).json({ success: false, message: 'Database error' });
            }
            
            const event = events[0];
            
            if (new Date(event.start_date) < new Date()) {
                return res.status(400).json({ success: false, message: 'Cannot cancel registration for an event that has already started' });
            }
            
            // Update registration status
            db.query(
                'UPDATE registrations SET status = "cancelled" WHERE registration_id = ?', 
                [registrationId],
                (err, result) => {
                    if (err) {
                        console.error('Error cancelling registration:', err);
                        return res.status(500).json({ success: false, message: 'Error cancelling registration' });
                    }
                    
                    res.json({
                        success: true,
                        message: 'Registration cancelled successfully'
                    });
                }
            );
        });
    });
});

// Helper function to generate ticket code
function generateTicketCode() {
    const characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let code = '';
    for (let i = 0; i < 8; i++) {
        code += characters.charAt(Math.floor(Math.random() * characters.length));
    }
    return code;
}

module.exports = router;