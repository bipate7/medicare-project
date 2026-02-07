import { Prescription } from '../models/Prescription.js';

export const getPrescriptions = async (req, res) => {
    try {
        const prescriptions = await Prescription.findAll(req.user.userId);
        res.json(prescriptions);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

export const createPrescription = async (req, res) => {
    try {
        const prescription = await Prescription.create({ ...req.body, userId: req.user.userId });
        res.status(201).json(prescription);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

export const updatePrescription = async (req, res) => {
    try {
        const prescription = await Prescription.update(req.params.id, req.user.userId, req.body);
        if (!prescription) return res.status(404).json({ error: 'Prescription not found' });
        res.json(prescription);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

export const deletePrescription = async (req, res) => {
    try {
        const success = await Prescription.delete(req.params.id, req.user.userId);
        if (!success) return res.status(404).json({ error: 'Prescription not found' });
        res.json({ success: true });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};
