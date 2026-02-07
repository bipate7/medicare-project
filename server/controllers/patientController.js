import { Patient } from '../models/Patient.js';

export const getPatients = async (req, res) => {
    try {
        const search = req.query.search || '';
        const patients = await Patient.findAll(req.user.userId, search);
        res.json(patients);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

export const createPatient = async (req, res) => {
    try {
        const patient = await Patient.create({ ...req.body, userId: req.user.userId });
        res.status(201).json(patient);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

export const updatePatient = async (req, res) => {
    try {
        const patient = await Patient.update(req.params.id, req.user.userId, req.body);
        if (!patient) return res.status(404).json({ error: 'Patient not found' });
        res.json(patient);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

export const deletePatient = async (req, res) => {
    try {
        const success = await Patient.delete(req.params.id, req.user.userId);
        if (!success) return res.status(404).json({ error: 'Patient not found' });
        res.json({ success: true });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};
