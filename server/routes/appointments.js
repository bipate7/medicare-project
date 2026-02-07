import express from 'express';
import * as appointmentController from '../controllers/appointmentController.js';
import { requireAuth } from '../lib/auth.js';

export const appointmentsRouter = express.Router();

appointmentsRouter.use(requireAuth);

appointmentsRouter.get('/', appointmentController.getAppointments);
appointmentsRouter.post('/', appointmentController.createAppointment);
appointmentsRouter.patch('/:id', appointmentController.updateAppointment);
appointmentsRouter.delete('/:id', appointmentController.deleteAppointment);
