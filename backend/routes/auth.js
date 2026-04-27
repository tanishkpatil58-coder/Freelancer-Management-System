import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import pool from '../db.js';

const router = express.Router();

router.post('/register', async (req, res) => {
    const { name, email, password, role } = req.body;
    try {
        const [existing] = await pool.query('SELECT * FROM USERS WHERE email = ?', [email]);
        if (existing.length > 0) return res.status(400).json({ message: "User already exists" });

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        const [result] = await pool.query(
            'INSERT INTO USERS (name, email, password, role) VALUES (?, ?, ?, ?)',
            [name, email, hashedPassword, role]
        );
        
        const userId = result.insertId;
        
        if (role === 'FREELANCER') {
            await pool.query('INSERT INTO FREELANCERS (user_id) VALUES (?)', [userId]);
        } else if (role === 'CLIENT') {
            await pool.query('INSERT INTO CLIENTS (user_id) VALUES (?)', [userId]);
        }

        res.status(201).json({ message: "User created successfully" });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

router.post('/login', async (req, res) => {
    const { email, password } = req.body;
    try {
        const [users] = await pool.query('SELECT * FROM USERS WHERE email = ?', [email]);
        if (users.length === 0) return res.status(404).json({ message: "User not found" });

        const user = users[0];
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) return res.status(400).json({ message: "Invalid credentials" });

        const payload = { id: user.id, role: user.role, name: user.name };
        
        let extraInfo = {};
        if (user.role === 'FREELANCER') {
            const [f] = await pool.query('SELECT id FROM FREELANCERS WHERE user_id = ?', [user.id]);
            if (f.length > 0) extraInfo.freelancer_id = f[0].id;
        } else if (user.role === 'CLIENT') {
            const [c] = await pool.query('SELECT id FROM CLIENTS WHERE user_id = ?', [user.id]);
            if (c.length > 0) extraInfo.client_id = c[0].id;
        }

        const token = jwt.sign({ ...payload, ...extraInfo }, process.env.JWT_SECRET, { expiresIn: '1d' });

        res.json({ token, user: { id: user.id, name: user.name, email: user.email, role: user.role, ...extraInfo } });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

export default router;
