import express from 'express';
import * as patientController from '../controllers/patientController.js';
import { requireAuth } from '../lib/auth.js';

export const patientsRouter = express.Router();

patientsRouter.use(requireAuth);

patientsRouter.get('/', patientController.getPatients);
patientsRouter.post('/', patientController.createPatient);
patientsRouter.patch('/:id', patientController.updatePatient);
patientsRouter.delete('/:id', patientController.deletePatient);
