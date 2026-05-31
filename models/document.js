const db = require('../config/database');

module.exports = {
  async create({ applicationId, type, filePath, originalName }) {
    const { rows } = await db.query(
      `INSERT INTO documents (application_id, type, file_path, original_name)
       VALUES ($1, $2, $3, $4) RETURNING *`,
      [applicationId, type, filePath, originalName]
    );
    return rows[0];
  },

  async findByApplicationId(applicationId) {
    const { rows } = await db.query(
      'SELECT * FROM documents WHERE application_id = $1 ORDER BY type',
      [applicationId]
    );
    return rows;
  },
};
