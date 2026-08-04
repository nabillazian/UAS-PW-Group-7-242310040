const db = require("../config/db");

exports.dashboard = async (req, res) => {
  try {
    const [data] = await db.query(
      `SELECT 
        e.employee_id,
        e.name, 
        e.division, 
        e.profile_picture,
        s.survey_date,
        s.over_time,
        s.remaining_leave,
        s.satisfaction_score,
        r.risk_level,
        r.churn_probability
      FROM employees e
      JOIN surveys s ON e.employee_id = s.employee_id
      JOIN survey_result r ON s.survey_id = r.survey_id
      WHERE s.survey_id IN (
          SELECT MAX(s2.survey_id) 
          FROM surveys s2
          JOIN employees e2 ON s2.employee_id = e2.employee_id
          WHERE e2.name = e.name
      )
      ORDER BY r.churn_probability DESC`,
    );
    res.json({ success: true, data });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

exports.monthlyReport = async (req, res) => {
  try {
    const { month, year } = req.query;
    let query = `
      SELECT 
        e.employee_id,
        e.name,
        e.division,
        s.survey_date,
        s.over_time,
        s.remaining_leave,
        s.satisfaction_score,
        r.risk_level,
        r.churn_probability,
        r.recommendation
      FROM employees e
      JOIN (
        SELECT s1.*
        FROM surveys s1
        INNER JOIN (
          SELECT employee_id, MAX(survey_id) as max_id
          FROM surveys
          WHERE 1=1
    `;
    const params = [];
    if (month) {
      query += ` AND MONTH(survey_date) = ?`;
      params.push(month);
    }
    if (year) {
      query += ` AND YEAR(survey_date) = ?`;
      params.push(year);
    }
    query += `
          GROUP BY employee_id
        ) s2 ON s1.employee_id = s2.employee_id AND s1.survey_id = s2.max_id
      ) s ON e.employee_id = s.employee_id
      LEFT JOIN survey_result r ON s.survey_id = r.survey_id
      ORDER BY s.survey_date DESC
    `;

    const [data] = await db.query(query, params);

    const totalEmployees = data.length;
    const highRisk = data.filter((d) => d.risk_level === "Tinggi").length;
    const mediumRisk = data.filter((d) => d.risk_level === "Sedang").length;
    const lowRisk = data.filter((d) => d.risk_level === "Rendah").length;

    const divisionStats = {};
    data.forEach((d) => {
      if (d.division) {
        if (!divisionStats[d.division]) {
          divisionStats[d.division] = {
            highRiskCount: 0,
            totalOvertime: 0,
            count: 0,
          };
        }
        const stats = divisionStats[d.division];
        stats.count += 1;
        stats.totalOvertime += d.over_time || 0;
        if (d.risk_level === "Tinggi") {
          stats.highRiskCount += 1;
        }
      }
    });

    let topDivision = "Semua Divisi";
    let topDivisionAvg = 0;
    let maxHighRisk = -1;

    for (const [div, stats] of Object.entries(divisionStats)) {
      const avg = stats.totalOvertime / stats.count;
      // Prioritaskan jumlah high risk, jika sama pilih rata-rata lembur tertinggi
      if (
        stats.highRiskCount > maxHighRisk ||
        (stats.highRiskCount === maxHighRisk && avg > topDivisionAvg)
      ) {
        maxHighRisk = stats.highRiskCount;
        topDivision = div;
        topDivisionAvg = avg;
      }
    }

    const avgOvertime =
      totalEmployees > 0
        ? data.reduce((sum, d) => sum + (d.over_time || 0), 0) / totalEmployees
        : 0;

    const healthScore =
      totalEmployees > 0
        ? Math.round(100 - (highRisk / totalEmployees) * 100)
        : 100;

    const periodData = [];
    const groupedByMonth = {};
    data.forEach((d) => {
      const date = new Date(d.survey_date);
      const month = date.getMonth() + 1;
      const year = date.getFullYear();
      const key = `${year}-${month}`;
      if (!groupedByMonth[key]) groupedByMonth[key] = [];
      groupedByMonth[key].push(d);
    });

    const monthNames = [
      "Januari",
      "Februari",
      "Maret",
      "April",
      "Mei",
      "Juni",
      "Juli",
      "Agustus",
      "September",
      "Oktober",
      "November",
      "Desember",
    ];

    for (const [key, items] of Object.entries(groupedByMonth)) {
      const [year, monthIdx] = key.split("-");
      const high = items.filter((d) => d.risk_level === "Tinggi").length;
      const medium = items.filter((d) => d.risk_level === "Sedang").length;
      const low = items.filter((d) => d.risk_level === "Rendah").length;
      const total = items.length;
      const score = total > 0 ? Math.round(100 - (high / total) * 100) : 100;
      periodData.push({
        period: `${monthNames[parseInt(monthIdx) - 1]} ${year}`,
        highRisk: high,
        mediumRisk: medium,
        lowRisk: low,
        healthScore: score,
        year: year,
        month: parseInt(monthIdx),
      });
    }

    periodData.sort((a, b) => {
      if (a.year !== b.year) return b.year - a.year;
      return b.month - a.month;
    });

    res.json({
      success: true,
      data: {
        summary: {
          totalEmployees,
          highRisk,
          mediumRisk,
          lowRisk,
          topDivision,
          topDivisionAvg: Math.round(topDivisionAvg),
          avgOvertime: Math.round(avgOvertime),
          healthScore,
        },
        periodData: periodData.slice(0, 12),
        rawData: data,
      },
    });
  } catch (error) {
    console.error("Report error:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};
