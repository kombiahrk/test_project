import React, { useState, useEffect, useCallback, useRef } from "react";
import {
  Row,
  Col,
  Card,
  Button,
  Table,
  InputGroup,
  Form,
  Spinner,
  Alert,
} from "react-bootstrap";
import { Link } from "react-router-dom";
import { TOKEN } from "../../constant/Token";
import { API_URLS } from "../../constant/Constants";

const useDebounce = (value, delay) => {
  const [debouncedValue, setDebouncedValue] = useState(value);
  useEffect(() => {
     document.title = "Deleted Attendance | Prodigy Academy";
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);
    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);
  return debouncedValue;
};

const DeleteAttendance = () => {
  const [entries, setEntries] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const itemsPerPage = 10;

  const debouncedSearchTerm = useDebounce(searchTerm, 500); 

  const fetchDeletedData = useCallback(async () => {
    setIsLoading(true);
    setError("");

    if (!TOKEN) {
      setError("Login session not found. Please login again.");
      setIsLoading(false);
      return;
    }

    try {
      const url = new URL(API_URLS.GET_DELETED_ATTENDANCE_DATA);
      url.searchParams.append("page", currentPage);
      url.searchParams.append("limit", itemsPerPage);
      if (debouncedSearchTerm) {
        url.searchParams.append("search", debouncedSearchTerm);
      }

      const response = await fetch(url, {
        headers: { Authorization: `Bearer ${TOKEN}` },
      });

      if (!response.ok) throw new Error(`Server error: ${response.status}`);
      const responseData = await response.json();

      if (responseData.status) {
        const entryList = responseData.data?.data || [];
        const totalApiPages = responseData.data?.last_page || 1;

         entryList.sort((a, b) => {
          const dateA = new Date(a.deleted_at || 0); 
          const dateB = new Date(b.deleted_at || 0);
          return dateB - dateA; 
        });

      setEntries(Array.isArray(entryList) ? entryList : []);
        setTotalPages(totalApiPages);

        if (entryList.length === 0) {
          setError(
            debouncedSearchTerm
              ? `No results found for "${debouncedSearchTerm}"`
              : "No deleted records found."
          );
        }
      } else {
        throw new Error(responseData.message || "Failed to fetch records.");
      }
    } catch (err) {
      setError("Failed to fetch data. Please check your connection.");
      setEntries([]);
    } finally {
      setIsLoading(false);
    }
  }, [currentPage, debouncedSearchTerm]);

  useEffect(() => {
    fetchDeletedData();
  }, [fetchDeletedData]);

  useEffect(() => {
    if (searchTerm !== "") {
      setCurrentPage(1);
    }
  }, [debouncedSearchTerm]);

  const paginate = (pageNumber) => {
    if (pageNumber > 0 && pageNumber <= totalPages) {
      setCurrentPage(pageNumber);
    }
  };

  return (
    <>
      <div className="page-titles">
        <ol className="breadcrumb">
          <li className="breadcrumb-item">
            <Link to="/dashboard">Home</Link>
          </li>
          <li className="breadcrumb-item"> <Link to="/view-attendance">Attendance</Link></li>
          <li className="breadcrumb-item active">Deleted Records</li>
        </ol>
      </div>

      <Row>
        <Col lg={12}>
          <Card>
           <Card.Header className="d-flex flex-wrap align-items-center justify-content-between">
              {/* Left: Title + Search */}
              <div className="d-flex flex-wrap align-items-center" style={{ gap: "1rem" }}>
                <Card.Title className="mb-2 mb-md-0">Deleted Attendance Records</Card.Title>
                <InputGroup style={{ width: "250px" }}>
                  <Form.Control
                    type="search"
                    placeholder="Search..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </InputGroup>
              </div>

            </Card.Header>

            <Card.Body>
              {error && !isLoading && entries.length === 0 && (
                <Alert variant="info">{error}</Alert>
              )}

              <Table responsive striped hover>
                <thead className="table-light">
                  <tr className="text-center">
                    <th className="text-start">Name</th>
                    <th>User ID</th>
                    <th>Roll Number</th>
                    <th>Concept</th>
                    <th>Date</th>
                    <th>Present</th>
                    <th>Hours</th>
                    <th>Score</th>
                  </tr>
                </thead>
                <tbody>
                  {isLoading ? (
                    <tr>
                      <td colSpan="8" className="text-center p-5">
                        <Spinner animation="border" />
                      </td>
                    </tr>
                  ) : entries.length > 0 ? (
                    entries.map((entry) => (
                      <tr key={entry.id} className="text-center">
                        <td className="text-start">
                          {entry.user?.name || "N/A"}
                        </td>
                        <td>{entry.user?.user_id || "N/A"}</td>
                        <td>{entry.user?.roll_no || "N/A"}</td>
                        <td>{entry.concept?.name || "N/A"}</td>
                        <td>
                          {new Date(entry.date).toLocaleDateString("en-GB")}
                        </td>
                        <td>{entry.present === "1" ? "Y" : entry.present}</td>
                        <td>{entry.hours}</td>
                        <td>{entry.score}</td>
                      </tr>
                    ))
                  ) : (
                    !isLoading && (
                      <tr>
                        <td colSpan="8" className="text-center p-5">
                          No matching records found.
                        </td>
                      </tr>
                    )
                  )}
                </tbody>
              </Table>
            </Card.Body>

            {!isLoading && totalPages > 1 && (
              <Card.Footer>
                <div className="d-flex justify-content-center align-items-center">
                  <Button
                    variant="link"
                    className="text-primary p-0"
                    onClick={() => paginate(currentPage - 1)}
                    disabled={currentPage === 1}
                    aria-label="Previous Page"
                  >
                    <i
                      className="bi bi-chevron-left"
                      style={{ fontSize: "1.5rem" }}
                    ></i>
                  </Button>

                  {currentPage > 3 && (
                    <>
                      <Button
                        variant="link"
                        className="text-primary p-0 mx-1"
                        onClick={() => paginate(1)}
                        aria-label="Page 1"
                      >
                        1
                      </Button>
                      <span className="text-muted">...</span>
                    </>
                  )}

                  {Array.from(
                    { length: Math.min(totalPages, 5) },
                    (_, index) => {
                      const page =
                        currentPage > 3 ? currentPage - 2 + index : index + 1;
                      if (page <= totalPages) {
                        return (
                          <Button
                            key={page}
                            variant="link"
                            className={`text-primary p-0 mx-1 ${
                              page === currentPage ? "fw-bold" : ""
                            }`}
                            onClick={() => paginate(page)}
                            aria-label={`Page ${page}`}
                          >
                            {page}
                          </Button>
                        );
                      }
                    }
                  )}

                  {currentPage < totalPages - 2 && (
                    <>
                      <span className="text-muted">...</span>
                      <Button
                        variant="link"
                        className="text-primary p-0 mx-1"
                        onClick={() => paginate(totalPages)}
                        aria-label={`Page ${totalPages}`}
                      >
                        {totalPages}
                      </Button>
                    </>
                  )}

                  <Button
                    variant="link"
                    className="text-primary p-0"
                    onClick={() => paginate(currentPage + 1)}
                    disabled={currentPage === totalPages}
                    aria-label="Next Page"
                  >
                    <i
                      className="bi bi-chevron-right"
                      style={{ fontSize: "1.5rem" }}
                    ></i>
                  </Button>
                </div>
              </Card.Footer>
            )}
          </Card>
        </Col>
      </Row>
    </>
  );
};

export default DeleteAttendance;
