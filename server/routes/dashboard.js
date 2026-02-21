const express = require('express');
const router = express.Router();
const db = require('../server');
const { authenticateToken } = require('../middleware/auth');

// Get admin dashboard data
router.get('/admin', authenticateToken, (req, res) => {
    // Check if user is admin
    if (req.user.role !== 'admin') {
        return res.status(403).json({ success: false, message: 'Access denied' });
    }
    
    // Get counts for dashboard
    const dashboardData = {};
    
    // Get total users count
    db.query('SELECT COUNT(*) as total FROM users', (err, results) => {
        if (err) {
            console.error('Database error:', err);
            return res.status(500).json({ success: false, message: 'Database error' });
        }
        
        dashboardData.totalUsers = results[0].total;
        
        // Get users by role
        db.query('SELECT role, COUNT(*) as count FROM users GROUP BY role', (err, results) => {
            if (err) {
                console.error('Database error:', err);
                return res.status(500).json({ success: false, message: 'Database error' });
            }
            
            dashboardData.usersByRole = results;
            
            // Get total events count
            db.query('SELECT COUNT(*) as total FROM events', (err, results) => {
                if (err) {
                    console.error('Database error:', err);
                    return res.status(500).json({ success: false, message: 'Database error' });
                }
                
                dashboardData.totalEvents = results[0].total;
                
                // Get events by status
                db.query('SELECT status, COUNT(*) as count FROM events GROUP BY status', (err, results) => {
                    if (err) {
                        console.error('Database error:', err);
                        return res.status(500).json({ success: false, message: 'Database error' });
                    }
                    
                    dashboardData.eventsByStatus = results;
                    
                    // Get total registrations
                    db.query('SELECT COUNT(*) as total FROM registrations', (err, results) => {
                        if (err) {
                            console.error('Database error:', err);
                            return res.status(500).json({ success: false, message: 'Database error' });
                        }
                        
                        dashboardData.totalRegistrations = results[0].total;
                        
                        // Get total revenue
                        db.query('SELECT SUM(amount) as total FROM payments', (err, results) => {
                            if (err) {
                                console.error('Database error:', err);
                                return res.status(500).json({ success: false, message: 'Database error' });
                            }
                            
                            dashboardData.totalRevenue = results[0].total || 0;
                            
                            // Get recent events
                            db.query(
                                'SELECT * FROM events ORDER BY created_at DESC LIMIT 5', 
                                (err, results) => {
                                    if (err) {
                                        console.error('Database error:', err);
                                        return res.status(500).json({ success: false, message: 'Database error' });
                                    }
                                    
                                    dashboardData.recentEvents = results;
                                    
                                    // Get recent registrations
                                    db.query(
                                        `SELECT r.*, u.first_name, u.last_name, e.title as event_title 
                                        FROM registrations r 
                                        JOIN users u ON r.user_id = u.user_id 
                                        JOIN events e ON r.event_id = e.event_id 
                                        ORDER BY r.registration_date DESC LIMIT 5`, 
                                        (err, results) => {
                                            if (err) {
                                                console.error('Database error:', err);
                                                return res.status(500).json({ success: false, message: 'Database error' });
                                            }
                                            
                                            dashboardData.recentRegistrations = results;
                                            
                                            res.json({
                                                success: true,
                                                dashboardData
                                            });
                                        }
                                    );
                                }
                            );
                        });
                    });
                });
            });
        });
    });
});

// Get organizer dashboard data
router.get('/organizer', authenticateToken, (req, res) => {
    // Check if user is organizer
    if (req.user.role !== 'organizer' && req.user.role !== 'admin') {
        return res.status(403).json({ success: false, message: 'Access denied' });
    }
    
    const organizerId = req.user.id;
    const dashboardData = {};
    
    // Get total events by this organizer
    db.query('SELECT COUNT(*) as total FROM events WHERE organizer_id = ?', [organizerId], (err, results) => {
        if (err) {
            console.error('Database error:', err);
            return res.status(500).json({ success: false, message: 'Database error' });
        }
        
        dashboardData.totalEvents = results[0].total;
        
        // Get events by status
        db.query(
            'SELECT status, COUNT(*) as count FROM events WHERE organizer_id = ? GROUP BY status', 
            [organizerId],
            (err, results) => {
                if (err) {
                    console.error('Database error:', err);
                    return res.status(500).json({ success: false, message: 'Database error' });
                }
                
                dashboardData.eventsByStatus = results;
                
                // Get total registrations for organizer's events
                db.query(
                    `SELECT COUNT(*) as total FROM registrations r 
                    JOIN events e ON r.event_id = e.event_id 
                    WHERE e.organizer_id = ?`, 
                    [organizerId],
                    (err, results) => {
                        if (err) {
                            console.error('Database error:', err);
                            return res.status(500).json({ success: false, message: 'Database error' });
                        }
                        
                        dashboardData.totalRegistrations = results[0].total;
                        
                        // Get total revenue from organizer's events
                        db.query(
                            `SELECT SUM(p.amount) as total FROM payments p 
                            JOIN registrations r ON p.registration_id = r.registration_id 
                            JOIN events e ON r.event_id = e.event_id 
                            WHERE e.organizer_id = ?`, 
                            [organizerId],
                            (err, results) => {
                                if (err) {
                                    console.error('Database error:', err);
                                    return res.status(500).json({ success: false, message: 'Database error' });
                                }
                                
                                dashboardData.totalRevenue = results[0].total || 0;
                                
                                // Get upcoming events
                                db.query(
                                    `SELECT * FROM events 
                                    WHERE organizer_id = ? AND start_date > NOW() 
                                    ORDER BY start_date ASC LIMIT 5`, 
                                    [organizerId],
                                    (err, results) => {
                                        if (err) {
                                            console.error('Database error:', err);
                                            return res.status(500).json({ success: false, message: 'Database error' });
                                        }
                                        
                                        dashboardData.upcomingEvents = results;
                                        
                                        // Get recent registrations for organizer's events
                                        db.query(
                                            `SELECT r.*, u.first_name, u.last_name, e.title as event_title 
                                            FROM registrations r 
                                            JOIN users u ON r.user_id = u.user_id 
                                            JOIN events e ON r.event_id = e.event_id 
                                            WHERE e.organizer_id = ? 
                                            ORDER BY r.registration_date DESC LIMIT 5`, 
                                            [organizerId],
                                            (err, results) => {
                                                if (err) {
                                                    console.error('Database error:', err);
                                                    return res.status(500).json({ success: false, message: 'Database error' });
                                                }
                                                
                                                dashboardData.recentRegistrations = results;
                                                
                                                // Get event performance (registrations per event)
                                                db.query(
                                                    `SELECT e.event_id, e.title, COUNT(r.registration_id) as registration_count 
                                                    FROM events e 
                                                    LEFT JOIN registrations r ON e.event_id = r.event_id 
                                                    WHERE e.organizer_id = ? 
                                                    GROUP BY e.event_id 
                                                    ORDER BY registration_count DESC`, 
                                                    [organizerId],
                                                    (err, results) => {
                                                        if (err) {
                                                            console.error('Database error:', err);
                                                            return res.status(500).json({ success: false, message: 'Database error' });
                                                        }
                                                        
                                                        dashboardData.eventPerformance = results;
                                                        
                                                        res.json({
                                                            success: true,
                                                            dashboardData
                                                        });
                                                    }
                                                );
                                            }
                                        );
                                    }
                                );
                            }
                        );
                    }
                );
            }
        );
    });
});

// Get attendee dashboard data
router.get('/attendee', authenticateToken, (req, res) => {
    const userId = req.user.id;
    const dashboardData = {};
    
    // Get total registrations by this user
    db.query('SELECT COUNT(*) as total FROM registrations WHERE user_id = ?', [userId], (err, results) => {
        if (err) {
            console.error('Database error:', err);
            return res.status(500).json({ success: false, message: 'Database error' });
        }
        
        dashboardData.totalRegistrations = results[0].total;
        
        // Get upcoming events for this user
        db.query(
            `SELECT e.* FROM events e 
            JOIN registrations r ON e.event_id = r.event_id 
            WHERE r.user_id = ? AND e.start_date > NOW() 
            ORDER BY e.start_date ASC`, 
            [userId],
            (err, results) => {
                if (err) {
                    console.error('Database error:', err);
                    return res.status(500).json({ success: false, message: 'Database error' });
                }
                
                dashboardData.upcomingEvents = results;
                
                // Get past events for this user
                db.query(
                    `SELECT e.*, f.rating, f.comments FROM events e 
                    JOIN registrations r ON e.event_id = r.event_id 
                    LEFT JOIN feedback f ON e.event_id = f.event_id AND f.user_id = ? 
                    WHERE r.user_id = ? AND e.end_date < NOW() 
                    ORDER BY e.end_date DESC`, 
                    [userId, userId],
                    (err, results) => {
                        if (err) {
                            console.error('Database error:', err);
                            return res.status(500).json({ success: false, message: 'Database error' });
                        }
                        
                        dashboardData.pastEvents = results;
                        
                        // Get payment history
                        db.query(
                            `SELECT p.*, r.ticket_code, e.title as event_title 
                            FROM payments p 
                            JOIN registrations r ON p.registration_id = r.registration_id 
                            JOIN events e ON r.event_id = e.event_id 
                            WHERE p.user_id = ? 
                            ORDER BY p.payment_date DESC`, 
                            [userId],
                            (err, results) => {
                                if (err) {
                                    console.error('Database error:', err);
                                    return res.status(500).json({ success: false, message: 'Database error' });
                                }
                                
                                dashboardData.paymentHistory = results;
                                
                                // Get recommended events based on past registrations
                                db.query(
                                    `SELECT DISTINCT e.* FROM events e 
                                    JOIN registrations r1 ON e.event_id = r1.event_id 
                                    JOIN registrations r2 ON r1.user_id = r2.user_id 
                                    WHERE r2.user_id != ? 
                                    AND e.event_id NOT IN (SELECT event_id FROM registrations WHERE user_id = ?) 
                                    AND e.start_date > NOW() 
                                    AND e.status = 'published' 
                                    LIMIT 5`, 
                                    [userId, userId],
                                    (err, results) => {
                                        if (err) {
                                            console.error('Database error:', err);
                                            return res.status(500).json({ success: false, message: 'Database error' });
                                        }
                                        
                                        dashboardData.recommendedEvents = results;
                                        
                                        res.json({
                                            success: true,
                                            dashboardData
                                        });
                                    }
                                );
                            }
                        );
                    }
                );
            }
        );
    });
});

// Get event statistics
router.get('/event-stats/:eventId', authenticateToken, (req, res) => {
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
        
        // Only allow organizer or admin to see event statistics
        if (event.organizer_id !== req.user.id && req.user.role !== 'admin') {
            return res.status(403).json({ success: false, message: 'Access denied' });
        }
        
        const stats = {};
        
        // Get registration count
        db.query('SELECT COUNT(*) as total FROM registrations WHERE event_id = ?', [eventId], (err, results) => {
            if (err) {
                console.error('Database error:', err);
                return res.status(500).json({ success: false, message: 'Database error' });
            }
            
            stats.registrationCount = results[0].total;
            stats.capacityPercentage = (results[0].total / event.capacity) * 100;
            
            // Get registration trend (by day)
            db.query(
                `SELECT DATE(registration_date) as date, COUNT(*) as count 
                FROM registrations 
                WHERE event_id = ? 
                GROUP BY DATE(registration_date) 
                ORDER BY date`, 
                [eventId],
                (err, results) => {
                    if (err) {
                        console.error('Database error:', err);
                        return res.status(500).json({ success: false, message: 'Database error' });
                    }
                    
                    stats.registrationTrend = results;
                    
                    // Get total revenue
                    db.query(
                        `SELECT SUM(p.amount) as total FROM payments p 
                        JOIN registrations r ON p.registration_id = r.registration_id 
                        WHERE r.event_id = ?`, 
                        [eventId],
                        (err, results) => {
                            if (err) {
                                console.error('Database error:', err);
                                return res.status(500).json({ success: false, message: 'Database error' });
                            }
                            
                            stats.totalRevenue = results[0].total || 0;
                            
                            // Get average rating
                            db.query(
                                `SELECT AVG(rating) as average, COUNT(*) as count 
                                FROM feedback 
                                WHERE event_id = ?`, 
                                [eventId],
                                (err, results) => {
                                    if (err) {
                                        console.error('Database error:', err);
                                        return res.status(500).json({ success: false, message: 'Database error' });
                                    }
                                    
                                    stats.averageRating = results[0].average || 0;
                                    stats.feedbackCount = results[0].count || 0;
                                    
                                    res.json({
                                        success: true,
                                        event,
                                        stats
                                    });
                                }
                            );
                        }
                    );
                }
            );
        });
    });
});

module.exports = router;