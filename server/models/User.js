import { getDb } from '../config/database.js';
import { nanoid } from 'nanoid';

export class User {
    static async create({ name, email, password }) {
        const db = await getDb();
        const id = nanoid();
        try {
            await db.run(
                'INSERT INTO users (id, name, email, password) VALUES (?, ?, ?, ?)',
                [id, name, email, password]
            );
            return { id, name, email };
        } catch (err) {
            if (err.message.includes('UNIQUE constraint failed')) {
                throw new Error('Email already exists');
            }
            throw err;
        }
    }

    static async findByEmail(email) {
        const db = await getDb();
        return db.get('SELECT * FROM users WHERE email = ?', [email]);
    }

    static async findById(id) {
        const db = await getDb();
        return db.get('SELECT id, name, email, created_at FROM users WHERE id = ?', [id]);
    }
}
