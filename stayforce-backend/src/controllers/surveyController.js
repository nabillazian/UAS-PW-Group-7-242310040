const db = require("../config/db");
const predictKNN = require("../services/knnService");

exports.checkStatus = async (req, res) => {
  try {
    const { employee_id } = req.params;
    const [result] = await db.query(
      `SELECT COUNT(*) as count, MAX(survey_date) as last_survey_date 
       FROM surveys 
       WHERE employee_id = ? 
       AND MONTH(survey_date) = MONTH(CURDATE()) 
       AND YEAR(survey_date) = YEAR(CURDATE())`,
      [employee_id],
    );

    const sudahMengisi = result[0].count > 0;
    const lastDate = result[0].last_survey_date;
    let nextDate = null;
    if (lastDate) {
      const d = new Date(lastDate);
      d.setMonth(d.getMonth() + 1);
      nextDate = d.toISOString().split("T")[0];
    }
    if (!lastDate) {
      nextDate = new Date().toISOString().split("T")[0];
    }

    res.json({
      success: true,
      sudahMengisi,
      lastSurveyDate: lastDate || null,
      nextAllowedDate: nextDate,
      message: sudahMengisi
        ? `Anda sudah mengisi kuisioner bulan ini. Anda bisa mengisi lagi pada tanggal ${nextDate}.`
        : "Anda belum mengisi kuisioner bulan ini.",
    });
  } catch (error) {
    console.error("Check survey status error:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

exports.submit = async (req, res) => {
  try {
    const { employee_id, answers } = req.body;

    if (
      !employee_id ||
      !answers ||
      !Array.isArray(answers) ||
      answers.length === 0
    ) {
      return res.status(400).json({ message: "Data tidak lengkap" });
    }

    // Cek sudah mengisi bulan ini
    const [check] = await db.query(
      `SELECT COUNT(*) as count 
       FROM surveys 
       WHERE employee_id = ? 
       AND MONTH(survey_date) = MONTH(CURDATE()) 
       AND YEAR(survey_date) = YEAR(CURDATE())`,
      [employee_id],
    );
    if (check[0].count > 0) {
      return res
        .status(400)
        .json({ message: "Anda sudah mengisi kuisioner bulan ini" });
    }

    // Mapping field_name
    const [fieldQuestions] = await db.query(
      "SELECT question_id, field_name FROM questionnaires WHERE field_name IS NOT NULL",
    );

    let overtime_hours = 0,
      remaining_leave = 0,
      satisfaction_score = 5;
    const optionMap = { "Sangat Setuju": 3, Cukup: 2, "Tidak Setuju": 1 };
    const allFeatures = [];

    for (const ans of answers) {
      let numericValue = null;
      if (ans.input_type === "Input Angka" || ans.input_type === "Skala 1-10") {
        numericValue = parseFloat(ans.answer);
      } else if (ans.input_type === "Pilihan Ganda") {
        numericValue = optionMap[ans.answer] || 0;
      } else continue;

      if (numericValue !== null && !isNaN(numericValue)) {
        const fq = fieldQuestions.find(
          (q) => q.question_id === ans.question_id,
        );
        if (fq) {
          if (fq.field_name === "overtime_hours") overtime_hours = numericValue;
          else if (fq.field_name === "remaining_leave")
            remaining_leave = numericValue;
          else if (fq.field_name === "satisfaction_score")
            satisfaction_score = numericValue;
        }
        allFeatures.push(numericValue);
      }
    }

    if (!overtime_hours || !remaining_leave || !satisfaction_score) {
      return res.status(400).json({
        message: "Mohon isi semua pertanyaan inti (lembur, cuti, kepuasan)",
      });
    }

    // Cek employee
    const [empCheck] = await db.query(
      "SELECT * FROM employees WHERE employee_id = ?",
      [employee_id],
    );
    if (empCheck.length === 0) {
      return res.status(400).json({ message: "Employee ID tidak ditemukan" });
    }

    // Ambil data historis
    const [historicalData] = await db.query(
      `SELECT s.over_time, s.remaining_leave, s.satisfaction_score, r.risk_level 
       FROM surveys s
       JOIN survey_result r ON s.survey_id = r.survey_id
       ORDER BY s.survey_id DESC LIMIT 100`,
    );

    let dataForKNN = historicalData.map((item) => ({
      features: [item.over_time, item.remaining_leave, item.satisfaction_score],
      risk_level: item.risk_level,
    }));

    if (dataForKNN.length < 5) {
      dataForKNN = [
        { features: [5, 10, 8], risk_level: "Rendah" },
        { features: [15, 5, 6], risk_level: "Sedang" },
        { features: [25, 2, 4], risk_level: "Tinggi" },
        { features: [30, 1, 3], risk_level: "Tinggi" },
        { features: [8, 12, 9], risk_level: "Rendah" },
      ];
    }

    const prediction = predictKNN(
      [overtime_hours, remaining_leave, satisfaction_score],
      dataForKNN,
      5,
    );

    const today = new Date().toISOString().split("T")[0];
    const [surveyResult] = await db.query(
      `INSERT INTO surveys 
        (employee_id, survey_date, over_time, remaining_leave, satisfaction_score) 
        VALUES (?, ?, ?, ?, ?)`,
      [employee_id, today, overtime_hours, remaining_leave, satisfaction_score],
    );
    const surveyId = surveyResult.insertId;

    for (const ans of answers) {
      const fq = fieldQuestions.find((q) => q.question_id === ans.question_id);
      if (!fq) {
        await db.query(
          `INSERT INTO survey_answers (survey_id, question_id, answer) 
           VALUES (?, ?, ?)`,
          [surveyId, ans.question_id, ans.answer || ""],
        );
      }
    }

    await db.query(
      `INSERT INTO survey_result 
        (survey_id, churn_probability, risk_level, recommendation) 
        VALUES (?, ?, ?, ?)`,
      [
        surveyId,
        prediction.churn_probability,
        prediction.risk_level,
        prediction.recommendation,
      ],
    );

    res.json({
      success: true,
      data: {
        survey_id: surveyId,
        churn_probability: prediction.churn_probability,
        risk_level: prediction.risk_level,
        recommendation: prediction.recommendation,
      },
    });
  } catch (error) {
    console.error("Submit survey error:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};
