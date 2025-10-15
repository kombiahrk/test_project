import React, { useEffect, useState, useMemo } from "react";
import { Container, Row, Col, Button, Card, Spinner } from "react-bootstrap";
import { FaCheckSquare, FaCalendarAlt, FaClock, FaDownload, FaArrowLeft } from "react-icons/fa";
import { Link, useParams } from "react-router-dom";
import axios from "axios";

const TestView = () => {
  const { ansId } = useParams();
  const [loading, setLoading] = useState(true);
  const [testData, setTestData] = useState(null);
  const [answers, setAnswers] = useState({});

  const token = useMemo(() => {
    const userDetails = localStorage.getItem("userDetails");
    if (!userDetails) return null;
    try {
      const parsed = JSON.parse(userDetails);
      return parsed.idToken || null;
    } catch {
      return null;
    }
  }, []);

  // --------------------------
  // Fetch Test Data
  // --------------------------
  const fetchTestData = async () => {
    if (!token) {
      console.error("Token not found!");
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const formData = new FormData();
      formData.append("user_id", 753);
      formData.append("ans_id", ansId);

      const response = await axios.post(
        "https://darkviolet-sardine-199164.hostingersite.com/api/test-results-view-show",
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "multipart/form-data",
            "Cache-Control": "no-cache",
          },
          params: { t: new Date().getTime() }, // prevent caching
        }
      );

      if (response.data.status) {
        setTestData(response.data);

        // Initialize answers state
        const initialAnswers = {};
        response.data.test.questions.forEach((section, sIdx) => {
          section.slice(1).forEach((qItem, qIdx) => {
            qItem.question_data.forEach((num, nIdx) => {
              if (num < 0) initialAnswers[`${sIdx}-${qIdx}-${nIdx}`] = Math.abs(num);
            });
          });
        });
        setAnswers(initialAnswers);
      } else {
        console.error("Failed to fetch test data:", response.data.message);
      }
    } catch (err) {
      console.error("Error fetching test data:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTestData();
  }, [ansId, token]);

  // --------------------------
  // Handle input change
  // --------------------------
  const handleAnswerChange = (key, value) => {
    setAnswers((prev) => ({ ...prev, [key]: value }));
  };

  // --------------------------
  // Save answers and fetch fresh data
  // --------------------------
  const updateAnswerAPI = async () => {
    try {
      const payload = { ans_id: ansId, answers: {} };
      Object.keys(answers).forEach((k, idx) => {
        payload.answers[idx] = Number(answers[k]);
      });

      const response = await axios.post(
        "https://darkviolet-sardine-199164.hostingersite.com/api/update-answer",
        payload,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      if (response.data.status) {
        alert("Answer updated successfully!");
        // Fetch latest data from backend to ensure new answers show
        fetchTestData();
      } else {
        alert("Failed to update answers");
      }
    } catch (err) {
      console.error("Error updating answers:", err);
    }
  };

  if (loading)
    return (
      <div className="d-flex justify-content-center align-items-center vh-100">
        <Spinner animation="border" variant="primary" />
      </div>
    );

  if (!testData || !testData.test)
    return <p className="text-center mt-5">No test data found.</p>;

  const { test } = testData;

  return (
    <Container fluid className="p-4 bg-light">
      {/* Header Cards */}
      <Row className="g-3 mb-4">
        <Col md={4}>
          <Card className="shadow-sm p-3">
            <div className="d-flex align-items-center justify-content-between">
              <FaCheckSquare className="text-success fs-2" />
              <div className="text-end">
                <h4 className="mb-0">{testData?.score ?? "N/A"}</h4>
                <small className="text-muted">Score</small>
              </div>
            </div>
          </Card>
        </Col>

        <Col md={4}>
          <Card className="shadow-sm p-3">
            <div className="d-flex align-items-center justify-content-between">
              <FaCalendarAlt className="text-primary fs-2" />
              <div className="text-end">
                <h5 className="mb-0">
                  {test?.created_at
                    ? new Date(test.created_at).toLocaleDateString()
                    : "N/A"}
                </h5>
                <small className="text-muted">Test Date</small>
              </div>
            </div>
          </Card>
        </Col>

        <Col md={4}>
          <Card className="shadow-sm p-3">
            <div className="d-flex align-items-center justify-content-between">
              <FaClock className="text-info fs-2" />
              <div className="text-end">
                <h5 className="mb-0">
                  {test?.created_at
                    ? new Date(test.created_at).toLocaleTimeString()
                    : "N/A"}
                </h5>
                <small className="text-muted">Test Time</small>
              </div>
            </div>
          </Card>
        </Col>
      </Row>

      {/* Main Test Layout */}
      <Card className="shadow-sm">
        <Card.Header className="d-flex justify-content-between align-items-start">
          <div>
            <h5 className="mb-2">{test.name || "Speed-Ace-Test"}</h5>
            <div>
              {testData.ques_indexes.map((letter) => (
                <Button
                  key={letter}
                  variant="primary"
                  size="sm"
                  className="me-1 mb-1"
                  onClick={() => {
                    document
                      .getElementById(`section-${letter}`)
                      ?.scrollIntoView({ behavior: "smooth" });
                  }}
                >
                  {letter}
                </Button>
              ))}
            </div>
          </div>
          <div>
            <Button
              variant="info"
              size="sm"
              className="me-2 text-white"
              onClick={updateAnswerAPI}
            >
              <FaDownload /> Save Answers
            </Button>
            <Link to="/all-user" className="btn btn-primary">
              <FaArrowLeft /> Back
            </Link>
          </div>
        </Card.Header>

        <Card.Body>
          {test.questions.map((section, secIndex) => {
            const header = section[0][0];
            const questionList = section.slice(1);

            return (
              <div key={secIndex} id={`section-${header}`} className="mb-5">
                <h6 className="fw-bold mb-3 text-secondary">{header}</h6>
                <div
                  className="d-flex flex-wrap justify-content-start"
                  style={{ overflowX: "auto" }}
                >
                  {questionList.map((item, qIndex) => {
                    const colKey = `${header}-${qIndex + 1}`;

                    return (
                      <div
                        key={qIndex}
                        className="d-flex flex-column mb-3"
                        style={{ marginRight: "15px" }}
                      >
                        <div
                          className="d-flex align-items-center justify-content-center text-dark fw-bold border"
                          style={{
                            minWidth: "70px",
                            height: "35px",
                            backgroundColor: "#f0f0f0",
                          }}
                        >
                          {colKey}
                        </div>

                        {item.question_data.map((num, nIdx) => {
                          const isCorrect = num > 0;
                          const isWrong = num < 0;
                          const key = `${secIndex}-${qIndex}-${nIdx}`;

                          return (
                            <div
                              key={nIdx}
                              className="d-flex align-items-center justify-content-center border p-2"
                              style={{
                                height: "35px",
                                minWidth: "70px",
                                fontSize: "0.9rem",
                                borderColor: "#dee2e6",
                                marginTop: "-1px",
                                backgroundColor: isWrong ? "#d4edda" : "transparent",
                              }}
                            >
                              {isWrong ? (
                                <input
                                  type="number"
                                  value={answers[key]}
                                  onChange={(e) =>
                                    handleAnswerChange(key, e.target.value)
                                  }
                                  style={{
                                    width: "50px",
                                    textAlign: "center",
                                    border: "1px solid #28a745",
                                    backgroundColor: "#d4edda",
                                    borderRadius: "4px",
                                  }}
                                />
                              ) : (
                                <span
                                  className={isCorrect ? "text-success fw-bold" : ""}
                                >
                                  {num}
                                </span>
                              )}
                            </div>
                          );
                        })}

                        <div
                          className={`d-flex align-items-center justify-content-center border p-2 text-white fw-bold ${
                            item.status === "correct" ? "bg-success" : "bg-danger"
                          }`}
                          style={{
                            height: "35px",
                            minWidth: "70px",
                            fontSize: "0.9rem",
                            borderColor: "#dee2e6",
                            marginTop: "-1px",
                          }}
                        >
                          {item.correct_answer}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </Card.Body>
      </Card>
    </Container>
  );
};

export default TestView;
