const db = require("../config/db");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

exports.login = async (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res
      .status(400)
      .json({ message: "Username dan password wajib diisi" });
  }

  try {
    const [users] = await db.query(
      "SELECT employee_id, username, password, role, name, position, division, profile_picture FROM employees WHERE username = ?",
      [username],
    );

    if (users.length === 0) {
      return res.status(401).json({ message: "User tidak ditemukan" });
    }

    const user = users[0];

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return res.status(401).json({ message: "Password salah" });
    }

    const token = jwt.sign(
      {
        userId: user.employee_id,
        username: user.username,
        role: user.role,
      },
      process.env.JWT_SECRET,
      { expiresIn: "1d" },
    );

    res.json({
      success: true,
      token,
      user: {
        userId: user.employee_id,
        username: user.username,
        role: user.role,
        employeeId: user.employee_id,
        name: user.name || user.username,
        position: user.position || "",
        division: user.division || "",
        profile_picture: user.profile_picture || null,
      },
    });
  } catch (error) {
    console.error("Login error:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};
