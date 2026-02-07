import { getDb } from '../config/database.js';

export const getSummary = async (req, res) => {
    try {
        const db = await getDb();
        const userId = req.user.userId;

        const patients = await db.get('SELECT COUNT(*) as count FROM patients WHERE user_id = ?', [userId]);
        const appointments = await db.get('SELECT COUNT(*) as count FROM appointments WHERE user_id = ? AND date >= datetime("now")', [userId]);
        const prescriptions = await db.get('SELECT COUNT(*) as count FROM prescriptions WHERE user_id = ? AND status = "active"', [userId]);
        const invoices = await db.get('SELECT SUM(total) as total FROM invoices WHERE user_id = ? AND status = "pending"', [userId]);

        res.json({
            patients: patients.count,
            upcomingAppointments: appointments.count,
            activePrescriptions: prescriptions.count,
            unpaidInvoices: invoices.total || 0
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};
