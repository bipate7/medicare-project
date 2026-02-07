import express from 'express';
import * as authController from '../controllers/authController.js';
import { requireAuth } from '../lib/auth.js';

export const authRouter = express.Router();

authRouter.post('/register', authController.register);
authRouter.post('/login', authController.login);
authRouter.get('/me', requireAuth, authController.getMe);
