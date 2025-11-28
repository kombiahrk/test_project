import React, { useState, useEffect, useCallback } from "react";
import { Row, Col, Card, Button, Table, Spinner, Form } from "react-bootstrap";
import { PersonFill } from "react-bootstrap-icons";
// 💥 CHANGED: Import useNavigate from react-router-dom
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import Swal from "sweetalert2";
import { TOKEN } from "../../../constant/Token";
import { API_URLS } from "../../../constant/Constants";

// Function to correctly format the date and get the weekday name (kept as is)
const getWeekday = (dateString) => {
  try {
    const parts = dateString.split("-");
    const monthNames = [
      "Jan",
      "Feb",
      "Mar",
      "Apr",
      "May",
      "Jun",
      "Jul",
      "Aug",
      "Sep",
      "Oct",
      "Nov",
      "Dec",
    ];
    const monthIndex = monthNames.indexOf(parts[1]);
    const date = new Date(parts[2], monthIndex, parts[0]);
    return date.toLocaleDateString("en-US", { weekday: "long" });
  } catch (error) {
    console.error("Error parsing date:", dateString, error);
    return "Day";
  }
};

const ShowHomework = ({ studentId: propStudentId }) => {
  const { id: routeStudentId } = useParams();
  // 💥 NEW: Initialize navigate hook
  const navigate = useNavigate();

  const [studentName, setStudentName] = useState("");
  const [editableHomework, setEditableHomework] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  const currentStudentId =
    propStudentId ||
    routeStudentId ||
    localStorage.getItem("student_id") ||
    "1218";

  const fetchHomework = useCallback(async () => {
    setLoading(true);
    if (!currentStudentId) {
      setLoading(false);
      return;
    }

    try {
      const res = await axios.post(
        API_URLS.SHOW_HOME_WORK,
        { id: currentStudentId },
        {
          headers: {
            Authorization: `Bearer ${TOKEN}`,
            "Content-Type": "application/json",
          },
        }
      );

      if (res.data?.status === true) {
        setStudentName(res.data.user?.name || "Unknown Student");
        const initialData = (res.data.data || []).map((item) => ({
          date: item.date,
          home_work: item.home_work || "", // Use empty string if null/undefined
        }));
        setEditableHomework(initialData);
      } else {
        console.warn("Unexpected API structure or status false:", res.data);
        setStudentName("Student Name Not Found");
        setEditableHomework([]);
      }
    } catch (err) {
      console.error("Error fetching homework:", err);
      setStudentName("Error fetching name");
      setEditableHomework([]);
    } finally {
      setLoading(false);
    }
  }, [currentStudentId]);

  useEffect(() => {
    document.title = `${studentName || "Unknown Student"} Homework | Prodigy Academy`;
    fetchHomework();
  }, [fetchHomework, studentName]);

  // 💥 NEW FUNCTION: Handles redirection to the previous page in history
  const handleBack = () => {
    // navigate(-1) tells React Router to go back one step in the browser history
    navigate(-1);
  };

  // Handles changes in the input fields
  const handleHomeworkChange = (index, value) => {
    setEditableHomework((prevData) => {
      const newData = [...prevData];
      newData[index] = {
        ...newData[index],
        home_work: value,
      };
      return newData;
    });
  };

  const saveHomework = async () => {
    if (isSaving) return;

    const dates = editableHomework.map((item) => item.date);
    const homeWorks = editableHomework.map((item) =>
      item.home_work ? item.home_work.trim() : ""
    );

    if (dates.length === 0) {
      Swal.fire({
        icon: "warning",
        title: "Cannot Save",
        text: "No dates available to save homework for.",
        timer: 2000,
        showConfirmButton: false,
      });
      return;
    }

    const payload = {
      id: currentStudentId,
      dates: dates,
      home_works: homeWorks,
    };

    setIsSaving(true);

    try {
      const res = await axios.post(API_URLS.SAVE_HOME_WORK, payload, {
        headers: {
          Authorization: `Bearer ${TOKEN}`,
          "Content-Type": "application/json",
        },
      });

      if (res.data?.status === true) {
        // SUCCESS SweetAlert
        Swal.fire({
          icon: "success",
          title: "Success!",
          text: res.data.message || "Homework saved successfully!",
          timer: 3000, // Disappears after 3 seconds
          showConfirmButton: false,
        });
      } else {
        // API Status FALSE SweetAlert
        Swal.fire({
          icon: "error",
          title: "Save Failed",
          text: res.data.message || "Failed to save homework.",
          showConfirmButton: true,
        });
      }
    } catch (err) {
      console.error(
        "Error saving homework:",
        err.response ? err.response.data : err.message
      );

      // API ERROR (e.g., 422, 500) SweetAlert
      const apiError = err.response?.data?.message || err.message;
      Swal.fire({
        icon: "error",
        title: "Error Occurred",
        text: `An error occurred while saving homework. API Response: ${apiError}`,
        showConfirmButton: true,
      });
    } finally {
      setIsSaving(false);
    }
  };

  // Styles object is fine as is
  const styles = {
    // ... (rest of styles object)
    headerIcon: { fontSize: "3rem", color: "#f66d9b", marginRight: "10px" },
    headerCard: { borderTop: "5px solid #f66d9b" },
    dateCell: {
      backgroundColor: "#eaf8ed",
      borderRight: "none",
      padding: "10px",
      verticalAlign: "top",
      width: "120px",
      fontWeight: "bold",
    },
    homeworkCell: {
      borderLeft: "none",
      padding: "10px",
      verticalAlign: "top",
    },
    weekdayTag: {
      display: "inline-block",
      padding: "2px 8px",
      borderRadius: "5px",
      backgroundColor: "#ffc107",
      color: "#343a40",
      fontSize: "0.75rem",
      fontWeight: "600",
      marginTop: "5px",
    },
  };

  return (
    <Row className="justify-content-center pt-4">
      <Col lg={12} xl={12}>
        {/* Student Info Card */}
        <Card className="mb-4 shadow-sm" style={styles.headerCard}>
          <Card.Body className="d-flex align-items-center">
            <PersonFill style={styles.headerIcon} />
            <div>
              <div
                style={{
                  fontWeight: "700",
                  fontSize: "1.5rem",
                }}
              >
                {studentName || "Loading..."}
              </div>
              <small className="text-muted">Student Name</small>
            </div>
          </Card.Body>
        </Card>

        <Card className="shadow-sm">
          <Card.Header className="d-flex justify-content-between align-items-center bg-white">
            <Card.Title className="mb-0">Homework</Card.Title>
            <div className="d-flex gap-2">
              {/* 💥 MODIFIED: Added onClick handler to the Back button */}
              <Button
                variant="outline-secondary"
                size="sm"
                onClick={handleBack}
              >
                Back
              </Button>
              <Button
                variant="info"
                size="sm"
                onClick={saveHomework}
                disabled={loading || isSaving}
              >
                {isSaving ? <Spinner animation="border" size="sm" /> : "Submit"}
              </Button>
            </div>
          </Card.Header>

          <Card.Body className="p-0">
            {loading ? (
              <div className="text-center py-5">
                <Spinner animation="border" />
                <p className="mt-2">Loading Homework...</p>
              </div>
            ) : (
              <Table responsive className="mb-0 border-0">
                <thead>
                  <tr>
                    <th style={{ width: "120px", borderTop: "none" }}>Date</th>
                    <th style={{ borderTop: "none" }}>Homework</th>
                  </tr>
                </thead>
                <tbody>
                  {editableHomework.length > 0 ? (
                    editableHomework.map((item, index) => (
                      <tr key={index}>
                        <td style={styles.dateCell}>
                          <div>{item.date}</div>
                          <div style={styles.weekdayTag}>
                            {getWeekday(item.date)}
                          </div>
                        </td>
                        <td style={styles.homeworkCell}>
                          <Form.Control
                            as="textarea"
                            rows={2}
                            value={item.home_work}
                            onChange={(e) =>
                              handleHomeworkChange(index, e.target.value)
                            }
                            placeholder="Enter homework assignment..."
                          />
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="2" className="text-center py-4">
                        No homework found for this student.
                      </td>
                    </tr>
                  )}
                </tbody>
              </Table>
            )}
          </Card.Body>
        </Card>
      </Col>
    </Row>
  );
};

export default ShowHomework;
