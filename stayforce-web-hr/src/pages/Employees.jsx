import React, { useState, useEffect } from "react";
import Layout from "../components/Layout/Layout";
import {
  getEmployees,
  createEmployee,
  updateEmployee,
  deleteEmployee,
} from "../api/api";
import {
  Row,
  Col,
  Card,
  Table,
  Button,
  Form,
  InputGroup,
  Modal,
  Alert,
} from "react-bootstrap";
import { toast } from "react-toastify";

const BASE_URL = "http://localhost:5000/api";

const DIVISION_OPTIONS = [
  "IT",
  "HR",
  "Operasional",
  "Sales",
  "Finance",
  "Marketing",
  "Engineering",
  "Lainnya",
];

const POSITION_OPTIONS = [
  "Staff",
  "Manager",
  "Senior Manager",
  "Supervisor",
  "Developer",
  "Programmer",
  "Analyst",
  "Designer",
  "HR Specialist",
  "Project Manager",
  "Headcoach",
  "Lead",
  "Executive",
];

export default function Employees() {
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  const [showAddModal, setShowAddModal] = useState(false);
  const [addForm, setAddForm] = useState({
    nik: "",
    name: "",
    division: "",
    position: "",
  });
  const [addError, setAddError] = useState("");

  const [showEditModal, setShowEditModal] = useState(false);
  const [editForm, setEditForm] = useState({
    employee_id: "",
    nik: "",
    name: "",
    division: "",
    position: "",
  });
  const [editError, setEditError] = useState("");

  useEffect(() => {
    fetchEmployees();
  }, []);

  const fetchEmployees = async () => {
    try {
      const res = await getEmployees();
      if (res.data.success) setEmployees(res.data.data);
    } catch (err) {
      toast.error("Gagal memuat data karyawan");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm("Yakin hapus karyawan ini?")) {
      try {
        await deleteEmployee(id);
        toast.success("Karyawan dihapus!");
        fetchEmployees();
      } catch (err) {
        toast.error("Gagal menghapus karyawan");
      }
    }
  };

  const handleAddSubmit = async (e) => {
    e.preventDefault();
    setAddError("");
    try {
      const res = await createEmployee(addForm);
      if (res.data.success) {
        toast.success("Karyawan berhasil ditambahkan!");
        setShowAddModal(false);
        setAddForm({ nik: "", name: "", division: "", position: "" });
        fetchEmployees();
      }
    } catch (err) {
      setAddError("Gagal menambahkan karyawan");
    }
  };

  const openEditModal = (employee) => {
    setEditForm({
      employee_id: employee.employee_id,
      nik: employee.nik,
      name: employee.name,
      division: employee.division || "",
      position: employee.position || "",
    });
    setEditError("");
    setShowEditModal(true);
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    setEditError("");
    try {
      const { employee_id, ...data } = editForm;
      const res = await updateEmployee(employee_id, data);
      if (res.data.success) {
        toast.success("Karyawan berhasil diperbarui!");
        setShowEditModal(false);
        fetchEmployees();
      }
    } catch (err) {
      setEditError("Gagal memperbarui karyawan");
    }
  };

  const filtered = employees.filter(
    (e) =>
      e.name?.toLowerCase().includes(search.toLowerCase()) ||
      e.nik?.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <Layout>
      <h2 className="fw-bold">Employees</h2>
      <p className="text-muted">Kelola data karyawan</p>

      <Row className="mb-3 g-2 align-items-center">
        <Col xs={12} md={5} lg={4}>
          <InputGroup>
            <Form.Control
              placeholder="Cari karyawan..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </InputGroup>
        </Col>
        <Col xs={12} md="auto" className="ms-md-auto">
          <Button variant="primary" onClick={() => setShowAddModal(true)}>
            + Tambah Karyawan
          </Button>
        </Col>
      </Row>

      <Card className="shadow-sm border-0">
        <Card.Body className="p-0">
          {loading ? (
            <div className="text-center py-4">Memuat...</div>
          ) : (
            <Table hover responsive className="mb-0">
              <thead>
                <tr>
                  <th>Foto</th>
                  <th>NIK</th>
                  <th>Nama</th>
                  <th>Divisi</th>
                  <th>Posisi</th>
                  <th>Aksi</th>
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="text-center py-3">
                      Tidak ada data
                    </td>
                  </tr>
                ) : (
                  filtered.map((e) => (
                    <tr key={e.employee_id}>
                      <td>
                        {e.profile_picture ? (
                          <img
                            key={e.profile_picture}
                            src={`${BASE_URL.replace("/api", "")}${e.profile_picture}?t=${new Date().getTime()}`}
                            alt="Profile"
                            style={{
                              width: 40,
                              height: 40,
                              borderRadius: "50%",
                              objectFit: "cover",
                            }}
                          />
                        ) : (
                          <div
                            style={{
                              width: 40,
                              height: 40,
                              borderRadius: "50%",
                              backgroundColor: "#e9ecef",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              fontSize: 18,
                              color: "#6c757d",
                            }}
                          >
                            👤
                          </div>
                        )}
                      </td>
                      <td className="fw-semibold">{e.nik}</td>
                      <td>{e.name}</td>
                      <td>{e.division || "-"}</td>
                      <td>{e.position || "-"}</td>
                      <td>
                        <Button
                          variant="outline-primary"
                          size="sm"
                          className="me-1"
                          onClick={() => openEditModal(e)}
                        >
                          Edit
                        </Button>
                        <Button
                          variant="outline-danger"
                          size="sm"
                          onClick={() => handleDelete(e.employee_id)}
                        >
                          Hapus
                        </Button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </Table>
          )}
          <div className="p-3 text-muted small border-top">
            Menampilkan {filtered.length} dari {employees.length} karyawan
          </div>
        </Card.Body>
      </Card>

      <Modal show={showAddModal} onHide={() => setShowAddModal(false)} centered>
        <Modal.Header closeButton>
          <Modal.Title>Tambah Karyawan</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {addError && <Alert variant="danger">{addError}</Alert>}
          <Form onSubmit={handleAddSubmit}>
            <Form.Group className="mb-2">
              <Form.Label>NIK</Form.Label>
              <Form.Control
                required
                value={addForm.nik}
                onChange={(e) =>
                  setAddForm({ ...addForm, nik: e.target.value })
                }
              />
            </Form.Group>
            <Form.Group className="mb-2">
              <Form.Label>Nama</Form.Label>
              <Form.Control
                required
                value={addForm.name}
                onChange={(e) =>
                  setAddForm({ ...addForm, name: e.target.value })
                }
              />
            </Form.Group>

            <Form.Group className="mb-2">
              <Form.Label>Divisi</Form.Label>
              <Form.Select
                value={addForm.division}
                onChange={(e) =>
                  setAddForm({ ...addForm, division: e.target.value })
                }
              >
                <option value="">Pilih Divisi</option>
                {DIVISION_OPTIONS.map((div) => (
                  <option key={div} value={div}>
                    {div}
                  </option>
                ))}
              </Form.Select>
            </Form.Group>

            <Form.Group className="mb-2">
              <Form.Label>Posisi</Form.Label>
              <Form.Select
                value={addForm.position}
                onChange={(e) =>
                  setAddForm({ ...addForm, position: e.target.value })
                }
              >
                <option value="">Pilih Posisi</option>
                {POSITION_OPTIONS.map((pos) => (
                  <option key={pos} value={pos}>
                    {pos}
                  </option>
                ))}
              </Form.Select>
            </Form.Group>
            <Button type="submit" variant="primary">
              Simpan
            </Button>
          </Form>
        </Modal.Body>
      </Modal>

      <Modal
        show={showEditModal}
        onHide={() => setShowEditModal(false)}
        centered
      >
        <Modal.Header closeButton>
          <Modal.Title>Edit Karyawan</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {editError && <Alert variant="danger">{editError}</Alert>}
          <Form onSubmit={handleEditSubmit}>
            <Form.Group className="mb-2">
              <Form.Label>NIK</Form.Label>
              <Form.Control
                required
                value={editForm.nik}
                onChange={(e) =>
                  setEditForm({ ...editForm, nik: e.target.value })
                }
              />
            </Form.Group>
            <Form.Group className="mb-2">
              <Form.Label>Nama</Form.Label>
              <Form.Control
                required
                value={editForm.name}
                onChange={(e) =>
                  setEditForm({ ...editForm, name: e.target.value })
                }
              />
            </Form.Group>

            <Form.Group className="mb-2">
              <Form.Label>Divisi</Form.Label>
              <Form.Select
                value={editForm.division}
                onChange={(e) =>
                  setEditForm({ ...editForm, division: e.target.value })
                }
              >
                <option value="">Pilih Divisi</option>
                {DIVISION_OPTIONS.map((div) => (
                  <option key={div} value={div}>
                    {div}
                  </option>
                ))}
              </Form.Select>
            </Form.Group>

            <Form.Group className="mb-2">
              <Form.Label>Posisi</Form.Label>
              <Form.Select
                value={editForm.position}
                onChange={(e) =>
                  setEditForm({ ...editForm, position: e.target.value })
                }
              >
                <option value="">Pilih Posisi</option>
                {POSITION_OPTIONS.map((pos) => (
                  <option key={pos} value={pos}>
                    {pos}
                  </option>
                ))}
              </Form.Select>
            </Form.Group>
            <Button type="submit" variant="primary">
              Update
            </Button>
          </Form>
        </Modal.Body>
      </Modal>
    </Layout>
  );
}
