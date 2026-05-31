const db = require('../config/database');

module.exports = {
  async create({ userId, vehicleId, referenceNo }) {
    const { rows } = await db.query(
      `INSERT INTO applications (user_id, vehicle_id, reference_no, status)
       VALUES ($1, $2, $3, 'submitted') RETURNING *`,
      [userId, vehicleId, referenceNo]
    );
    return rows[0];
  },

  async findById(id) {
    const { rows } = await db.query(
      `SELECT a.*, u.name AS applicant_name, u.email, u.phone,
              v.plate_no, v.make, v.model, v.year, v.color
       FROM applications a
       JOIN users u ON a.user_id = u.id
       LEFT JOIN vehicles v ON a.vehicle_id = v.id
       WHERE a.id = $1`,
      [id]
    );
    return rows[0];
  },

  async findByReferenceNo(ref) {
    const { rows } = await db.query(
      `SELECT a.*, u.name AS applicant_name, u.email, u.phone
       FROM applications a
       JOIN users u ON a.user_id = u.id
       WHERE a.reference_no = $1`,
      [ref]
    );
    return rows[0];
  },

  async findByUserId(userId) {
    const { rows } = await db.query(
      `SELECT a.*, v.plate_no, v.make, v.model
       FROM applications a
       LEFT JOIN vehicles v ON a.vehicle_id = v.id
       WHERE a.user_id = $1
       ORDER BY a.created_at DESC`,
      [userId]
    );
    return rows;
  },

  async findAll(filters = {}) {
    let sql = `
      SELECT a.*, u.name AS applicant_name, u.email, u.phone
      FROM applications a
      JOIN users u ON a.user_id = u.id
    `;
    const params = [];
    const conditions = [];

    if (filters.status) {
      conditions.push(`a.status = $${params.length + 1}`);
      params.push(filters.status);
    }

    if (conditions.length) {
      sql += ' WHERE ' + conditions.join(' AND ');
    }

    sql += ' ORDER BY a.created_at DESC';

    const { rows } = await db.query(sql, params);
    return rows;
  },

  async updateStatus(id, status, assessorId, notes) {
    const { rows } = await db.query(
      `UPDATE applications
       SET status = $1, assessor_id = $2, assessor_notes = $3, updated_at = NOW()
       WHERE id = $4 RETURNING *`,
      [status, assessorId, notes, id]
    );
    return rows[0];
  },

  async countByStatus() {
    const { rows } = await db.query(
      `SELECT status, COUNT(*)::int AS count
       FROM applications GROUP BY status`
    );
    return rows;
  },
};
