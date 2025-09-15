import React, { useState, useEffect, useMemo } from "react";
import { Row, Card, Col, Accordion, Table } from "react-bootstrap"; // Import Table
import axios from "axios"; // For API requests

const Performance = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Retrieve the token from localStorage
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

  // Fetch performance data on component mount
  useEffect(() => {
    const fetchPerformanceData = async () => {
      if (!token) {
        setError("Authorization token not found. Please log in.");
        setLoading(false);
        return;
      }

      setLoading(true);
      setError(null);

      try {
        const response = await axios.get(
          "https://darkviolet-sardine-199164.hostingersite.com/api/get-performance-data",
          {
            headers: {
              Authorization: `Bearer ${token}`, // Pass the token in the headers
            },
          }
        );

        if (response.data.status) {
          setData(response.data.data); // Set the data from API response
        } else {
          setError("Failed to fetch performance data.");
        }
      } catch (error) {
        console.error("Error fetching performance data:", error);
        setError("Error fetching performance data.");
      } finally {
        setLoading(false);
      }
    };

    fetchPerformanceData();
  }, [token]); // Re-run when token changes

  if (loading) {
    return <div>Loading...</div>;
  }

  if (error) {
    return <div>{error}</div>;
  }

  if (!data) {
    return <div>No data available.</div>;
  }

  // Dynamic data for Speed Test Results
  const speedTestResults = data.speed_test_result;

  // Dynamic data for 5pp Score Update
  const fivePPScores = data.five_pp_score;

  // Dynamic data for Rapid Test Score
  const rapidTestScores = data.rapid_test_perf;

  return (
    <Row className="mt-4">
      <Col>
        <Accordion defaultActiveKey="0">
          {/* Speed Test Results */}
          <Card className="mb-3">
            <Accordion.Item eventKey="0">
              <Accordion.Header className="d-flex justify-content-between align-items-center">
                <span>Speed Test Result</span>
              </Accordion.Header>
              <Accordion.Body>
                <Table striped bordered hover responsive>
                  <thead>
                    <tr>
                      <th>Id</th>
                      <th>Level</th>
                      <th>Highest Score</th>
                    </tr>
                  </thead>
                  <tbody>
                    {speedTestResults.map((item) => (
                      <tr key={item.level_id}>
                        <td>{item.level_id}</td> <td>{item.level_name}</td>{" "}
                        <td>{item.score}</td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
              </Accordion.Body>
            </Accordion.Item>
          </Card>

          {/* 5pp Score Update */}
          <Card className="mb-3">
            <Accordion.Item eventKey="1">
              <Accordion.Header className="d-flex justify-content-between align-items-center">
                <span>5pp Score Update</span>
              </Accordion.Header>
              <Accordion.Body>
                <Table striped bordered hover responsive>
                  <thead>
                    <tr>
                      <th>Month Key</th>
                      <th>Month/Year</th>
                      <th>5PP Score</th>
                      <th>Total Days</th>
                    </tr>
                  </thead>
                  <tbody>
                    {fivePPScores.map((item) => (
                      <tr key={item.month_key}>
                        <td>{item.month_key}</td> <td>{item.month_year}</td>{" "}
                        <td>{item.score}</td>
                        <td>{item.total_days}</td>{" "}
                      </tr>
                    ))}
                  </tbody>
                </Table>
              </Accordion.Body>
            </Accordion.Item>
          </Card>

          {/* Rapid Test Score */}
          <Card className="mb-3">
            <Accordion.Item eventKey="2">
              <Accordion.Header className="d-flex justify-content-between align-items-center">
                <span>Rapid Test Score</span>
              </Accordion.Header>
              <Accordion.Body>
                <Table striped bordered hover responsive>
                  <thead>
                    <tr>
                      <th>Test ID</th>
                      <th>Rapid Test Name</th>
                      <th>Max Score</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rapidTestScores.map((item) => (
                      <tr key={item.test_id}>
                        <td>{item.test_id}</td> <td>{item.name}</td>{" "}
                        <td>{item.max_score}</td>{" "}
                      </tr>
                    ))}
                  </tbody>
                </Table>
              </Accordion.Body>
            </Accordion.Item>
          </Card>
        </Accordion>
      </Col>
    </Row>
  );
};

export default Performance;
