// src/jsx/pages/admin/ViewRapidTest.jsx
import React, { useState, useEffect, useMemo } from "react";
import { Row, Col, Card, Button } from "react-bootstrap";
import { Link, useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import { API_URLS } from "../../../constant/Constants";
import GoToTopButton from "../../../components/GoToTopButton";
// FontAwesome
import {
  FaRocket,
  FaListOl,
  FaQuestionCircle,
} from "react-icons/fa";

const ViewRapidTest = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [rapidTest, setRapidTest] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const token = useMemo(() => {
    const tokenDetailsString = localStorage.getItem("userDetails");
    if (tokenDetailsString) {
      try {
        const tokenDetails = JSON.parse(tokenDetailsString);
        return tokenDetails ? tokenDetails.idToken : null;
      } catch (e) {
        console.error("Error parsing userDetails from localStorage", e);
        return null;
      }
    }
    return null;
  }, []);

  useEffect(() => {
    const fetchRapidTest = async () => {
      try {
        const response = await axios.post(
          API_URLS.GET_RAPID_TESTS,
          { id: id || 1 },
          { headers: { Authorization: `Bearer ${token}` } }
        );

        if (response.data.status) {
          setRapidTest(response.data.data);
        } else {
          setError("Failed to fetch Rapid Test");
        }
      } catch (err) {
        setError("Error fetching Rapid Test: " + err.message);
      } finally {
        setLoading(false);
      }
    };

    if (token) fetchRapidTest();
  }, [token, id]);

  if (loading)
    return (
      <div className="text-center my-5">
        <div className="spinner-border text-primary" role="status"></div>
        <p className="mt-2">Loading Rapid Test...</p>
      </div>
    );

  if (error) return <p className="text-danger">{error}</p>;
  if (!rapidTest) return null;

  const sections = Object.keys(rapidTest.questions || {});

  return (
    <>
      <h4 className="mb-4 text-primary">Rapid Test Details</h4>

      <Row>
        <Col lg={12}>
          <Card className="shadow-sm">
            <Card.Body>
              {/* Top Info Boxes with Icons */}
              <Row className="mb-4">
                <Col md={4}>
                  <div className="p-3 border rounded bg-light d-flex align-items-center justify-content-between">
                    <FaRocket size={24} className="text-danger" />
                    <div className="text-center flex-grow-1">
                      <h5 className="mb-1">{rapidTest.name}</h5>
                      <small className="text-muted">Name</small>
                    </div>
                  </div>
                </Col>
                <Col md={4}>
                  <div className="p-3 border rounded bg-light d-flex align-items-center justify-content-between">
                    <FaListOl size={24} className="text-warning" />
                    <div className="text-center flex-grow-1">
                      <h5 className="mb-1">{rapidTest.rapid_test_no}</h5>
                      <small className="text-muted">Test No</small>
                    </div>
                  </div>
                </Col>
                <Col md={4}>
                  <div className="p-3 border rounded bg-light d-flex align-items-center justify-content-between">
                    <FaQuestionCircle size={24} className="text-primary" />
                    <div className="text-center flex-grow-1">
                      <h5 className="mb-1">{rapidTest.total_questions}</h5>
                      <small className="text-muted">Questions</small>
                    </div>
                  </div>
                </Col>
              </Row>

              {/* Right Side Buttons (Top) */}
              <div className="d-flex justify-content-end mb-3 gap-2">
                <Link to="/get-all-rapid-test-data" className="btn btn-light border">
                  Rapid Tests
                </Link>
                <Link
                  to={`/edit-rapid-test/${rapidTest.id}`}
                  state={{ test: rapidTest }}
                  className="btn btn-sm"
                  style={{
                    backgroundColor: "#7E4BF4",
                    borderColor: "#7E4BF4",
                    color: "#fff",
                  }}
                >
                  <i className="bi bi-pencil-fill"></i> Edit
                </Link>
              </div>

              {/* Section Buttons */}
              <h6 className="mb-3">
                Q & A : <span className="text-primary">{rapidTest.name}</span>
              </h6>
              <div className="mb-4 d-flex flex-wrap gap-2">
                {sections.map((sec) => (
                  <Button
                    key={sec}
                    variant="primary"
                    size="sm"
                    style={{
                      minWidth: "30px",
                      height: "30px",
                      fontSize: "0.8rem",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      backgroundColor: "#007bff",
                      borderColor: "#007bff",
                      marginRight: "8px",
                      marginBottom: "8px",
                    }}
                    onClick={() =>
                      document
                        .getElementById(`section-${sec}`)
                        ?.scrollIntoView({ behavior: "smooth" })
                    }
                  >
                    {sec}
                  </Button>
                ))}
              </div>

              {/* Render Sections */}
              {sections.map((sec) => {
                const section = rapidTest.questions[sec];
                const sectionQuestions = section.questions || {};
                const questionKeys = Object.keys(sectionQuestions);

                return (
                  <div id={`section-${sec}`} key={sec} className="mb-5">
                    {/* <Button variant="outline-primary" className="mb-3">
                      {section.title || sec}
                    </Button> */}
                    
                    <p
                      style={{
                        color: "white",
                        backgroundColor: "#29b6f6",
                        padding: "5px 10px",
                        borderRadius: "4px",
                        display: "inline-block",
                      }}
                    >
                    {section.title || sec}
                  </p>

                    {/* Column-based layout (like ViewAllTest) */}
                    <div className="d-flex flex-wrap justify-content-start">
                      {questionKeys.map((qKey, colIndex) => (
                        <div
                          key={colIndex}
                          className="d-flex flex-column mb-3"
                          style={{ marginRight: "15px" }}
                        >
                          {/* Column Header */}
                          <div
                            className="d-flex align-items-center justify-content-center text-dark font-weight-bold border"
                            style={{
                              minWidth: "70px",
                              height: "35px",
                              fontSize: "0.9rem",
                              borderColor: "#dee2e6",
                              backgroundColor: "#f0f0f0",
                            }}
                          >
                            {sec}-{qKey}
                          </div>

                          {/* Options */}
                          {sectionQuestions[qKey].map((option, rowIndex) => (
                            <div
                              key={rowIndex}
                              className="d-flex align-items-center justify-content-center border p-2"
                              style={{
                                height: "35px",
                                minWidth: "70px",
                                fontSize: "0.9rem",
                                borderColor: "#dee2e6",
                                marginTop: "-1px",
                              }}
                            >
                              {option}
                            </div>
                          ))}

                          {/* ✅ Highlighted Answer Row */}
                          <div
                            className="d-flex align-items-center justify-content-center border p-2 bg-success text-white"
                            style={{
                              height: "35px",
                              minWidth: "70px",
                              fontSize: "0.9rem",
                              borderColor: "#dee2e6",
                              marginTop: "-1px",
                            }}
                          >
                            {section.answers[qKey] ?? ""}
                          </div>
                        </div>
                      ))}
                    </div>

                    <hr style={{ borderColor: "grey", margin: "1.5rem 0" }} />
                  </div>
                );
              })}

              {/* ✅ Bottom Right Buttons */}
              <div className="d-flex justify-content-end mt-4 gap-2">
                <Link to="/get-all-rapid-test-data" className="btn btn-light border">
                  Rapid Tests
                </Link>
                <Link
                  to={`/edit-rapid-test/${rapidTest.id}`}
                  state={{ test: rapidTest }}
                  className="btn btn-sm"
                  style={{
                    backgroundColor: "#7E4BF4",
                    borderColor: "#7E4BF4",
                    color: "#fff",
                  }}
                >
                  <i className="bi bi-pencil-fill"></i> Edit
                </Link>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>
      <GoToTopButton />
    </>
  );
};

export default ViewRapidTest;