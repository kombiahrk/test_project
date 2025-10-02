// src/jsx/pages/BookIssue.jsx
import React, { useState } from "react";
import { Container, Row, Col, Card, Button, Table, Form, InputGroup, Breadcrumb } from "react-bootstrap";
import { FaDownload, FaEye } from "react-icons/fa";

const BookIssue = () => {
  const [search, setSearch] = useState("");

  // Sample student data (replace with API later)
  const students = [
    { branch: "Madambakkam", roll: "PRODIGY 1000748", name: "AADHIRA. B", calibre: "Nimble" },
    { branch: "Madambakkam", roll: "PRODIGY 1001078", name: "AALIYA SITHICK", calibre: "Winner" },
    { branch: "Madambakkam", roll: "PRODIGY 1000355", name: "AANYA BHARATH", calibre: "Ace" },
    { branch: "Madambakkam", roll: "PRODIGY 1000828", name: "AARAN AYYAPPASWAMY. A", calibre: "Nimble" },
    { branch: "Madambakkam", roll: "PRODIGY 1000810", name: "AARANYA. R. M", calibre: "Nimble" },
    { branch: "Madambakkam", roll: "PRODIGY 1000368", name: "AYUSH. S", calibre: "Virtuoso" },
    { branch: "Madambakkam", roll: "PRODIGY 1001185", name: "ABBURI DASAN", calibre: "Nimble" },
    { branch: "Madambakkam", roll: "PRODIGY 1001184", name: "ABBURI HITHIKA", calibre: "Nimble" },
    { branch: "Madambakkam", roll: "PRODIGY 1000993", name: "ABHINAV SANTHOSH", calibre: "Winner" },
    { branch: "Madambakkam", roll: "PRODIGY 1001120", name: "ADHITH KRISHNA. A", calibre: "Nimble" },
  ];

  const filteredStudents = students.filter(
    (s) =>
      s.roll.toLowerCase().includes(search.toLowerCase()) ||
      s.name.toLowerCase().includes(search.toLowerCase()) ||
      s.calibre.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <Container fluid className="mt-3">
 {/* Page Header Row */}
<Row className="mb-3 align-items-center">
  <Col xs="9">
    <h4 className="mb-0">Book Issue</h4>
  </Col>
  <Col xs="3" className="text-end">
    <Breadcrumb className="mb-0">
      <Breadcrumb.Item href="#">Home</Breadcrumb.Item>
      <Breadcrumb.Item active>Book Issue</Breadcrumb.Item>
      <Breadcrumb.Item active>Students</Breadcrumb.Item>
    </Breadcrumb>
  </Col>
</Row>



      <Card>
        <Card.Body>
          <h5 className="mb-3">All Students</h5>
          <Row className="mb-3">
            <Col md={3}><h5>From</h5>
              <Form.Control type="date" placeholder="From" />
            </Col>
            <Col md={3}><h5>To</h5>
              <Form.Control type="date" placeholder="To" />
            </Col>
            <Col md={2} style={{marginTop:"30px"}}>
              <Button variant="primary" className="w-100">
                <FaDownload className="me-2" />
                Download
              </Button>
            </Col>
            <Col md={4} style={{ marginTop: "80px" }}>
  <InputGroup>
    <InputGroup.Text>
      <i className="bi bi-search"></i> {/* Bootstrap search icon */}
    </InputGroup.Text>
    <Form.Control
      type="text"
      placeholder="Search"
      value={search}
      onChange={(e) => setSearch(e.target.value)}
    />
  </InputGroup>
</Col>

          </Row>

          {/* Student Table */}
          <Table striped bordered hover responsive>
            <thead>
              <tr>
                <th>Branch</th>
                <th>Roll Number</th>
                <th>Name</th>
                <th>Calibre</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredStudents.map((s, index) => (
                <tr key={index}>
                  <td>{s.branch}</td>
                  <td>{s.roll}</td>
                  <td>{s.name}</td>
                  <td>{s.calibre}</td>
                  <td>
                    <Button variant="primary" size="sm">
                      <FaEye />
                    </Button>
                  </td>
                </tr>
              ))}
              {filteredStudents.length === 0 && (
                <tr>
                  <td colSpan="5" className="text-center">
                    No records found
                  </td>
                </tr>
              )}
            </tbody>
          </Table>
        </Card.Body>
      </Card>
    </Container>
  );
};

export default BookIssue;
