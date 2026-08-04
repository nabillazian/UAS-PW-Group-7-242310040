import React, { useState, useEffect } from "react";
import Layout from "../components/Layout/Layout";
import { Row, Col, Card, Form, Button, Alert } from "react-bootstrap";
import { toast } from "react-toastify";
import { updateName, updateProfile, uploadProfilePicture } from "../api/api";

const BASE_URL = "http://localhost:5000/api";

export default function Profile() {
  const [user, setUser] = useState({
    id: "",
    name: "",
    username: "",
    profilePicture: null,
  });
  const [name, setName] = useState("");
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem("user");
    if (stored) {
      const parsed = JSON.parse(stored);
      setUser({
        id: parsed.userId || parsed.employeeId,
        name: parsed.name || "HR User",
        username: parsed.username,
        profilePicture: parsed.profile_picture || null,
      });
      setName(parsed.name || "HR User");
    }
  }, []);

  // UPDATE NAMA
  const handleUpdateName = async (e) => {
    e.preventDefault();
    if (!name.trim()) {
      toast.error("Nama tidak boleh kosong");
      return;
    }
    setLoading(true);
    try {
      const res = await updateName(user.id, name);
      if (res.data.success) {
        toast.success("Nama berhasil diperbarui!");
        const stored = JSON.parse(localStorage.getItem("user"));
        stored.name = name;
        localStorage.setItem("user", JSON.stringify(stored));
        setUser((prev) => ({ ...prev, name }));
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Gagal update nama");
    } finally {
      setLoading(false);
    }
  };

  // GANTI PASSWORD
  const handleChangePassword = async (e) => {
    e.preventDefault();
    setError("");
    if (!oldPassword || !newPassword || !confirmPassword) {
      setError("Semua field password wajib diisi");
      return;
    }
    if (newPassword !== confirmPassword) {
      setError("Password baru dan konfirmasi tidak cocok");
      return;
    }
    if (newPassword.length < 4) {
      setError("Password minimal 4 karakter");
      return;
    }

    setLoading(true);
    try {
      const res = await updateProfile(user.id, {
        currentPassword: oldPassword,
        newPassword: newPassword,
      });
      if (res.data.success) {
        toast.success("Password berhasil diubah!");
        setOldPassword("");
        setNewPassword("");
        setConfirmPassword("");
      }
    } catch (err) {
      setError(err.response?.data?.message || "Gagal mengubah password");
    } finally {
      setLoading(false);
    }
  };

  // UPLOAD FOTO PROFIL
  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (file.size > 2 * 1024 * 1024) {
      toast.error("Ukuran file maksimal 2MB");
      return;
    }
    const allowed = ["image/jpeg", "image/jpg", "image/png", "image/gif"];
    if (!allowed.includes(file.type)) {
      toast.error("Hanya file gambar (JPEG, PNG, GIF) yang diizinkan");
      return;
    }

    setUploading(true);
    const formData = new FormData();
    formData.append("profile_picture", file);

    try {
      const res = await uploadProfilePicture(user.id, formData);
      if (res.data.success) {
        toast.success("Foto profil berhasil diupload!");
        const newPic = res.data.profile_picture;
        const stored = JSON.parse(localStorage.getItem("user"));
        stored.profile_picture = newPic;
        localStorage.setItem("user", JSON.stringify(stored));
        setUser((prev) => ({ ...prev, profilePicture: newPic }));
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Gagal upload foto");
    } finally {
      setUploading(false);
    }
  };

  const getImageUrl = (path) => {
    if (!path) return null;
    const timestamp = new Date().getTime();
    return `${BASE_URL.replace("/api", "")}${path}?t=${timestamp}`;
  };

  return (
    <Layout>
      <h2 className="fw-bold">Account Settings</h2>
      <p className="text-muted">
        Manage your profile information and security credentials.
      </p>

      <Row className="g-3">
        {/* PROFILE */}
        <Col xs={12} lg={6}>
          <Card className="shadow-sm border-0">
            <Card.Body>
              <h5 className="fw-semibold">PROFILE</h5>
              <div className="mb-3">
                <div className="text-muted small">Profile Photo</div>
                <div className="d-flex align-items-center gap-2 flex-wrap">
                  {user.profilePicture ? (
                    <img
                      key={user.profilePicture}
                      src={getImageUrl(user.profilePicture)}
                      alt="Profile"
                      style={{
                        width: 80,
                        height: 80,
                        borderRadius: "50%",
                        objectFit: "cover",
                      }}
                    />
                  ) : (
                    <div
                      className="bg-light rounded-circle d-flex align-items-center justify-content-center"
                      style={{ width: 80, height: 80 }}
                    >
                      <span className="fs-1">👤</span>
                    </div>
                  )}
                  <div>
                    <Button
                      variant="outline-primary"
                      size="sm"
                      disabled={uploading}
                      onClick={() =>
                        document.getElementById("fileInput").click()
                      }
                    >
                      {uploading ? "Uploading..." : "Upload New"}
                    </Button>
                    <input
                      id="fileInput"
                      type="file"
                      accept="image/*"
                      style={{ display: "none" }}
                      onChange={handleFileChange}
                    />
                    <small className="text-muted d-block">
                      PNG, JPG or GIF. Max 2MB.
                    </small>
                  </div>
                </div>
              </div>

              <Form onSubmit={handleUpdateName}>
                <Form.Group className="mb-2">
                  <Form.Label>Name</Form.Label>
                  <Form.Control
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                  />
                </Form.Group>
                <Button type="submit" variant="primary" disabled={loading}>
                  {loading ? "Menyimpan..." : "Update Name"}
                </Button>
              </Form>
            </Card.Body>
          </Card>
        </Col>

        <Col xs={12} lg={6}>
          <Card className="shadow-sm border-0">
            <Card.Body>
              <h5 className="fw-semibold">GANTI PASSWORD</h5>
              {error && <Alert variant="danger">{error}</Alert>}
              <Form onSubmit={handleChangePassword}>
                <Form.Group className="mb-2">
                  <Form.Label>Password Lama</Form.Label>
                  <Form.Control
                    type="password"
                    placeholder="******"
                    value={oldPassword}
                    onChange={(e) => setOldPassword(e.target.value)}
                    required
                  />
                </Form.Group>
                <Form.Group className="mb-2">
                  <Form.Label>Password Baru</Form.Label>
                  <Form.Control
                    type="password"
                    placeholder="Enter new password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    required
                  />
                </Form.Group>
                <Form.Group className="mb-3">
                  <Form.Label>Konfirmasi Password</Form.Label>
                  <Form.Control
                    type="password"
                    placeholder="Repeat new password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required
                  />
                </Form.Group>
                <Button type="submit" variant="primary" disabled={loading}>
                  {loading ? "Menyimpan..." : "Update Account"}
                </Button>
              </Form>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Layout>
  );
}
