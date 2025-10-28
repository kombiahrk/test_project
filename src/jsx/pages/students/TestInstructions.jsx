import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import Skeleton from "@mui/material/Skeleton";
import { Row, Card, Col } from "react-bootstrap";

import { TOKEN } from "../../constant/Token";
import { API_URLS } from "../../constant/Constants";

import { Clock, HelpCircle, Info } from "lucide-react";

const TestInstructions = () => {
  const { testId } = useParams();
  const [testDetails, setTestDetails] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTestInstructions = async () => {
      setLoading(true);
      try {
        const response = await fetch(API_URLS.ASSIGNED_TESTS_INSTRUCTIONS, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${TOKEN}`,
          },
          body: JSON.stringify({ test_id: testId }),
        });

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

    if (testId && TOKEN) {
      fetchTestInstructions();
    }
  }, [testId, TOKEN]);

  if (loading) {
    return (
      <div style={{ maxWidth: "1200px", margin: "0 auto", padding: "20px" }}>
        <Skeleton
          variant="rectangular"
          height={500}
          animation="wave"
          style={{ borderRadius: "15px" }}
        />
      </div>
    );
  }

  if (!testDetails) {
    return (
      <p style={{ textAlign: "center", color: "red", marginTop: "100px" }}>
        Could not load test details.
      </p>
    );
  }

  return (
    <div style={{ maxWidth: "1500px", margin: "0 auto", padding: "20px" }}>
      <div className="w-100 bg-white rounded-2xl shadow-md p-4 p-md-5">
        <h2 className="text-xl font-bold text-center mb-5">
          AssignTest Instructions
        </h2>

        <h3 className="text-gray-600 font-semibold mb-4">Test Details:</h3>

        <Row className="justify-content-around gy-3 mb-5">
          <Col
            md={3}
            xs={12}
            style={{
              background: "#ffffff",
              boxShadow: "0 5px 20px rgba(0, 0, 0, 0.05)",
              padding: "20px",
              borderRadius: "10px",
            }}
          >
            <p
              style={{
                fontSize: "22px",
                fontWeight: "600",
                color: "#455a64",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              <span>{testDetails.name}</span>

              <Info className="w-16 h-16 text-blue-500" />
            </p>
            <p style={{ color: "#99abb4", fontSize: "16px", marginBottom: 0 }}>
              Test Name
            </p>
          </Col>

          <Col
            md={3}
            xs={12}
            style={{
              background: "#ffffff",
              boxShadow: "0 5px 20px rgba(0, 0, 0, 0.05)",
              padding: "20px",
              borderRadius: "10px",
            }}
          >
            <p
              style={{
                fontSize: "22px",
                fontWeight: "600",
                color: "#455a64",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              <span>{testDetails.duration} Minutes</span>
              <Clock className="w-4 h-4 text-orange-500" />
            </p>
            <p style={{ color: "#99abb4", fontSize: "16px", marginBottom: 0 }}>
              Duration
            </p>
          </Col>

          <Col
            md={3}
            xs={12}
            style={{
              background: "#ffffff",
              boxShadow: "0 5px 20px rgba(0, 0, 0, 0.05)",
              padding: "20px",
              borderRadius: "10px",
            }}
          >
            <p
              style={{
                fontSize: "22px",
                fontWeight: "600",
                color: "#455a64",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              <span>{testDetails.total_questions}</span>
              <HelpCircle className="w-4 h-4 text-blue-500" />
            </p>
            <p style={{ color: "#99abb4", fontSize: "16px", marginBottom: 0 }}>
              Questions
            </p>
          </Col>
        </Row>

        <Row className="mt-4">
          <Col md={12}>
            <div className="card border-0">
              <div className="card-body">
                <h4
                  style={{
                    fontSize: "18px",
                    fontWeight: "600",
                    marginBottom: "1rem",
                  }}
                >
                  Instructions
                </h4>
                <ul
                  className="space-y-2 text-gray-700 text-sm leading-relaxed"
                  style={{ paddingLeft: 0, listStyle: "none" }}
                >
                  <li className="flex items-start gap-2">
                    <span className="text-blue-500">★</span>
                    <span
                      style={{
                        fontSize: "16px",
                        fontWeight: "400",
                        marginLeft: "10px",
                      }}
                    >
                      Make sure you have a good internet connection.
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-blue-500">★</span>
                    <span
                      style={{
                        fontSize: "16px",
                        fontWeight: "400",
                        marginLeft: "10px",
                      }}
                    >
                      {" "}
                      Do not click reload or back button on the browser.
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-blue-500">★</span>
                    <span
                      style={{
                        fontSize: "16px",
                        fontWeight: "400",
                        marginLeft: "10px",
                      }}
                    >
                      You can submit your answers at any time during the test.
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-blue-500">★</span>
                    <span
                      style={{
                        fontSize: "16px",
                        fontWeight: "400",
                        marginLeft: "10px",
                      }}
                    >
                      If you did not submit the test answers, then the test
                      answers will be automatically submitted once the time is
                      over.
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-blue-500">★</span>
                    <span
                      style={{
                        fontSize: "16px",
                        fontWeight: "400",
                        marginLeft: "10px",
                      }}
                    >
                      You cannot edit the answers once you have moved to another
                      question.
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-blue-500">★</span>
                    <span
                      style={{
                        fontSize: "16px",
                        fontWeight: "400",
                        marginLeft: "10px",
                      }}
                    >
                      You can use right arrow key to move to the next question.
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-blue-500">★</span>
                    <span
                      style={{
                        fontSize: "16px",
                        fontWeight: "400",
                        marginLeft: "10px",
                      }}
                    >
                      You have to enter answer to move to next question.
                    </span>
                  </li>
                </ul>
              </div>
            </div>
          </Col>
        </Row>

        <div
          className="mt-4"
          style={{ display: "flex", justifyContent: "end", gap: "20px" }}
        >
          <Link
            to="/panel/dashboard"
            className="px-5 py-2 border border-gray-300 rounded-lg text-gray-700 font-medium hover:bg-gray-100 transition"
            style={{ textDecoration: "none" }}
          >
            Cancel
          </Link>
          <Link
            to={`/student/test/${testId}/start`}
            className="px-5 py-2 text-white font-medium rounded-lg hover:bg-green-600 transition"
            style={{
              backgroundColor: "#26dad2",
              border: "1px solid #26dad2",
              borderRadius: "8px",
              textDecoration: "none",
            }}
          >
            Begin Test
          </Link>
        </div>
      </div>
    </div>
  );
};

export default TestInstructions;
