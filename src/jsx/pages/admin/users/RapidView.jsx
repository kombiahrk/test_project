import React, { useEffect, useState } from "react";
import { Container, Row, Col, Button, Card, Spinner } from "react-bootstrap";
import { FaRegUserCircle, FaRegClock, FaPenSquare, FaCheckSquare, FaClock, FaCalendarAlt, FaDownload } from "react-icons/fa"; // Simplified imports
import axios from "axios";
import { useParams } from "react-router-dom";
import GoToTopButton from "../../../components/GoToTopButton";
import { API_URLS } from "../../../constant/Constants";
import Swal from "sweetalert2";
import Profile from '../../../../assets/images/profile/user-profile.jpg'

const RapidAdminView = () => {
  const { testId: testId, resultId: resultId } = useParams(); // Get test ID from URL
  const [loading, setLoading] = useState(true);
  const [testData, setTestData] = useState(null);
  const [error, setError] = useState("");
  const queryParams = new URLSearchParams(location.search);
  const userId = queryParams.get("user_id");

  const handleSubmit = async () => {
    try {
      const answers = [];
      const keys = [];
      const romans = [];

      const startDate = new Date().toISOString();
      const endDate = new Date().toISOString();
      const questionGroups = testData.questions || {};

      // Flatten questions
      Object.entries(questionGroups).forEach(([sectionKey, section]) => {
        Object.keys(section.questions)
          .sort((a, b) => Number(a) - Number(b))
          .forEach((qKey) => {
            const qObj = section.questions[qKey];
            answers.push(qObj.user_answered ?? "");
            keys.push(sectionKey); // ✅ Section name
            romans.push(qKey); // ✅ Question number
          });
      });
      const formatDateTime = (date) => {
        if (!date) return null;
        return new Date(date).toISOString().slice(0, 19).replace("T", " ");
      };
      const payload = {
        user_id: userId,
        test_id: testId, // use dynamic testId
        answer_id: resultId || null,
        answers,
        keys,
        romans,
        test_start_date: formatDateTime(startDate),
        test_end_date: formatDateTime(endDate),
        total_questions: testData.test?.total_questions || 0,
      };

      console.log(payload);

      // Using the correct API endpoint for submission (as per your original code)
      const res = await axios.post(API_URLS.RAPID_TEST_ANSWERS, payload);

      if (res.data.status) {
        Swal.fire({
          icon: "success",
          title: "Success!",
          text: "Answers updated successfully!",
          timer: 1300,
          showConfirmButton: false,
        });
        setTestData((prev) => ({
          ...prev,
          submitted: true,
        }));
        window.location.reload();
      } else {
        Swal.fire({
          icon: "error",
          title: "Error!",
          text: "Failed to submit: " + res.data.message,
          timer: 1300,
          showConfirmButton: false,
        });
      }
    } catch (err) {
      console.error(err);
      alert("Network error: " + err.message);
    }
  };

  useEffect(() => {
    const fetchTestData = async () => {
      try {
        setLoading(true);
        // Assuming API_URLS.ASSIGNED_RAPID_TESTS_ADMIN points to assignedRapidTestDataforadmin
        const res = await axios.post(API_URLS.ASSIGNED_RAPID_TESTS_ADMIN, {
          user_id: userId,
          test_id: testId,
          result_id: resultId,
        });

        if (!res.data.status) {
          setError(res.data.message || "Failed to fetch test data");
          return;
        }

        const data = res.data.data;
        document.title = data.test?.name 
          ? `${data.test.name} - ${data.test.question_time} | Prodigy Academy`
          : "Prodigy Academy";
        // ✅ Make sure questions have the stored answers
        Object.keys(data.questions || {}).forEach((sectionKey) => {
          const section = data.questions[sectionKey];
          if (section.questions) {
            Object.keys(section.questions).forEach((qKey) => {
              const q = section.questions[qKey];
              q.user_answered = q.user_answered ?? ""; // ensure not undefined
            });
          }
        });

        setTestData({
          ...data,
          questions: data.questions,
        });
      } catch (err) {
        console.error(err);
        setError(err.message || "Network error");
      } finally {
        setLoading(false);
      }
    };

    fetchTestData();
  }, [testId, userId]);

  if (loading)
    return (
      <div className="d-flex justify-content-center align-items-center vh-100">
        <Spinner animation="border" variant="primary" />
      </div>
    );

  if (error) return <div className="text-danger text-center my-5">{error}</div>;
  if (!testData)
    return <div className="text-center my-5">No test data found</div>;

  const questionGroups = testData.questions || {};
  const testsdetails = testData.test || {};
  const userdetails = testData.user || {};
  const sectionKeys = Object.keys(questionGroups);

  const topButtons = sectionKeys.map((key) => ({
    id: `section-${key.replace(/\s/g, "")}`,
    label: key,
  }));

  return (
    <Container fluid className="p-4 bg-light">
      {/* Header */}
      <Row className="g-3">
        <Col md={2}>
          <Card className="shadow-sm p-3 d-flex flex-row align-items-center justify-content-center">
            <div className="text-center">
              {userdetails.photo_url ? (
                <img
                  src={userdetails.photo_url}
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
                  <h5 className="mb-0">{userdetails?.name || "Book Name"}</h5>
                  <small className="text-muted">Student Name</small>
                </div>
              </Card>
            </Col>
            <Col md={4}>
              <Card className="shadow-sm p-3 d-flex flex-row align-items-center justify-content-between">
                <FaPenSquare className="text-secondary fs-1" />
                <div className="text-end">
                  <h5 className="mb-0">
                    {testData?.test.answered_count} / {testsdetails?.total_questions}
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
                    {testData?.score}
                  </h5>
                  <small className="text-muted">Score</small>
                </div>
              </Card>
            </Col>
          </Row>
          <Row className="g-3">
            <Col md={6}>
              <Card className="shadow-sm p-3 d-flex flex-row align-items-center justify-content-between">
                <div className="d-flex align-items-center gap-2">
                  <FaRegClock className="text-secondary fs-1" />
                  <div className="question-time">
                    <h5 className="mb-0">{testData.test.question_time}</h5>
                    <small className="text-muted">Question Time</small>
                  </div>
                </div>
                <div className="text-end">
                  <h5 className="mb-0">
                    {testsdetails?.name}
                  </h5>
                  <small className="text-muted">Test name</small>
                </div>
              </Card>
            </Col>
            <Col md={6}>
              <Card className="shadow-sm p-3 d-flex flex-row align-items-center justify-content-between">
                <FaClock className="text-secondary fs-1" />
                <div className="text-end">
                  <h5 className="mb-0">
                    {testData.test_end_date}
                  </h5>
                  <small className="text-muted">Test Time</small>
                </div>
              </Card>
            </Col>
          </Row>
        </Col>
      </Row>

      {/* Top Buttons */}
      <Card className="shadow-sm mb-4 p-3">
        <div className="d-flex flex-wrap gap-2">
          {topButtons.map((btn) => (
            <Button
              key={btn.id}
              size="sm"
              variant="primary"
              onClick={() =>
                document
                  .getElementById(btn.id)
                  ?.scrollIntoView({ behavior: "smooth" })
              }
            >
              {btn.label}
            </Button>
          ))}
        </div>
        <Row className="mb-4">
          <Col className="d-flex justify-content-end">
            <Button variant="success" onClick={handleSubmit}>
              Submit Answers
            </Button>
          </Col>
        </Row>
      </Card>

      {/* Question Sections */}
      {sectionKeys.map((sectionKey) => {
        const section = questionGroups[sectionKey];
        const cleanKey = sectionKey.replace(/\s/g, "");
        const questions = section.questions || {};

        return (
          <Card
            className="shadow-sm mb-4"
            key={sectionKey}
            id={`section-${cleanKey}`}
          >
            <Card.Header>
              <h6 className="fw-bold mb-0">{section.title || sectionKey}</h6>
            </Card.Header>

            {/* 🟢 FIXED LAYOUT: Use horizontal scroll for question columns */}
            <Card.Body
              className="d-flex flex-nowrap"
              style={{
                overflowX: "auto",
                paddingBottom: "0.5rem",
                gap: "0.5rem",
              }}
            >
              {Object.entries(questions).map(([qKey, questionObj], idx) => {
                const {
                  data: dataArray = [],
                  user_answered,
                  correct_answer,
                } = questionObj;

                // ✅ Get correct answer value
                const correctAnswerValue = section.answers
                  ? section.answers[qKey]
                  : null;

                const hasAnswered =
                  user_answered !== undefined &&
                  user_answered !== null &&
                  user_answered !== "";
                const isCorrect = hasAnswered && correct_answer === true;

                return (
                  <div
                    key={qKey}
                    className="d-flex flex-column mb-3"
                    style={{ minWidth: "70px" }}
                  >
                    {/* 🟩 Question Header (e.g. RapidA 1) */}
                    <div
                      className="d-flex align-items-center justify-content-center border fw-semibold"
                      style={{
                        minWidth: "70px",
                        height: "35px",
                        backgroundColor: "#f0f0f0",
                      }}
                    >
                      {`${cleanKey} ${idx + 1}`}
                    </div>

                    {/* 🟩 Question Data Rows */}
                    {dataArray.map((data, dataIdx) => (
                      <div
                        key={dataIdx}
                        className="border text-center"
                        style={{
                          height: "35px",
                          padding: "0.25rem 0.5rem",
                          lineHeight: "26px",
                        }}
                      >
                        {data}
                      </div>
                    ))}

                    {/* 🟩 Combined Answer Block (User Answer + Correct Answer) */}
                    {/* 🟩 Combined Answer Block (User Answer + Correct Answer) */}
                    <div
                      style={{
                        display: "flex",
                        flexDirection: "column",
                        minWidth: "70px",
                      }}
                    >
                      <input
                        value={user_answered ?? ""}
                        disabled={questionObj.status === "correct"} // ✅ disable editing when correct
                        onChange={(e) => {
                          const newAnswer = e.target.value;
                          setTestData((prev) => {
                            const newQuestions = JSON.parse(
                              JSON.stringify(prev.questions)
                            );
                            newQuestions[sectionKey].questions[
                              qKey
                            ].user_answered = newAnswer;
                            return { ...prev, questions: newQuestions };
                          });
                        }}
                        style={{
                          height: "35px",
                          minWidth: "70px",
                          fontSize: "0.9rem",
                          textAlign: "center",
                          border: "1px solid #ccc",
                          backgroundColor:
                            questionObj.status === "correct"
                              ? "#28a745" // ✅ Green
                              : questionObj.status === "wrong"
                              ? "#dc3545" // ❌ Red
                              : "#fff", // ⚪ White
                          color:
                            questionObj.status === "correct"
                              ? "white"
                              : questionObj.status === "wrong"
                              ? "white"
                              : "black",
                          borderRadius: "4px 4px 0 0",
                          cursor:
                            questionObj.status === "correct"
                              ? "not-allowed"
                              : "text",
                        }}
                      />

                      {/* ✅ Correct Answer Display */}
                      <div
                        className="d-flex align-items-center justify-content-center fw-bold text-white"
                        style={{
                          height: "35px",
                          backgroundColor:
                            questionObj.status === "correct"
                              ? "#28a745" // ✅ Green
                              : questionObj.status === "wrong"
                              ? "#dc3545" // ❌ Red
                              : "#6c757d", // 🩶 Grey if unanswered
                          border: "1px solid #ccc",
                          borderTop: "none",
                          borderRadius: "0 0 4px 4px",
                        }}
                      >
                        {questionObj.correct_answer_value ?? correctAnswerValue}
                      </div>
                    </div>
                  </div>
                );
              })}
            </Card.Body>

            {/* 🟠 OLD RESULTS ROW REMOVED — Kept here as comment if needed later */}
            {/*
      <div className="p-3 pt-0" style={{ borderTop: "1px solid #ccc" }}>
        <div className="d-flex flex-nowrap" style={{ overflowX: "auto", gap: "0.5rem" }}>
          {Object.entries(questions).map(([qKey, questionObj], idx) => {
            const hasAnswered =
              questionObj.user_answered !== undefined &&
              questionObj.user_answered !== null &&
              questionObj.user_answered !== "";
            const totalIsCorrect = questionObj.correct_answer;
            const correctAnswerValue = section.answers
              ? section.answers[qKey]
              : 0;
            return (
              <div key={`total-${qKey}`} style={{ minWidth: "70px" }}>
                <div
                  className="d-flex align-items-center justify-content-center fw-bold text-white"
                  style={{
                    minWidth: "70px",
                    height: "35px",
                    backgroundColor: hasAnswered
                      ? totalIsCorrect
                        ? "rgb(126 211 33)"
                        : "red"
                      : "grey",
                  }}
                >
                  {correctAnswerValue}
                </div>
              </div>
            );
          })}
        </div>
      </div>
      */}
          </Card>
        );
      })}

      <GoToTopButton />
    </Container>
  );
};

export default RapidAdminView;
