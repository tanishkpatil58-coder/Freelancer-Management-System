import express from 'express';
import multer from 'multer';
import { verifyToken, requireRole } from '../middleware/auth.js';

const router = express.Router();
const upload = multer({ dest: 'uploads/' });

router.post('/excel', verifyToken, requireRole(['ADMIN', 'FREELANCER']), upload.single('file'), (req, res) => {
    if (!req.file) return res.status(400).json({ message: "No file uploaded" });
    
    // Process the excel file here using xlsx if needed
    // For this prototype, we'll just acknowledge the upload
    res.json({ message: "File uploaded successfully", file: req.file.filename });
});

export default router;
