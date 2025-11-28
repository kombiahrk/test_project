import React, { useState, useEffect } from "react";
import {
  Row,
  Col,
  Card,
  Form,
  Button,
  Spinner,
  Alert,
  Table,
} from "react-bootstrap";
import { Link, useParams, useNavigate, useLocation } from "react-router-dom";
import { TOKEN } from "../../constant/Token";
import { API_URLS } from "../../constant/Constants";
import Swal from "sweetalert2";

const EditAttendanceEntry = () => {
  const { attendanceId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();

  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [entry, setEntry] = useState(null);

  useEffect(() => {
    document.title = "Edit Attendance | Prodigy Academy";
    if (location.state?.entryData) {
      console.log("Data from previous page:", location.state.entryData);

      const entryData = location.state.entryData;

      const details = {
        ...entryData,
        present: String(entryData.present || "0"),
        hours: String(entryData.hours || "1"),
        time: String(entryData.time || "0"),
        hw: String(entryData.hw || "0"),
        score: entryData.score || 4,
        notes: entryData.notes || "",
      };

      setEntry(details);
      setIsLoading(false);
    } else {
      const fetchEntryDetails = async () => {
        if (!TOKEN || !attendanceId) {
          setError("Invalid request.");
          setIsLoading(false);
          return;
        }
        setIsLoading(true);
        try {
          const res = await fetch(API_URLS.EDIT_ATTENDANCE, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${TOKEN}`,
            },
            body: JSON.stringify({ id: attendanceId }),
          });
          if (!res.ok)
            throw new Error("Failed to fetch details for this entry.");

          const data = await res.json();
          if (data.status && data.data) {
            const details = {
              ...data.data,
              present: String(data.data.present || "0"),
              hours: String(data.data.hours || "1"),
              time: String(data.data.time || "0"),
              hw: String(data.data.hw || "0"),
              score: data.data.score || 4,
              notes: data.data.notes || "",
            };
            setEntry(details);
          } else {
            throw new Error(data.message || "Attendance record not found.");
          }
        } catch (err) {
          setError(err.message);
        } finally {
          setIsLoading(false);
        }
      };
      fetchEntryDetails();
    }
  }, [attendanceId]);

  const handleValueChange = (name, value) => {
    setEntry((prev) => {
      let updated = { ...prev, [name]: value };

      if (name === "hw" || name === "time") {
        const currentScore = parseInt(prev.score, 10) || 0;
        const val = parseInt(value, 10);

        if (val === 0) {
          updated.score = Math.max(0, currentScore - 1);
        } else if (val === 1) {
          updated.score = currentScore + 1;
        }
      }

      return updated;
    });
  };


  const handleNumericInputChange = (e) => {
    const { name, value } = e.target;
    if (/^\d*$/.test(value)) {
      setEntry((prev) => ({ ...prev, [name]: value }));
    }
  };

  const handleAdjustScoreChange = (operation, value) => {
    const amount = parseInt(value, 10);
    if (isNaN(amount)) return;

    setEntry((prev) => {
      const currentScore = parseInt(prev.score, 10) || 0;
      let newScore;
      if (operation === "add") {
        newScore = currentScore + amount;
      } else {
        newScore = Math.max(0, currentScore - amount);
      }
      return { ...prev, score: newScore };
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const payload = {
        id: attendanceId,
        user_id: entry.user_id,
        date: new Date(entry.date).toLocaleDateString("en-CA"),
        present: entry.present,
        time: entry.time,
        hours: entry.hours,
        hw: entry.hw,
        score: entry.score,
        notes: entry.notes,
        concept_id: entry.concept_id,
      };

      const res = await fetch(API_URLS.UPDATE_ATTENDANCE, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${TOKEN}`,
        },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (data.status) {
        Swal.fire("Success!", "Attendance updated successfully.", "success");
        navigate("/edit-attendance");
      } else {
        throw new Error(data.message || "Update failed.");
      }
    } catch (err) {
      setError(err.message);
      Swal.fire("Error!", err.message, "error");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = () => {
    Swal.fire({
      title: "Are you sure?",
      text: "You won't be able to revert this!",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#3085d6",
      confirmButtonText: "Yes, delete it!",
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          await fetch(API_URLS.DELETE_ATTENDANCE, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${TOKEN}`,
            },
            body: JSON.stringify({ id: attendanceId }),
          });
          Swal.fire("Deleted!", "The record has been deleted.", "success");
          navigate("/edit-attendance");
        } catch (err) {
          Swal.fire("Error!", "Could not delete the record.", "error");
        }
      }
    });
  };

  if (isLoading)
    return (
      <div className="text-center p-5">
        <Spinner animation="border" />
      </div>
    );
  if (error) return <Alert variant="danger">{error}</Alert>;
  if (!entry)
    return <Alert variant="warning">No entry data found to display.</Alert>;

  return (
    <>
      <div className="page-titles">
        <ol className="breadcrumb">
          <li className="breadcrumb-item">
            <Link to="/panel/dashboard">Home</Link>
          </li>
          <li className="breadcrumb-item">
            <Link to="/edit-attendance">Edit Attendance</Link>
          </li>
          <li className="breadcrumb-item active">Edit Attendance Entry</li>
        </ol>
      </div>

      <Form onSubmit={handleSubmit}>
        <Card>
          <Card.Header className="d-flex justify-content-between align-items-center">
            <Card.Title>Edit Attendance Entry</Card.Title>
            <div>
              <Link to="/edit-attendance" className="btn btn-secondary me-2">
                Back
              </Link>
              <Button type="submit" variant="primary" disabled={isSubmitting}>
                {isSubmitting ? "Submitting..." : "Submit"}
              </Button>
            </div>
          </Card.Header>
          <Card.Body>
            <Row className="mb-4">
              <Col md={6}>
                <Form.Group>
                  <Form.Label>Full Name *</Form.Label>
                  <div className="d-flex align-items-center">
                    <Form.Control
                      type="text"
                      value={entry.student_name || ""}
                      readOnly
                    />
                  </div>
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group>
                  <Form.Label>Roll number *</Form.Label>
                  <Form.Control
                    type="text"
                    value={entry.user?.roll_no || "N/A"}
                    readOnly
                  />
                </Form.Group>
              </Col>
              <Col md={6} className="mt-3">
                <Form.Group>
                  <Form.Label>Date *</Form.Label>
                  <Form.Control
                    type="text"
                    value={`${new Date(entry.date).toLocaleDateString(
                      "en-CA"
                    )} / ${new Date(entry.date).toLocaleDateString("en-US", {
                      weekday: "long",
                    })}`}
                    readOnly
                  />
                </Form.Group>
              </Col>
              <Col md={6} className="mt-3">
                <Form.Group>
                  <Form.Label>User ID *</Form.Label>
                  <Form.Control
                    type="text"
                    value={entry.user?.user_id || "N/A"}
                    readOnly
                  />
                </Form.Group>
              </Col>
            </Row>

            <Table responsive bordered className="text-center">
              <thead>
                <tr>
                  <th>Present</th>
                  <th>Hours</th>
                  <th>Time</th>
                  <th>HW</th>
                  <th>Score</th>
                  <th>Notes</th>
                  <th>Adjust Score</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>
                    <Form.Control
                      type="text"
                      name="present"
                      value={entry.present}
                      onChange={handleNumericInputChange}
                      style={{
                        border: "none",
                        backgroundColor: "transparent",
                        boxShadow: "none",
                        textAlign: "center",
                        maxWidth: "80px",
                        margin: "auto",
                      }}
                    />
                  </td>
                  <td>
                    <Form.Check
                      inline
                      type="radio"
                      label="1"
                      name="hours"
                      value="1"
                      checked={entry.hours === "1"}
                      onChange={(e) =>
                        handleValueChange("hours", e.target.value)
                      }
                    />
                    <Form.Check
                      inline
                      type="radio"
                      label="2"
                      name="hours"
                      value="2"
                      checked={entry.hours === "2"}
                      disabled={true}
                      onChange={(e) =>
                        handleValueChange("hours", e.target.value)
                      }
                    />
                  </td>
                  <td>
                    <Form.Check
                      inline
                      type="radio"
                      label="1"
                      name="time"
                      value="1"
                      checked={entry.time === "1"}
                      onChange={(e) =>
                        handleValueChange("time", e.target.value)
                      }
                    />
                    <Form.Check
                      inline
                      type="radio"
                      label="0"
                      name="time"
                      value="0"
                      checked={entry.time === "0"}
                      onChange={(e) =>
                        handleValueChange("time", e.target.value)
                      }
                    />
                  </td>
                  <td>
                    <Form.Check
                      inline
                      type="radio"
                      label="1"
                      name="hw"
                      value="1"
                      checked={entry.hw === "1"}
                      onChange={(e) => handleValueChange("hw", e.target.value)}
                    />
                    <Form.Check
                      inline
                      type="radio"
                      label="0"
                      name="hw"
                      value="0"
                      checked={entry.hw === "0"}
                      onChange={(e) => handleValueChange("hw", e.target.value)}
                    />
                  </td>
                  <td>
                    <Form.Control
                      type="text"
                      name="score"
                      value={entry.score}
                      onChange={handleNumericInputChange}
                      style={{ maxWidth: "80px", margin: "auto" }}
                    />
                  </td>
                  <td style={{ minWidth: "50px" }}>
                    <Form.Control
                      as="textarea"
                      rows={1}
                      name="notes"
                      value={entry.notes || ""}
                      onChange={(e) =>
                        handleValueChange("notes", e.target.value)
                      }
                    />
                  </td>
                  <td>
                    <div className="d-flex justify-content-center align-items-center">
                      <span className="text-success fw-bold me-2">+</span>
                      <Form.Select
                        size="sm"
                        onChange={(e) => {
                          handleAdjustScoreChange("add", e.target.value);
                          e.target.value = "0";
                        }}
                        style={{ width: "70px" }}
                        defaultValue="0"
                      >
                        {[...Array(11).keys()].map((i) => (
                          <option key={i} value={i}>
                            {i}
                          </option>
                        ))}
                      </Form.Select>
                      <span className="text-danger fw-bold ms-3 me-2">-</span>
                      <Form.Select
                        size="sm"
                        onChange={(e) => {
                          handleAdjustScoreChange("subtract", e.target.value);
                          e.target.value = "0";
                        }}
                        style={{ width: "70px" }}
                        defaultValue="0"
                      >
                        {[...Array(11).keys()].map((i) => (
                          <option key={i} value={i}>
                            {i}
                          </option>
                        ))}
                      </Form.Select>
                    </div>
                  </td>
                </tr>
              </tbody>
            </Table>

            <div className="mt-4 d-flex justify-content-between align-items-center">
              <div>
                <Button variant="danger" onClick={handleDelete}>
                  Delete Entry
                </Button>
                <p className="text-muted mt-2 mb-0">
                  ** Delete the entry to mark absent.
                </p>
              </div>
              <div>
                <Link to="/edit-attendance" className="btn btn-secondary me-2">
                  Back
                </Link>
                <Button type="submit" variant="primary" disabled={isSubmitting}>
                  {isSubmitting ? (
                    <>
                      <Spinner as="span" size="sm" /> Submitting...
                    </>
                  ) : (
                    "Submit"
                  )}
                </Button>
              </div>
            </div>
          </Card.Body>
        </Card>
      </Form>
    </>
  );
};

export default EditAttendanceEntry;
