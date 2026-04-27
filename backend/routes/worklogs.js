import express from 'express';
import pool from '../db.js';
import { verifyToken, requireRole } from '../middleware/auth.js';

const router = express.Router();

router.get('/', verifyToken, async (req, res) => {
    try {
        let query = 'SELECT w.*, p.title as project_title, u.name as freelancer_name FROM WORK_LOGS w JOIN PROJECTS p ON w.project_id = p.id JOIN FREELANCERS f ON w.freelancer_id = f.id JOIN USERS u ON f.user_id = u.id';
        let params = [];

        if (req.user.role === 'FREELANCER') {
            query += ' WHERE w.freelancer_id = ?';
            params.push(req.user.freelancer_id);
        } else if (req.user.role === 'CLIENT') {
            query += ' WHERE p.client_id = ?';
            params.push(req.user.client_id);
        }

        const [logs] = await pool.query(query, params);
        res.json(logs);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

router.post('/', verifyToken, requireRole(['FREELANCER', 'ADMIN']), async (req, res) => {
    let { freelancer_id, project_id, date, hours, description } = req.body;
    
    // If freelancer is logging, use their own ID
    if (req.user.role === 'FREELANCER') {
        freelancer_id = req.user.freelancer_id;
    }

    try {
        await pool.query(
            'INSERT INTO WORK_LOGS (freelancer_id, project_id, date, hours, description) VALUES (?, ?, ?, ?, ?)',
            [freelancer_id, project_id, date, hours, description]
        );
        res.status(201).json({ message: "Work log submitted" });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

router.put('/:id/status', verifyToken, requireRole(['ADMIN']), async (req, res) => {
    const { status } = req.body;
    try {
        await pool.query('UPDATE WORK_LOGS SET status = ? WHERE id = ?', [status, req.params.id]);
        res.json({ message: "Work log status updated" });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

export default router;
