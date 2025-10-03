// src/jsx/pages/ViewBookIssue.jsx
import React, { useEffect, useState, useMemo, useCallback } from "react";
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
  const { id } = useParams();

  const [student, setStudent] = useState(null);
  const [assessments, setAssessments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const [calibreLevels, setCalibreLevels] = useState([]);
  const [levelsLoading, setLevelsLoading] = useState(true);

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

  const capitalize = (str) =>
    str ? str.charAt(0).toUpperCase() + str.slice(1) : str;

  // Fetch student & assessments
  const fetchData = useCallback(async () => {
    if (!token) {
      setError("No token found. Please login.");
      setLoading(false);
      return;
    }
    try {
      const res = await axios.post(
        `${API_BASE}/show-book-issue`,
        { user_id: id },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (res.data.status) {
        const userData = res.data.user;

        const answers = (res.data.answers || []).map((a) => ({
          ...a,
          status: a.payment?.status
            ? capitalize(a.payment.status)
            : "Unpaid",
          amount: a.payment?.amount || "",
        }));

        setStudent({
          ...userData,
          new_level_id: userData.level_id || "",
        });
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
  }, [id, token]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Fetch calibre levels
  useEffect(() => {
    if (!token) return;

    const fetchLevels = async () => {
      try {
        const res = await axios.get(`${API_BASE}/get-calibre`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (res.data.status) {
          setCalibreLevels(res.data.data || []);

          // Pre-select student’s current level if not already set
          setStudent((prev) =>
            prev && !prev.new_level_id
              ? { ...prev, new_level_id: prev.level_id }
              : prev
          );
        }
      } catch (err) {
        console.error("Failed to fetch calibre levels:", err);
      } finally {
        setLevelsLoading(false);
      }
    };

    fetchLevels();
  }, [token]);

  // Assessment update handlers
  const handleReceiptDateChange = (index, date) => {
    const updated = [...assessments];
    updated[index].receipt_date = date?.toISOString().split("T")[0];
    setAssessments(updated);
  };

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
    updated[index].book_issue_date = date?.toISOString().split("T")[0];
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
          new_level_id: String(student.new_level_id || student.level_id || 0),
          receipt_date: a.receipt_date || null,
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
      fetchData();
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
              <h4>Assessment Results</h4>

              {/* New Calibre Dropdown */}
              <Row className="mb-3 justify-content-end">
                <Col md={4}>
                  <Form.Group controlId="newLevel">
                    <Form.Label>New Calibre</Form.Label>
                    {levelsLoading ? (
                      <Spinner animation="border" size="sm" />
                    ) : (
                      <Form.Select
                        value={student?.new_level_id || ""}
                        onChange={(e) =>
                          setStudent((prev) => ({
                            ...prev,
                            new_level_id: e.target.value,
                          }))
                        }
                      >
                        <option value="">Select</option>
                        {calibreLevels.map((level) => (
                          <option key={level.id} value={level.id}>
                            {level.name}
                          </option>
                        ))}
                      </Form.Select>
                    )}
                  </Form.Group>
                </Col>
              </Row>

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
                        <td>
                          <DatePicker
                            selected={
                              a.receipt_date ? new Date(a.receipt_date) : null
                            }
                            onChange={(date) =>
                              handleReceiptDateChange(index, date)
                            }
                            dateFormat="yyyy-MM-dd"
                            placeholderText="Select receipt date"
                            className="form-control"
                          />
                        </td>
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
                            placeholderText="Select book issue date"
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
