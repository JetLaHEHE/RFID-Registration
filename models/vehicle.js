const db = require('../config/database');

module.exports = {
  async create({ userId, plateNo, make, model, year, color }) {
    const { rows } = await db.query(
      `INSERT INTO vehicles (user_id, plate_no, make, model, year, color)
       VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
      [userId, plateNo, make, model, year, color]
    );
    return rows[0];
  },

  async findById(id) {
    const { rows } = await db.query('SELECT * FROM vehicles WHERE id = $1', [id]);
    return rows[0];
  },
};
