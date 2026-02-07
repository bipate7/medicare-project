import express from 'express';
import * as analyticsController from '../controllers/analyticsController.js';
import { requireAuth } from '../lib/auth.js';

export const analyticsRouter = express.Router();

analyticsRouter.use(requireAuth);

analyticsRouter.get('/summary', analyticsController.getSummary);
