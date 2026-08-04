const db = require("../config/db");
const bcrypt = require("bcryptjs");
const upload = require("../config/multer");

exports.updateProfile = async (req, res) => {
  try {
    const { id } = req.params;
    const { currentPassword, newUsername, newPassword } = req.body;

    const [users] = await db.query(
      "SELECT * FROM employees WHERE employee_id = ?",
      [id],
    );
    if (users.length === 0) {
      return res.status(404).json({ message: "User tidak ditemukan" });
    }
    const user = users[0];

    const isMatch = await bcrypt.compare(currentPassword, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: "Password lama salah" });
    }

    let updateFields = [];
    let values = [];

    if (newUsername) {
      const [exist] = await db.query(
        "SELECT * FROM employees WHERE username = ? AND employee_id != ?",
        [newUsername, id],
      );
      if (exist.length > 0) {
        return res.status(400).json({ message: "Username sudah digunakan" });
      }
      updateFields.push("username = ?");
      values.push(newUsername);
    }

    if (newPassword) {
      const saltRounds = 10;
      const hashedPassword = await bcrypt.hash(newPassword, saltRounds);
      updateFields.push("password = ?");
      values.push(hashedPassword);
    }

    if (updateFields.length === 0) {
      return res.status(400).json({ message: "Tidak ada data yang diubah" });
    }

    values.push(id);
    await db.query(
      `UPDATE employees SET ${updateFields.join(", ")} WHERE employee_id = ?`,
      values,
    );

    const [updatedUser] = await db.query(
      "SELECT employee_id, username, role, name, position, division, profile_picture FROM employees WHERE employee_id = ?",
      [id],
    );

    res.json({
      success: true,
      message: "Profil berhasil diperbarui",
      user: updatedUser[0],
    });
  } catch (error) {
    console.error("Update profile error:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

exports.uploadProfilePicture = async (req, res) => {
  try {
    const { id } = req.params;

    const [check] = await db.query(
      "SELECT * FROM employees WHERE employee_id = ?",
      [id],
    );
    if (check.length === 0) {
      return res.status(404).json({ message: "Karyawan tidak ditemukan" });
    }

    if (!req.file) {
      return res.status(400).json({ message: "Tidak ada file yang diupload" });
    }

    const filePath = `/uploads/profile/${req.file.filename}`;
    await db.query(
      "UPDATE employees SET profile_picture = ? WHERE employee_id = ?",
      [filePath, id],
    );

    res.json({
      success: true,
      message: "Foto profil berhasil diupload",
      profile_picture: filePath,
    });
  } catch (error) {
    console.error("Upload error:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

exports.uploadSingle = upload.single("profile_picture");
