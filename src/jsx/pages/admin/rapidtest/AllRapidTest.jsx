// src/jsx/pages/AllRapidTest.jsx
import React, { useState, useEffect, useMemo } from "react";
import { Row, Col, Card, Form, Button, Table, InputGroup } from "react-bootstrap";
import { Link } from "react-router-dom";
import axios from "axios";

const useWindowSize = () => {
  const [windowSize, setWindowSize] = useState({ width: undefined });

  useEffect(() => {
    function handleResize() {
      setWindowSize({ width: window.innerWidth });
    }

    window.addEventListener("resize", handleResize);
    handleResize();
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  return windowSize;
};

const AllRapidTest = () => {
  const { width } = useWindowSize();
  const isMobile = width <= 768;

  const styles = {
    headerContainer: {
      display: "flex",
      flexDirection: isMobile ? "column" : "row",
      alignItems: isMobile ? "stretch" : "center",
      justifyContent: "space-between",
      width: "100%",
      gap: "1rem",
    },
    headerRightSection: {
      display: "flex",
      flexDirection: isMobile ? "column" : "row",
      alignItems: isMobile ? "stretch" : "center",
      gap: "0.5rem",
    },
    actionButtons: {
      display: "flex",
      gap: "0.5rem",
    },
  };

  const [tests, setTests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");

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

  // Fetch data from API
  useEffect(() => {
    const fetchTests = async () => {
      try {
        const response = await axios.get(
          "https://darkviolet-sardine-199164.hostingersite.com/api/get-all-rapid-test",
          { headers: { Authorization: `Bearer ${token}` } }
        );
        if (response.data.status) {
          setTests(response.data.data.data || []); // response.data.data.data (pagination)
        } else {
          setError("Failed to fetch data");
        }
      } catch (err) {
        setError("Error fetching data");
      } finally {
        setLoading(false);
      }
    };

    fetchTests();
  }, [token]);

  const filteredTests = tests.filter(
    (test) =>
      test.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      test.rapid_test_no.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <>
      <div className="page-titles">
        <ol className="breadcrumb">
          <li className="breadcrumb-item">
            <Link to="/dashboard">Home</Link>
          </li>
          <li className="breadcrumb-item active">
            <Link to="/get-all-test-data">Rapid Tests</Link>
          </li>
        </ol>
      </div>

      <Row>
        <Col lg={12}>
          <Card>
            <Card.Header>
              <div style={styles.headerContainer}>
                <Card.Title className="mb-0">All Rapid Tests</Card.Title>
                <div style={styles.headerRightSection}>
                  <Link
                    to="/create-rapid-test"
                    className="btn btn-primary"
                    style={{ backgroundColor: "#0D9E81", borderColor: "#0D9E81" }}
                  >
                    <i className="bi bi-plus-lg me-1"></i>Create
                  </Link>

                  <InputGroup style={{ width: "250px" }}>
                    <InputGroup.Text>
                      <i className="bi bi-search"></i>
                    </InputGroup.Text>
                    <Form.Control
                      type="search"
                      placeholder="Search"
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                    />
                  </InputGroup>
                </div>
              </div>
            </Card.Header>

            <Card.Body>
              {loading ? (
                <div className="text-center my-3">
                  <div className="spinner-border text-primary" role="status">
                    <span className="visually-hidden">Loading...</span>
                  </div>
                </div>
              ) : error ? (
                <p className="text-danger">{error}</p>
              ) : (
                <Table style={{ color: "black" }} responsive bordered>
                  <thead>
                    <tr>
                      <th>Rapid Test No</th>
                      <th>Name</th>
                      <th>Total Questions</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredTests.map((test, index) => {
                      const totalQuestions = Object.values(test.questions || {}).reduce(
                        (sum, rapid) => sum + Object.keys(rapid.questions || {}).length,
                        0
                      );
                      return (
                        <tr key={index}>
                          <td>{test.rapid_test_no}</td>
                          <td>{test.name}</td>
                          <td>{totalQuestions}</td>
                          <td>
                            <div style={styles.actionButtons}>
                              <Link to="/view-rapid-test">
                                <Button variant="primary" size="sm">
                                  <i className="bi bi-eye-fill"></i>
                                </Button>
                              </Link>

                              <Link
                                to="/edit-rapid-test"
                                className="btn btn-sm"
                                style={{
                                  backgroundColor: "#7E4BF4",
                                  borderColor: "#7E4BF4",
                                  color: "#fff",
                                }}
                              >
                                <i className="bi bi-pencil-fill"></i>
                              </Link>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </Table>
              )}
            </Card.Body>

            <Card.Footer className="d-flex justify-content-end">
              <Link
                to="/create-rapid-test"
                className="btn btn-primary"
                style={{ backgroundColor: "#0D9E81", borderColor: "#0D9E81" }}
              >
                <i className="bi bi-plus-lg me-1"></i>Create
              </Link>
            </Card.Footer>
          </Card>
        </Col>
      </Row>
    </>
  );
};

export default AllRapidTest;
