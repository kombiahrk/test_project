import React from "react";
import { Col, Row } from "react-bootstrap";
import { Navigate } from "react-router-dom";
import Dashboard from "../students/Dashboard";
import StudentSideBar from "../../layouts/nav/StudentSideBar";

const Home = () => {
  const userType = JSON.parse(localStorage.getItem("userDetails"))?.userType;

  // 🔐 Guard: only students allowed
  if (userType !== "student") {
    if (userType === "admin") {
      return <Navigate to="/admin-dashboard" replace />;
    }
    if (userType === "staff") {
      return <Navigate to="/staff-dashboard" replace />;
    }
    return <Navigate to="/login" replace />;
  }
  return (
    <>
      <Row>
        <Col xl={3} lg={3} sm={3}>
          <StudentSideBar />
        </Col>
        <Col>
          <Dashboard />
        </Col>
      </Row>
    </>
  );
};

export default Home;
