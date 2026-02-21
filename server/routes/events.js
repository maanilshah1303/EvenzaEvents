const express = require('express');
const router = express.Router();
const db = require('../server');
const { authenticateToken } = require('../middleware/auth');

// Get all events
router.get('/', (req, res) => {
    const query = `
        SELECT e.*, u.first_name, u.last_name 
        FROM events e
        JOIN users u ON e.organizer_id = u.user_id
        WHERE e.status = 'published'
        ORDER BY e.start_date ASC
    `;
    
    db.query(query, (err, results) => {
        if (err) {
            console.error('Database error:', err);
            return res.status(500).json({ success: false, message: 'Database error' });
        }
        
        res.json({
            success: true,
            events: results
        });
    });
});

// Get event by ID
router.get('/:id', (req, res) => {
    const eventId = req.params.id;
    
    const query = `
        SELECT e.*, u.first_name, u.last_name 
        FROM events e
        JOIN users u ON e.organizer_id = u.user_id
        WHERE e.event_id = ?
    `;
    
    db.query(query, [eventId], (err, results) => {
        if (err) {
            console.error('Database error:', err);
            return res.status(500).json({ success: false, message: 'Database error' });
        }
        
        if (results.length === 0) {
            return res.status(404).json({ success: false, message: 'Event not found' });
        }
        
        res.json({
            success: true,
            event: results[0]
        });
    });
});

// Create new event
router.post('/', authenticateToken, (req, res) => {
    // Check if user is an organizer or admin
    if (req.user.role !== 'organizer' && req.user.role !== 'admin') {
        return res.status(403).json({ success: false, message: 'Only organizers and admins can create events' });
    }
    
    const { 
        title, description, start_date, end_date, location, 
        category, capacity, ticket_price, image_url, status 
    } = req.body;
    
    const query = `
        INSERT INTO events (
            title, description, start_date, end_date, location, 
            category, capacity, ticket_price, image_url, status, organizer_id
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;
    
    db.query(
        query, 
        [title, description, start_date, end_date, location, category, capacity, ticket_price, image_url, status || 'draft', req.user.id],
        (err, result) => {
            if (err) {
                console.error('Error creating event:', err);
                return res.status(500).json({ success: false, message: 'Error creating event' });
            }
            
            res.status(201).json({
                success: true,
                message: 'Event created successfully',
                eventId: result.insertId
            });
        }
    );
});

// Update event
router.put('/:id', authenticateToken, (req, res) => {
    const eventId = req.params.id;
    
    // Check if event exists and user is the organizer or admin
    db.query('SELECT * FROM events WHERE event_id = ?', [eventId], (err, results) => {
        if (err) {
            console.error('Database error:', err);
            return res.status(500).json({ success: false, message: 'Database error' });
        }
        
        if (results.length === 0) {
            return res.status(404).json({ success: false, message: 'Event not found' });
        }
        
        const event = results[0];
        
        // Check if user is the organizer or admin
        if (event.organizer_id !== req.user.id && req.user.role !== 'admin') {
            return res.status(403).json({ success: false, message: 'You can only update your own events' });
        }
        
        const { 
            title, description, start_date, end_date, location, 
            category, capacity, ticket_price, image_url, status 
        } = req.body;
        
        const query = `
            UPDATE events SET 
                title = ?, 
                description = ?, 
                start_date = ?, 
                end_date = ?, 
                location = ?, 
                category = ?, 
                capacity = ?, 
                ticket_price = ?, 
                image_url = ?, 
                status = ?,
                updated_at = NOW()
            WHERE event_id = ?
        `;
        
        db.query(
            query, 
            [title, description, start_date, end_date, location, category, capacity, ticket_price, image_url, status, eventId],
            (err, result) => {
                if (err) {
                    console.error('Error updating event:', err);
                    return res.status(500).json({ success: false, message: 'Error updating event' });
                }
                
                res.json({
                    success: true,
                    message: 'Event updated successfully'
                });
            }
        );
    });
});

// Delete event
router.delete('/:id', authenticateToken, (req, res) => {
    const eventId = req.params.id;
    
    // Check if event exists and user is the organizer or admin
    db.query('SELECT * FROM events WHERE event_id = ?', [eventId], (err, results) => {
        if (err) {
            console.error('Database error:', err);
            return res.status(500).json({ success: false, message: 'Database error' });
        }
        
        if (results.length === 0) {
            return res.status(404).json({ success: false, message: 'Event not found' });
        }
        
        const event = results[0];
        
        // Check if user is the organizer or admin
        if (event.organizer_id !== req.user.id && req.user.role !== 'admin') {
            return res.status(403).json({ success: false, message: 'You can only delete your own events' });
        }
        
        // Check if there are registrations for this event
        db.query('SELECT * FROM registrations WHERE event_id = ?', [eventId], (err, registrations) => {
            if (err) {
                console.error('Database error:', err);
                return res.status(500).json({ success: false, message: 'Database error' });
            }
            
            if (registrations.length > 0) {
                // If there are registrations, just mark the event as cancelled
                db.query('UPDATE events SET status = "cancelled", updated_at = NOW() WHERE event_id = ?', [eventId], (err, result) => {
                    if (err) {
                        console.error('Error cancelling event:', err);
                        return res.status(500).json({ success: false, message: 'Error cancelling event' });
                    }
                    
                    res.json({
                        success: true,
                        message: 'Event cancelled successfully'
                    });
                });
            } else {
                // If no registrations, delete the event
                db.query('DELETE FROM events WHERE event_id = ?', [eventId], (err, result) => {
                    if (err) {
                        console.error('Error deleting event:', err);
                        return res.status(500).json({ success: false, message: 'Error deleting event' });
                    }
                    
                    res.json({
                        success: true,
                        message: 'Event deleted successfully'
                    });
                });
            }
        });
    });
});

// Get events by organizer
router.get('/organizer/:organizerId', (req, res) => {
    const organizerId = req.params.organizerId;
    
    const query = `
        SELECT e.*, u.first_name, u.last_name 
        FROM events e
        JOIN users u ON e.organizer_id = u.user_id
        WHERE e.organizer_id = ?
        ORDER BY e.created_at DESC
    `;
    
    db.query(query, [organizerId], (err, results) => {
        if (err) {
            console.error('Database error:', err);
            return res.status(500).json({ success: false, message: 'Database error' });
        }
        
        res.json({
            success: true,
            events: results
        });
    });
});

// Search events
router.get('/search/:query', (req, res) => {
    const searchQuery = `%${req.params.query}%`;
    
    const query = `
        SELECT e.*, u.first_name, u.last_name 
        FROM events e
        JOIN users u ON e.organizer_id = u.user_id
        WHERE e.status = 'published' AND 
        (e.title LIKE ? OR e.description LIKE ? OR e.location LIKE ? OR e.category LIKE ?)
        ORDER BY e.start_date ASC
    `;
    
    db.query(query, [searchQuery, searchQuery, searchQuery, searchQuery], (err, results) => {
        if (err) {
            console.error('Database error:', err);
            return res.status(500).json({ success: false, message: 'Database error' });
        }
        
        res.json({
            success: true,
            events: results
        });
    });
});

module.exports = router;