import React, { useEffect, useState } from "react";
import {
  Card,
  Row,
  Col,
  Button,
  Table,
  Form,
  Spinner,
  Alert,
} from "react-bootstrap";
import { Link } from "react-router-dom";
import axios from "axios";

const API_URL = "https://darkviolet-sardine-199164.hostingersite.com/api/show-book-issue";

const TOKEN =
  "eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9.eyJpc3MiOiJodHRwczovL2Rhcmt2aW9sZXQtc2FyZGluZS0xOTkxNjQuaG9zdGluZ2Vyc2l0ZS5jb20vYXBpL2xvZ2luIiwiaWF0IjoxNzU5NDU1NjYzLCJleHAiOjE3NTk0NTkyNjMsIm5iZiI6MTc1OTQ1NTY2MywianRpIjoiM2NjQXZ0MmRBUmkyaWtCeiIsInN1YiI6IjUyOSIsInBydiI6IjIzYmQ1Yzg5NDlmNjAwYWRiMzllNzAxYzQwMDg3MmRiN2E1OTc2ZjcifQ.6eWJwC20z4caijKEsJ654IkGyKERoZpXJ_lx2y8Bekc";

const ViewBookIssue = () => {
  const [student, setStudent] = useState(null);
  const [assessments, setAssessments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await axios.get(API_URL, {
          headers: {
            Authorization: `Bearer ${TOKEN}`,
            Accept: "application/json",
          },
        });
        // console.log("API Response:", res.data);

        if (res.data.status) {
          setStudent(res.data.user);
          setAssessments(res.data.answers || []);
        } else {
          setError(res.data.message || "Failed to fetch data");
        }
      } catch (err) {
        console.error("Error in fetchData:", err);
        setError("Network or server error");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="d-flex justify-content-center mt-5">
        <Spinner animation="border" />
      </div>
    );
  }

  if (error) {
    return (
      <Alert variant="danger" className="mt-3">
        {error}
      </Alert>
    );
  }

  return (
    <div className="container mt-3">
      {/* Header */}
      <div className="mb-3">
        <h5>
          <Link to="/">Home</Link> / <Link to="/students">Students</Link> /{" "}
          <span>Book Issue</span>
        </h5>
      </div>

      {student && (
        <>
          {/* Student Info */}
          <Row className="mb-3">
            <Col md={4}>
              <Card className="text-center text-white bg-primary">
                <Card.Body className="d-flex align-items-center justify-content-center">
                  <i className="bi bi-person fs-2 me-4"></i>
                  <div>
                    <h5 className="mb-0">{student.name}</h5>
                    <small>Student Name</small>
                  </div>
                </Card.Body>
              </Card>
            </Col>
            <Col md={4}>
              <Card className="text-center text-white bg-primary">
                <Card.Body className="d-flex align-items-center justify-content-center">
                  <i className="bi bi-funnel fs-2 me-3"></i>
                  <div>
                    <h5 className="mb-0">{student.level}</h5>
                    <small>Present Calibre</small>
                  </div>
                </Card.Body>
              </Card>
            </Col>
            <Col md={4}>
              <Card className="text-center text-white bg-primary">
                <Card.Body className="d-flex align-items-center justify-content-center">
                  <i className="bi bi-geo-alt fs-2 me-3"></i>
                  <div>
                    <h5 className="mb-0">{student.location}</h5>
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

              {/* You can insert a dropdown or filter if needed */}
              <Row className="mb-3">
                <Col md={3} className="ms-auto">
                  <Form.Select disabled>
                    <option>Select</option>
                    <option>Calibre 1</option>
                    <option>Calibre 2</option>
                  </Form.Select>
                </Col>
                <Col md="auto">
                  <Button variant="success" disabled>
                    Submit
                  </Button>
                </Col>
              </Row>

              <Table bordered hover responsive>
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Test Name</th>
                    <th>Test Date & Time</th>
                    <th>Score</th>
                    <th>Result</th>
                    <th>Book Issue Date</th>
                  </tr>
                </thead>
                <tbody>
                  {assessments.length > 0 ? (
                    assessments.map((a, index) => {
                      return (
                        <tr key={a.id}>
                          <td>{index + 1}</td>
                          <td>{a.test_name}</td>
                          <td>
                            {a.test_start_date} {a.test_start_time}
                          </td>
                          <td>
                            {a.score} / {a.total_score}
                          </td>
                          <td>
                            {a.result != null
                              ? a.result
                              : "Pending"}
                          </td>
                          <td>
                            {a.book_issue_date || "Not Issued"}
                          </td>
                        </tr>
                      );
                    })
                  ) : (
                    <tr>
                      <td colSpan="6" className="text-center text-muted">
                        No Assessment Tests Taken Yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </Table>

              <div className="d-flex justify-content-end">
                <Button variant="secondary" className="me-2">
                  Back
                </Button>
                <Button variant="success" disabled>
                  Submit
                </Button>
              </div>
            </Card.Body>
          </Card>
        </>
      )}
    </div>
  );
};

export default ViewBookIssue;
