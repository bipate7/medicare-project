import { Appointment } from '../models/Appointment.js';

export const getAppointments = async (req, res) => {
    try {
        const status = req.query.status;
        const appointments = await Appointment.findAll(req.user.userId, status);
        res.json(appointments);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

export const createAppointment = async (req, res) => {
    try {
        const appointment = await Appointment.create({ ...req.body, userId: req.user.userId });
        res.status(201).json(appointment);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

export const updateAppointment = async (req, res) => {
    try {
        const appointment = await Appointment.update(req.params.id, req.user.userId, req.body);
        if (!appointment) return res.status(404).json({ error: 'Appointment not found' });
        res.json(appointment);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

export const deleteAppointment = async (req, res) => {
    try {
        const success = await Appointment.delete(req.params.id, req.user.userId);
        if (!success) return res.status(404).json({ error: 'Appointment not found' });
        res.json({ success: true });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};
