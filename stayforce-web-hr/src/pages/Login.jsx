import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { login } from "../api/api";
import {
  Container,
  Row,
  Col,
  Card,
  Form,
  Button,
  Alert,
} from "react-bootstrap";
import { FaEye, FaEyeSlash } from "react-icons/fa";

export default function Login() {
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await login(username, password);
      if (response.data.success) {
        const user = response.data.user;
        const role = user.role;

        if (role !== "hr" && role !== "admin") {
          setError(
            "Akun ini tidak memiliki akses ke web. Gunakan aplikasi mobile.",
          );
          setLoading(false);
          return;
        }

        localStorage.setItem("token", response.data.token);
        localStorage.setItem("user", JSON.stringify(user));

        navigate("/dashboard");
      } else {
        setError(response.data.message || "Username atau password salah");
      }
    } catch (err) {
      console.error("Login error:", err);
      setError("Gagal terhubung ke server. Periksa koneksi.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container
      fluid
      className="vh-100 d-flex align-items-center justify-content-center bg-light"
    >
      <Row className="w-100 justify-content-center">
        <Col xs={12} sm={10} md={8} lg={6} xl={5}>
          <Card className="shadow-lg border-0 rounded-4 p-4 p-md-5">
            <div className="text-center mb-4">
              <h1 className="fw-bold text-primary" style={{ fontSize: "2rem" }}>
                StayForce HR
              </h1>
              <p className="text-muted" style={{ fontSize: "0.9rem" }}>
                HR Intelligence Platform
              </p>
            </div>

            <h4
              className="fw-semibold text-center"
              style={{ color: "#1a3a5c" }}
            >
              Login
            </h4>
            <p className="text-muted small text-center mb-4">
              Access your dashboard with your credentials.
            </p>

            {error && <Alert variant="danger">{error}</Alert>}

            <Form onSubmit={handleSubmit}>
              <Form.Group className="mb-3">
                <Form.Label
                  className="fw-semibold"
                  style={{ color: "#1a3a5c" }}
                >
                  Username
                </Form.Label>
                <Form.Control
                  type="text"
                  placeholder="Enter your username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  required
                  className="py-2"
                  style={{ borderRadius: 10, borderColor: "#d1d9e6" }}
                />
              </Form.Group>

              <Form.Group className="mb-3">
                <Form.Label
                  className="fw-semibold"
                  style={{ color: "#1a3a5c" }}
                >
                  Password
                </Form.Label>
                <div style={{ position: "relative" }}>
                  <Form.Control
                    type={showPassword ? "text" : "password"}
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    className="py-2"
                    style={{
                      borderRadius: 10,
                      borderColor: "#d1d9e6",
                      paddingRight: "45px",
                    }}
                  />
                  <Button
                    variant="link"
                    style={{
                      position: "absolute",
                      right: 10,
                      top: "50%",
                      transform: "translateY(-50%)",
                      color: "#6c757d",
                      padding: 0,
                      textDecoration: "none",
                    }}
                    onClick={() => setShowPassword(!showPassword)}
                    type="button"
                  >
                    {showPassword ? (
                      <FaEyeSlash size={20} />
                    ) : (
                      <FaEye size={20} />
                    )}
                  </Button>
                </div>
              </Form.Group>

              <Button
                type="submit"
                variant="primary"
                className="w-100 py-2 fw-semibold"
                disabled={loading}
                style={{
                  backgroundColor: "#1a3a5c",
                  borderColor: "#1a3a5c",
                  borderRadius: 10,
                }}
              >
                {loading ? "Loading..." : "Masuk Ke Dashboard →"}
              </Button>
            </Form>
          </Card>
        </Col>
      </Row>
    </Container>
  );
}
