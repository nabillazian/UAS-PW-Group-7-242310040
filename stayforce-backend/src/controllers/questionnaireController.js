const db = require("../config/db");

exports.getAll = async (req, res) => {
  try {
    const [data] = await db.query(
      "SELECT * FROM questionnaires ORDER BY created_at DESC",
    );
    res.json({ success: true, data });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

exports.create = async (req, res) => {
  try {
    const { question_text, category, input_type, is_active } = req.body;
    const [result] = await db.query(
      "INSERT INTO questionnaires (question_text, category, input_type, is_active) VALUES (?, ?, ?, ?)",
      [
        question_text,
        category,
        input_type,
        is_active !== undefined ? is_active : true,
      ],
    );
    res.json({
      success: true,
      message: "Pertanyaan ditambahkan",
      question_id: result.insertId,
    });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

exports.update = async (req, res) => {
  try {
    const { id } = req.params;
    const { question_text, category, input_type, is_active } = req.body;
    const [check] = await db.query(
      "SELECT * FROM questionnaires WHERE question_id = ?",
      [id],
    );
    if (check.length === 0) {
      return res.status(404).json({ message: "Pertanyaan tidak ditemukan" });
    }
    await db.query(
      `UPDATE questionnaires SET question_text = ?, category = ?, input_type = ?, is_active = ? WHERE question_id = ?`,
      [question_text, category, input_type, is_active, id],
    );
    res.json({ success: true, message: "Pertanyaan berhasil diperbarui" });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

exports.delete = async (req, res) => {
  try {
    const { id } = req.params;
    await db.query("DELETE FROM questionnaires WHERE question_id = ?", [id]);
    res.json({ success: true, message: "Pertanyaan dihapus" });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};
