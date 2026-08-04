import React, { useState, useEffect, useCallback } from "react";
import Layout from "../components/Layout/Layout";
import { getReports } from "../api/api";
import {
  Row,
  Col,
  Card,
  Table,
  Badge,
  Button,
  Form,
  Modal,
} from "react-bootstrap";
import { toast } from "react-toastify";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

export default function Reports() {
  const [reportData, setReportData] = useState(null);
  const [periodData, setPeriodData] = useState([]);
  const [summary, setSummary] = useState({
    totalEmployees: 0,
    highRisk: 0,
    mediumRisk: 0,
    lowRisk: 0,
    topDivision: "-",
    topDivisionAvg: 0,
    avgOvertime: 0,
    healthScore: 100,
  });
  const [loading, setLoading] = useState(true);
  const [month, setMonth] = useState("");
  const [year, setYear] = useState("");
  const [availableYears, setAvailableYears] = useState([]);

  // 🔥 State untuk Modal Detail
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [selectedPeriod, setSelectedPeriod] = useState("");
  const [detailData, setDetailData] = useState([]);

  const monthOptions = [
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

  const fetchReportData = useCallback(async () => {
    setLoading(true);
    try {
      const monthMap = {
        Januari: 1,
        Februari: 2,
        Maret: 3,
        April: 4,
        Mei: 5,
        Juni: 6,
        Juli: 7,
        Agustus: 8,
        September: 9,
        Oktober: 10,
        November: 11,
        Desember: 12,
      };
      const monthNumber = month ? monthMap[month] : "";
      const res = await getReports(monthNumber, year);
      if (res.data.success) {
        const data = res.data.data;
        setSummary(data.summary);
        setPeriodData(data.periodData);
        setReportData(data);
        const years = data.periodData.map((p) => p.year).filter((y) => y);
        const uniqueYears = [...new Set(years)].sort((a, b) => b - a);
        setAvailableYears(uniqueYears);
        if (uniqueYears.length > 0 && !year) setYear(uniqueYears[0]);
      }
    } catch (error) {
      console.error(error);
      toast.error("Gagal memuat data laporan");
    } finally {
      setLoading(false);
    }
  }, [month, year]);

  useEffect(() => {
    fetchReportData();
  }, [fetchReportData]);

  useEffect(() => {
    fetchReportData();
  }, [month, year, fetchReportData]);

  const openDetail = (periodName) => {
    if (!reportData || !reportData.rawData) {
      toast.error("Data tidak tersedia");
      return;
    }

    const parts = periodName.split(" ");
    const monthName = parts[0];
    const periodYear = parseInt(parts[1]);

    const monthMap = {
      Januari: 1,
      Februari: 2,
      Maret: 3,
      April: 4,
      Mei: 5,
      Juni: 6,
      Juli: 7,
      Agustus: 8,
      September: 9,
      Oktober: 10,
      November: 11,
      Desember: 12,
    };
    const monthNumber = monthMap[monthName];

    const filtered = reportData.rawData.filter((item) => {
      const date = new Date(item.survey_date);
      return (
        date.getMonth() + 1 === monthNumber && date.getFullYear() === periodYear
      );
    });

    if (filtered.length === 0) {
      toast.warning("Tidak ada data karyawan di periode ini");
      return;
    }

    const sortedData = filtered.sort((a, b) => {
      return new Date(b.survey_date) - new Date(a.survey_date);
    });

    setSelectedPeriod(periodName);
    setDetailData(sortedData);
    setShowDetailModal(true);
  };

  const exportPDF = () => {
    if (!reportData || periodData.length === 0) {
      toast.error("Tidak ada data untuk diexport");
      return;
    }

    try {
      const doc = new jsPDF("l", "mm", "a4");
      const pageWidth = doc.internal.pageSize.getWidth();

      doc.setFillColor(26, 58, 92);
      doc.rect(0, 0, pageWidth, 30, "F");
      doc.setTextColor(255, 255, 255);
      doc.setFontSize(18);
      doc.text("StayForce - Laporan Risiko", pageWidth / 2, 20, {
        align: "center",
      });

      doc.setTextColor(0, 0, 0);
      doc.setFontSize(12);
      let filterText =
        "Bulan: " +
        (month || "Semua Bulan") +
        " | Tahun: " +
        (year || "Semua Tahun");
      doc.text(filterText, 14, 40);

      const summaryData = [
        ["Total Karyawan", summary.totalEmployees],
        ["Risiko Tinggi", summary.highRisk],
        ["Risiko Sedang", summary.mediumRisk],
        ["Risiko Rendah", summary.lowRisk],
        ["Divisi Paling Burnout", summary.topDivision],
        ["Rata-rata Lembur", `${Math.round(summary.avgOvertime)} jam`],
        ["Skor Kesehatan", `${summary.healthScore}/100`],
      ];

      let yPos = 50;
      doc.setFontSize(11);
      summaryData.forEach((item, index) => {
        const col = index % 4;
        const row = Math.floor(index / 4);
        const x = 14 + col * 70;
        const y = yPos + row * 20;
        doc.setFont("helvetica", "bold");
        doc.text(item[0], x, y);
        doc.setFont("helvetica", "normal");
        doc.text(`: ${item[1]}`, x + 45, y);
      });

      const tableRows = periodData.map((p) => [
        p.period,
        `${p.highRisk} Karyawan`,
        `${p.mediumRisk} Karyawan`,
        `${p.lowRisk} Karyawan`,
        `${p.healthScore}/100`,
      ]);

      autoTable(doc, {
        startY: 100,
        head: [
          [
            "Periode",
            "Risiko Tinggi",
            "Risiko Sedang",
            "Risiko Rendah",
            "Skor Kesehatan",
          ],
        ],
        body: tableRows,
        theme: "grid",
        styles: { fontSize: 9 },
        headStyles: { fillColor: [26, 58, 92], textColor: [255, 255, 255] },
        margin: { left: 14, right: 14 },
      });

      const finalY = doc.lastAutoTable.finalY + 10;
      doc.setFontSize(10);
      doc.setTextColor(100, 100, 100);
      doc.text(`Dicetak: ${new Date().toLocaleString()}`, 14, finalY);
      doc.text(
        `© ${new Date().getFullYear()} StayForce`,
        pageWidth - 14,
        finalY,
        { align: "right" },
      );

      doc.save(
        `Laporan_Risiko_${month || "Semua"}_${new Date().toISOString().split("T")[0]}.pdf`,
      );
      toast.success("PDF berhasil diunduh!");
    } catch (error) {
      console.error("PDF Export Error:", error);
      toast.error("Gagal export PDF: " + error.message);
    }
  };

  if (loading) {
    return (
      <Layout>
        <div
          className="d-flex justify-content-center align-items-center"
          style={{ height: "60vh" }}
        >
          <h5>Memuat data...</h5>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="d-flex flex-wrap justify-content-between align-items-center mb-3">
        <div>
          <h2 className="fw-bold">Laporan Risiko Bulanan</h2>
          <p className="text-muted">Dashboard &gt; Reports &gt; Monthly Risk</p>
        </div>
        <Button
          variant="success"
          onClick={exportPDF}
          disabled={!reportData || periodData.length === 0}
          className="mt-2 mt-md-0"
        >
          📄 Export PDF
        </Button>
      </div>

      <Row className="g-3 mb-3 align-items-end">
        <Col xs={6} md={3}>
          <Form.Group>
            <Form.Label>Bulan</Form.Label>
            <Form.Select
              value={month}
              onChange={(e) => setMonth(e.target.value)}
            >
              <option value="">Semua Bulan</option>
              {monthOptions.map((m) => (
                <option key={m}>{m}</option>
              ))}
            </Form.Select>
          </Form.Group>
        </Col>
        <Col xs={6} md={2}>
          <Form.Group>
            <Form.Label>Tahun</Form.Label>
            <Form.Select value={year} onChange={(e) => setYear(e.target.value)}>
              <option value="">Semua Tahun</option>
              {availableYears.map((y) => (
                <option key={y}>{y}</option>
              ))}
            </Form.Select>
          </Form.Group>
        </Col>
      </Row>

      <Row className="g-3 mb-4">
        <Col xs={6} md={3}>
          <Card className="shadow-sm border-0 h-100">
            <Card.Body>
              <div className="text-muted small">Total Karyawan</div>
              <h3 className="fw-bold">{summary.totalEmployees}</h3>
            </Card.Body>
          </Card>
        </Col>
        <Col xs={6} md={3}>
          <Card className="shadow-sm border-0 h-100">
            <Card.Body>
              <div className="text-muted small">Risiko Tinggi</div>
              <h3 className="fw-bold text-danger">{summary.highRisk}</h3>
            </Card.Body>
          </Card>
        </Col>
        <Col xs={6} md={3}>
          <Card className="shadow-sm border-0 h-100">
            <Card.Body>
              <div className="text-muted small">Divisi Paling Burnout</div>
              <h3 className="fw-bold text-warning">{summary.topDivision}</h3>
              <small>
                Rata-rata lembur {Math.round(summary.topDivisionAvg)} jam
              </small>
            </Card.Body>
          </Card>
        </Col>
        <Col xs={6} md={3}>
          <Card className="shadow-sm border-0 h-100">
            <Card.Body>
              <div className="text-muted small">Skor Kesehatan</div>
              <h3 className="fw-bold text-success">
                {summary.healthScore}/100
              </h3>
              <small>Semakin tinggi semakin baik</small>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Tabel */}
      <Card className="shadow-sm border-0">
        <Card.Header className="bg-white fw-semibold d-flex justify-content-between align-items-center">
          <span>📊 Tabel Rekapitulasi Risiko</span>
          <Badge bg="secondary" pill>
            Total {periodData.length} periode
          </Badge>
        </Card.Header>
        <Card.Body className="p-0">
          {periodData.length === 0 ? (
            <div className="text-center py-4 text-muted">
              Tidak ada data untuk filter yang dipilih.
            </div>
          ) : (
            <Table hover responsive className="mb-0">
              <thead className="table-light">
                <tr>
                  <th>PERIODE</th>
                  <th className="text-center">RISIKO TINGGI</th>
                  <th className="text-center">RISIKO SEDANG</th>
                  <th className="text-center">RISIKO RENDAH</th>
                  <th className="text-center">SKOR KESEHATAN</th>
                  <th className="text-center">AKSI</th>
                </tr>
              </thead>
              <tbody>
                {periodData.map((p, idx) => (
                  <tr key={idx}>
                    <td className="fw-semibold">{p.period}</td>
                    <td className="text-center">
                      {p.highRisk > 0 ? (
                        <Badge bg="danger">{p.highRisk}</Badge>
                      ) : (
                        <span className="text-muted">0</span>
                      )}
                    </td>
                    <td className="text-center">
                      {p.mediumRisk > 0 ? (
                        <Badge bg="warning">{p.mediumRisk}</Badge>
                      ) : (
                        <span className="text-muted">0</span>
                      )}
                    </td>
                    <td className="text-center">
                      {p.lowRisk > 0 ? (
                        <Badge bg="success">{p.lowRisk}</Badge>
                      ) : (
                        <span className="text-muted">0</span>
                      )}
                    </td>
                    <td className="text-center">
                      <Badge
                        bg={
                          p.healthScore >= 80
                            ? "success"
                            : p.healthScore >= 60
                              ? "warning"
                              : "danger"
                        }
                      >
                        {p.healthScore}/100
                      </Badge>
                    </td>
                    <td className="text-center">
                      <Button
                        variant="outline-primary"
                        size="sm"
                        onClick={() => openDetail(p.period)}
                      >
                        Lihat Detail
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          )}
          <div className="p-3 text-muted small border-top">
            Menampilkan {periodData.length} periode data
          </div>
        </Card.Body>
      </Card>

      <Modal
        show={showDetailModal}
        onHide={() => setShowDetailModal(false)}
        size="lg"
        centered
        scrollable
      >
        <Modal.Header closeButton>
          <Modal.Title>Detail Risiko - {selectedPeriod}</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {detailData.length === 0 ? (
            <p className="text-muted">
              Tidak ada data karyawan untuk periode ini.
            </p>
          ) : (
            <Table hover responsive>
              <thead className="table-light">
                <tr>
                  <th>Nama</th>
                  <th>Divisi</th>
                  <th>Lembur</th>
                  <th>Cuti</th>
                  <th>Kepuasan</th>
                  <th>Probabilitas</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {detailData.map((item, idx) => (
                  <tr key={idx}>
                    <td>{item.name}</td>
                    <td>{item.division || "-"}</td>
                    <td>{item.over_time} jam</td>
                    <td>{item.remaining_leave} hari</td>
                    <td>{item.satisfaction_score}/10</td>
                    <td>{(item.churn_probability * 100).toFixed(2)}%</td>
                    <td>
                      <Badge
                        bg={
                          item.risk_level === "Tinggi"
                            ? "danger"
                            : item.risk_level === "Sedang"
                              ? "warning"
                              : "success"
                        }
                      >
                        {item.risk_level}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowDetailModal(false)}>
            Tutup
          </Button>
        </Modal.Footer>
      </Modal>
    </Layout>
  );
}
