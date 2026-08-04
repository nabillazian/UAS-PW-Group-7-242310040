const db = require("../config/db");

exports.getAll = async (req, res) => {
  try {
    const [complaints] = await db.query(
      `SELECT c.complaint_id, c.description, c.is_anonymous, c.created_at, c.status,
              e.name, e.division, e.employee_id
       FROM complaints c
       LEFT JOIN employees e ON c.employee_id = e.employee_id
       ORDER BY c.created_at DESC`,
    );
    res.json({ success: true, data: complaints });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

exports.create = async (req, res) => {
  try {
    const { employee_id, description, is_anonymous } = req.body;
    const [result] = await db.query(
      "INSERT INTO complaints (employee_id, description, is_anonymous) VALUES (?, ?, ?)",
      [employee_id, description, is_anonymous || false],
    );
    res.json({
      success: true,
      message: "Pengaduan terkirim",
      complaint_id: result.insertId,
    });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

exports.updateStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    const validStatus = ["menunggu", "diproses", "selesai"];
    if (!validStatus.includes(status)) {
      return res.status(400).json({ message: "Status tidak valid" });
    }
    const [check] = await db.query(
      "SELECT * FROM complaints WHERE complaint_id = ?",
      [id],
    );
    if (check.length === 0) {
      return res.status(404).json({ message: "Pengaduan tidak ditemukan" });
    }
    await db.query("UPDATE complaints SET status = ? WHERE complaint_id = ?", [
      status,
      id,
    ]);
    res.json({ success: true, message: "Status diperbarui" });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};
