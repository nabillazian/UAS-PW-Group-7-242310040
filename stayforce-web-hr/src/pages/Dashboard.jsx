import React, { useState, useEffect, useCallback } from "react";
import { getDashboard, getEmployeeDetail } from "../api/api";
import Layout from "../components/Layout/Layout";
import {
  Row,
  Col,
  Card,
  Table,
  Badge,
  Button,
  Modal,
  Form,
  Spinner,
} from "react-bootstrap";
import { toast } from "react-toastify";

export default function Dashboard() {
  const [data, setData] = useState([]);
  const [filteredData, setFilteredData] = useState([]);
  const [selectedDivision, setSelectedDivision] = useState("Semua Divisi");
  const [divisions, setDivisions] = useState([]);
  const [stats, setStats] = useState({
    total: 0,
    highRisk: 0,
    mediumRisk: 0,
    lowRisk: 0,
    avgSatisfaction: 0,
  });
  const [loading, setLoading] = useState(true);

  const [showModal, setShowModal] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [detailData, setDetailData] = useState(null);
  const [loadingDetail, setLoadingDetail] = useState(false);

  const updateStats = useCallback((employees) => {
    const total = employees.length;
    const highRisk = employees.filter((e) => e.risk_level === "Tinggi").length;
    const mediumRisk = employees.filter(
      (e) => e.risk_level === "Sedang",
    ).length;
    const lowRisk = employees.filter((e) => e.risk_level === "Rendah").length;
    const avgSat =
      employees.reduce((sum, e) => sum + e.satisfaction_score, 0) / total || 0;
    setStats({ total, highRisk, mediumRisk, lowRisk, avgSatisfaction: avgSat });
  }, []);

  const fetchDashboard = useCallback(async () => {
    try {
      const response = await getDashboard();
      if (response.data.success) {
        const employees = response.data.data;
        setData(employees);
        const uniqueDivisions = [
          ...new Set(employees.map((e) => e.division).filter(Boolean)),
        ];
        setDivisions(uniqueDivisions);
        setFilteredData(employees);
        updateStats(employees);
      }
    } catch (error) {
      console.error(error);
      toast.error("Gagal memuat dashboard");
    } finally {
      setLoading(false);
    }
  }, [updateStats]);

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard]);

  const handleFilterChange = useCallback(
    (e) => {
      const div = e.target.value;
      setSelectedDivision(div);
      if (div === "Semua Divisi") {
        setFilteredData(data);
        updateStats(data);
      } else {
        const filtered = data.filter((emp) => emp.division === div);
        setFilteredData(filtered);
        updateStats(filtered);
      }
    },
    [data, updateStats],
  );

  const handleDetailClick = async (employee) => {
    setSelectedEmployee(employee);
    setShowModal(true);
    setLoadingDetail(true);
    setDetailData(null);

    try {
      const response = await getEmployeeDetail(employee.employee_id);
      if (response.data.success) {
        setDetailData(response.data);
      } else {
        toast.error("Gagal memuat detail karyawan");
      }
    } catch (error) {
      console.error("Error fetching detail:", error);
      toast.error("Gagal memuat detail karyawan");
    } finally {
      setLoadingDetail(false);
    }
  };

  const getRiskBadge = (level) => {
    switch (level) {
      case "Tinggi":
        return <Badge bg="danger">HIGH RISK</Badge>;
      case "Sedang":
        return (
          <Badge bg="warning" style={{ color: "#000" }}>
            MEDIUM RISK
          </Badge>
        );
      case "Rendah":
        return <Badge bg="success">LOW RISK</Badge>;
      default:
        return <Badge bg="secondary">UNKNOWN</Badge>;
    }
  };

  if (loading) {
    return (
      <Layout>
        <div
          className="d-flex justify-content-center align-items-center"
          style={{ height: "60vh" }}
        >
          <Spinner animation="border" variant="primary" />
        </div>
      </Layout>
    );
  }

  const sortedData = [...filteredData].sort(
    (a, b) => (b.churn_probability || 0) - (a.churn_probability || 0),
  );

  return (
    <Layout>
      <h2 className="fw-bold">Organization Overview</h2>
      <p className="text-muted">
        Real-time attrition monitoring and risk analysis
      </p>

      <Row className="g-3 mb-4">
        <Col xs={6} md={3}>
          <Card className="shadow-sm border-0 h-100">
            <Card.Body>
              <div className="text-muted small">Total Karyawan</div>
              <h3 className="fw-bold">{stats.total}</h3>
            </Card.Body>
          </Card>
        </Col>
        <Col xs={6} md={3}>
          <Card className="shadow-sm border-0 h-100">
            <Card.Body>
              <div className="text-muted small">Karyawan High Risk</div>
              <h3 className="fw-bold text-danger">{stats.highRisk}</h3>
            </Card.Body>
          </Card>
        </Col>
        <Col xs={6} md={3}>
          <Card className="shadow-sm border-0 h-100">
            <Card.Body>
              <div className="text-muted small">Karyawan Medium Risk</div>
              <h3 className="fw-bold text-warning">{stats.mediumRisk}</h3>
            </Card.Body>
          </Card>
        </Col>
        <Col xs={6} md={3}>
          <Card className="shadow-sm border-0 h-100">
            <Card.Body>
              <div className="text-muted small">Karyawan Low Risk</div>
              <h3 className="fw-bold text-success">{stats.lowRisk}</h3>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      <Row className="mb-3 align-items-center">
        <Col md={4} lg={3}>
          <Form.Group>
            <Form.Label className="fw-semibold">Filter Divisi</Form.Label>
            <Form.Select
              value={selectedDivision}
              onChange={handleFilterChange}
              className="shadow-sm"
            >
              <option value="Semua Divisi">Semua Divisi</option>
              {divisions.map((div, idx) => (
                <option key={idx} value={div}>
                  {div}
                </option>
              ))}
            </Form.Select>
          </Form.Group>
        </Col>
      </Row>

      <Card className="shadow-sm border-0">
        <Card.Header className="bg-white fw-semibold d-flex justify-content-between align-items-center">
          <span>
            📋 Daftar Karyawan{" "}
            {selectedDivision !== "Semua Divisi" && `- ${selectedDivision}`}
          </span>
          <Badge bg="secondary" pill>
            Total {sortedData.length}
          </Badge>
        </Card.Header>
        <Card.Body className="p-0">
          <Table hover responsive className="mb-0" style={{ fontSize: "14px" }}>
            <thead className="table-light">
              <tr>
                <th className="py-3">NAMA</th>
                <th className="py-3">DIVISI</th>
                <th className="py-3 text-center">STATUS</th>
                <th className="py-3 text-center">AKSI</th>
              </tr>
            </thead>
            <tbody>
              {sortedData.length === 0 ? (
                <tr>
                  <td colSpan="4" className="text-center py-4 text-muted">
                    Tidak ada karyawan di divisi ini.
                  </td>
                </tr>
              ) : (
                sortedData.map((emp, index) => (
                  <tr key={index} className="align-middle">
                    <td className="fw-semibold">{emp.name}</td>
                    <td>{emp.division || "-"}</td>
                    <td className="text-center">
                      {getRiskBadge(emp.risk_level)}
                    </td>
                    <td className="text-center">
                      <Button
                        variant="outline-primary"
                        size="sm"
                        onClick={() => handleDetailClick(emp)}
                      >
                        Detail
                      </Button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </Table>
          <div className="p-3 text-muted small border-top">
            Menampilkan {sortedData.length} karyawan{" "}
            {selectedDivision !== "Semua Divisi" &&
              `di divisi ${selectedDivision}`}{" "}
            dengan data survei terbaru.
          </div>
        </Card.Body>
      </Card>

      <Modal
        show={showModal}
        onHide={() => setShowModal(false)}
        centered
        size="lg"
        scrollable
      >
        <Modal.Header closeButton className="bg-primary text-white">
          <Modal.Title className="fw-bold">
            {selectedEmployee?.name || "Detail Karyawan"}
            {selectedEmployee?.division && (
              <span className="text-light fs-6 ms-2 opacity-75">
                - {selectedEmployee.division}
              </span>
            )}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body className="p-4">
          {loadingDetail ? (
            <div className="text-center py-4">
              <Spinner animation="border" variant="primary" />
              <p className="mt-2 text-muted">Memuat data...</p>
            </div>
          ) : detailData && detailData.data && detailData.data.length > 0 ? (
            <>
              {detailData.data.map((survey, idx) => (
                <Card key={idx} className="mb-3 border-0 shadow-sm">
                  <Card.Header className="bg-white d-flex justify-content-between align-items-center">
                    <strong>
                      📅{" "}
                      {new Date(survey.survey_date).toLocaleDateString(
                        "id-ID",
                        {
                          day: "numeric",
                          month: "long",
                          year: "numeric",
                        },
                      )}
                    </strong>
                    <Badge
                      bg={
                        survey.risk_level === "Tinggi"
                          ? "danger"
                          : survey.risk_level === "Sedang"
                            ? "warning"
                            : "success"
                      }
                    >
                      {survey.risk_level}
                    </Badge>
                  </Card.Header>
                  <Card.Body>
                    <Row>
                      <Col md={6}>
                        <p>
                          <strong>Jam Lembur:</strong> {survey.over_time}{" "}
                          jam/minggu
                        </p>
                        <p>
                          <strong>Sisa Cuti:</strong> {survey.remaining_leave}{" "}
                          hari
                        </p>
                        <p>
                          <strong>Skor Kepuasan:</strong>{" "}
                          {survey.satisfaction_score}/10
                        </p>
                      </Col>
                      <Col md={6}>
                        <p>
                          <strong>Probabilitas Churn:</strong>{" "}
                          {(survey.churn_probability * 100).toFixed(2)}%
                        </p>
                      </Col>
                    </Row>

                    {survey.additional_answers &&
                      survey.additional_answers.length > 0 && (
                        <>
                          <hr />
                          <h6 className="fw-bold">📝 Jawaban Tambahan:</h6>
                          <div className="bg-light p-3 rounded">
                            {survey.additional_answers.map((ans, i) => (
                              <div
                                key={i}
                                className="mb-2 pb-2 border-bottom border-white"
                              >
                                <strong>{ans.question_text}:</strong>{" "}
                                <span className="text-dark">
                                  {ans.answer || "-"}
                                </span>
                              </div>
                            ))}
                          </div>
                        </>
                      )}
                  </Card.Body>
                </Card>
              ))}
            </>
          ) : (
            <div className="text-center py-4 text-muted">
              Belum ada data survei untuk karyawan ini
            </div>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowModal(false)}>
            Tutup
          </Button>
        </Modal.Footer>
      </Modal>
    </Layout>
  );
}
