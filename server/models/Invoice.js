import { getDb } from '../config/database.js';
import { nanoid } from 'nanoid';
import { toCamelCase } from '../lib/utils.js';

export class Invoice {
    static async create({ userId, patientId, items, status, dueDate }) {
        const db = await getDb();
        const id = nanoid();

        // Calculate total
        const total = items.reduce((sum, item) => sum + (item.quantity * item.unitPrice), 0);

        await db.run(
            `INSERT INTO invoices (id, user_id, patient_id, total, status, due_date) 
       VALUES (?, ?, ?, ?, ?, ?)`,
            [id, userId, patientId, total, status || 'pending', dueDate]
        );

        // Insert items
        const stmt = await db.prepare(
            `INSERT INTO invoice_items (id, invoice_id, description, quantity, unit_price, total)
       VALUES (?, ?, ?, ?, ?, ?)`
        );

        for (const item of items) {
            await stmt.run(
                nanoid(),
                id,
                item.description,
                item.quantity,
                item.unitPrice,
                item.quantity * item.unitPrice
            );
        }
        await stmt.finalize();

        return this.findById(id, userId);
    }

    static async findAll(userId) {
        const db = await getDb();
        return toCamelCase(db.all(
            `SELECT i.*, p.name as patient_name 
       FROM invoices i
       JOIN patients p ON i.patient_id = p.id
       WHERE i.user_id = ?
       ORDER BY i.created_at DESC`,
            [userId]
        ));
    }

    static async findById(id, userId) {
        const db = await getDb();
        const invoice = await db.get(
            `SELECT i.*, p.name as patient_name, p.email as patient_email, p.address as patient_address
       FROM invoices i
       JOIN patients p ON i.patient_id = p.id
       WHERE i.id = ? AND i.user_id = ?`,
            [id, userId]
        );

        if (!invoice) return null;

        const items = await db.all(
            'SELECTDescription, quantity, unit_price, total FROM invoice_items WHERE invoice_id = ?',
            [id]
        );

        return { ...toCamelCase(invoice), items: toCamelCase(items) };
    }

    static async updateStatus(id, userId, status) {
        const db = await getDb();
        await db.run(
            'UPDATE invoices SET status = ?, updated_at = ? WHERE id = ? AND user_id = ?',
            [status, new Date().toISOString(), id, userId]
        );
        return this.findById(id, userId);
    }

    static async delete(id, userId) {
        const db = await getDb();
        const result = await db.run('DELETE FROM invoices WHERE id = ? AND user_id = ?', [id, userId]);
        return result.changes > 0;
    }
}
