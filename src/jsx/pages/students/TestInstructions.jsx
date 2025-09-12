import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import Skeleton from "@mui/material/Skeleton";
import { Row, Card, Col } from "react-bootstrap";

const CustomStyles = () => (
  <style type="text/css">
    {`
      .test-instructions-card {
        border: none;
        border-radius: 15px;
        box-shadow: 0 10px 25px rgba(0, 0, 0, 0.1);
        transition: all 0.3s ease-in-out;
      }

      .test-instructions-header {
        background: linear-gradient(135deg, #f8f9fa, #e9ecef);
        border-top-left-radius: 15px;
        border-top-right-radius: 15px;
        padding: 1.5rem;
      }

      .test-instructions-header .card-title {
        font-weight: 700;
        color: #343a40;
      }

      .test-details-grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
        gap: 1.5rem;
        padding: 1rem;
        margin-bottom: 2rem;
      }

      .detail-item {
        background-color: #f8f9fa;
        padding: 1.25rem;
        border-radius: 10px;
        text-align: center;
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
      }

      .detail-item i {
        font-size: 1.5rem;
        margin-bottom: 0.5rem;
        color: #007bff;
      }

      .detail-item .text-muted {
        font-size: 0.9rem;
        font-weight: 500;
      }

      .detail-item h5 {
        font-weight: 600;
        color: #495057;
      }

      .instructions-list .list-group-item {
        background-color: #ffffff;
        margin-bottom: 0.75rem;
        border-radius: 8px;
        padding: 1rem;
        border: 1px solid #e9ecef;
        display: flex;
        align-items: center;
      }
      
      .instructions-list .list-group-item i {
        font-size: 1.2rem;
        color: #ffc107;
      }

      .btn-begin-test {
        background-color: #007bff;
        border-color: #007bff;
        font-weight: 600;
        padding: 0.75rem 1.5rem;
        transition: all 0.2s ease-in-out;
      }

      .btn-begin-test:hover {
        transform: scale(1.05);
        box-shadow: 0 8px 15px rgba(0, 123, 255, 0.25);
      }

      .btn-cancel-test {
        font-weight: 600;
        padding: 0.75rem 1.5rem;
      }
    `}
  </style>
);

const TestInstructions = () => {
  const { testId } = useParams();
  const [testDetails, setTestDetails] = useState(null);
  const [loading, setLoading] = useState(true);

  const tokenDetailsString = localStorage.getItem("userDetails");
  const tokenDetails = JSON.parse(tokenDetailsString);
  const token = tokenDetails ? tokenDetails.idToken : null;

  useEffect(() => {
    const fetchTestInstructions = async () => {
      setLoading(true);
      try {
        const response = await fetch(
          "https://darkviolet-sardine-199164.hostingersite.com/api/assigned-tests-instructions",
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({ test_id: testId }),
          }
        );

        if (!response.ok) {
          throw new Error("Failed to fetch test instructions");
        }

        const responseData = await response.json();
        if (responseData.status) {
          setTestDetails(responseData.data.test);
        } else {
          console.error("API returned an error:", responseData.message);
        }
      } catch (error) {
        console.error("Error fetching test instructions data:", error);
      } finally {
        setLoading(false);
      }
    };

    if (testId && token) {
      fetchTestInstructions();
    }
  }, [testId, token]);
  
  
  if (loading) {
    return (
      <>
        <CustomStyles />
        <Row className="justify-content-center">
          <Col lg={11}> {/* Width inga maathirukken */}
            <Card className="test-instructions-card">
              <Card.Header className="text-center test-instructions-header">
                 <Skeleton variant="text" width="60%" height={40} className="mx-auto" />
              </Card.Header>
              <Card.Body className="p-4">
                <div className="test-details-grid">
                  <Skeleton variant="rectangular" height={100} style={{ borderRadius: '10px' }} />
                  <Skeleton variant="rectangular" height={100} style={{ borderRadius: '10px' }} />
                  <Skeleton variant="rectangular" height={100} style={{ borderRadius: '10px' }} />
                </div>
                <Skeleton variant="text" width="30%" height={30} className="mb-3" />
                <Skeleton variant="rectangular" height={250} style={{ borderRadius: '8px' }} />
              </Card.Body>
            </Card>
          </Col>
        </Row>
      </>
    );
  }

  if (!testDetails) {
    return <p>Could not load test details.</p>;
  }

  return (
    <>
      <CustomStyles />
      <Row className="justify-content-center my-4">
        <Col lg={15}> 
          <Card className="test-instructions-card">
            <Card.Header className="text-center test-instructions-header">
              <Card.Title as="h2">{testDetails.name} - Instructions</Card.Title>
            </Card.Header>
            <Card.Body className="p-4">
              <div className="test-details-grid">
                <div className="detail-item">
                  <i className="bi bi-card-checklist"></i>
                  <p className="mb-1 text-muted">Test Name</p>
                  <h5>{testDetails.name}</h5>
                </div>
                <div className="detail-item">
                  <i className="bi bi-clock-history"></i>
                  <p className="mb-1 text-muted">Duration</p>
                  <h5>{testDetails.duration}</h5>
                </div>
                <div className="detail-item">
                  <i className="bi bi-patch-question-fill"></i>
                  <p className="mb-1 text-muted">Questions</p>
                  <h5>{testDetails.total_questions}</h5>
                </div>
              </div>

              <h5 className="mb-3">Instructions:</h5>
              <ul className="list-group list-group-flush instructions-list">
                <li className="list-group-item">
                  <i className="bi bi-wifi text-warning me-3"></i>
                  Make sure you have a good internet connection.
                </li>
                <li className="list-group-item">
                  <i className="bi bi-arrow-clockwise text-warning me-3"></i>
                  Do not click reload or back button on the browser.
                </li>
                <li className="list-group-item">
                  <i className="bi bi-check2-circle text-warning me-3"></i>
                  You can submit your answers at any time during the test.
                </li>
                <li className="list-group-item">
                  <i className="bi bi-alarm text-warning me-3"></i>
                  If you did not submit the test answers, then the test answers will be automatically submitted once the time is over.
                </li>
                <li className="list-group-item">
                  <i className="bi bi-pencil-square text-warning me-3"></i>
                  You cannot edit the answers once you have moved to another question.
                </li>
                <li className="list-group-item">
                  <i className="bi bi-keyboard text-warning me-3"></i>
                  You can use right arrow key to move to the next question.
                </li>
                <li className="list-group-item">
                  <i className="bi bi-lightbulb-fill text-warning me-3"></i>
                  You have to enter answer to move to next question.
                </li>
              </ul>
            </Card.Body>
            <Card.Footer className="d-flex justify-content-end p-3 bg-light">
              <Link
                to="/student-panel/dashboard"
                className="btn btn-outline-secondary me-3 btn-cancel-test"
              >
                Cancel
              </Link>
              <Link
                to={`/student/test/${testId}/start`}
                className="btn btn-primary btn-begin-test"
              >
                Begin Test
              </Link>
            </Card.Footer>
          </Card>
        </Col>
      </Row>
    </>
  );
};

export default TestInstructions;