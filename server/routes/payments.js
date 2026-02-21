const express = require('express');
const router = express.Router();
const db = require('../server');
const { authenticateToken } = require('../middleware/auth');

// Process payment for registration
router.post('/process', authenticateToken, (req, res) => {
    const { registrationId, paymentMethod, amount } = req.body;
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
        
        // Check if registration belongs to the user
        if (registration.user_id !== userId) {
            return res.status(403).json({ success: false, message: 'Access denied' });
        }
        
        // Check if payment has already been made
        db.query('SELECT * FROM payments WHERE registration_id = ?', [registrationId], (err, payments) => {
            if (err) {
                console.error('Database error:', err);
                return res.status(500).json({ success: false, message: 'Database error' });
            }
            
            if (payments.length > 0) {
                return res.status(400).json({ success: false, message: 'Payment has already been processed for this registration' });
            }
            
            // Generate payment reference
            const paymentReference = generatePaymentReference();
            
            // Create payment record
            const query = `
                INSERT INTO payments (
                    registration_id, user_id, amount, payment_date, 
                    payment_method, payment_reference, status
                ) VALUES (?, ?, ?, NOW(), ?, ?, 'completed')
            `;
            
            db.query(
                query, 
                [registrationId, userId, amount, paymentMethod, paymentReference],
                (err, result) => {
                    if (err) {
                        console.error('Error processing payment:', err);
                        return res.status(500).json({ success: false, message: 'Error processing payment' });
                    }
                    
                    // Update registration status to paid
                    db.query(
                        'UPDATE registrations SET payment_status = "paid" WHERE registration_id = ?', 
                        [registrationId],
                        (err, result) => {
                            if (err) {
                                console.error('Error updating registration:', err);
                                return res.status(500).json({ success: false, message: 'Error updating registration' });
                            }
                            
                            res.status(201).json({
                                success: true,
                                message: 'Payment processed successfully',
                                paymentId: result.insertId,
                                paymentReference
                            });
                        }
                    );
                }
            );
        });
    });
});

// Get payment history for a user
router.get('/history', authenticateToken, (req, res) => {
    const userId = req.user.id;
    
    const query = `
        SELECT p.*, r.ticket_code, e.title as event_title, e.start_date 
        FROM payments p
        JOIN registrations r ON p.registration_id = r.registration_id
        JOIN events e ON r.event_id = e.event_id
        WHERE p.user_id = ?
        ORDER BY p.payment_date DESC
    `;
    
    db.query(query, [userId], (err, results) => {
        if (err) {
            console.error('Database error:', err);
            return res.status(500).json({ success: false, message: 'Database error' });
        }
        
        res.json({
            success: true,
            payments: results
        });
    });
});

// Get payment details
router.get('/:id', authenticateToken, (req, res) => {
    const paymentId = req.params.id;
    const userId = req.user.id;
    
    const query = `
        SELECT p.*, r.ticket_code, r.ticket_quantity, r.ticket_type,
        e.title as event_title, e.start_date, e.location, e.image_url 
        FROM payments p
        JOIN registrations r ON p.registration_id = r.registration_id
        JOIN events e ON r.event_id = e.event_id
        WHERE p.payment_id = ? AND p.user_id = ?
    `;
    
    db.query(query, [paymentId, userId], (err, results) => {
        if (err) {
            console.error('Database error:', err);
            return res.status(500).json({ success: false, message: 'Database error' });
        }
        
        if (results.length === 0) {
            return res.status(404).json({ success: false, message: 'Payment not found' });
        }
        
        res.json({
            success: true,
            payment: results[0]
        });
    });
});

// Helper function to generate payment reference
function generatePaymentReference() {
    const prefix = 'PAY';
    const timestamp = Date.now().toString().slice(-8);
    const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
    return `${prefix}-${timestamp}-${random}`;
}

module.exports = router;