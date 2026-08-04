import React from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Nav, Button } from "react-bootstrap";
import "./Sidebar.css";

const menuItems = [
  { path: "/dashboard", icon: "📊", label: "Dashboard" },
  { path: "/employees", icon: "👥", label: "Employees" },
  { path: "/questionnaires", icon: "📋", label: "Questionnaire" },
  { path: "/reports", icon: "📈", label: "Reports" },
  { path: "/complaints", icon: "📢", label: "Pengaduan" },
  { path: "/profile", icon: "⚙️", label: "Settings" },
];

export default function Sidebar({ isMobile = false }) {
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/");
  };

  return (
    <div className={`sidebar ${isMobile ? "sidebar-mobile" : ""}`}>
      {/* Brand */}
      <div className="sidebar-brand">
        <h4>🏢 StayForce</h4>
        <small>HR Risk Intelligence</small>
      </div>

      <Nav className="flex-column flex-grow-1">
        {menuItems.map((item) => (
          <Nav.Link
            key={item.path}
            as={Link}
            to={item.path}
            className={`sidebar-link ${location.pathname === item.path ? "active" : ""}`}
          >
            <span>{item.icon}</span>
            {item.label}
          </Nav.Link>
        ))}
      </Nav>

      <div className="mt-auto pt-3 border-top border-secondary">
        <div className="text-white-50 small mb-2">Support</div>
        <Button
          variant="outline-light"
          size="sm"
          className="w-100"
          onClick={handleLogout}
        >
          Sign Out
        </Button>
      </div>
    </div>
  );
}
