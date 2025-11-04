// src/jsx/pages/AllRapidTest.jsx
import React, { useState, useEffect, useMemo } from "react";
import { Row, Col, Card, Form, Button, Table, InputGroup, Pagination } from "react-bootstrap";
import { Link } from "react-router-dom";
import axios from "axios";
import Swal from "sweetalert2";
import { API_URLS } from "../../../constant/Constants";
import { DOMAIN_URL } from "../../../constant/Constants";

const useWindowSize = () => {
  const [windowSize, setWindowSize] = useState({ width: undefined });

  useEffect(() => {
     document.title = "Rapid Tests | Prodigy Academy";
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
  const [currentPage, setCurrentPage] = useState(1);
  const [lastPage, setLastPage] = useState(1);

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
  const fetchTests = async () => {
    setLoading(true);
    try {
      const response = await axios.get(
        `${DOMAIN_URL}/api/get-all-rapid-test?page=${currentPage}&search=${encodeURIComponent(searchTerm)}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      if (response.data.status) {
        setTests(response.data.data.data || []); // pagination data
        setLastPage(response.data.data.last_page);
      } else {
        setError("Failed to fetch data");
      }
    } catch (err) {
      setError("Error fetching data");
    } finally {
      setLoading(false);
    }
  };

  const handleLockTest = async (testId, currentStatus) => {
    if (!token) {
      Swal.fire({
        icon: "error",
        title: "Authentication Error",
        text: "Authentication token is missing. Please log in again.",
      });
      return;
    }

    const nextStatus = currentStatus === 1 ? 0 : 1;
    const actionText = nextStatus === 0 ? "Lock" : "Unlock";

    const result = await Swal.fire({
      title: `Are you sure you want to ${actionText} this test?`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#7E4BF4",
      cancelButtonColor: "#d33",
      confirmButtonText: `${actionText} Test`,
    });

    if (result.isConfirmed) {
      try {
        const response = await axios.post(
          API_URLS.UPDATE_RAPIDTEST_STATUS,
          { id: testId, status: nextStatus },
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        if (response.data.success) {
          Swal.fire({
            icon: "success",
            title: response.data.message,
            showConfirmButton: false,
            timer: 1200,
          });
          fetchTests();
        }
      } catch (error) {
        console.error("Error updating test status:", error);
        Swal.fire("Error!", "Failed to update test. Please try again.", "error");
      }
    }
  };


  useEffect(() => {
    fetchTests();
  }, [token, currentPage, searchTerm]);

  return (
    <>
      <div className="page-titles">
        <ol className="breadcrumb">
          <li className="breadcrumb-item">
            <Link to="/dashboard">Home</Link>
          </li>
          <li className="breadcrumb-item active">
            <Link to="/get-all-rapid-test-data">Rapid Tests</Link>
          </li>
        </ol>
      </div>

      <Row>
        <Col lg={12}>
          <Card>
            <Card.Header>
             <div
                  style={{
                    display: "flex",
                    flexDirection: isMobile ? "column" : "row",
                    alignItems: isMobile ? "stretch" : "center",
                    justifyContent: "space-between",
                    width: "100%",
                    gap: "1rem",
                  }}
                >
                  {/* Left: Title + Search */}
                  <div style={{ display: "flex", alignItems: "center", gap: "1rem", flexWrap: "wrap" }}>
                    <Card.Title className="mb-0">All Rapid Tests</Card.Title>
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

                  {/* Right: Create button */}
                  <div style={{ display: "flex", justifyContent: isMobile ? "flex-start" : "flex-end" }}>
                    <Link
                      to="/create-rapid-test"
                      className="btn btn-primary"
                      style={{ backgroundColor: "#0D9E81", borderColor: "#0D9E81" }}
                    >
                      <i className="bi bi-plus-lg me-1"></i>Create
                    </Link>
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
                <>
                  <Table style={{ color: "black" }} responsive bordered>
                    <thead>
                      <tr>
                        <th>Rapid Test No</th>
                        <th>Name</th>
                        <th>Total Questions</th>
                        <th>Duration</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {tests.length > 0 ? (
                        tests.map((test, index) => {
                          const totalQuestions = Object.values(test.questions || {}).reduce(
                            (sum, rapid) => sum + Object.keys(rapid.questions || {}).length,
                            0
                          );
                          return (
                            <tr key={index}>
                              <td>{test.rapid_test_no}</td>
                              <td>{test.name}</td>
                              <td>{totalQuestions}</td>
                               <td>{test.duration}</td>
                              <td>
                                <div style={styles.actionButtons}>
                                  <Link to={`/view-rapid-test/${test.id}`}>
                                    <Button variant="primary" size="sm">
                                      <i className="bi bi-eye-fill"></i>
                                    </Button>
                                  </Link>

                                  <Link
                                    to={`/edit-rapid-test/${test.id}`}
                                    state={{ test }}
                                    className="btn btn-sm"
                                    style={{
                                      backgroundColor: "#7E4BF4",
                                      borderColor: "#7E4BF4",
                                      color: "#fff",
                                    }}
                                  >
                                    <i className="bi bi-pencil-fill"></i>
                                  </Link>
                                  <Button
                                      id={test.id}
                                      variant={test.is_active === 1 ? "success" : "danger"}
                                      size="sm"
                                      title={test.is_active === 1 ? "Locked" : "Unlocked"}
                                      onClick={() => handleLockTest(test.id, test.is_active)}
                                    >
                                      {test.is_active === 1 ? (
                                        <i className="las la-lock"></i>
                                      ) : (
                                        <i className="las la-lock-open"></i>
                                      )}
                                  </Button>
                                </div>
                              </td>
                            </tr>
                          );
                        })
                      ) : (
                        <tr>
                          <td colSpan="4" className="text-center text-muted">
                            No data found
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </Table>

                  {/* ✅ Pana-style Pagination */}
                  <Pagination className="justify-content-center mt-3">
                    <Pagination.First
                      disabled={currentPage === 1}
                      onClick={() => setCurrentPage(1)}
                    />
                    <Pagination.Prev
                      disabled={currentPage === 1}
                      onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
                    />

                    {(() => {
                      const pageNumbers = [];
                      const maxVisible = 10;

                      let start = Math.max(1, currentPage - Math.floor(maxVisible / 2));
                      let end = start + maxVisible - 1;

                      if (end > lastPage) {
                        end = lastPage;
                        start = Math.max(1, end - maxVisible + 1);
                      }

                      if (start > 1) {
                        pageNumbers.push(
                          <Pagination.Item key={1} onClick={() => setCurrentPage(1)}>
                            1
                          </Pagination.Item>
                        );
                        if (start > 2) pageNumbers.push(<Pagination.Ellipsis key="start-ellipsis" disabled />);
                      }

                      for (let i = start; i <= end; i++) {
                        pageNumbers.push(
                          <Pagination.Item
                            key={i}
                            active={i === currentPage}
                            onClick={() => setCurrentPage(i)}
                          >
                            {i}
                          </Pagination.Item>
                        );
                      }

                      if (end < lastPage) {
                        if (end < lastPage - 1) pageNumbers.push(<Pagination.Ellipsis key="end-ellipsis" disabled />);
                        pageNumbers.push(
                          <Pagination.Item key={lastPage} onClick={() => setCurrentPage(lastPage)}>
                            {lastPage}
                          </Pagination.Item>
                        );
                      }

                      return pageNumbers;
                    })()}

                    <Pagination.Next
                      disabled={currentPage === lastPage}
                      onClick={() => setCurrentPage((prev) => Math.min(prev + 1, lastPage))}
                    />
                    <Pagination.Last
                      disabled={currentPage === lastPage}
                      onClick={() => setCurrentPage(lastPage)}
                    />
                  </Pagination>
                </>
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
