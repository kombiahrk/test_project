import React, { useState, useEffect } from "react";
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
import { Link, useParams, useLocation } from "react-router-dom";
import { TOKEN } from "../../constant/Token";
import { API_URLS } from "../../constant/Constants";

const AttendanceHistory = () => {
  const { userId } = useParams();
  const location = useLocation();

  const studentDetails = location.state?.student || {};

  // States
  const [history, setHistory] = useState([]);
  const [filteredHistory, setFilteredHistory] = useState([]);
  const [concepts, setConcepts] = useState([]);
  const [selectedConcept, setSelectedConcept] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  useEffect(() => {
    const fetchConcepts = async () => {
      setIsLoading(true);

      if (!TOKEN) {
        setError("Login session not found.");
        setIsLoading(false);
        return;
      }

      if (!API_URLS.GET_CONCEPTS) {
        setError("GET_CONCEPTS API URL is not defined in Constants file.");
        setIsLoading(false);
        return;
      }

      try {
        const response = await fetch(API_URLS.GET_CONCEPTS, {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${TOKEN}`,
          },
        });

        if (!response.ok) throw new Error(`Server Error: ${response.status}`);

        const responseData = await response.json();

        if (
          responseData.status &&
          Array.isArray(responseData.data) &&
          responseData.data.length > 0
        ) {
          setError("");
          setConcepts(responseData.data);
          setSelectedConcept(responseData.data[0].id);
        } else {
          setConcepts([]);
          setError("No concepts were found from the server.");
          setIsLoading(false);
        }
      } catch (err) {
        setError(err.message);
        setConcepts([]);
        setIsLoading(false);
      }
    };

    fetchConcepts();
  }, []);

  useEffect(() => {
    if (!userId || !selectedConcept) {
      return;
    }

    const fetchHistory = async () => {
      setIsLoading(true);
      if (concepts.length > 0) setError("");

      try {
        const payload = {
          user_id: userId,
          concept_id: selectedConcept,
        };

        const response = await fetch(API_URLS.GET_STUDENT_ATTENDANCE, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${TOKEN}`,
          },
          body: JSON.stringify(payload),
        });

        if (!response.ok)
          throw new Error(`Server returned an error: ${response.status}`);

        const responseData = await response.json();

        if (responseData.status && Array.isArray(responseData.data)) {
          const data = responseData.data;
          setHistory(data);
          setFilteredHistory(data);
          if (data.length === 0) {
            setError("No attendance history found for this concept.");
          }
        } else {
          throw new Error(
            responseData.message || "Failed to fetch attendance history."
          );
        }
      } catch (err) {
        setError(err.message);
        setHistory([]);
        setFilteredHistory([]);
      } finally {
        setIsLoading(false);
      }
    };

    fetchHistory();
  }, [userId, selectedConcept]);

  const formatDate = (dateString) =>
    dateString ? new Date(dateString).toISOString().split("T")[0] : "N/A";
  const getDayOfWeek = (dateString) => {
    if (!dateString) return "N/A";
    const days = [
      "SUNDAY",
      "MONDAY",
      "TUESDAY",
      "WEDNESDAY",
      "THURSDAY",
      "FRIDAY",
      "SATURDAY",
    ];
    return days[new Date(dateString).getDay()];
  };

  useEffect(() => {
    const results = searchTerm
      ? history.filter(
          (record) =>
            formatDate(record.date)
              .toLowerCase()
              .includes(searchTerm.toLowerCase()) ||
            getDayOfWeek(record.date)
              .toLowerCase()
              .includes(searchTerm.toLowerCase())
        )
      : history;
    setFilteredHistory(results);
    setCurrentPage(1);
  }, [searchTerm, history]);

  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = filteredHistory.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(filteredHistory.length / itemsPerPage);
  const paginate = (pageNumber) => {
    if (pageNumber > 0 && pageNumber <= totalPages) setCurrentPage(pageNumber);
  };

  return (
    <>
      <div className="page-titles">
        <ol className="breadcrumb">
          <li className="breadcrumb-item">
            <Link to="/dashboard">Home</Link>
          </li>
          <li className="breadcrumb-item">
            <Link to="/view-attendance">View Attendance</Link>
          </li>
          <li className="breadcrumb-item active">History</li>
        </ol>
      </div>

      <Row>
        <Col xl={4} md={6} className="mb-3">
          <Card
            body
            className="bg-primary text-white h-100 d-flex flex-row align-items-center"
          >
            <i className="bi bi-person-circle fs-1 me-3"></i>
            <div>
              <h5 className="text-white mb-3">
                {studentDetails.name || "Student Name"}
              </h5>
              <small>Student Name</small>
            </div>
          </Card>
        </Col>
        <Col xl={4} md={6} className="mb-3">
          <Card
            body
            className="bg-info text-white h-100 d-flex flex-row align-items-center"
          >
            <i className="bi bi-bar-chart-steps fs-1 me-3"></i>
            <div>
              <h5 className="text-white mb-0">
                {studentDetails.level || "N/A"}
              </h5>
              <small>Calibre</small>
            </div>
          </Card>
        </Col>
        <Col xl={4} md={6} className="mb-3">
          <Card
            body
            className="bg-success text-white h-100 d-flex flex-row align-items-center"
          >
            <i className="bi bi-geo-alt-fill fs-1 me-3"></i>
            <div>
              <h5 className="text-white mb-0">
                {studentDetails.location || "N/A"}
              </h5>
              <small>Branch</small>
            </div>
          </Card>
        </Col>
      </Row>

      <Card>
        <Card.Header className="d-flex flex-wrap justify-content-between align-items-center">
          <Card.Title className="mb-2 mb-md-0">Attendance History</Card.Title>
          <div className="d-flex align-items-center">
            <InputGroup style={{ width: "200px" }} className="me-2">
              <Form.Select
                value={selectedConcept}
                onChange={(e) => setSelectedConcept(e.target.value)}
                disabled={concepts.length === 0 || isLoading}
              >
                {concepts.length > 0 ? (
                  concepts.map((concept) => (
                    <option key={concept.id} value={concept.id}>
                      {" "}
                      {concept.name}{" "}
                    </option>
                  ))
                ) : (
                  <option>Loading...</option>
                )}
              </Form.Select>
            </InputGroup>

            <InputGroup style={{ width: "250px" }} className="me-2">
              <Form.Control
                type="search"
                placeholder="Search..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </InputGroup>

            <Link to="/view-attendance">
              <Button variant="secondary">
                {" "}
                <i className="bi bi-arrow-left me-2"></i> Back{" "}
              </Button>
            </Link>
          </div>
        </Card.Header>
        <Card.Body>
          {error && !isLoading && <Alert variant="warning">{error}</Alert>}
          <Table responsive striped hover>
            <thead className="table-light">
              <tr className="text-center">
                <th>No</th>
                <th>Date</th>
                <th>Day</th>
                <th>Present</th>
                <th>Hours</th>
                <th>Time</th>
                <th>HW</th>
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
              ) : currentItems.length > 0 ? (
                currentItems.map((record, index) => (
                  <tr key={record.id || index} className="text-center">
                    <td>{indexOfFirstItem + index + 1}</td>
                    <td>{formatDate(record.date)}</td>
                    <td>{getDayOfWeek(record.date)}</td>
                    <td>{record.present === "1" ? "Y" : "N"}</td>
                    <td>{record.hours}</td>
                    <td>{record.time}</td>
                    <td>{record.hw}</td>
                    <td>{record.score}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="8" className="text-center p-5">
                    No history to display.
                  </td>
                </tr>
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
                  {" "}
                  <Button
                    variant="link"
                    className="text-primary p-0 mx-1"
                    onClick={() => paginate(1)}
                    aria-label="Page 1"
                  >
                    1
                  </Button>{" "}
                  <span className="text-muted">...</span>{" "}
                </>
              )}
              {Array.from({ length: Math.min(totalPages, 5) }, (_, index) => {
                const page =
                  currentPage > 3 ? currentPage - 2 + index : index + 1;
                if (page > 0 && page <= totalPages) {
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
                      {" "}
                      {page}{" "}
                    </Button>
                  );
                }
                return null;
              })}
              {currentPage < totalPages - 2 && (
                <>
                  {" "}
                  <span className="text-muted">...</span>{" "}
                  <Button
                    variant="link"
                    className="text-primary p-0 mx-1"
                    onClick={() => paginate(totalPages)}
                    aria-label={`Page ${totalPages}`}
                  >
                    {" "}
                    {totalPages}{" "}
                  </Button>{" "}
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
    </>
  );
};

export default AttendanceHistory;
