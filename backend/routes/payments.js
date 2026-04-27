import express from 'express';
import pool from '../db.js';
import { verifyToken, requireRole } from '../middleware/auth.js';

const router = express.Router();

// Get all payments
router.get('/', verifyToken, async (req, res) => {
    try {
        let query = 'SELECT p.*, u.name as freelancer_name FROM PAYMENTS p JOIN FREELANCERS f ON p.freelancer_id = f.id JOIN USERS u ON f.user_id = u.id';
        let params = [];

        if (req.user.role === 'FREELANCER') {
            query += ' WHERE p.freelancer_id = ?';
            params.push(req.user.freelancer_id);
        }

        const [payments] = await pool.query(query + ' ORDER BY p.date DESC', params);
        res.json(payments);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Get pending payments (approved but unpaid work logs)
router.get('/pending', verifyToken, requireRole(['ADMIN']), async (req, res) => {
    try {
        const [pending] = await pool.query(`
            SELECT f.id as freelancer_id, u.name, SUBSTRING(u.name, 1, 1) as initial,
                   COUNT(w.id) as items, SUM(w.hours * f.hourly_rate) as total_amount,
                   GROUP_CONCAT(w.description SEPARATOR ', ') as notes
            FROM WORK_LOGS w
            JOIN FREELANCERS f ON w.freelancer_id = f.id
            JOIN USERS u ON f.user_id = u.id
            WHERE w.status = 'APPROVED'
            GROUP BY f.id, u.name
        `);
        res.json(pending);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Record a payment
router.post('/', verifyToken, requireRole(['ADMIN']), async (req, res) => {
    const { freelancer_id, amount, date, note } = req.body;
    const connection = await pool.getConnection();
    try {
        await connection.beginTransaction();

        // Insert payment
        await connection.query(
            'INSERT INTO PAYMENTS (freelancer_id, amount, date, note, status) VALUES (?, ?, ?, ?, ?)',
            [freelancer_id, amount, date, note, 'COMPLETED']
        );

        // Update all approved work logs for this freelancer to PAID
        await connection.query(
            "UPDATE WORK_LOGS SET status = 'PAID' WHERE freelancer_id = ? AND status = 'APPROVED'",
            [freelancer_id]
        );

        await connection.commit();
        res.status(201).json({ message: "Payment recorded successfully" });
    } catch (err) {
        await connection.rollback();
        res.status(500).json({ error: err.message });
    } finally {
        connection.release();
    }
});

router.put('/:id/status', verifyToken, requireRole(['ADMIN']), async (req, res) => {
    const { status } = req.body;
    try {
        await pool.query('UPDATE PAYMENTS SET status = ? WHERE id = ?', [status, req.params.id]);
        res.json({ message: "Payment status updated" });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

export default router;
