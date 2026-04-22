import express from 'express';
import { botSearch } from '../controllers/botController.js';
import { verifyToken } from '../middleware/authMiddleware.js';  // use YOUR existing middleware name

const router = express.Router();

router.post('/search', verifyToken, botSearch);

export default router;