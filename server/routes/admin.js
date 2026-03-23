import express from 'express';
import { loginAdmin, seedAdmin } from '../controllers/admin.js';

const router = express.Router();

router.post('/login', loginAdmin);
router.post('/seed', seedAdmin); // One time setup for admin

export default router;
