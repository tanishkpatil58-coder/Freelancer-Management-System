import express from 'express';
import pool from '../db.js';
import { verifyToken, requireRole } from '../middleware/auth.js';

const router = express.Router();

router.get('/', verifyToken, async (req, res) => {
    try {
        let query = 'SELECT p.*, u.name as freelancer_name FROM PAYMENTS p JOIN FREELANCERS f ON p.freelancer_id = f.id JOIN USERS u ON f.user_id = u.id';
        let params = [];

        if (req.user.role === 'FREELANCER') {
            query += ' WHERE p.freelancer_id = ?';
            params.push(req.user.freelancer_id);
        }

        const [payments] = await pool.query(query, params);
        res.json(payments);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

router.post('/', verifyToken, requireRole(['ADMIN']), async (req, res) => {
    const { freelancer_id, amount, date } = req.body;
    try {
        await pool.query('INSERT INTO PAYMENTS (freelancer_id, amount, date) VALUES (?, ?, ?)', [freelancer_id, amount, date]);
        res.status(201).json({ message: "Payment recorded" });
    } catch (err) {
        res.status(500).json({ error: err.message });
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
