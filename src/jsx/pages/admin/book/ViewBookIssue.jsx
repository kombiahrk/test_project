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
import Swal from "sweetalert2";
import { API_URLS } from "../../../constant/Constants";

const API_BASE = "https://darkviolet-sardine-199164.hostingersite.com/api";

const ViewBookIssue = () => {
  const { id } = useParams();

  const [student, setStudent] = useState(null);
  const [assessments, setAssessments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [calibreLevels, setCalibreLevels] = useState([]);
  const [levelsLoading, setLevelsLoading] = useState(true);

  const [modifiedRowIds, setModifiedRowIds] = useState(new Set());
  const [submitting, setSubmitting] = useState(false);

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

  const fetchData = useCallback(async () => {
    if (!token) {
      setError("No token found. Please login.");
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const res = await axios.post(
       API_URLS.SHOW_BOOK_ISSUE,
        { user_id: id },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (res.data.status) {
        const userData = res.data.user;
        const answers = (res.data.answers || []).map((a) => ({
          ...a,
          status: a.payment?.status ? a.payment.status.toLowerCase() : "unpaid",
          amount: a.payment?.amount || "",
          receipt_date: a.payment?.receipt_date || null,
          book_issue_date: a.book_issue_date || null,
        }));

        setStudent({ ...userData, new_level_id: userData.level_id || "" });
        setAssessments(answers);
        setModifiedRowIds(new Set());
      } else {
        setError(res.data.message || "Failed to fetch data");
      }
    } catch (err) {
      setError("Network or server error");
    } finally {
      setLoading(false);
    }
  }, [id, token]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  useEffect(() => {
    if (!token) return;
    const fetchLevels = async () => {
      setLevelsLoading(true);
      try {
        const res = await axios.get(`${API_BASE}/get-calibre`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.data.status) {
          setCalibreLevels(res.data.data || []);
        }
      } catch (err) {
        console.error("Failed to fetch calibre levels:", err);
      } finally {
        setLevelsLoading(false);
      }
    };
    fetchLevels();
  }, [token]);

  const updateAssessmentField = (index, field, value) => {
    const updatedAssessments = [...assessments];
    const rowId = updatedAssessments[index].id;

    updatedAssessments[index][field] = value;
    setAssessments(updatedAssessments);

    setModifiedRowIds((prevSet) => new Set(prevSet).add(rowId));
  };

  const handleSubmit = async () => {
    if (!token) {
      Swal.fire("Error", "No token found. Please login.", "error");
      return;
    }

    const assessmentsToSubmit = assessments.filter((a) =>
      modifiedRowIds.has(a.id)
    );

    if (assessmentsToSubmit.length === 0) {
      Swal.fire(
        "No Changes",
        "You haven't made any changes to submit.",
        "info"
      );
      return;
    }

    for (const assessment of assessmentsToSubmit) {
      if (
        assessment.score === "" ||
        assessment.score === null ||
        !assessment.book_issue_date
      ) {
        Swal.fire(
          "Incomplete Data",
          `Please fill Score and Book Issue Date for the modified row: "${assessment.test_name}"`,
          "warning"
        );
        return;
      }
    }

    setSubmitting(true);

    try {
      const submissionPromises = assessmentsToSubmit.map((a) => {
        const payload = {
          user_id: Number(student.id),
          answer_id: Number(a.id),
          result: String(a.score),
          book_issue_date: a.book_issue_date,
          new_level_id: Number(student.new_level_id || student.level_id || 0),
          payment: {
            receipt_date: a.receipt_date || null,
            amount: Number(a.amount || 0),
            status: a.status?.toLowerCase() === "paid" ? "paid" : "unpaid",
          },
        };
        return axios.post(`${API_BASE}/update-book-issue`, payload, {
          headers: { Authorization: `Bearer ${token}` },
        });
      });

      await Promise.all(submissionPromises);

      Swal.fire(
        "Success!",
        "All your changes have been updated successfully!",
        "success"
      );
      await fetchData();
    } catch (err) {
      console.error("Submit error:", err.response?.data || err.message);
      Swal.fire(
        "Error",
        "Failed to update one or more entries. Please try again.",
        "error"
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (loading)
    return (
      <div className="d-flex justify-content-center mt-5">
        <Spinner animation="border" />
      </div>
    );
  if (error)
    return (
      <Alert variant="danger" className="mt-3">
        {error}
      </Alert>
    );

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
          <Row className="mb-3">
            <Col md={4}>
              <Card className="text-center text-white bg-primary">
                <Card.Body>
                  <h5>{student.name}</h5>
                  <small>Student Name</small>
                </Card.Body>
              </Card>
            </Col>
            <Col md={4}>
              <Card className="text-center text-white bg-primary">
                <Card.Body>
                  <h5>{student.level}</h5>
                  <small>Present Calibre</small>
                </Card.Body>
              </Card>
            </Col>
            <Col md={4}>
              <Card className="text-center text-white bg-primary">
                <Card.Body>
                  <h5>{student.location}</h5>
                  <small>Branch</small>
                </Card.Body>
              </Card>
            </Col>
          </Row>

          <Card>
            <Card.Body>
              <h4>Assessment Results</h4>
              <Row className="mb-3 justify-content-end">
                <Col md={4}>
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
                      <tr
                        key={a.id}
                        style={
                          modifiedRowIds.has(a.id)
                            ? { backgroundColor: "#e8f5e9" }
                            : {}
                        }
                      >
                        <td>{index + 1}</td>
                        <td>{a.test_name}</td>
                        <td>
                          {a.test_start_date} {a.test_start_time}
                        </td>
                        <td>
                          <Form.Control
                            type="number"
                            value={a.score || ""}
                            placeholder="Score"
                            onChange={(e) =>
                              updateAssessmentField(
                                index,
                                "score",
                                e.target.value
                              )
                            }
                          />
                        </td>
                        <td>
                          <DatePicker
                            selected={
                              a.receipt_date ? new Date(a.receipt_date) : null
                            }
                            onChange={(date) =>
                              updateAssessmentField(
                                index,
                                "receipt_date",
                                date?.toLocaleDateString("en-CA")
                              )
                            }
                            dateFormat="yyyy-MM-dd"
                            className="form-control"
                            placeholderText="Select date"
                          />
                        </td>
                        <td>
                          <Form.Select
                            value={a.status || "unpaid"}
                            onChange={(e) =>
                              updateAssessmentField(
                                index,
                                "status",
                                e.target.value
                              )
                            }
                          >
                            <option value="paid">Paid</option>
                            <option value="unpaid">Unpaid</option>
                          </Form.Select>
                        </td>
                        <td>
                          <Form.Control
                            type="number"
                            value={a.amount || ""}
                            placeholder="Enter amount"
                            onChange={(e) =>
                              updateAssessmentField(
                                index,
                                "amount",
                                e.target.value
                              )
                            }
                          />
                        </td>
                       <td>
                      {a.amount && Number(a.amount) !== 0 ? (
                        <DatePicker
                          selected={a.book_issue_date ? new Date(a.book_issue_date) : null}
                          onChange={(date) =>
                            updateAssessmentField(
                              index,
                              "book_issue_date",
                              date?.toLocaleDateString("en-CA")
                            )
                          }
                          dateFormat="yyyy-MM-dd"
                          className="form-control"
                          placeholderText="Select date"
                        />
                      ) : (
                        <span className="text-muted">-</span>
                      )}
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
