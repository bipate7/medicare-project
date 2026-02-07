import { getDb } from '../config/database.js';
import { nanoid } from 'nanoid';
import { toCamelCase } from '../lib/utils.js';

export class Patient {
    static async create({ userId, name, email, phone, dob, gender, address, history }) {
        const db = await getDb();
        const id = nanoid();
        await db.run(
            `INSERT INTO patients (id, user_id, name, email, phone, dob, gender, address, history) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [id, userId, name, email, phone, dob, gender, address, history]
        );
        return this.findById(id, userId);
    }

    static async findAll(userId, search = '') {
        const db = await getDb();
        const query = `
      SELECT * FROM patients 
      WHERE user_id = ? 
      AND (name LIKE ? OR email LIKE ? OR phone LIKE ?)
      ORDER BY created_at DESC
    `;
        const searchParam = `%${search}%`;
        return toCamelCase(db.all(query, [userId, searchParam, searchParam, searchParam]));
    }

    static async findById(id, userId) {
        const db = await getDb();
        return toCamelCase(db.get('SELECT * FROM patients WHERE id = ? AND user_id = ?', [id, userId]));
    }

    static async update(id, userId, updates) {
        const db = await getDb();
        const fields = [];
        const values = [];

        // Allowed fields
        const allowed = ['name', 'email', 'phone', 'dob', 'gender', 'address', 'history'];

        for (const key of Object.keys(updates)) {
            if (allowed.includes(key)) {
                fields.push(`${key} = ?`);
                values.push(updates[key]);
            }
        }

        if (fields.length === 0) return null;

        values.push(new Date().toISOString()); // updated_at
        values.push(id);
        values.push(userId);

        await db.run(
            `UPDATE patients SET ${fields.join(', ')}, updated_at = ? WHERE id = ? AND user_id = ?`,
            values
        );

        return this.findById(id, userId);
    }

    static async delete(id, userId) {
        const db = await getDb();
        const result = await db.run('DELETE FROM patients WHERE id = ? AND user_id = ?', [id, userId]);
        return result.changes > 0;
    }

    static async count(userId) {
        const db = await getDb();
        const result = await db.get('SELECT COUNT(*) as count FROM patients WHERE user_id = ?', [userId]);
        return result.count;
    }
}
