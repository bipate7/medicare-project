import { getDb } from '../config/database.js';
import { nanoid } from 'nanoid';
import { toCamelCase } from '../lib/utils.js';

export class Prescription {
    static async create({ userId, patientId, medication, dosage, frequency, duration, notes }) {
        const db = await getDb();
        const id = nanoid();
        await db.run(
            `INSERT INTO prescriptions (id, user_id, patient_id, medication, dosage, frequency, duration, notes) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
            [id, userId, patientId, medication, dosage, frequency, duration, notes]
        );
        return this.findById(id, userId);
    }

    static async findAll(userId) {
        const db = await getDb();
        return toCamelCase(db.all(
            `SELECT pr.*, p.name as patient_name 
       FROM prescriptions pr
       JOIN patients p ON pr.patient_id = p.id
       WHERE pr.user_id = ?
       ORDER BY pr.created_at DESC`,
            [userId]
        ));
    }

    static async findById(id, userId) {
        const db = await getDb();
        return toCamelCase(db.get(
            `SELECT pr.*, p.name as patient_name 
       FROM prescriptions pr
       JOIN patients p ON pr.patient_id = p.id
       WHERE pr.id = ? AND pr.user_id = ?`,
            [id, userId]
        ));
    }

    static async update(id, userId, updates) {
        const db = await getDb();
        const fields = [];
        const values = [];
        const allowed = ['medication', 'dosage', 'frequency', 'duration', 'notes', 'status'];

        for (const key of Object.keys(updates)) {
            if (allowed.includes(key)) {
                fields.push(`${key} = ?`);
                values.push(updates[key]);
            }
        }

        if (fields.length === 0) return null;

        values.push(new Date().toISOString());
        values.push(id);
        values.push(userId);

        await db.run(
            `UPDATE prescriptions SET ${fields.join(', ')}, updated_at = ? WHERE id = ? AND user_id = ?`,
            values
        );

        return this.findById(id, userId);
    }

    static async delete(id, userId) {
        const db = await getDb();
        const result = await db.run('DELETE FROM prescriptions WHERE id = ? AND user_id = ?', [id, userId]);
        return result.changes > 0;
    }
}
