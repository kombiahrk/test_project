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
        console.log("Token:", tokenDetails.idToken); // Log the token for debugging
        return tokenDetails ? tokenDetails.idToken : null;
      } catch (e) {
        console.error("Error parsing userDetails from localStorage", e);
        return null;
      }
    }
    return null;
  }, []);

  // Function to fetch tests (moved here for potential re-use after deletion)
  const fetchTests = async () => {
    setLoading(true); // Set loading true before fetching
    try {
      const response = await axios.get(
        "https://darkviolet-sardine-199164.hostingersite.com/api/get-all-test-data", // Ensure this URL is correct
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      if (response.data.status) {
        setTests(response.data.data);
      } else {
        setError("Failed to fetch data: " + response.data.message);
      }
    } catch (err) {
      console.error("Error fetching data:", err);
      setError("Error fetching data");
    } finally {
      setLoading(false);
    }
  };

  // Fetch data from API on component mount and when token changes
  useEffect(() => {
    if (token) {
      // Only fetch if token is available
      fetchTests();
    } else {
      setLoading(false);
      setError("Authentication token not found.");
    }
  }, [token]); // Dependency array includes token

  // Moved handleDeleteTest inside the component
  const handleDeleteTest = async (testId) => {
    if (!token) {
      alert("Authentication token is missing. Please log in again.");
      return;
    }

    console.log("Deleting test with ID:", testId); // Log the test ID for debugging

    // Confirmation dialog for better UX
    const isConfirmed = window.confirm(
      "Are you sure you want to delete this test?"
    );
    if (!isConfirmed) return; // If user cancels, stop here

    try {
      const response = await axios.post(
        "https://darkviolet-sardine-199164.hostingersite.com/api/delete-test", // Confirm this URL is correct
        { id: testId },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      console.log("Delete API Response:", response.data); // Log the full response

      if (response.data.status === true) {
        alert(response.data.message);
        // Option 1: Filter from local state (quicker UI update)
        setTests((prevTests) => prevTests.filter((test) => test.id !== testId));
      } else {
        alert(
          "Error deleting test: " + (response.data.message || "Unknown error")
        );
      }
    } catch (error) {
      console.error("There was an error deleting the test:", error);
      // Check for specific error responses from the server if available
      if (
        error.response &&
        error.response.data &&
        error.response.data.message
      ) {
        alert("Failed to delete test: " + error.response.data.message);
      } else {
        alert(
          "Failed to delete test. Please try again. Network error or server unreachable."
        );
      }
    }
  };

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
                <p style={{ color: "red" }}>{error}</p> // Display error clearly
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
                    {tests.length === 0 ? (
                      <tr>
                        <td colSpan="8" className="text-center">
                          No tests available.
                        </td>
                      </tr>
                    ) : (
                      tests.map((test) => (
                        <tr key={test.id}>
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
                              <Link to={`/edit-test/${test.id}`}>
                                <Button
                                  size="sm"
                                  style={{
                                    backgroundColor: "#7E4BF4",
                                    borderColor: "#7E4BF4",
                                  }}
                                >
                                  <i className="bi bi-pencil-fill"></i>
                                </Button>
                              </Link>
                              <Button
                                variant="danger"
                                size="sm"
                                onClick={() => handleDeleteTest(test.id)}
                              >
                                <i className="bi bi-trash-fill"></i>
                              </Button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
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
