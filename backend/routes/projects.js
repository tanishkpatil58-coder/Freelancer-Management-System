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
    const { name, description, client_id } = req.body;
    let targetClientId = client_id;
    if (req.user.role === 'CLIENT') targetClientId = req.user.client_id;
    
    if (!name || !targetClientId) {
        return res.status(400).json({ error: "Name and Client ID are required" });
    }

    try {
        await pool.query('INSERT INTO PROJECTS (client_id, name, description) VALUES (?, ?, ?)', [targetClientId, name, description]);
        res.status(201).json({ message: "Project created" });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

router.delete('/:id', verifyToken, requireRole(['ADMIN']), async (req, res) => {
    try {
        await pool.query('DELETE FROM PROJECTS WHERE id = ?', [req.params.id]);
        res.json({ message: "Project deleted" });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

export default router;
