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
import { API_URLS } from "../../../constant/Constants";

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
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [searchTerm, setSearchTerm] = useState(""); // Track search input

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

  const fetchTests = async (page = 1) => {
    setLoading(true);
    try {
      const response = await axios.get(API_URLS.GET_ALL_TEST, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
        params: {
          page: page, // Add the currentPage here in the request
        },
      });

      if (response.data.status) {
        const { data, current_page, last_page } = response.data.data;
        setTests(data);
        setCurrentPage(current_page); // Update current page
        setTotalPages(last_page); // Update total pages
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

  useEffect(() => {
    if (token) {
      fetchTests(currentPage);
    } else {
      setLoading(false);
      setError("Authentication token not found.");
    }
  }, [token, currentPage]);

  const handleDeleteTest = async (testId) => {
    if (!token) {
      alert("Authentication token is missing. Please log in again.");
      return;
    }

    const isConfirmed = window.confirm(
      "Are you sure you want to delete this test?"
    );
    if (!isConfirmed) return;

    try {
      const response = await axios.post(
        API_URLS.DELETE_TEST,
        { id: testId },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (response.data.status) {
        alert(response.data.message);
        setTests((prevTests) => prevTests.filter((test) => test.id !== testId));
      } else {
        alert("Error deleting test: " + response.data.message);
      }
    } catch (error) {
      console.error("Error deleting the test:", error);
      alert("Failed to delete test. Please try again.");
    }
  };

  // Handle search input change
  const handleSearchChange = (e) => {
    setSearchTerm(e.target.value);
  };

  // Filter tests based on the search term
  const filteredTests = tests.filter(
    (test) =>
      test.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      test.type.toLowerCase().includes(searchTerm.toLowerCase()) ||
      test.action.toLowerCase().includes(searchTerm.toLowerCase()) ||
      test.level_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      test.total_questions.toString().includes(searchTerm) ||
      test.duration.toString().includes(searchTerm)
  );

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
                    <Form.Control
                      type="search"
                      placeholder="Search"
                      value={searchTerm}
                      onChange={handleSearchChange} // Update search term
                    />
                  </InputGroup>
                </div>
              </div>
            </Card.Header>
            <Card.Body>
              {loading ? (
                <p>Loading...</p>
              ) : error ? (
                <p style={{ color: "red" }}>{error}</p>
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
                    {filteredTests.length === 0 ? (
                      <tr>
                        <td colSpan="8" className="text-center">
                          No tests available.
                        </td>
                      </tr>
                    ) : (
                      filteredTests.map((test) => (
                        <tr key={test.id}>
                          <td>{test.id}</td>
                          <td>{test.name}</td>
                          <td>{test.type}</td>
                          <td>{test.action}</td>
                          <td>{test.level_name}</td>
                          <td>{test.total_questions}</td>
                          <td>{test.duration} mins</td>
                          <td>
                            <div style={styles.actionButtons}>
                              <Link
                                to={`/view-all-test/${test.id}`}
                                style={{ textDecoration: "none" }}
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

              {/* Pagination */}
              <div className="d-flex justify-content-center align-items-center">
                <Button
                  size="sm"
                  disabled={currentPage === 1}
                  onClick={() => {
                    const newPage = currentPage - 1;
                    setCurrentPage(newPage); // Update currentPage
                    fetchTests(newPage); // Fetch the new page data
                  }}
                >
                  Prev
                </Button>
                <span className="mx-3">
                  {currentPage}/{totalPages}
                </span>
                <Button
                  size="sm"
                  disabled={currentPage === totalPages}
                  onClick={() => {
                    const newPage = currentPage + 1;
                    setCurrentPage(newPage); // Update currentPage
                    fetchTests(newPage); // Fetch the new page data
                  }}
                >
                  Next
                </Button>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </>
  );
};

export default AllTest;
