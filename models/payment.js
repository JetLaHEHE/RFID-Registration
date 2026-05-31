const db = require('../config/database');

module.exports = {
  async create({ applicationId, referenceNo, amount, method }) {
    const { rows } = await db.query(
      `INSERT INTO payments (application_id, reference_no, amount, method)
       VALUES ($1, $2, $3, $4) RETURNING *`,
      [applicationId, referenceNo, amount, method]
    );
    return rows[0];
  },

  async findByApplicationId(applicationId) {
    const { rows } = await db.query(
      'SELECT * FROM payments WHERE application_id = $1 ORDER BY created_at DESC',
      [applicationId]
    );
    return rows;
  },

  async verify(id, verifiedBy) {
    const { rows } = await db.query(
      `UPDATE payments SET status = 'verified', verified_by = $1, paid_at = NOW()
       WHERE id = $2 RETURNING *`,
      [verifiedBy, id]
    );
    return rows[0];
  },

  async findPending() {
    const { rows } = await db.query(
      `SELECT p.*, a.reference_no AS app_ref, u.name AS applicant_name
       FROM payments p
       JOIN applications a ON p.application_id = a.id
       JOIN users u ON a.user_id = u.id
       WHERE p.status = 'paid'
       ORDER BY p.created_at ASC`
    );
    return rows;
  },
};
