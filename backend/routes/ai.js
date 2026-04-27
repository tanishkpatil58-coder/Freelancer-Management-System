import express from 'express';
import Groq from 'groq-sdk';
import { verifyToken } from '../middleware/auth.js';

const router = express.Router();

router.post('/analyze', verifyToken, async (req, res) => {
    try {
        const apiKey = process.env.GROQ_API_KEY;
        if (!apiKey || apiKey === 'your_groq_api_key_here') {
            return res.status(500).json({
                insights: [{ icon: '🔑', text: 'GROQ_API_KEY is not set in your .env file. Please add a valid key from console.groq.com.' }]
            });
        }

        const groq = new Groq({ apiKey });

        const { totalPaid, pendingPayouts, hoursToReview, activeTeam, currency } = req.body;

        const prompt = `You are a concise financial advisor for a freelance management platform called Freelanco. Based on the following data, provide a brief, actionable financial analysis in 3-4 bullet points. Be specific and practical. Keep it under 150 words total.

Data:
- Total Paid (Lifetime): ${currency}${totalPaid}
- Pending Payouts: ${currency}${pendingPayouts}
- Hours Pending Review: ${hoursToReview}
- Active Team Members: ${activeTeam}

Provide the analysis as a JSON array of objects with "icon" (emoji) and "text" fields. Example format:
[{"icon": "📊", "text": "Your analysis point here."}]

Return ONLY the JSON array, no other text.`;

        const chatCompletion = await groq.chat.completions.create({
            messages: [
                { role: 'system', content: 'You are a financial analysis AI. You ONLY respond with valid JSON arrays. No markdown, no code blocks, just the raw JSON array.' },
                { role: 'user', content: prompt }
            ],
            model: 'llama-3.3-70b-versatile',
            temperature: 0.7,
            max_tokens: 500,
        });

        const content = chatCompletion.choices[0]?.message?.content || '[]';
        
        // Parse the JSON response, stripping any markdown code blocks if present
        let cleaned = content.trim();
        if (cleaned.startsWith('```')) {
            cleaned = cleaned.replace(/^```(?:json)?\n?/, '').replace(/\n?```$/, '');
        }
        
        const insights = JSON.parse(cleaned);
        res.json({ insights });
    } catch (error) {
        console.error('Groq API Error:', error.message);
        console.error('Full error:', error);
        res.status(500).json({ 
            message: 'Failed to generate analysis',
            insights: [
                { icon: '⚠️', text: `Error: ${error.message}` }
            ]
        });
    }
});

export default router;
