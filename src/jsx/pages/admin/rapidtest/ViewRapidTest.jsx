// src/jsx/pages/ViewRapidTest.jsx
import React from "react";
import { Row, Col, Card, Button, Breadcrumb } from "react-bootstrap";
import { FaRocket, FaFilter, FaQuestionCircle } from "react-icons/fa";

const ViewRapidTest = () => {
  return (
    <div className="container-fluid p-3">
      {/* Header */}
      <h5 className="mb-3 text-primary">Rapid Test Details</h5>

      {/* Breadcrumb */}
      <Breadcrumb>
        <Breadcrumb.Item href="#">Home</Breadcrumb.Item>
        <Breadcrumb.Item href="#">rapid_tests</Breadcrumb.Item>
        <Breadcrumb.Item active>Rapid Test Details</Breadcrumb.Item>
      </Breadcrumb>

      {/* Top Info Cards */}
      <Row className="mb-4">
        <Col md={4}>
          <Card className="p-3 text-center shadow-sm">
            <FaRocket size={24} className="text-danger mb-2" />
            <h6>Rapid 1D 15R</h6>
            <small className="text-muted">Name</small>
          </Card>
        </Col>
        <Col md={4}>
          <Card className="p-3 text-center shadow-sm">
            <FaFilter size={24} className="text-warning mb-2" />
            <h6>Rapid 1D 15R</h6>
            <small className="text-muted">Name</small>
          </Card>
        </Col>
        <Col md={4}>
          <Card className="p-3 text-center shadow-sm">
            <FaQuestionCircle size={24} className="text-primary mb-2" />
            <h6>100</h6>
            <small className="text-muted">Questions</small>
          </Card>
        </Col>
      </Row>

      {/* Q & A Section */}
      <Card className="p-3 shadow-sm">
        <div className="d-flex justify-content-between align-items-center mb-3">
          <h6 className="mb-0">
            Q &amp; A : <span className="fw-bold">Rapid 1D 15R</span>
          </h6>
          <div>
            <Button variant="secondary" size="sm" className="me-2">
              Rapid Tests
            </Button>
            <Button variant="primary" size="sm">
              Edit
            </Button>
          </div>
        </div>

        {/* Tabs */}
        <div className="mb-3">
          {["A","B","C","D","E","F","G","H","I","J"].map((item) => (
            <Button
              key={item}
              variant="primary"
              size="sm"
              className="me-2 mb-2"
            >
              Rapid {item}
            </Button>
          ))}
        </div>

        <Button variant="primary" size="sm" className="mb-3">
          See and Visualise
        </Button>

        {/* Table */}
        <div className="table-responsive">
          <table className="table table-bordered text-center">
            <thead>
              <tr>
                {[...Array(10)].map((_, i) => (
                  <th key={i}>Rapid A - {i + 1}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {[...Array(6)].map((_, rowIndex) => (
                <tr key={rowIndex}>
                  {[...Array(10)].map((_, colIndex) => (
                    <td key={colIndex}>{Math.floor(Math.random() * 15) - 7}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
};

export default ViewRapidTest;