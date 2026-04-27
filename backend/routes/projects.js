import express from 'express';
import pool from '../db.js';
import { verifyToken, requireRole } from '../middleware/auth.js';

const router = express.Router();

router.get('/', verifyToken, async (req, res) => {
    try {
        let query = 'SELECT p.*, c.company_name FROM PROJECTS p JOIN CLIENTS c ON p.client_id = c.id';
        let params = [];
        
        if (req.user.role === 'CLIENT') {
            query += ' WHERE p.client_id = ?';
            params.push(req.user.client_id);
        }

        const [projects] = await pool.query(query, params);
        res.json(projects);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

router.post('/', verifyToken, requireRole(['ADMIN', 'CLIENT']), async (req, res) => {
    const { title, description } = req.body;
    let client_id = req.body.client_id;
    if (req.user.role === 'CLIENT') client_id = req.user.client_id;
    
    try {
        await pool.query('INSERT INTO PROJECTS (client_id, title, description) VALUES (?, ?, ?)', [client_id, title, description]);
        res.status(201).json({ message: "Project created" });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

export default router;
