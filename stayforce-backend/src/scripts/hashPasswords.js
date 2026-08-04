require("dotenv").config();
const bcrypt = require("bcryptjs");
const db = require("../config/db");

async function hashAllPasswords() {
  try {
    const [users] = await db.query(
      "SELECT employee_id, password FROM employees",
    );

    for (const user of users) {
      if (
        user.password &&
        (user.password.startsWith("$2a$") || user.password.startsWith("$2b$"))
      ) {
        console.log(`⏭️ User ${user.employee_id} sudah terhash, skip`);
        continue;
      }

      const hashed = await bcrypt.hash(user.password, 10);
      await db.query(
        "UPDATE employees SET password = ? WHERE employee_id = ?",
        [hashed, user.employee_id],
      );
      console.log(`✅ User ${user.employee_id} di-hash`);
    }

    console.log("✅ Semua password berhasil di-hash!");
    process.exit(0);
  } catch (error) {
    console.error("❌ Error:", error);
    process.exit(1);
  }
}

hashAllPasswords();
