import React, { useState, useEffect } from "react";
import Layout from "../components/Layout/Layout";
import {
  getQuestionnaires,
  createQuestionnaire,
  updateQuestionnaire,
  deleteQuestionnaire,
} from "../api/api";
import {
  Card,
  Table,
  Badge,
  Button,
  Modal,
  Form,
  Alert,
} from "react-bootstrap";
import { toast } from "react-toastify";

const CATEGORY_OPTIONS = [
  "Lingkungan Kerja",
  "Keseimbangan Hidup",
  "Produktivitas",
  "Kepuasan",
  "Kinerja",
  "Saran Terbuka",
  "Lainnya",
];

const INPUT_TYPE_OPTIONS = [
  "Skala 1-10",
  "Pilihan Ganda",
  "Input Angka",
  "Tekst Terbuka",
];

export default function Questionnaires() {
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);

  // Modal Tambah
  const [showAdd, setShowAdd] = useState(false);
  const [addForm, setAddForm] = useState({
    question_text: "",
    category: "",
    input_type: "Skala 1-10",
    is_active: true,
  });
  const [addError, setAddError] = useState("");

  // Modal Edit
  const [showEdit, setShowEdit] = useState(false);
  const [editForm, setEditForm] = useState({
    question_id: null,
    question_text: "",
    category: "",
    input_type: "Skala 1-10",
    is_active: true,
  });
  const [editError, setEditError] = useState("");

  useEffect(() => {
    fetchQuestions();
  }, []);

  const fetchQuestions = async () => {
    try {
      const res = await getQuestionnaires();
      if (res.data.success) setQuestions(res.data.data);
    } catch (err) {
      toast.error("Gagal memuat pertanyaan");
    } finally {
      setLoading(false);
    }
  };

  // TAMBAH
  const handleAdd = async (e) => {
    e.preventDefault();
    setAddError("");
    try {
      const res = await createQuestionnaire(addForm);
      if (res.data.success) {
        toast.success("Pertanyaan berhasil ditambahkan!");
        setShowAdd(false);
        setAddForm({
          question_text: "",
          category: "",
          input_type: "Skala 1-10",
          is_active: true,
        });
        fetchQuestions();
      }
    } catch (err) {
      setAddError("Gagal menambahkan pertanyaan");
    }
  };

  // EDIT
  const openEdit = (q) => {
    setEditForm({
      question_id: q.question_id,
      question_text: q.question_text,
      category: q.category || "",
      input_type: q.input_type || "Skala 1-10",
      is_active: q.is_active === 1,
    });
    setEditError("");
    setShowEdit(true);
  };

  const handleEdit = async (e) => {
    e.preventDefault();
    setEditError("");
    try {
      const { question_id, ...data } = editForm;
      const res = await updateQuestionnaire(question_id, data);
      if (res.data.success) {
        toast.success("Pertanyaan berhasil diperbarui!");
        setShowEdit(false);
        fetchQuestions();
      }
    } catch (err) {
      setEditError("Gagal memperbarui pertanyaan");
    }
  };

  // HAPUS
  const handleDelete = async (id) => {
    if (window.confirm("Yakin hapus pertanyaan ini?")) {
      try {
        await deleteQuestionnaire(id);
        toast.success("Pertanyaan dihapus!");
        fetchQuestions();
      } catch (err) {
        toast.error("Gagal menghapus pertanyaan");
      }
    }
  };

  // TOGGLE STATUS
  const toggleStatus = async (q) => {
    try {
      await updateQuestionnaire(q.question_id, {
        ...q,
        is_active: !q.is_active,
      });
      fetchQuestions();
      toast.success(
        `Pertanyaan ${!q.is_active ? "diaktifkan" : "dinonaktifkan"}`,
      );
    } catch (err) {
      toast.error("Gagal mengubah status");
    }
  };

  return (
    <Layout>
      <h2 className="fw-bold">HR Questionnaire Manager</h2>
      <p className="text-muted">
        Kelola daftar pertanyaan kuesioner keterlibatan karyawan.
      </p>

      <div className="d-flex justify-content-end mb-3">
        <Button variant="primary" onClick={() => setShowAdd(true)}>
          + Tambah Pertanyaan
        </Button>
      </div>

      <Card className="shadow-sm border-0">
        <Card.Body className="p-0">
          {loading ? (
            <div className="text-center py-4">Memuat...</div>
          ) : (
            <Table hover responsive className="mb-0">
              <thead>
                <tr>
                  <th>NO</th>
                  <th>PERTANYAAN</th>
                  <th>KATEGORI</th>
                  <th>TIPE INPUT</th>
                  <th>STATUS</th>
                  <th>AKSI</th>
                </tr>
              </thead>
              <tbody>
                {questions.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="text-center py-3">
                      Tidak ada pertanyaan
                    </td>
                  </tr>
                ) : (
                  questions.map((q, i) => (
                    <tr key={q.question_id}>
                      <td>{i + 1}</td>
                      <td>{q.question_text}</td>
                      <td>{q.category || "-"}</td>
                      <td>{q.input_type}</td>
                      <td>
                        <Badge bg={q.is_active ? "success" : "secondary"}>
                          {q.is_active ? "Aktif" : "Nonaktif"}
                        </Badge>
                      </td>
                      <td>
                        <Button
                          variant="outline-warning"
                          size="sm"
                          className="me-1"
                          onClick={() => openEdit(q)}
                        >
                          Edit
                        </Button>
                        <Button
                          variant="outline-primary"
                          size="sm"
                          className="me-1"
                          onClick={() => toggleStatus(q)}
                        >
                          {q.is_active ? "Matikan" : "Aktifkan"}
                        </Button>
                        <Button
                          variant="outline-danger"
                          size="sm"
                          onClick={() => handleDelete(q.question_id)}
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
            Menampilkan {questions.length} pertanyaan
          </div>
        </Card.Body>
      </Card>

      <Modal show={showAdd} onHide={() => setShowAdd(false)} centered>
        <Modal.Header closeButton>
          <Modal.Title>Tambah Pertanyaan</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {addError && <Alert variant="danger">{addError}</Alert>}
          <Form onSubmit={handleAdd}>
            <Form.Group className="mb-2">
              <Form.Label>Pertanyaan</Form.Label>
              <Form.Control
                required
                value={addForm.question_text}
                onChange={(e) =>
                  setAddForm({ ...addForm, question_text: e.target.value })
                }
              />
            </Form.Group>
            <Form.Group className="mb-2">
              <Form.Label>Kategori</Form.Label>
              <Form.Select
                value={addForm.category}
                onChange={(e) =>
                  setAddForm({ ...addForm, category: e.target.value })
                }
              >
                <option value="">Pilih Kategori</option>
                {CATEGORY_OPTIONS.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </Form.Select>
            </Form.Group>
            <Form.Group className="mb-2">
              <Form.Label>Tipe Input</Form.Label>
              <Form.Select
                value={addForm.input_type}
                onChange={(e) =>
                  setAddForm({ ...addForm, input_type: e.target.value })
                }
              >
                {INPUT_TYPE_OPTIONS.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </Form.Select>
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Check
                type="checkbox"
                label="Aktif"
                checked={addForm.is_active}
                onChange={(e) =>
                  setAddForm({ ...addForm, is_active: e.target.checked })
                }
              />
            </Form.Group>
            <Button type="submit" variant="primary">
              Simpan
            </Button>
          </Form>
        </Modal.Body>
      </Modal>

      <Modal show={showEdit} onHide={() => setShowEdit(false)} centered>
        <Modal.Header closeButton>
          <Modal.Title>Edit Pertanyaan</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {editError && <Alert variant="danger">{editError}</Alert>}
          <Form onSubmit={handleEdit}>
            <Form.Group className="mb-2">
              <Form.Label>Pertanyaan</Form.Label>
              <Form.Control
                required
                value={editForm.question_text}
                onChange={(e) =>
                  setEditForm({ ...editForm, question_text: e.target.value })
                }
              />
            </Form.Group>
            <Form.Group className="mb-2">
              <Form.Label>Kategori</Form.Label>
              <Form.Select
                value={editForm.category}
                onChange={(e) =>
                  setEditForm({ ...editForm, category: e.target.value })
                }
              >
                <option value="">Pilih Kategori</option>
                {CATEGORY_OPTIONS.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </Form.Select>
            </Form.Group>
            {/* 🔥 TIPE INPUT DROPDOWN */}
            <Form.Group className="mb-2">
              <Form.Label>Tipe Input</Form.Label>
              <Form.Select
                value={editForm.input_type}
                onChange={(e) =>
                  setEditForm({ ...editForm, input_type: e.target.value })
                }
              >
                {INPUT_TYPE_OPTIONS.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </Form.Select>
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Check
                type="checkbox"
                label="Aktif"
                checked={editForm.is_active}
                onChange={(e) =>
                  setEditForm({ ...editForm, is_active: e.target.checked })
                }
              />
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
