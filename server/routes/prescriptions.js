import express from 'express';
import * as prescriptionController from '../controllers/prescriptionController.js';
import { requireAuth } from '../lib/auth.js';

export const prescriptionsRouter = express.Router();

prescriptionsRouter.use(requireAuth);

prescriptionsRouter.get('/', prescriptionController.getPrescriptions);
prescriptionsRouter.post('/', prescriptionController.createPrescription);
prescriptionsRouter.patch('/:id', prescriptionController.updatePrescription);
prescriptionsRouter.delete('/:id', prescriptionController.deletePrescription);
