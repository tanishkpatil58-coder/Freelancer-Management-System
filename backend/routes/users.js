import express from 'express';
import pool from '../db.js';
import { verifyToken, requireRole } from '../middleware/auth.js';
import bcrypt from 'bcryptjs';

const router = express.Router();

router.get('/', verifyToken, requireRole(['ADMIN']), async (req, res) => {
    try {
        const [users] = await pool.query(`
            SELECT u.id, u.name, u.email, u.role, u.created_at, 
                   f.id as freelancer_id, c.id as client_id, c.company_name
            FROM USERS u
            LEFT JOIN FREELANCERS f ON u.id = f.user_id
            LEFT JOIN CLIENTS c ON u.id = c.user_id
        `);
        res.json(users);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

router.get('/:id', verifyToken, async (req, res) => {
    try {
        const [users] = await pool.query('SELECT id, name, email, role, created_at FROM USERS WHERE id = ?', [req.params.id]);
        if (users.length === 0) return res.status(404).json({ message: 'User not found' });

        const user = users[0];

        // Get role-specific details
        if (user.role === 'FREELANCER') {
            const [fDetails] = await pool.query('SELECT profession, hourly_rate FROM FREELANCERS WHERE user_id = ?', [user.id]);
            user.profession = fDetails[0]?.profession || null;
            user.hourly_rate = fDetails[0]?.hourly_rate || null;
        } else if (user.role === 'CLIENT') {
            const [cDetails] = await pool.query('SELECT company_name, industry FROM CLIENTS WHERE user_id = ?', [user.id]);
            user.company_name = cDetails[0]?.company_name || null;
            user.industry = cDetails[0]?.industry || null;
        }

        res.json(user);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

router.put('/:id', verifyToken, async (req, res) => {
    if (req.user.role !== 'ADMIN' && req.user.id !== parseInt(req.params.id)) {
        return res.status(403).json({ message: "Forbidden" });
    }
    const { name, email, password } = req.body;
    try {
        let query = 'UPDATE USERS SET name = ?, email = ? WHERE id = ?';
        let params = [name, email, req.params.id];
        
        if (password) {
            const salt = await bcrypt.genSalt(10);
            const hashedPassword = await bcrypt.hash(password, salt);
            query = 'UPDATE USERS SET name = ?, email = ?, password = ? WHERE id = ?';
            params = [name, email, hashedPassword, req.params.id];
        }

        await pool.query(query, params);
        res.json({ message: "User updated" });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

router.delete('/:id', verifyToken, requireRole(['ADMIN']), async (req, res) => {
    try {
        await pool.query('DELETE FROM USERS WHERE id = ?', [req.params.id]);
        res.json({ message: "User deleted" });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

export default router;
