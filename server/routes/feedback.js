const express = require('express');
const router = express.Router();
const db = require('../server');
const { authenticateToken } = require('../middleware/auth');

// Submit feedback for an event
router.post('/', authenticateToken, (req, res) => {
    const { eventId, rating, comments } = req.body;
    const userId = req.user.id;
    
    // Check if user attended the event
    db.query('SELECT * FROM registrations WHERE event_id = ? AND user_id = ?', [eventId, userId], (err, registrations) => {
        if (err) {
            console.error('Database error:', err);
            return res.status(500).json({ success: false, message: 'Database error' });
        }
        
        if (registrations.length === 0) {
            return res.status(400).json({ success: false, message: 'You must be registered for the event to submit feedback' });
        }
        
        // Check if user has already submitted feedback
        db.query('SELECT * FROM feedback WHERE event_id = ? AND user_id = ?', [eventId, userId], (err, feedback) => {
            if (err) {
                console.error('Database error:', err);
                return res.status(500).json({ success: false, message: 'Database error' });
            }
            
            if (feedback.length > 0) {
                return res.status(400).json({ success: false, message: 'You have already submitted feedback for this event' });
            }
            
            // Create feedback
            const query = `
                INSERT INTO feedback (
                    event_id, user_id, rating, comments, feedback_date
                ) VALUES (?, ?, ?, ?, NOW())
            `;
            
            db.query(
                query, 
                [eventId, userId, rating, comments],
                (err, result) => {
                    if (err) {
                        console.error('Error submitting feedback:', err);
                        return res.status(500).json({ success: false, message: 'Error submitting feedback' });
                    }
                    
                    res.status(201).json({
                        success: true,
                        message: 'Feedback submitted successfully',
                        feedbackId: result.insertId
                    });
                }
            );
        });
    });
});

// Get feedback for an event
router.get('/event/:eventId', (req, res) => {
    const eventId = req.params.eventId;
    
    const query = `
        SELECT f.*, u.first_name, u.last_name 
        FROM feedback f
        JOIN users u ON f.user_id = u.user_id
        WHERE f.event_id = ?
        ORDER BY f.feedback_date DESC
    `;
    
    db.query(query, [eventId], (err, results) => {
        if (err) {
            console.error('Database error:', err);
            return res.status(500).json({ success: false, message: 'Database error' });
        }
        
        res.json({
            success: true,
            feedback: results
        });
    });
});

// Get average rating for an event
router.get('/rating/:eventId', (req, res) => {
    const eventId = req.params.eventId;
    
    const query = `
        SELECT AVG(rating) as average_rating, COUNT(*) as total_feedback 
        FROM feedback 
        WHERE event_id = ?
    `;
    
    db.query(query, [eventId], (err, results) => {
        if (err) {
            console.error('Database error:', err);
            return res.status(500).json({ success: false, message: 'Database error' });
        }
        
        res.json({
            success: true,
            averageRating: results[0].average_rating || 0,
            totalFeedback: results[0].total_feedback || 0
        });
    });
});

module.exports = router;