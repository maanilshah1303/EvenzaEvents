const express = require('express');
const router = express.Router();
const db = require('../server');
const { authenticateToken } = require('../middleware/auth');

// Get event performance metrics
router.get('/events/:eventId', authenticateToken, (req, res) => {
    const eventId = req.params.eventId;
    const userId = req.user.id;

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

        if (event.organizer_id !== userId && req.user.role !== 'admin') {
            return res.status(403).json({ success: false, message: 'Access denied' });
        }

        // Get registration metrics
        const registrationQuery = `
            SELECT 
                COUNT(*) as total_registrations,
                SUM(ticket_quantity) as total_tickets,
                COUNT(CASE WHEN status = 'confirmed' THEN 1 END) as confirmed_registrations,
                COUNT(CASE WHEN status = 'cancelled' THEN 1 END) as cancelled_registrations,
                COUNT(CASE WHEN payment_status = 'paid' THEN 1 END) as paid_registrations
            FROM registrations
            WHERE event_id = ?
        `;

        // Get revenue metrics
        const revenueQuery = `
            SELECT 
                SUM(p.amount) as total_revenue,
                COUNT(DISTINCT p.user_id) as unique_paying_users
            FROM payments p
            JOIN registrations r ON p.registration_id = r.registration_id
            WHERE r.event_id = ? AND p.status = 'completed'
        `;

        // Get registration trend
        const trendQuery = `
            SELECT 
                DATE(registration_date) as date,
                COUNT(*) as registrations,
                SUM(ticket_quantity) as tickets
            FROM registrations
            WHERE event_id = ?
            GROUP BY DATE(registration_date)
            ORDER BY date ASC
        `;

        Promise.all([
            new Promise((resolve, reject) => {
                db.query(registrationQuery, [eventId], (err, results) => {
                    if (err) reject(err);
                    else resolve(results[0]);
                });
            }),
            new Promise((resolve, reject) => {
                db.query(revenueQuery, [eventId], (err, results) => {
                    if (err) reject(err);
                    else resolve(results[0]);
                });
            }),
            new Promise((resolve, reject) => {
                db.query(trendQuery, [eventId], (err, results) => {
                    if (err) reject(err);
                    else resolve(results);
                });
            })
        ])
        .then(([registrationMetrics, revenueMetrics, trends]) => {
            res.json({
                success: true,
                metrics: {
                    registration: registrationMetrics,
                    revenue: revenueMetrics,
                    trends: trends
                }
            });
        })
        .catch(error => {
            console.error('Error fetching analytics:', error);
            res.status(500).json({ success: false, message: 'Error fetching analytics' });
        });
    });
});

// Get organizer dashboard analytics
router.get('/dashboard', authenticateToken, (req, res) => {
    const userId = req.user.id;

    // Get overall event metrics
    const eventQuery = `
        SELECT 
            COUNT(*) as total_events,
            COUNT(CASE WHEN status = 'published' THEN 1 END) as published_events,
            COUNT(CASE WHEN status = 'draft' THEN 1 END) as draft_events,
            COUNT(CASE WHEN status = 'cancelled' THEN 1 END) as cancelled_events,
            COUNT(CASE WHEN start_date > NOW() THEN 1 END) as upcoming_events,
            COUNT(CASE WHEN start_date <= NOW() AND end_date >= NOW() THEN 1 END) as ongoing_events,
            COUNT(CASE WHEN end_date < NOW() THEN 1 END) as past_events
        FROM events
        WHERE organizer_id = ?
    `;

    // Get overall registration metrics
    const registrationQuery = `
        SELECT 
            COUNT(*) as total_registrations,
            SUM(r.ticket_quantity) as total_tickets,
            COUNT(DISTINCT r.user_id) as unique_attendees
        FROM registrations r
        JOIN events e ON r.event_id = e.event_id
        WHERE e.organizer_id = ?
    `;

    // Get revenue metrics
    const revenueQuery = `
        SELECT 
            SUM(p.amount) as total_revenue,
            AVG(p.amount) as average_transaction,
            COUNT(DISTINCT p.payment_id) as total_transactions
        FROM payments p
        JOIN registrations r ON p.registration_id = r.registration_id
        JOIN events e ON r.event_id = e.event_id
        WHERE e.organizer_id = ? AND p.status = 'completed'
    `;

    // Get monthly revenue trend
    const trendQuery = `
        SELECT 
            DATE_FORMAT(p.payment_date, '%Y-%m') as month,
            SUM(p.amount) as revenue,
            COUNT(DISTINCT p.payment_id) as transactions
        FROM payments p
        JOIN registrations r ON p.registration_id = r.registration_id
        JOIN events e ON r.event_id = e.event_id
        WHERE e.organizer_id = ? AND p.status = 'completed'
        GROUP BY month
        ORDER BY month ASC
    `;

    Promise.all([
        new Promise((resolve, reject) => {
            db.query(eventQuery, [userId], (err, results) => {
                if (err) reject(err);
                else resolve(results[0]);
            });
        }),
        new Promise((resolve, reject) => {
            db.query(registrationQuery, [userId], (err, results) => {
                if (err) reject(err);
                else resolve(results[0]);
            });
        }),
        new Promise((resolve, reject) => {
            db.query(revenueQuery, [userId], (err, results) => {
                if (err) reject(err);
                else resolve(results[0]);
            });
        }),
        new Promise((resolve, reject) => {
            db.query(trendQuery, [userId], (err, results) => {
                if (err) reject(err);
                else resolve(results);
            });
        })
    ])
    .then(([eventMetrics, registrationMetrics, revenueMetrics, trends]) => {
        res.json({
            success: true,
            metrics: {
                events: eventMetrics,
                registration: registrationMetrics,
                revenue: revenueMetrics,
                trends: trends
            }
        });
    })
    .catch(error => {
        console.error('Error fetching dashboard analytics:', error);
        res.status(500).json({ success: false, message: 'Error fetching dashboard analytics' });
    });
});

// Get user demographics
router.get('/demographics/:eventId', authenticateToken, (req, res) => {
    const eventId = req.params.eventId;
    const userId = req.user.id;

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

        if (event.organizer_id !== userId && req.user.role !== 'admin') {
            return res.status(403).json({ success: false, message: 'Access denied' });
        }

        // Get user demographics
        const query = `
            SELECT 
                u.country,
                COUNT(*) as attendee_count,
                AVG(TIMESTAMPDIFF(YEAR, u.date_of_birth, CURDATE())) as average_age
            FROM registrations r
            JOIN users u ON r.user_id = u.user_id
            WHERE r.event_id = ?
            GROUP BY u.country
            ORDER BY attendee_count DESC
        `;

        db.query(query, [eventId], (err, results) => {
            if (err) {
                console.error('Error fetching demographics:', err);
                return res.status(500).json({ success: false, message: 'Error fetching demographics' });
            }

            res.json({
                success: true,
                demographics: results
            });
        });
    });
});

module.exports = router;