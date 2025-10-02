import React from "react";
import { Card, Row, Col, Button, Table, Form } from "react-bootstrap";
import { Link } from "react-router-dom";

const ViewBookIssue = () => {
  return (
    <div className="container mt-3">
      {/* Header */}
      <div className="mb-3">
        <h5>
          <Link to="/">Home</Link> / <Link to="/students">Students</Link> /{" "}
          <span>Book Issue</span>
        </h5>
      </div>

      {/* Student Info */}
      <Row className="mb-3">
        <Col md={4}>
          <Card className="text-center text-white bg-primary">
            <Card.Body className="d-flex align-items-center justify-content-center">
  {/* Left Icon */}
  <i className="bi bi-person fs-2 me-4" style={{marginRight:"50px"}}></i>

  {/* Right Text */}
  <div>
    <h5 className="mb-0">AALIYA SITHICK</h5>
    <small>Student Name</small>
  </div>
</Card.Body>

          </Card>
        </Col>
        <Col md={4}>
          <Card className="text-center text-white bg-primary">
            <Card.Body className="d-flex align-items-center justify-content-center">
  {/* Left Icon */}
  <i className="bi bi-funnel fs-2 me-3"></i>

  {/* Right Text */}
  <div>
    <h5 className="mb-0">Winner</h5>
    <small>Present Calibre</small>
  </div>
</Card.Body>

          </Card>
        </Col>
        <Col md={4}>
          <Card className="text-center text-white bg-primary">
            <Card.Body className="d-flex align-items-center justify-content-center">
  {/* Left Icon */}
  <i className="bi bi-geo-alt fs-2 me-3"></i>

  {/* Right Text */}
  <div>
    <h5 className="mb-0">Madambakkam</h5>
    <small>Branch</small>
  </div>
</Card.Body>

          </Card>
        </Col>
      </Row>

      {/* Assessment Results */}
      <Card>
        <Card.Body>
          <h6>Assessment Results</h6>
          <Row className="mb-3">
            <Col md={3} className="ms-auto">
              <Form.Select>
                <option>Select</option>
                <option>Calibre 1</option>
                <option>Calibre 2</option>
              </Form.Select>
            </Col>
            <Col md="auto">
              <Button variant="success">Submit</Button>
            </Col>
          </Row>

          {/* Table */}
          <Table bordered hover responsive>
            <thead>
              <tr>
                <th>#</th>
                <th>Name</th>
                <th>Test Date & Time</th>
                <th>Score</th>
                <th>Result</th>
                <th>Book Issue Date</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td colSpan="6" className="text-center text-muted">
                  No Assessment Tests Taken Yet.
                </td>
              </tr>
            </tbody>
          </Table>

          {/* Footer Buttons */}
          <div className="d-flex justify-content-end">
            <Button variant="secondary" className="me-2">
              Back
            </Button>
            <Button variant="success">Submit</Button>
          </div>
        </Card.Body>
      </Card>
    </div>
  );
};

export default ViewBookIssue;
