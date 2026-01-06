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
import Swal from "sweetalert2"; 
import { TOKEN } from "../../constant/Token";
import { API_URLS } from "../../constant/Constants";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";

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

  const [startDate, setStartDate] = useState(null);
  const [endDate, setEndDate] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  useEffect(() => {
    document.title = "Attendance History | Prodigy Academy";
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
    dateString ? new Date(dateString).toLocaleDateString("en-CA") : "N/A";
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

  const exportHistoryCSV = () => {
    if (!filteredHistory || filteredHistory.length === 0) {
      Swal.fire({
        icon: "info",
        title: "No Data",
        text: "No attendance history available to export.",
      });
      return;
    }

    const headers = ["No", "Date", "Day", "Location", "Staff", "Time Slot", "Present", "Hours", "Time", "HW", "Score"];
    const rows = filteredHistory.map((record, index) => [
      index + 1,
      formatDate(record.date),
      getDayOfWeek(record.date),
      record.location?.name || "N/A",
      record.staff?.name || "N/A",
      record.timeslot ? record.timeslot.slot : "N/A",
      record.present === "1" ? "Y" : "N",
      record.hours,
      record.time,
      record.hw,
      record.score,
    ]);

    const csvContent =
      "data:text/csv;charset=utf-8," +
      [headers, ...rows].map((e) => e.join(",")).join("\n");

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    const fileName = `AttendanceHistory_${studentDetails.name || 'Student'}_${formatDate(new Date())}.csv`;
    link.setAttribute("download", fileName);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };


 useEffect(() => {
    let results = [...history];

    if (startDate) {
        const start = new Date(startDate);
        start.setHours(0, 0, 0, 0);
        results = results.filter(record => new Date(record.date) >= start);
    }
    if (endDate) {
        const end = new Date(endDate);
        end.setHours(23, 59, 59, 999);
        results = results.filter(record => new Date(record.date) <= end);
    }

    if (searchTerm) {
      const lowercasedTerm = searchTerm.toLowerCase();
      results = results.filter(
        (record) =>
          formatDate(record.date).toLowerCase().includes(lowercasedTerm) ||
          getDayOfWeek(record.date).toLowerCase().includes(lowercasedTerm)
      );
    }

    setFilteredHistory(results);
    setCurrentPage(1);
  }, [searchTerm, history, startDate, endDate]);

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
         
       <Card.Body>
          <Row className="mb-3">
            <Col>
              <h4 className="card-title">Attendance History</h4>
            </Col>
          </Row>

          <Row className="align-items-end border-top pt-3 mb-3">
            <Col lg={2} md={4} sm={6} className="mb-2">
              <Form.Group>
                <Form.Label className="fw-bold">From:</Form.Label>
                <DatePicker
                    selected={startDate}
                    onChange={(date) => setStartDate(date)}
                    selectsStart
                    startDate={startDate}
                    endDate={endDate}
                    isClearable
                    placeholderText="Select start date"
                    className="form-control"
                    dateFormat="dd-MM-yyyy"
                />
              </Form.Group>
            </Col>
            <Col lg={2} md={4} sm={6} className="mb-2">
              <Form.Group>
                <Form.Label className="fw-bold">To:</Form.Label>
                <DatePicker
                    selected={endDate}
                    onChange={(date) => setEndDate(date)}
                    selectsEnd
                    startDate={startDate}
                    endDate={endDate}
                    minDate={startDate}
                    isClearable
                    placeholderText="Select end date"
                    className="form-control"
                    dateFormat="dd-MM-yyyy"
                />
              </Form.Group>
            </Col>
            <Col lg={2} md={4} sm={6} className="mb-2">
              <Form.Group>
                <Form.Label className="fw-bold">Concept:</Form.Label>
                <Form.Select
                    value={selectedConcept}
                    onChange={(e) => setSelectedConcept(e.target.value)}
                    disabled={concepts.length === 0 || isLoading}
                >
                    {concepts.length > 0 ? (
                    concepts.map((concept) => (
                        <option key={concept.id} value={concept.id}>{concept.name}</option>
                    ))
                    ) : (
                    <option>Loading...</option>
                    )}
                </Form.Select>
              </Form.Group>
            </Col>
            <Col lg={3} md={6} sm={12} className="mb-2">
              <Form.Group>
                <Form.Label className="fw-bold">Search:</Form.Label>
                <Form.Control
                    type="search"
                    placeholder="Search by Date or Day..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />
              </Form.Group>
            </Col>
            <Col lg={3} md={6} sm={12} className="mb-2 text-lg-end text-center">
                <Button
                    variant="success"
                    className="me-2"
                    onClick={exportHistoryCSV}
                    disabled={filteredHistory.length === 0}
                >
                    <i className="bi bi-download me-1"></i> Export
                </Button>
                <Link to="/view-attendance">
                    <Button variant="secondary">
                      <i className="bi bi-arrow-left me-1"></i> Back
                    </Button>
                </Link>
            </Col>
          </Row>

          {error && !isLoading && <Alert variant="warning">{error}</Alert>}
          <div className="table-responsive">
            <Table responsive striped hover>
              <thead className="table-light">
                <tr className="text-center">
                  <th>No</th>
                  <th>Date</th>
                  <th>Day</th>
                  <th>Location</th>
                  <th>Concepts</th>
                  <th>Staff</th>
                  <th>Time Slot</th>
                  <th>Present</th>
                  <th>Hours</th>
                  <th>Time</th>
                  <th>HW</th>
                  <th>Score</th>
                  <th>Notes</th>
                </tr>
              </thead>
              <tbody>
                {isLoading ? (
                  <tr><td colSpan="13" className="text-center p-5"><Spinner animation="border" /></td></tr>
                ) : currentItems.length > 0 ? (
                  currentItems.map((record, index) => (
                    <tr key={record.id || index} className="text-center">
                      <td>{indexOfFirstItem + index + 1}</td>
                      <td>{formatDate(record.date)}</td>
                      <td>{getDayOfWeek(record.date)}</td>
                      <td>{record.location?.name || "N/A"}</td>
                      <td>{record.concept?.name || "N/A"}</td>
                      <td>{record.staff?.name || "N/A"}</td>
                      <td>{record.timeslot ? record.timeslot.slot : "N/A"}</td>
                      <td>{record.present === "Y" ? "Y" : "N"}</td>
                      <td>{record.hours}</td>
                      <td>{record.time}</td>
                      <td>{record.hw}</td>
                      <td>{record.score}</td>
                      <td>{record.notes}</td>
                    </tr>
                  ))
                ) : (
                  <tr><td colSpan="13" className="text-center p-5">No history to display for the selected criteria.</td></tr>
                )}
              </tbody>
            </Table>
          </div>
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