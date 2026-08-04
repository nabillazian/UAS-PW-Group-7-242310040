import React, { useState, useEffect } from "react";
import Layout from "../components/Layout/Layout";
import { getComplaints, updateComplaintStatus } from "../api/api";
import { Card, Table, Badge, Button, Modal, Dropdown } from "react-bootstrap";
import { toast } from "react-toastify";
import { FaEllipsisV } from "react-icons/fa";

export default function Complaints() {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);
  const [showModal, setShowModal] = useState(false);

  useEffect(() => {
    fetchComplaints();
  }, []);

  const fetchComplaints = async () => {
    try {
      const res = await getComplaints();
      if (res.data.success) setComplaints(res.data.data);
    } catch (err) {
      toast.error("Gagal memuat pengaduan");
    } finally {
      setLoading(false);
    }
  };

  const openDetail = (item) => {
    setSelected(item);
    setShowModal(true);
  };

  const handleStatusChange = async (id, newStatus) => {
    try {
      await updateComplaintStatus(id, newStatus);
      toast.success("Status berhasil diperbarui!");
      fetchComplaints();
    } catch (err) {
      toast.error("Gagal mengubah status");
    }
  };

  const getStatusBadge = (status) => {
    const map = {
      menunggu: { bg: "warning", label: "Menunggu" },
      diproses: { bg: "primary", label: "Diproses" },
      selesai: { bg: "success", label: "Selesai" },
    };
    const s = map[status] || map.menunggu;
    return <Badge bg={s.bg}>{s.label}</Badge>;
  };

  return (
    <Layout>
      <h2 className="fw-bold">Daftar Pengaduan Karyawan</h2>
      <p className="text-muted">Kelola keluhan dan saran dari karyawan</p>

      <Card className="shadow-sm border-0">
        <Card.Body className="p-0">
          {loading ? (
            <div className="text-center py-4">Memuat...</div>
          ) : complaints.length === 0 ? (
            <div className="text-center py-4 text-muted">
              Belum ada pengaduan.
            </div>
          ) : (
            <Table hover responsive className="mb-0">
              <thead className="table-light">
                <tr>
                  <th>#</th>
                  <th>Karyawan</th>
                  <th>Divisi</th>
                  <th>Isi Pengaduan</th>
                  <th>Status</th>
                  <th>Tanggal</th>
                  <th className="text-center">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {complaints.map((item, idx) => (
                  <tr key={item.complaint_id}>
                    <td>{idx + 1}</td>
                    <td>
                      {item.is_anonymous ? (
                        <Badge bg="secondary">Anonim</Badge>
                      ) : (
                        item.name || "Tidak diketahui"
                      )}
                    </td>
                    <td>{item.is_anonymous ? "-" : item.division || "-"}</td>
                    <td>
                      {item.description.length > 50
                        ? item.description.slice(0, 50) + "..."
                        : item.description}
                    </td>
                    <td>{getStatusBadge(item.status)}</td>
                    <td>{new Date(item.created_at).toLocaleDateString()}</td>
                    <td className="text-center">
                      <Dropdown align="end">
                        <Dropdown.Toggle
                          variant="outline-secondary"
                          size="sm"
                          id={`aksi-${item.complaint_id}`}
                        >
                          <FaEllipsisV />
                        </Dropdown.Toggle>
                        <Dropdown.Menu>
                          <Dropdown.Header>Ubah Status</Dropdown.Header>
                          <Dropdown.Item
                            onClick={() =>
                              handleStatusChange(item.complaint_id, "menunggu")
                            }
                          >
                            ⏳ Menunggu
                          </Dropdown.Item>
                          <Dropdown.Item
                            onClick={() =>
                              handleStatusChange(item.complaint_id, "diproses")
                            }
                          >
                            🔄 Diproses
                          </Dropdown.Item>
                          <Dropdown.Item
                            onClick={() =>
                              handleStatusChange(item.complaint_id, "selesai")
                            }
                          >
                            ✅ Selesai
                          </Dropdown.Item>
                          <Dropdown.Divider />
                          <Dropdown.Item onClick={() => openDetail(item)}>
                            📋 Detail
                          </Dropdown.Item>
                        </Dropdown.Menu>
                      </Dropdown>
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          )}
          <div className="p-3 text-muted small border-top">
            Total {complaints.length} pengaduan
          </div>
        </Card.Body>
      </Card>

      <Modal
        show={showModal}
        onHide={() => setShowModal(false)}
        centered
        size="lg"
      >
        <Modal.Header closeButton>
          <Modal.Title>Detail Pengaduan</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {selected && (
            <div>
              <p>
                <strong>Karyawan:</strong>{" "}
                {selected.is_anonymous ? "Anonim" : selected.name || "-"}
              </p>
              <p>
                <strong>Divisi:</strong>{" "}
                {selected.is_anonymous ? "-" : selected.division || "-"}
              </p>
              <p>
                <strong>Status:</strong> {getStatusBadge(selected.status)}
              </p>
              <p>
                <strong>Tanggal:</strong>{" "}
                {new Date(selected.created_at).toLocaleString()}
              </p>
              <p>
                <strong>Isi Pengaduan:</strong>
              </p>
              <div
                className="bg-light p-3 rounded"
                style={{ whiteSpace: "pre-wrap" }}
              >
                {selected.description}
              </div>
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
