import React, { useState } from "react";
import { Offcanvas, Navbar, Button } from "react-bootstrap";
import { FaBars } from "react-icons/fa";
import Sidebar from "./Sidebar";

export default function Layout({ children }) {
  const [show, setShow] = useState(false);

  return (
    <>
      {/* NAVBAR MOBILE  */}
      <Navbar bg="light" expand="md" className="d-md-none p-3 shadow-sm">
        <Button variant="outline-primary" onClick={() => setShow(true)}>
          <FaBars size={20} />
        </Button>
        <Navbar.Brand className="fw-bold text-primary ms-2">
          StayForce
        </Navbar.Brand>
      </Navbar>

      <div className="d-flex">
        {/*SIDEBAR DESKTOP*/}
        <div
          className="d-none d-md-block"
          style={{
            height: "100vh",
            position: "sticky",
            top: 0,
            overflowY: "auto",
            flexShrink: 0,
          }}
        >
          <Sidebar isMobile={false} />
        </div>

        {/* SIDEBAR MOBILE */}
        <Offcanvas
          show={show}
          onHide={() => setShow(false)}
          placement="start"
          className="p-0"
          style={{ maxWidth: "280px" }}
        >
          <Offcanvas.Header closeButton className="bg-primary text-white">
            <Offcanvas.Title className="fw-bold text-white">
              StayForce
            </Offcanvas.Title>
          </Offcanvas.Header>
          <Offcanvas.Body className="p-0">
            <Sidebar isMobile={true} />
          </Offcanvas.Body>
        </Offcanvas>

        {/* KONTEN UTAMA */}
        <div
          className="flex-grow-1 p-3 p-md-4 bg-light"
          style={{ minHeight: "100vh" }}
        >
          {children}
        </div>
      </div>
    </>
  );
}
