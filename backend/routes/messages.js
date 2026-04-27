import express from 'express';
import pool from '../db.js';
import { verifyToken } from '../middleware/auth.js';

const router = express.Router();

router.get('/', verifyToken, async (req, res) => {
    try {
        const [messages] = await pool.query(
            'SELECT m.*, s.name as sender_name, r.name as receiver_name FROM MESSAGES m JOIN USERS s ON m.sender_id = s.id JOIN USERS r ON m.receiver_id = r.id WHERE m.sender_id = ? OR m.receiver_id = ? ORDER BY m.timestamp ASC',
            [req.user.id, req.user.id]
        );
        res.json(messages);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

router.post('/', verifyToken, async (req, res) => {
    const { receiver_id, message } = req.body;
    try {
        await pool.query('INSERT INTO MESSAGES (sender_id, receiver_id, message) VALUES (?, ?, ?)', [req.user.id, receiver_id, message]);
        res.status(201).json({ message: "Message sent" });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

export default router;
