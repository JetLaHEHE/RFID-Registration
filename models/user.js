const db = require('../config/database');

module.exports = {
  async create({ name, email, phone, passwordHash, role = 'applicant' }) {
    const { rows } = await db.query(
      `INSERT INTO users (name, email, phone, password_hash, role)
       VALUES ($1, $2, $3, $4, $5) RETURNING id, name, email, phone, role, created_at`,
      [name, email, phone, passwordHash, role]
    );
    return rows[0];
  },

  async findByEmail(email) {
    const { rows } = await db.query('SELECT * FROM users WHERE email = $1', [email]);
    return rows[0];
  },

  async findById(id) {
    const { rows } = await db.query('SELECT id, name, email, phone, role, created_at FROM users WHERE id = $1', [id]);
    return rows[0];
  },

  async findAll() {
    const { rows } = await db.query('SELECT id, name, email, phone, role, created_at FROM users ORDER BY created_at DESC');
    return rows;
  },
};
