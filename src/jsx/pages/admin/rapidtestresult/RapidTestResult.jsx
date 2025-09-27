// src/pages/RapidTestResults.jsx
import React, { useState } from "react";
import { Row, Col, Card, Form, Button, Table, InputGroup } from "react-bootstrap";
import { Link } from "react-router-dom";

const RapidTestResult = () => {
  const [students] = useState([
    { name: "MAANASI. B", roll: "PRODIGY 1000031", calibre: "Genius", branch: "Madambakkam" },
    { name: "THARUN. M", roll: "PRODIGY 1000321", calibre: "Genius", branch: "Madambakkam" },
    { name: "AAYUSH. S", roll: "PRODIGY 1000368", calibre: "Virtuoso", branch: "Madambakkam" },
    { name: "MEENAAKSHI. S", roll: "PRODIGY 1000375", calibre: "Virtuoso", branch: "Madambakkam" },
    { name: "GAASVI. M", roll: "PRODIGY 1000391", calibre: "Adept", branch: "Madambakkam" },
    { name: "SATHYANARAYANAN. K", roll: "PRODIGY 1000392", calibre: "Genius", branch: "Madambakkam" },
    { name: "BIRANATHI. B", roll: "PRODIGY 1000410", calibre: "Genius", branch: "Madambakkam" },
    { name: "NEHARIKA. H", roll: "PRODIGY 1000426", calibre: "Adept", branch: "Madambakkam" },
  ]);

  return (
    <div className="container mt-4">
      {/* Page Title */}
      <Row className="mb-3">
        <Col>
          <h5 className="fw-bold text-primary">Rapid Test Results</h5>
          <nav style={{ fontSize: "14px" }}>
            <Link to="/">Home</Link> &gt; <span>Rapid Test Results</span> &gt;{" "}
            <span>Students</span>
          </nav>
        </Col>
      </Row>

      <Card className="p-3 shadow-sm">
        <div className="d-flex justify-content-between align-items-center mb-3">
          <h6 className="fw-bold">All Students</h6>

          <div className="d-flex gap-2">
            <Form.Control type="date" />
            <Form.Control type="date" />
            <Button variant="primary">
              <i className="fa fa-download me-1" />
              Download
            </Button>
            <InputGroup>
              <Form.Control placeholder="Search" />
            </InputGroup>
          </div>
        </div>

        {/* Table */}
        <Table bordered hover responsive>
          <thead className="table-light">
            <tr>
              <th>Name</th>
              <th>Roll Number</th>
              <th>Calibre</th>
              <th>Branch</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {students.map((stu, index) => (
              <tr key={index}>
                <td className="fw-semibold">{stu.name}</td>
                <td>{stu.roll}</td>
                <td>{stu.calibre}</td>
                <td>{stu.branch}</td>
                <td>
                  <Button variant="primary" size="sm">
                    <i className="fa fa-eye" />
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </Table>
      </Card>
    </div>
  );
};

export default RapidTestResult;
