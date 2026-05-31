const db = require('../config/database');

module.exports = {
  async findAvailable() {
    const { rows } = await db.query(
      "SELECT * FROM rfid_stickers WHERE status = 'available' ORDER BY serial_number LIMIT 1"
    );
    return rows[0];
  },

  async assign(serialNumber, applicationId) {
    const { rows } = await db.query(
      `UPDATE rfid_stickers
       SET status = 'assigned', application_id = $1, assigned_at = NOW()
       WHERE serial_number = $2 RETURNING *`,
      [applicationId, serialNumber]
    );
    return rows[0];
  },

  async activate(serialNumber) {
    const { rows } = await db.query(
      `UPDATE rfid_stickers
       SET status = 'active', activated_at = NOW()
       WHERE serial_number = $1 RETURNING *`,
      [serialNumber]
    );
    return rows[0];
  },

  async findAll() {
    const { rows } = await db.query('SELECT * FROM rfid_stickers ORDER BY serial_number');
    return rows;
  },

  async countByStatus() {
    const { rows } = await db.query(
      'SELECT status, COUNT(*)::int AS count FROM rfid_stickers GROUP BY status'
    );
    return rows;
  },

  async create(serialNumber) {
    const { rows } = await db.query(
      `INSERT INTO rfid_stickers (serial_number, status)
       VALUES ($1, 'available') RETURNING *`,
      [serialNumber]
    );
    return rows[0];
  },
};
