// src/jsx/pages/ViewBookIssue.jsx
import React, { useEffect, useState, useMemo } from "react";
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
import { Link, useParams } from "react-router-dom";
import axios from "axios";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";

const API_BASE = "https://darkviolet-sardine-199164.hostingersite.com/api";

const ViewBookIssue = () => {
  const { id } = useParams(); // fetch student id from URL
  const [student, setStudent] = useState(null);
  const [assessments, setAssessments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Dynamic token from localStorage
  const token = useMemo(() => {
    const userDetailsString = localStorage.getItem("userDetails");
    if (!userDetailsString) return null;
    try {
      const userDetails = JSON.parse(userDetailsString);
      return userDetails?.idToken || null;
    } catch (err) {
      console.error("Error parsing userDetails:", err);
      return null;
    }
  }, []);

  // Helper to capitalize status
  const capitalize = (str) => (str ? str.charAt(0).toUpperCase() + str.slice(1) : str);

  // Fetch student & assessments
  useEffect(() => {
    if (!token) {
      setError("No token found. Please login.");
      setLoading(false);
      return;
    }

    const fetchData = async () => {
      try {
        const res = await axios.post(
          `${API_BASE}/show-book-issue`,
          { user_id: id },
          { headers: { Authorization: `Bearer ${token}` } }
        );

        if (res.data.status) {
          const userData = res.data.user;

          // Map answers and extract status/amount from payment
          const answers = (res.data.answers || []).map((a) => ({
            ...a,
            status: a.payment?.status ? capitalize(a.payment.status) : "Unpaid",
            amount: a.payment?.amount || "",
          }));

          setStudent(userData);
          setAssessments(answers);
        } else {
          setError(res.data.message || "Failed to fetch data");
        }
      } catch (err) {
        console.error("Fetch error:", err.response || err.message);
        setError("Network or server error");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [id, token]);

  // Update assessment row functions
  const handleStatusChange = (index, value) => {
    const updated = [...assessments];
    updated[index].status = value;
    setAssessments(updated);
  };

  const handleAmountChange = (index, value) => {
    const updated = [...assessments];
    updated[index].amount = value;
    setAssessments(updated);
  };

  const handleBookIssueDateChange = (index, date) => {
    const updated = [...assessments];
    updated[index].book_issue_date = date.toISOString().split("T")[0];
    setAssessments(updated);
  };

  // Submit updated book issue
  const handleSubmit = async () => {
    if (!student || assessments.length === 0) return;
    if (!token) {
      alert("No token found. Please login.");
      return;
    }

    setSubmitting(true);

    try {
      for (let a of assessments) {
        if (!a.book_issue_date || a.score == null) continue;

        const payload = {
          user_id: String(student.id),
          answer_id: String(a.id),
          result: String(a.score),
          book_issue_date: a.book_issue_date,
          new_level_id: String(student.level_id || 0),
          status: a.status,
          amount: a.amount,
        };

        const res = await axios.post(`${API_BASE}/update-book-issue`, payload, {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        });

        if (!res.data.status) {
          throw new Error(res.data.message || "API returned failure");
        }
      }

      alert("Book Issue Updated Successfully!");
    } catch (err) {
      console.error("Submit error:", err.response?.data || err.message);
      alert("Failed to update Book Issue. Check console for details.");
    } finally {
      setSubmitting(false);
    }
  };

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
      <div className="mb-3">
        <h5>
          <Link to="/">Home</Link> / <Link to="/book-issue">Book Issue</Link> /{" "}
          <span>{student?.name || "Student"}</span>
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

          {/* Assessments Table */}
          <Card>
            <Card.Body>
              <h6>Assessment Results</h6>
              <Table bordered hover responsive>
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Test Name</th>
                    <th>Test Date & Time</th>
                    <th>Score</th>
                    <th>Receipt Date</th>
                    <th>Status</th>
                    <th>Amount</th>
                    <th>Book Issue Date</th>
                  </tr>
                </thead>
                <tbody>
                  {assessments.length > 0 ? (
                    assessments.map((a, index) => (
                      <tr key={a.id}>
                        <td>{index + 1}</td>
                        <td>{a.test_name}</td>
                        <td>
                          {a.test_start_date} {a.test_start_time}
                        </td>
                        <td>
                          {a.score} / {a.total_score}
                        </td>
                        <td>{a.book_issue_date || "Not Issued"}</td>
                        <td>
                          <Form.Select
                            value={a.status || "Unpaid"}
                            onChange={(e) =>
                              handleStatusChange(index, e.target.value)
                            }
                          >
                            <option value="Paid">Paid</option>
                            <option value="Unpaid">Unpaid</option>
                          </Form.Select>
                        </td>
                        <td>
                          <Form.Control
                            type="number"
                            value={a.amount || ""}
                            placeholder="Enter amount"
                            onChange={(e) =>
                              handleAmountChange(index, e.target.value)
                            }
                          />
                        </td>
                        <td>
                          <DatePicker
                            selected={
                              a.book_issue_date
                                ? new Date(a.book_issue_date)
                                : null
                            }
                            onChange={(date) =>
                              handleBookIssueDateChange(index, date)
                            }
                            dateFormat="yyyy-MM-dd"
                            placeholderText="Select date"
                            className="form-control"
                          />
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="8" className="text-center text-muted">
                        No Assessment Tests Taken Yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </Table>

              <div className="d-flex justify-content-end">
                <Link to="/book-issue">
                  <Button variant="secondary" className="me-2">
                    Back
                  </Button>
                </Link>
                <Button
                  variant="success"
                  onClick={handleSubmit}
                  disabled={submitting}
                >
                  {submitting ? "Submitting..." : "Submit"}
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
