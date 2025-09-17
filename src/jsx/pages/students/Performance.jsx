import React, { useState, useEffect, useMemo } from "react";
import { useParams } from "react-router-dom";
import { Row, Card, Col, Accordion, Table } from "react-bootstrap";
import axios from "axios";
import Skeleton from "@mui/material/Skeleton";
import { API_URLS } from "../../constant/Constants";

const Performance = () => {
  const [performanceData, setPerformanceData] = useState(null);
  const [levelBookData, setLevelBookData] = useState(null);
  const [assessmentData, setAssessmentData] = useState(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const { id } = useParams();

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
    const fetchAllPerformanceData= async () => {
      if (!token) {
        setError("Authorization token not found.");
        setLoading(false);
        return;
      }

      setLoading(true);
      setError(null);

       const studentIdForApi = id || JSON.parse(localStorage.getItem("userDetails"))?.student_id;

      // const studentIdPayload = id ? { student_id: id } : {};
      const config = {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      };

      try {
        const [perfResponse, levelBookResponse, assessmentResponse] =
          await Promise.all([
            axios.get( id ? `${API_URLS.PERFORMANCE_DATA}/${id}` : API_URLS.PERFORMANCE_DATA, config),
            axios.get( id ? `${API_URLS.LEVEL_BOOK_RESULTS}/${id}`: API_URLS.LEVEL_BOOK_RESULTS, config),
            axios.get( id ? `${API_URLS.ASSESSMENT_TEST_RESULTS}/${id}`: API_URLS.ASSESSMENT_TEST_RESULTS, config)
        ]);

        if (perfResponse.data.status) {
          setPerformanceData(perfResponse.data.data);
        } else {
          console.error("Failed to fetch main performance data");
        }

        if (levelBookResponse.data.status) {
          setLevelBookData(levelBookResponse.data);
        } else {
          console.error("Failed to fetch level book data");
        }

        if (assessmentResponse.data.status) {
          setAssessmentData(assessmentResponse.data);
        } else {
          console.error("Failed to fetch assessment data");
        }
      } catch (err) {
        console.error("Error fetching performance data:", err);
        setError("An error occurred while fetching data.");
      } finally {
        setLoading(false);
      }
    };

    fetchAllPerformanceData();
  }, [token, id]);

  if (loading) {
    return (
      <Row className="mt-4">
        <Col>
          <Skeleton variant="rectangular" height={200} />
        </Col>
        <Col>
          <Skeleton variant="rectangular" height={200} />
        </Col>
        <Col>
          <Skeleton variant="rectangular" height={200} />
        </Col>
      </Row>
    );
  }

  if (error) {
    return (
      <div className="text-center text-danger mt-5 p-4 bg-light-danger rounded">
        {error}
      </div>
    );
  }

  return (
    <div className="container-fluid">
      <Row>
        <Col>
          <Accordion>
            {/* Level Book Issue */}
            {levelBookData && levelBookData.student_detail && (
              <Card className="mb-3">
                <Accordion.Item eventKey="0">
                  <Accordion.Header>Level Book Issue</Accordion.Header>
                  <Accordion.Body>
                    <h5 className="mb-3">Student Information</h5>
                    <Table striped bordered hover responsive className="mb-4">
                      <thead>
                        <tr>
                          <th>Student Name</th>
                          <th>Level</th>
                          <th>Location</th>
                          <th>Joining Date</th>
                          <th>Duration Since Joining</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr>
                          <td>{levelBookData.student_detail.name}</td>
                          <td>{levelBookData.student_detail.level}</td>
                          <td>{levelBookData.student_detail.location}</td>
                          <td>{levelBookData.student_detail.doj}</td>
                          <td>{levelBookData.student_detail.diff_in_doj}</td>
                        </tr>
                      </tbody>
                    </Table>
                    <h5 className="mb-3">Book Issue History</h5>
                    <Table striped bordered hover responsive>
                      <thead>
                        <tr className="table-light">
                          <th>Level</th>
                          <th>Result</th>
                          <th>Book Issue Date</th>
                          <th>Time Taken to Complete</th>
                        </tr>
                      </thead>
                      <tbody>
                        {levelBookData.level_book_issue?.length > 0 ? (
                          levelBookData.level_book_issue.map((item, index) => (
                            <tr key={index}>
                              <td className="fw-bold">{item.level}</td>
                              <td>
                                <span className="badge bg-success">
                                  {item.result}
                                </span>
                              </td>
                              <td>{item.book_issue_date}</td>
                              <td>{item.diff_in_doj}</td>
                            </tr>
                          ))
                        ) : (
                          <tr>
                            <td colSpan="4" className="text-center text-muted">
                              No book issue data available.
                            </td>
                          </tr>
                        )}

                        <tr>
                          <td colSpan="3" className="fw-bold text-end">
                            Last Book Issue Since:
                          </td>
                          <td>{levelBookData.level_bi_last_date}</td>
                        </tr>
                      </tbody>
                    </Table>
                  </Accordion.Body>
                </Accordion.Item>
              </Card>
            )}

            {/* Speed Test Result */}
            {performanceData &&
              performanceData.speed_test_result?.length > 0 && (
                <Card className="mb-3">
                  <Accordion.Item eventKey="1">
                    <Accordion.Header>Speed Test Result</Accordion.Header>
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
                          {performanceData.speed_test_result.map((item) => (
                            <tr key={item.level_id}>
                              <td>{item.level_id}</td>
                              <td>{item.level_name}</td>
                              <td>{item.score}</td>
                            </tr>
                          ))}
                        </tbody>
                      </Table>
                    </Accordion.Body>
                  </Accordion.Item>
                </Card>
              )}

            {/* Assessment Test Result */}
            {assessmentData &&
              assessmentData.assesment_test_result?.length > 0 && (
                <Card className="mb-3">
                  <Accordion.Item eventKey="2">
                    <Accordion.Header>Assessment Test Result</Accordion.Header>
                    <Accordion.Body>
                      <Table striped bordered hover responsive>
                        <thead>
                          <tr>
                            <th>Level</th>
                            <th>Score</th>
                          </tr>
                        </thead>
                        <tbody>
                          {assessmentData.assesment_test_result.map(
                            (item, index) => (
                              <tr key={index}>
                                <td>{item.level_name}</td>
                                <td>{item.formatted_score}</td>
                              </tr>
                            )
                          )}
                        </tbody>
                      </Table>
                    </Accordion.Body>
                  </Accordion.Item>
                </Card>
              )}

            {/* 5pp Score Update */}
            {performanceData && performanceData.five_pp_score?.length > 0 && (
              <Card className="mb-3">
                <Accordion.Item eventKey="3">
                  <Accordion.Header>5pp Score Update</Accordion.Header>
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
                        {performanceData.five_pp_score.map((item) => {
                          const score = Number(item.score);
                          const cellStyle =
                            score < 4
                              ? { backgroundColor: "red", color: "white" }
                              : {};
                          return (
                            <tr key={item.month_key}>
                              <td style={cellStyle}>{item.month_key}</td>
                              <td style={cellStyle}>{item.month_year}</td>
                              <td style={cellStyle}>{item.score}</td>
                              <td style={cellStyle}>{item.total_days}</td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </Table>
                  </Accordion.Body>
                </Accordion.Item>
              </Card>
            )}

            {/* Rapid Test Score */}
            {performanceData && performanceData.rapid_test_perf?.length > 0 && (
              <Card className="mb-3">
                <Accordion.Item eventKey="4">
                  <Accordion.Header>Rapid Test Score</Accordion.Header>
                  <Accordion.Body>
                    <Table striped bordered hover responsive>
                      <thead>
                        <tr>
                          <th>Test ID</th>
                          <th>Rapid Test Name</th>
                          <th>Frequency</th>
                          <th>Max Score</th>
                        </tr>
                      </thead>
                      <tbody>
                        {performanceData.rapid_test_perf.map((item) => (
                          <tr key={item.test_id}>
                            <td>{item.test_id}</td>
                            <td>{item.name}</td>
                            <td>{item.frequency}seconds</td>
                            <td>{item.max_score}</td>
                          </tr>
                        ))}
                      </tbody>
                    </Table>
                  </Accordion.Body>
                </Accordion.Item>
              </Card>
            )}
          </Accordion>
        </Col>
      </Row>
    </div>
  );
};

export default Performance;
