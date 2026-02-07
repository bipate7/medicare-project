import { getDb } from '../config/database.js';
import { nanoid } from 'nanoid';
import { toCamelCase } from '../lib/utils.js';

export class Appointment {
    static async create({ userId, patientId, title, date, notes }) {
        const db = await getDb();
        const id = nanoid();
        await db.run(
            `INSERT INTO appointments (id, user_id, patient_id, title, date, notes) 
       VALUES (?, ?, ?, ?, ?, ?)`,
            [id, userId, patientId, title, date, notes]
        );
        return this.findById(id, userId);
    }

    static async findAll(userId, status = null) {
        const db = await getDb();
        let query = `
      SELECT a.*, p.name as patient_name 
      FROM appointments a
      JOIN patients p ON a.patient_id = p.id
      WHERE a.user_id = ?
    `;
        const params = [userId];

        if (status) {
            query += ' AND a.status = ?';
            params.push(status);
        }

        query += ' ORDER BY a.date ASC';
        return toCamelCase(db.all(query, params));
    }

    static async findById(id, userId) {
        const db = await getDb();
        return toCamelCase(db.get(
            `SELECT a.*, p.name as patient_name 
       FROM appointments a
       JOIN patients p ON a.patient_id = p.id
       WHERE a.id = ? AND a.user_id = ?`,
            [id, userId]
        ));
    }

    static async update(id, userId, updates) {
        const db = await getDb();
        const fields = [];
        const values = [];
        const allowed = ['title', 'date', 'status', 'notes'];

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
            `UPDATE appointments SET ${fields.join(', ')}, updated_at = ? WHERE id = ? AND user_id = ?`,
            values
        );

        return this.findById(id, userId);
    }

    static async delete(id, userId) {
        const db = await getDb();
        const result = await db.run('DELETE FROM appointments WHERE id = ? AND user_id = ?', [id, userId]);
        return result.changes > 0;
    }
}
