import React, { useEffect, useState } from "react";
import { Container, Row, Col, Button, Card, Spinner } from "react-bootstrap";
import { FaClock, FaCalendarAlt } from "react-icons/fa";
import axios from "axios";
import { useParams } from "react-router-dom";
import GoToTopButton from "../../../components/GoToTopButton";
import { API_URLS } from "../../../constant/Constants";


const RapidAdminView = () => {
  const { resultId: testId } = useParams(); // Get test ID from URL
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
      Object.values(questionGroups).forEach((section) => {
        const questions = section.questions || {};
        Object.keys(questions)
          .sort((a, b) => Number(a) - Number(b))
          .forEach((qKey) => {
            const qObj = questions[qKey];
            answers.push(qObj.user_answered ?? "");
            keys.push(qKey);
            romans.push(qObj.roman || "a");
          });
      });

      const payload = {
        user_id: userId,
        test_id: testId, // use dynamic testId
        answers,
        keys,
        romans,
        test_start_date: startDate,
        test_end_date: endDate,
        total_questions: testData.test?.total_questions || 0,
      };

      console.log(payload);

      const res = await axios.post(
       API_URLS.RAPID_TEST_ANSWERS,
        payload
      );

      if (res.data.status) {
        alert("Answers submitted successfully!");
        window.location.reload();
      } else {
        alert("Failed to submit: " + res.data.message);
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
        const res = await axios.post(API_URLS.ASSIGNED_RAPID_TESTS_ADMIN, {
          user_id: userId,
          test_id: testId, // dynamic
        });

        if (!res.data.status) {
          setError(res.data.message || "Failed to fetch test data");
          return;
        }

        const data = res.data.data;
        const questions = data.questions || {};
        setTestData({ ...data, questions });
      } catch (err) {
        console.error(err);
        setError(err.message || "Network error");
      } finally {
        setLoading(false);
      }
    };

    fetchTestData();
  }, [testId]);

  if (loading)
    return (
      <div className="d-flex justify-content-center align-items-center vh-100">
        <Spinner animation="border" variant="primary" />
      </div>
    );

  if (error) return <div className="text-danger text-center my-5">{error}</div>;
  if (!testData) return <div className="text-center my-5">No test data found</div>;

  const questionGroups = testData.questions || {};
  const testsdetails = testData.test || {};
  const sectionKeys = Object.keys(questionGroups);

  const topButtons = sectionKeys.map((key) => ({
    id: `section-${key.replace(/\s/g, "")}`,
    label: key,
  }));

  return (
    <Container fluid className="p-4 bg-light">
      {/* Header */}
      <Row className="g-3 mb-4">
        <Col md={6}>
          <Card className="shadow-sm p-3 d-flex flex-row align-items-center justify-content-between">
            <FaClock className="text-info fs-1" />
            <div className="text-end">
              <h5 className="mb-0">{testsdetails?.name || "Rapid Test"}</h5>
              <small className="text-muted">Test No: {testsdetails?.rapid_test_no}</small>
            </div>
          </Card>
        </Col>
        <Col md={6}>
          <Card className="shadow-sm p-3 d-flex flex-row align-items-center justify-content-between">
            <FaCalendarAlt className="text-primary fs-1" />
            <div className="text-end">
              <h5 className="mb-0">Total Questions: {testsdetails?.total_questions || 0}</h5>
              <small className="text-muted">Total</small>
            </div>
          </Card>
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
              onClick={() => document.getElementById(btn.id)?.scrollIntoView({ behavior: "smooth" })}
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
          <Card className="shadow-sm mb-4" key={sectionKey} id={`section-${cleanKey}`}>
            <Card.Header>
              <h6 className="fw-bold mb-0">{section.title || sectionKey}</h6>
            </Card.Header>
            <Card.Body className="d-flex flex-wrap gap-3">
              {Object.entries(questions).map(([qKey, questionObj], idx) => {
                const { data: dataArray = [], user_answered, correct_answer } = questionObj;
                const [num1, symbol, num2] = dataArray;
                const hasAnswered = user_answered !== undefined && user_answered !== null && user_answered !== "";
                const isCorrect = hasAnswered && correct_answer === true;

                return (
                  <div key={qKey} className="d-flex flex-column mb-3" style={{ marginRight: "15px" }}>
                    <div
                      className="d-flex align-items-center justify-content-center border fw-semibold"
                      style={{ minWidth: "70px", height: "35px", backgroundColor: "#f0f0f0" }}
                    >
                      {`${cleanKey} ${idx + 1}`}
                    </div>
                    <div className="border text-center p-2" style={{ height: "35px" }}>{num1}</div>
                    <div className="border text-center p-2" style={{ height: "35px" }}>{symbol}</div>
                    <div className="border text-center p-2" style={{ height: "35px" }}>{num2}</div>
                    <input
                      value={user_answered ?? ""}
                      onChange={(e) => {
                        const newAnswer = e.target.value;
                        setTestData((prev) => {
                          const newQuestions = { ...prev.questions };
                          newQuestions[sectionKey].questions[qKey].user_answered = newAnswer;
                          return { ...prev, questions: newQuestions };
                        });
                      }}
                      readOnly={isCorrect}
                      style={{
                        height: "35px",
                        minWidth: "70px",
                        fontSize: "0.9rem",
                        marginTop: "-1px",
                        color: "white",
                        border: "1px solid #ccc",
                        textAlign: "center",
                        backgroundColor: hasAnswered ? (isCorrect ? "rgb(126 211 33)" : "red") : "#f0f0f0",
                      }}
                    />
                  </div>
                );
              })}
            </Card.Body>
          </Card>
        );
      })}

      <GoToTopButton />
    </Container>
  );
};

export default RapidAdminView;
