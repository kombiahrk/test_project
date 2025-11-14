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
import Swal from "sweetalert2";
import { API_URLS } from "../../../constant/Constants";
import { DOMAIN_URL } from "../../../constant/Constants";



const useWindowSize = () => {
  const [windowSize, setWindowSize] = useState({
    width: undefined,
  });

  useEffect(() => {
     document.title = "All Tests | Prodigy Academy";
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
  const baseurl = DOMAIN_URL;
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

  const fetchTests = async (page = 1, search = "") => {
    setLoading(true);
    try {
      const response = await axios.get(
        `${baseurl}/api/get-all-test-data?page=${page}&search=${encodeURIComponent(search)}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      if (response.data.status) {
        const { data, current_page, last_page } = response.data.data;
        setTests(data);
        setCurrentPage(current_page);
        setTotalPages(last_page);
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
          API_URLS.UPDATE_TEST_STATUS,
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
          fetchTests(currentPage, searchTerm);
        }
      } catch (error) {
        console.error("Error updating test status:", error);
        Swal.fire("Error!", "Failed to update test. Please try again.", "error");
      }
    }
  };

  const handleSearchChange = (e) => {
    const value = e.target.value;
    setSearchTerm(value);
    setCurrentPage(1); // reset to first page on new search
  };
  
  useEffect(() => {
    if (token) {
      fetchTests(currentPage, searchTerm);
    }
  }, [token, currentPage, searchTerm]);


  // const filteredTests = tests.filter(
  //   (test) =>
  //     test.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
  //     test.type.toLowerCase().includes(searchTerm.toLowerCase()) ||
  //     test.action.toLowerCase().includes(searchTerm.toLowerCase()) ||
  //     test.level_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
  //     test.total_questions.toString().includes(searchTerm) ||
  //     test.duration.toString().includes(searchTerm)
  // );

  return (
    <>
      <div className="page-titles">
        <ol className="breadcrumb">
          <li className="breadcrumb-item">
            <Link to="/admin-dashboard">Home</Link>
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
            <div style={{
                  display: "flex",
                  flexDirection: isMobile ? "column" : "row",
                  alignItems: isMobile ? "stretch" : "center",
                  justifyContent: "space-between",
                  width: "100%",
                  gap: "1rem",
                }}>
                  {/* Left: Title + Search */}
                  <div style={{ display: "flex", alignItems: "center", gap: "1rem", flexWrap: "wrap" }}>
                    <Card.Title className="mb-0">All Tests</Card.Title>
                    <InputGroup style={{ width: "250px" }}>
                      <InputGroup.Text><i className="bi bi-search"></i></InputGroup.Text>
                      <Form.Control
                        type="search"
                        placeholder="Search"
                        value={searchTerm}
                        onChange={handleSearchChange}
                      />
                    </InputGroup>
                  </div>

                  {/* Right: Create button */}
                  <div style={{ display: "flex", justifyContent: isMobile ? "flex-start" : "flex-end" }}>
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
                      {/* <th style={{ border: "1px solid #ddd" }}>#</th> */}
                      <th style={{ border: "1px solid #ddd" }}>Calibre</th>
                      <th style={{ border: "1px solid #ddd" }}>Name</th>
                      <th style={{ border: "1px solid #ddd" }}>Type</th>
                      <th style={{ border: "1px solid #ddd" }}>Category</th>                      
                      <th style={{ border: "1px solid #ddd" }}>Questions</th>
                      <th style={{ border: "1px solid #ddd" }}>Duration</th>
                      <th style={{ border: "1px solid #ddd" }}>Actions</th>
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
                          {/* <td style={{ border: "1px solid #ddd" }}>
                            {test.id}
                          </td> */}
                          <td style={{ border: "1px solid #ddd" }}>
                            {test.level_name}
                          </td>
                          <td style={{ border: "1px solid #ddd" }}>
                            {test.name}
                          </td>
                          <td style={{ border: "1px solid #ddd" }}>
                            {test.type}
                          </td>
                          <td style={{ border: "1px solid #ddd" }}>
                            {test.action === "editable" ? "Editable" : "Non-Editable"}
                          </td>
                          
                          <td style={{ border: "1px solid #ddd" }}>
                            {test.total_questions}
                          </td>
                          <td style={{ border: "1px solid #ddd" }}>
                            {test.duration} mins
                          </td>
                        <td style={{ border: "1px solid #ddd" }}>
                        <div style={styles.actionButtons}>
                          {/* View Button */}
                          <Link
                            to={`/view-all-test/${test.id}`}
                            style={{ textDecoration: "none" }}
                          >
                            <Button variant="primary" size="sm" title="View">
                              <i className="bi bi-eye-fill"></i>
                            </Button>
                          </Link>

                          {/* Edit Button */}
                          <Link to={`/edit-test/${test.id}`}>
                            <Button
                              size="sm"
                              title="Edit"
                              style={{
                                backgroundColor: "#7E4BF4",
                                borderColor: "#7E4BF4",
                              }}
                            >
                              <i className="bi bi-pencil-fill"></i>
                            </Button>
                          </Link>

                        {/* Delete Button */}
                        <Button
                          id={test.id}
                          variant={test.is_active === 1 ? "success" : "danger"}
                          size="sm"
                          title={test.is_active === 1 ? "Unlocked" : "Locked"}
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
                      ))
                    )}
                  </tbody>
                </Table>
              )}

              <div className="d-flex justify-content-center align-items-center">
                <Button
                  size="sm"
                  disabled={currentPage === 1}
                  onClick={() => setCurrentPage(currentPage - 1)}
                >
                  Prev
                </Button>
                <span className="mx-3">
                  {currentPage}/{totalPages}
                </span>
                <Button
                  size="sm"
                  disabled={currentPage === totalPages}
                  onClick={() => setCurrentPage(currentPage + 1)}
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
