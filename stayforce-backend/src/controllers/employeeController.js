const db = require("../config/db");
const bcrypt = require("bcryptjs");

exports.getAll = async (req, res) => {
  try {
    const [employees] = await db.query(
      "SELECT employee_id, username, role, name, position, division, nik, profile_picture FROM employees",
    );
    res.json({ success: true, data: employees });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

exports.create = async (req, res) => {
  try {
    const { nik, name, division, position } = req.body;
    if (!nik || !name) {
      return res.status(400).json({ message: "NIK dan Nama wajib diisi" });
    }

    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash("pass123", saltRounds);

    const [result] = await db.query(
      `INSERT INTO employees 
        (nik, name, division, position, username, password, role) 
        VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        nik,
        name,
        division || null,
        position || null,
        nik,
        hashedPassword,
        "employee",
      ],
    );
    res.json({
      success: true,
      message: "Karyawan ditambahkan",
      employee_id: result.insertId,
    });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

exports.update = async (req, res) => {
  try {
    const { id } = req.params;
    const { nik, name, division, position } = req.body;
    if (!nik || !name) {
      return res.status(400).json({ message: "NIK dan Nama wajib diisi" });
    }
    const [check] = await db.query(
      "SELECT * FROM employees WHERE employee_id = ?",
      [id],
    );
    if (check.length === 0) {
      return res.status(404).json({ message: "Karyawan tidak ditemukan" });
    }
    await db.query(
      `UPDATE employees SET nik = ?, name = ?, division = ?, position = ? WHERE employee_id = ?`,
      [nik, name, division || null, position || null, id],
    );
    res.json({ success: true, message: "Karyawan berhasil diperbarui" });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

exports.delete = async (req, res) => {
  try {
    const { id } = req.params;
    const [check] = await db.query(
      "SELECT * FROM employees WHERE employee_id = ?",
      [id],
    );
    if (check.length === 0) {
      return res.status(404).json({ message: "Karyawan tidak ditemukan" });
    }
    await db.query("DELETE FROM employees WHERE employee_id = ?", [id]);
    res.json({ success: true, message: "Karyawan dihapus" });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

exports.updateName = async (req, res) => {
  try {
    const { id } = req.params;
    const { name } = req.body;
    if (!name) {
      return res.status(400).json({ message: "Nama wajib diisi" });
    }
    const [check] = await db.query(
      "SELECT * FROM employees WHERE employee_id = ?",
      [id],
    );
    if (check.length === 0) {
      return res.status(404).json({ message: "User tidak ditemukan" });
    }
    await db.query("UPDATE employees SET name = ? WHERE employee_id = ?", [
      name,
      id,
    ]);
    const [updated] = await db.query(
      "SELECT employee_id, username, role, name, position, division, profile_picture FROM employees WHERE employee_id = ?",
      [id],
    );
    res.json({
      success: true,
      message: "Nama berhasil diperbarui",
      user: updated[0],
    });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// GET DETAIL KARYAWAN + RIWAYAT + JAWABAN TAMBAHAN
exports.getEmployeeDetail = async (req, res) => {
  try {
    const { id } = req.params;

    const [emp] = await db.query(
      "SELECT * FROM employees WHERE employee_id = ?",
      [id],
    );
    if (emp.length === 0) {
      return res.status(404).json({ message: "Karyawan tidak ditemukan" });
    }

    const [history] = await db.query(
      `SELECT 
        s.survey_id,
        s.survey_date,
        s.over_time,
        s.remaining_leave,
        s.satisfaction_score,
        r.churn_probability,
        r.risk_level,
        r.recommendation,
        (
          SELECT JSON_ARRAYAGG(
            JSON_OBJECT(
              'question_id', q.question_id,
              'question_text', q.question_text,
              'answer', sa.answer
            )
          )
          FROM survey_answers sa
          JOIN questionnaires q ON sa.question_id = q.question_id
          WHERE sa.survey_id = s.survey_id
        ) as additional_answers
      FROM surveys s
      JOIN survey_result r ON s.survey_id = r.survey_id
      WHERE s.employee_id = ?
      ORDER BY s.survey_date DESC, s.survey_id DESC`,
      [id],
    );

    res.json({
      success: true,
      data: history,
      employee: {
        name: emp[0].name,
        division: emp[0].division,
        position: emp[0].position,
      },
    });
  } catch (error) {
    console.error("Detail error:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};
