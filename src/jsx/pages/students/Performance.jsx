import React, { useState, useEffect, useMemo, useRef, useLayoutEffect } from "react";
import { useParams } from "react-router-dom";
import { Row, Card, Col, Accordion, Table } from "react-bootstrap";
import axios from "axios";
import Skeleton from "@mui/material/Skeleton";
import { API_URLS } from "../../constant/Constants";
import Confetti from "react-confetti";
import { TOKEN } from "../../constant/Token"; 


const Performance = () => {
  const [performanceData, setPerformanceData] = useState(null);
  const [levelBookData, setLevelBookData] = useState(null);
  const [assessmentData, setAssessmentData] = useState(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [showConfetti, setShowConfetti] = useState(false);
  const confettiContainerRef = useRef(null);
  const [containerSize, setContainerSize] = useState({ width: 0, height: 0 });
  const [activeKey, setActiveKey] = useState(null);
  const { id } = useParams();
  const [showRapidConfetti, setShowRapidConfetti] = useState(false);

useEffect(() => {
  if (activeKey === "4" && performanceData?.rapid_test_perf?.length > 0) {
    const hasPerfectRapid = performanceData.rapid_test_perf.some(
      (item) => Number(item.max_score) === 20
    );

    if (hasPerfectRapid) {
      setShowRapidConfetti(true);
      setTimeout(() => setShowRapidConfetti(false), 8000);
    }
  }
}, [activeKey, performanceData]);


  // const token = useMemo(() => {
  //   const tokenDetailsString = localStorage.getItem("userDetails");
  //   if (tokenDetailsString) {
  //     try {
  //       const tokenDetails = JSON.parse(tokenDetailsString);
  //       return tokenDetails ? tokenDetails.idToken : null;
  //     } catch (e) {
  //       console.error("Error parsing userDetails from localStorage", e);
  //       return null;
  //     }
  //   }
  //   return null;
  // }, []);

  useLayoutEffect(() => {
    const updateSize = () => {
      if (confettiContainerRef.current) {
        setContainerSize({
          width: confettiContainerRef.current.offsetWidth,
          height: confettiContainerRef.current.offsetHeight,
        });
      }
    };
    
    if (showConfetti) {
      updateSize();
      window.addEventListener('resize', updateSize);
    }
    
    return () => window.removeEventListener('resize', updateSize);
  }, [showConfetti]);


  useEffect(() => {
    const fetchAllPerformanceData = async () => {
       if (!TOKEN) {
        setError("Authorization token not found.");
        setLoading(false);
        return;
      }

      setLoading(true);
      setError(null);

      const config = {
        headers: {
         Authorization: `Bearer ${TOKEN}`,
        },
      };

      try {
        const [perfResponse, levelBookResponse, assessmentResponse] =
          await Promise.all([
            axios.get(
              id
                ? `${API_URLS.PERFORMANCE_DATA}/${id}`
                : API_URLS.PERFORMANCE_DATA,
              config
            ),
            axios.get(
              id
                ? `${API_URLS.LEVEL_BOOK_RESULTS}/${id}`
                : API_URLS.LEVEL_BOOK_RESULTS,
              config
            ),
            axios.get(
              id
                ? `${API_URLS.ASSESSMENT_TEST_RESULTS}/${id}`
                : API_URLS.ASSESSMENT_TEST_RESULTS,
              config
            ),
          ]);

        if (perfResponse.data.status) {
             const fetchedData = perfResponse.data.data; 
            setPerformanceData(fetchedData);
            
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
  }, [ id]);


    useEffect(() => {
    if (activeKey === '1' && performanceData) {

      const hasPerfectScore = performanceData.speed_test_result?.some(
          (item) => parseInt(item.score, 10) >= 100
      );

      if (hasPerfectScore) {
          setShowConfetti(true);
          setTimeout(() => setShowConfetti(false), 8000);
      }
      
    }
  }, [activeKey, performanceData]); 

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
        <Col ref={confettiContainerRef} style={{ position: "relative" }}>
         {showConfetti && (
                    <Confetti
                      width={containerSize.width}
                      height={containerSize.height}
                      recycle={false}
                      numberOfPieces={400}
                      tweenDuration={7000}
                      style={{ position: 'absolute', top: 0, left: 0, zIndex: 1050 }}
                    />
                  )}
              <Accordion activeKey={activeKey} onSelect={setActiveKey}>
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
                             {performanceData.speed_test_result.map((item) => {
                            const isPerfectScore = parseInt(item.score, 10) === 100;
                            const scoreStyle = isPerfectScore
                              ? {
                                  backgroundColor: "#FFD700",
                                  color: "black",
                                  fontWeight: "bold",
                                  fontSize: "1.1rem",
                                  animation: "pulse 1.5s infinite",
                                }
                              : {};

                            return (
                              <tr key={item.level_id}>
                                <td>{item.level_id}</td>
                                <td>{item.level_name}</td>
                                <td style={scoreStyle}>{item.score}</td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </Table>
                    </Accordion.Body>
                  </Accordion.Item>
                </Card>
              )}

            {/* Assessment Test Result ... and other sections */}
            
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
              <Card className="mb-3 position-relative" ref={confettiContainerRef}>
  <Accordion.Item eventKey="4">
    <Accordion.Header>Rapid Test Score</Accordion.Header>
    <Accordion.Body style={{ position: "relative" }}>
      {showRapidConfetti && (
        <Confetti
          width={containerSize.width || window.innerWidth}
          height={containerSize.height || 400}
          recycle={false}
          numberOfPieces={1000}
          gravity={0.3} // slower fall
          colors={["#f8b500", "#ff0000", "#00c853", "#2962ff"]}
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            zIndex: 1050,
            pointerEvents: "none", // allow clicks through confetti
          }}
        />
      )}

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
  {performanceData.rapid_test_perf.map((item) => {
    const isMax = Number(item.max_score) === 20;
    const cellStyle = isMax
      ? { backgroundColor: "#f4f7f9ff", fontWeight: "bold", borderRadius: "6px" }
      : {};

    return (
      <tr key={item.test_id}>
        <td style={cellStyle}>{item.test_id}</td>
        <td style={cellStyle}>{item.name}</td>
        <td style={cellStyle}>{item.frequency} seconds</td>
        <td style={cellStyle}>{item.max_score}</td>
      </tr>
    );
  })}
</tbody>

      </Table>
    </Accordion.Body>
  </Accordion.Item>
</Card>

            )}
            
          </Accordion>
        </Col>
      </Row>
       <style>
  {`
    @keyframes colorPulse {
      0%   { background-color: #ffeb3b; box-shadow: 0 0 5px #ffeb3b; }
      25%  { background-color: #ff5722; box-shadow: 0 0 10px #ff5722; }
      50%  { background-color: #4caf50; box-shadow: 0 0 20px #4caf50; }
      75%  { background-color: #2196f3; box-shadow: 0 0 10px #2196f3; }
      100% { background-color: #ffeb3b; box-shadow: 0 0 5px #ffeb3b; }
    }
  `}
</style>

    </div>
  );
};

export default Performance;