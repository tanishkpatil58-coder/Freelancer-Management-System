import express from 'express';
import pool from '../db.js';
import { verifyToken, requireRole } from '../middleware/auth.js';

const router = express.Router();

router.get('/admin', verifyToken, requireRole(['ADMIN']), async (req, res) => {
    try {
        // Pending Payouts
        const [[{ pendingPayouts }]] = await pool.query(`
            SELECT SUM(w.hours * f.hourly_rate) as pendingPayouts 
            FROM WORK_LOGS w 
            JOIN FREELANCERS f ON w.freelancer_id = f.id 
            WHERE w.status = 'APPROVED'
        `);

        // Total Paid
        const [[{ totalPaid }]] = await pool.query("SELECT SUM(amount) as totalPaid FROM PAYMENTS");

        // Hours to Review
        const [[{ hoursToReview }]] = await pool.query("SELECT SUM(hours) as hoursToReview FROM WORK_LOGS WHERE status = 'PENDING'");

        // Active Team (Freelancers with approved/pending logs in last 30 days)
        const [[{ activeTeam }]] = await pool.query(`
            SELECT COUNT(DISTINCT freelancer_id) as activeTeam 
            FROM WORK_LOGS 
            WHERE created_at >= DATE_SUB(NOW(), INTERVAL 30 DAY)
        `);

        // Total Revenue (Sum of all projects/payments? Let's assume it's total paid + some margin or just total paid for now)
        const [[{ totalRevenue }]] = await pool.query("SELECT SUM(amount * 1.2) as totalRevenue FROM PAYMENTS"); // Just a dummy formula for now

        // Recent Activity
        const [recentActivity] = await pool.query(`
            SELECT u.name, w.description as task, w.hours as time, w.status
            FROM WORK_LOGS w
            JOIN FREELANCERS f ON w.freelancer_id = f.id
            JOIN USERS u ON f.user_id = u.id
            ORDER BY w.created_at DESC
            LIMIT 5
        `);

        // Chart Data (Last 6 months of payments)
        const [chartData] = await pool.query(`
            SELECT DATE_FORMAT(date, '%b') as name, SUM(amount) as amount
            FROM PAYMENTS
            GROUP BY DATE_FORMAT(date, '%b'), MONTH(date)
            ORDER BY MONTH(date) ASC
            LIMIT 6
        `);

        res.json({
            stats: {
                pendingPayouts: pendingPayouts || 0,
                totalPaid: totalPaid || 0,
                hoursToReview: hoursToReview || 0,
                activeTeam: activeTeam || 0,
                totalRevenue: totalRevenue || 0
            },
            recentActivity,
            chartData
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

router.get('/freelancer', verifyToken, requireRole(['FREELANCER']), async (req, res) => {
    try {
        const freelancerId = req.user.freelancer_id;

        // Pending Pay (Approved but not paid)
        const [[{ pendingPay }]] = await pool.query(`
            SELECT SUM(hours * f.hourly_rate) as pendingPay 
            FROM WORK_LOGS w 
            JOIN FREELANCERS f ON w.freelancer_id = f.id 
            WHERE w.freelancer_id = ? AND w.status = 'APPROVED'
        `, [freelancerId]);

        // Total Earned (Paid)
        const [[{ totalEarned }]] = await pool.query("SELECT SUM(amount) as totalEarned FROM PAYMENTS WHERE freelancer_id = ?", [freelancerId]);

        // Hours to Review (Pending)
        const [[{ hoursToReview }]] = await pool.query("SELECT SUM(hours) as hoursToReview FROM WORK_LOGS WHERE freelancer_id = ? AND status = 'PENDING'", [freelancerId]);

        // Active Team (Same logic as admin for now, or maybe projects involved?)
        const [[{ activeTeam }]] = await pool.query(`
            SELECT COUNT(DISTINCT freelancer_id) as activeTeam 
            FROM WORK_LOGS 
            WHERE created_at >= DATE_SUB(NOW(), INTERVAL 30 DAY)
        `);

        // Recent Activity
        const [recentActivity] = await pool.query(`
            SELECT description as task, hours as time, status, created_at as name
            FROM WORK_LOGS
            WHERE freelancer_id = ?
            ORDER BY created_at DESC
            LIMIT 5
        `, [freelancerId]);

        res.json({
            stats: {
                pendingPay: pendingPay || 0,
                totalEarned: totalEarned || 0,
                hoursToReview: hoursToReview || 0,
                activeTeam: activeTeam || 0
            },
            recentActivity: recentActivity.map(a => ({
                ...a,
                name: new Date(a.name).toLocaleDateString(),
                color: a.status === 'PAID' ? 'bg-emerald-500' : a.status === 'APPROVED' ? 'bg-blue-500' : 'bg-amber-500'
            }))
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

router.get('/client', verifyToken, requireRole(['CLIENT']), async (req, res) => {
    try {
        const clientId = req.user.client_id;

        // Pending Payouts (Approved work for projects owned by this client)
        const [[{ pendingPayouts }]] = await pool.query(`
            SELECT SUM(w.hours * f.hourly_rate) as pendingPayouts 
            FROM WORK_LOGS w 
            JOIN PROJECTS p ON w.project_id = p.id
            JOIN FREELANCERS f ON w.freelancer_id = f.id
            WHERE p.client_id = ? AND w.status = 'APPROVED'
        `, [clientId]);

        // Total Paid
        const [[{ totalPaid }]] = await pool.query(`
            SELECT SUM(pay.amount) as totalPaid
            FROM PAYMENTS pay
            JOIN FREELANCERS f ON pay.freelancer_id = f.id
            -- This is tricky because PAYMENTS don't link to projects directly in the current schema.
            -- Let's just return 0 or total paid by client if we had a link.
            -- For now, let's assume total paid to anyone working for them.
            WHERE pay.freelancer_id IN (SELECT DISTINCT freelancer_id FROM WORK_LOGS w JOIN PROJECTS p ON w.project_id = p.id WHERE p.client_id = ?)
        `, [clientId]);

        // Hours to Review
        const [[{ hoursToReview }]] = await pool.query(`
            SELECT SUM(hours) as hoursToReview 
            FROM WORK_LOGS w
            JOIN PROJECTS p ON w.project_id = p.id
            WHERE p.client_id = ? AND w.status = 'PENDING'
        `, [clientId]);

        // Active Team
        const [[{ activeTeam }]] = await pool.query(`
            SELECT COUNT(DISTINCT freelancer_id) as activeTeam 
            FROM WORK_LOGS w
            JOIN PROJECTS p ON w.project_id = p.id
            WHERE p.client_id = ? AND w.created_at >= DATE_SUB(NOW(), INTERVAL 30 DAY)
        `, [clientId]);

        // Recent Activity
        const [recentActivity] = await pool.query(`
            SELECT u.name, w.description as task, w.hours as time, w.status
            FROM WORK_LOGS w
            JOIN PROJECTS p ON w.project_id = p.id
            JOIN FREELANCERS f ON w.freelancer_id = f.id
            JOIN USERS u ON f.user_id = u.id
            WHERE p.client_id = ?
            ORDER BY w.created_at DESC
            LIMIT 5
        `, [clientId]);

        res.json({
            stats: {
                pendingPayouts: pendingPayouts || 0,
                totalPaid: totalPaid || 0,
                hoursToReview: hoursToReview || 0,
                activeTeam: activeTeam || 0
            },
            recentActivity: recentActivity.map(a => ({
                ...a,
                color: a.status === 'PAID' ? 'bg-emerald-500' : a.status === 'APPROVED' ? 'bg-blue-500' : 'bg-amber-500'
            }))
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

export default router;
