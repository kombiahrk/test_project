import React, { useEffect, useState, useMemo } from "react";
import { Container, Row, Col, Button, Card, Spinner } from "react-bootstrap";
import { FaRegUserCircle, FaPenSquare, FaCheckSquare, FaClock, FaCalendarAlt, FaDownload } from "react-icons/fa"; // Simplified imports
import { Link, useParams } from "react-router-dom";
import GoToTopButton from "../../../components/GoToTopButton";
import axios from "axios";
import { API_URLS } from "../../../constant/Constants";
import Profile from '../../../../assets/images/profile/user-profile.jpg'
import Swal from "sweetalert2";


const TestView = () => {
  // ... (Your existing state and hooks)
  const { ansId, userId } = useParams();
  const [editable, setEditable] = useState(false);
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
  // Fetch Test Data (FIXED KEY INITIALIZATION)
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
      formData.append("user_id", userId); 
      formData.append("ans_id", ansId);

      const response = await axios.post(
        API_URLS.TEST_RESULTS_VIEW_SHOW,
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
        setEditable(response.data.test?.editable === true);
        document.title = response.data.test?.name 
          ? `${response.data.test.name} | Prodigy Academy`
          : "Prodigy Academy";
        // Initialize answers state
        const initialAnswers = {};
        // 💡 FIX: Use secIndex and qIndex for consistent keys
        response.data.test.questions.forEach((section, secIndex) => {
          section.slice(1).forEach((qItem, qIndex) => {
            const key = `${secIndex}-${qIndex}`;
            initialAnswers[key] = qItem.user_answer ?? "";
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
  // Save answers and fetch fresh data (FIXED DUPLICATION)
  // --------------------------
const updateAnswerAPI = async () => {
  try {
    if (!testData || !testData.user || !testData.test) return;

    const payload = {
      ans_id: ansId,
      user_id: testData.user.id,
      test_id: testData.test.id,
      answers: [],
      answers_history: [],
    };

    // Loop over all questions (qItem) ONLY ONCE
    testData.test.questions.forEach((section, secIndex) => {
      section.slice(1).forEach((qItem, qIndex) => {
        // Use the consistent key structure
        const key = `${secIndex}-${qIndex}`; 
        const answerValue = answers[key] ?? qItem.user_answer ?? "";
        
        // Push the answer once per question
        payload.answers.push(String(answerValue));
      });
    });

    payload.answers_history = [...payload.answers];

    const response = await axios.post(
      API_URLS.UPDATE_ANSWER,
      payload,
      {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      }
    );

    if (response.data.status) {
      Swal.fire({
        icon: "success",
        title: "Success!",
        text: "Answers updated successfully!",
        timer: 1300,
        showConfirmButton: false,
      });
      fetchTestData();
    } else {
      Swal.fire({
        icon: "error",
        title: "Error!",
        text: "Failed to update answers",
        timer: 1300,
        showConfirmButton: false,
      });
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
      {/* Header Cards (Optional: Keep if useful for context) */}
      <Row className="g-3">
        <Col md={2}>
          <Card className="shadow-sm p-3 d-flex flex-row align-items-center justify-content-center">
            <div className="text-center">
              {testData.user.photo_url ? (
                <img
                  src={testData.user.photo_url}
                  width={100}
                  alt="User Profile"
                />
              ) : (
                <img
                  src={Profile}
                  width={100}
                  alt="Default Profile"
                />
              )}
            </div>
          </Card>
        </Col>
        <Col md={10}>
          <Row className="g-3">
            <Col md={4}>
              <Card className="shadow-sm p-3 d-flex flex-row align-items-center justify-content-between">
                <FaRegUserCircle className="text-secondary fs-1" />
                <div className="text-end">
                  <h5 className="mb-0">{testData.user?.name || "Book Name"}</h5>
                  <small className="text-muted">Student Name</small>
                </div>
              </Card>
            </Col>
            <Col md={4}>
              <Card className="shadow-sm p-3 d-flex flex-row align-items-center justify-content-between">
                <FaPenSquare className="text-secondary fs-1" />
                <div className="text-end">
                  <h5 className="mb-0">
                    {testData.answer_data?.score} / {testData.answer_data?.total_questions}
                  </h5>
                  <small className="text-muted">Answered</small>
                </div>
              </Card>
            </Col>
            <Col md={4}>
              <Card className="shadow-sm p-3 d-flex flex-row align-items-center justify-content-between">
                <FaCheckSquare className="text-secondary fs-1" />
                <div className="text-end">
                  <h5 className="mb-0">
                    {testData.answer_data?.score}
                  </h5>
                  <small className="text-muted">Score</small>
                </div>
              </Card>
            </Col>
          </Row>
          <Row className="g-3">
            <Col md={6}>
              <Card className="shadow-sm p-3 d-flex flex-row align-items-center justify-content-between">
                <FaCalendarAlt className="text-secondary fs-1" />
                <div className="text-end">
                  <h5 className="mb-0">
                    {testData.answer_data?.test_end_date}
                  </h5>
                  <small className="text-muted">Test Date</small>
                </div>
              </Card>
            </Col>
            <Col md={6}>
              <Card className="shadow-sm p-3 d-flex flex-row align-items-center justify-content-between">
                <FaClock className="text-secondary fs-1" />
                <div className="text-end">
                  <h5 className="mb-0">
                    {testData.answer_data?.test_end_time}
                  </h5>
                  <small className="text-muted">Test Time</small>
                </div>
              </Card>
            </Col>
          </Row>
        </Col>
      </Row>
      {/* Main Test Layout */}
      <Card className="shadow-sm">
        <Card.Header 
          // 🚀 STICKY FIX: Add 'sticky-top' class and ensure background/z-index are set.
          className="d-flex justify-content-between align-items-start sticky-top bg-white border-bottom" 
          style={{ zIndex: 1020 }} // Ensure it stays above other content
        >
          <div>
            <h5 className="mb-2">{test.name || ""}</h5>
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
            {editable && (
            <Button
              variant="info"
              size="sm"
              className="me-2 text-white"
              onClick={updateAnswerAPI}
            >
              <FaDownload /> Save Answers
            </Button>
            )}
          </div>
        </Card.Header>

        <Card.Body>
          {/* ... (Rest of your rendering logic remains the same) */}
          {test.questions.map((section, secIndex) => {
            const header = section[0][0];
            const questionList = section.slice(1);

            return (
              <div key={secIndex} id={`section-${header}`} className="mb-5">
               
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

                      {item.question_data.slice(0, -1).map((num, nIdx) => {

                          const isCorrect = num > 0;
                          const isWrong = num < 0;
                          // Note: The key used here for display is irrelevant to the answer input logic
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
                                backgroundColor: "transparent",
                              }}
                            >
                              
                                <span
                                  className={ "fw-bold"}
                                >
                                  {num}
                                </span>
                              
                            </div>
                          );
                        })}

                     <div className={`d-flex align-items-center justify-content-center border p-2 fw-bold 
                     ${ item.status === "correct" ? "bg-success text-white" : item.status === "not_answered" ? "bg-white text-dark" : "bg-danger text-white" }`}
                     
                          style={{
                            height: "35px",
                            minWidth: "70px",
                            fontSize: "0.9rem",
                            borderColor: "#dee2e6",
                            marginTop: "-1px",
                          }}
                        >
                          {item.status === "correct" ? (
                            item.correct_answer
                          ) : item.status === "not_answered" ? (
                          <input
                            type="text"
                            value={answers[`${secIndex}-${qIndex}`] ?? item.user_answer ?? ""}
                            onChange={(e) => {
                              if (editable) handleAnswerChange(`${secIndex}-${qIndex}`, e.target.value);
                            }}
                            readOnly={!editable}
                            style={{
                              width: "70px",       
                              height: "35px",    
                              border: "none",
                              outline: "none",
                              background: "transparent",
                              color: "#000",
                              textAlign: "center",
                              fontWeight: "bold",
                              boxSizing: "border-box", 
                            }}
                          />
                          ) : (
                          <input
                            type="text"
                            value={answers[`${secIndex}-${qIndex}`] ?? item.user_answer ?? ""}
                            onChange={(e) => handleAnswerChange(`${secIndex}-${qIndex}`, e.target.value)}
                            style={{
                              width: "70px",       
                              height: "35px",    
                              border: "none",
                              outline: "none",
                              background: "transparent",
                              color: "#fff",
                              textAlign: "center",
                              fontWeight: "bold",
                              boxSizing: "border-box", 
                            }}
                          />
                          )}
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
       <GoToTopButton />
    </Container>
    
  );
};

export default TestView;