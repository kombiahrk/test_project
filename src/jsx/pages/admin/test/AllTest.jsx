import React, { useState, useEffect, useMemo } from "react";
import {
  Row,
  Col,
  Card,
  Form,
  Button,
  Table,
  InputGroup,
} from "react-bootstrap";
import { Link } from "react-router-dom";
import axios from "axios";

const useWindowSize = () => {
  const [windowSize, setWindowSize] = useState({
    width: undefined,
  });

  useEffect(() => {
    function handleResize() {
      setWindowSize({
        width: window.innerWidth,
      });
    }

    window.addEventListener("resize", handleResize);
    handleResize();

    return () => window.removeEventListener("resize", handleResize);
  }, []);

  return windowSize;
};

const AllTest = () => {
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
          "https://darkviolet-sardine-199164.hostingersite.com/api/get-all-test-data",
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );
        if (response.data.status) {
          setTests(response.data.data);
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

  return (
    <>
      <div className="page-titles">
        <ol className="breadcrumb">
          <li className="breadcrumb-item">
            <Link to="/dashboard">Home</Link>
          </li>
          <li className="breadcrumb-item active">
            <Link to="/get-all-test-data">All Tests</Link>
          </li>
        </ol>
      </div>

      <Row>
        <Col lg={12}>
          <Card>
            <Card.Header>
              <div style={styles.headerContainer}>
                <Card.Title className="mb-0">All Tests</Card.Title>
                <div style={styles.headerRightSection}>
                  <Link
                    to="/create-test"
                    className="btn btn-primary"
                    style={{
                      backgroundColor: "#0D9E81",
                      borderColor: "#0D9E81",
                    }}
                  >
                    <i className="bi bi-plus-lg me-1"></i>Create
                  </Link>
                  <InputGroup style={{ width: "250px" }}>
                    <InputGroup.Text>
                      <i className="bi bi-search"></i>
                    </InputGroup.Text>
                    <Form.Control type="search" placeholder="Search" />
                  </InputGroup>
                </div>
              </div>
            </Card.Header>
            <Card.Body>
              {loading ? (
                <p>Loading...</p>
              ) : error ? (
                <p>{error}</p>
              ) : (
                <Table responsive striped>
                  <thead>
                    <tr>
                      <th>#</th>
                      <th>Name</th>
                      <th>Type</th>
                      <th>Category</th>
                      <th>Calibre</th>
                      <th>Questions</th>
                      <th>Duration</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {tests.map((test, index) => (
                      <tr key={index}>
                        <td>{test.id}</td>
                        <td>{test.name}</td>
                        <td>{test.type}</td>
                        <td>{test.action}</td>
                        <td>{test.level_id}</td>
                        <td>{test.total_questions}</td>
                        <td>{test.duration} mins</td>
                        <td>
                          <div style={styles.actionButtons}>
                            <Link
                              to={`/view-all-test/${test.id}`}
                              style={{
                                textDecoration: "none",
                              }}
                            >
                              <Button variant="primary" size="sm">
                                <i className="bi bi-eye-fill"></i>
                              </Button>
                            </Link>

                            <Button
                              size="sm"
                              style={{
                                backgroundColor: "#7E4BF4",
                                borderColor: "#7E4BF4",
                              }}
                            >
                              <i className="bi bi-pencil-fill"></i>
                            </Button>
                            <Button variant="danger" size="sm">
                              <i className="bi bi-trash-fill"></i>
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
              )}
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </>
  );
};

export default AllTest;
