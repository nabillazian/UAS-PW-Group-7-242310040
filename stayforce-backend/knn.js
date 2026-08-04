function predictKNN(newFeatures, historicalData, k = 5) {
  try {
    if (!newFeatures || newFeatures.length === 0) {
      return {
        risk_level: "Rendah",
        churn_probability: 0.5,
        recommendation: "Tidak ada fitur untuk diproses.",
      };
    }

    if (!historicalData || historicalData.length < k) {
      return {
        risk_level: "Rendah",
        churn_probability: 0.5,
        recommendation: "Data historis kurang, prediksi default.",
      };
    }

    // Ambil semua fitur dari historicalData
    const allFeatures = historicalData.map((item) => item.features);
    const numFeatures = allFeatures[0]?.length || 0;

    if (numFeatures === 0) {
      return {
        risk_level: "Rendah",
        churn_probability: 0.5,
        recommendation: "Data historis tidak memiliki fitur.",
      };
    }

    // Normalisasi per fitur
    const featureMin = [];
    const featureMax = [];
    for (let i = 0; i < numFeatures; i++) {
      const values = allFeatures.map((f) => f[i]);
      featureMin.push(Math.min(...values));
      featureMax.push(Math.max(...values));
    }

    // Normalisasi semua data historis
    const normalizedHistorical = historicalData.map((item) => {
      const normFeatures = item.features.map((val, idx) => {
        const min = featureMin[idx];
        const max = featureMax[idx];
        return max === min ? 0.5 : (val - min) / (max - min);
      });
      return { features: normFeatures, risk_level: item.risk_level };
    });

    // Normalisasi newFeatures
    const newNormFeatures = newFeatures
      .slice(0, numFeatures)
      .map((val, idx) => {
        const min = featureMin[idx];
        const max = featureMax[idx];
        return max === min ? 0.5 : (val - min) / (max - min);
      });

    // Hitung jarak Euclidean
    const distances = normalizedHistorical.map((item) => {
      let sumSq = 0;
      for (let i = 0; i < numFeatures; i++) {
        const diff = newNormFeatures[i] - (item.features[i] || 0);
        sumSq += diff * diff;
      }
      const distance = Math.sqrt(sumSq);
      return { distance, risk_level: item.risk_level };
    });

    distances.sort((a, b) => a.distance - b.distance);
    const topK = distances.slice(0, k);

    const hasZeroDistance = topK.some((item) => item.distance === 0);

    const votes = { Rendah: 0, Sedang: 0, Tinggi: 0 };
    if (hasZeroDistance) {
      topK.forEach((item) => {
        votes[item.risk_level] = (votes[item.risk_level] || 0) + 1;
      });
    } else {
      topK.forEach((item) => {
        const weight = 1 / (item.distance + 0.001);
        votes[item.risk_level] = (votes[item.risk_level] || 0) + weight;
      });
    }

    let maxVotes = 0;
    let predictedRisk = "Rendah";
    const riskPriority = ["Tinggi", "Sedang", "Rendah"];
    for (const risk of riskPriority) {
      if (votes[risk] > maxVotes) {
        maxVotes = votes[risk];
        predictedRisk = risk;
      }
    }

    let totalVotes = Object.values(votes).reduce((a, b) => a + b, 0);
    if (totalVotes === 0) totalVotes = 1;
    let probability = votes[predictedRisk] / totalVotes;

    probability = Math.min(Math.max(probability, 0.05), 0.95);
    probability = Math.round(probability * 100) / 100;

    // let recommendation = "";
    // if (predictedRisk === "Tinggi") {
    //   recommendation =
    //     "⚠️ Segera konsultasi ke HR. Disarankan cuti 3 hari dan evaluasi beban kerja.";
    // } else if (predictedRisk === "Sedang") {
    //   recommendation =
    //     "📊 Pertahankan kondisi. Coba kurangi lembur dan jaga work-life balance.";
    // } else {
    //   recommendation =
    //     "✅ Kondisi baik. Tetap jaga kesehatan dan komunikasikan dengan HR.";
    // }

    return {
      risk_level: predictedRisk,
      churn_probability: probability,
      recommendation: recommendation,
    };
  } catch (error) {
    console.error("❌ Error di KNN:", error.message);
    return {
      risk_level: "Rendah",
      churn_probability: 0.5,
      recommendation: "Error pada algoritma KNN.",
    };
  }
}

module.exports = predictKNN;
