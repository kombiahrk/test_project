// src/jsx/pages/BookIssue.jsx
import React, { useState, useEffect, useMemo } from "react";
import {
  Container,
  Row,
  Col,
  Card,
  Button,
  Table,
  Form,
  InputGroup,
  Breadcrumb,
} from "react-bootstrap";
import { FaDownload, FaEye } from "react-icons/fa";
import axios from "axios";
import { Link } from "react-router-dom";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";

const API_BASE = "https://darkviolet-sardine-199164.hostingersite.com/api";

const BookIssue = () => {
  const [search, setSearch] = useState("");
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");

  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10); // Show 10 students per page

  // Token from localStorage
  const token = useMemo(() => {
    const userDetailsString = localStorage.getItem("userDetails");
    if (!userDetailsString) return null;
    try {
      const userDetails = JSON.parse(userDetailsString);
      return userDetails?.idToken || null;
    } catch (err) {
      console.error("Error parsing userDetails from localStorage", err);
      return null;
    }
  }, []);

  // Fetch all students on page load
  const fetchStudents = async () => {
    if (!token) return;
    setLoading(true);
    try {
      const res = await axios.get(
        `${API_BASE}/get-all-student-from-book-issue`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      if (res.data.status) setStudents(res.data.data);
      else setStudents([]);
      setCurrentPage(1); // reset page to 1
    } catch (err) {
      console.error("Error fetching students:", err);
      setStudents([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, [token]);

  // Search API
  const handleSearch = async (val) => {
    setSearch(val);
    if (!val) {
      fetchStudents(); // reset table if search is cleared
      return;
    }

    try {
      const res = await axios.post(
        `${API_BASE}/search-student-from-book-issue`,
        { search: val },
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );
      if (res.data.status) setStudents(res.data.data);
      else setStudents([]);
      setCurrentPage(1); // reset page to 1
    } catch (err) {
      console.error("Error searching:", err);
      setStudents([]);
    }
  };

  // Export Excel by date
  const handleExport = async () => {
    if (!fromDate || !toDate) {
      alert("Please select both From and To dates");
      return;
    }

    try {
      const res = await axios.post(
        `${API_BASE}/export-student-by-book-issue`,
        { start_date: fromDate, end_date: toDate },
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          responseType: "blob",
        }
      );

      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute(
        "download",
        `book_issues_${fromDate}_to_${toDate}.xlsx`
      );
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (err) {
      console.error("Export error:", err);
    }
  };

  // Pagination logic
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentStudents = students.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(students.length / itemsPerPage);

  return (
    <Container fluid className="mt-3">
      <Row className="mb-3 align-items-center">
        <Col xs="9">
          <h4 className="mb-0">Book Issue</h4>
        </Col>
        <Col xs="3" className="text-end">
          <Breadcrumb className="mb-0">
            <Breadcrumb.Item href="#">Home</Breadcrumb.Item>
            <Breadcrumb.Item active>Book Issue</Breadcrumb.Item>
            <Breadcrumb.Item active>Students</Breadcrumb.Item>
          </Breadcrumb>
        </Col>
      </Row>

      <Card>
        <Card.Body>
          <h5 className="mb-3">All Students</h5>

          <Row className="mb-3">
            <Col md={3}>
              <Form.Label>From</Form.Label>
              <DatePicker
                selected={fromDate}
                onChange={(date) => setFromDate(date)}
                dateFormat="yyyy-MM-dd"
                className="form-control"
                placeholderText="Select From Date"
              />
            </Col>

            <Col md={3}>
              <Form.Label>To</Form.Label>
              <DatePicker
                selected={toDate}
                onChange={(date) => setToDate(date)}
                dateFormat="yyyy-MM-dd"
                className="form-control"
                placeholderText="Select To Date"
              />
            </Col>

            <Col md={2} className="mt-4">
              <Button variant="primary" className="w-100" onClick={handleExport}>
                <FaDownload className="me-2" /> Download
              </Button>
            </Col>

            <Col md={4} className="mt-4">
              <InputGroup>
                <InputGroup.Text>
                  <i className="bi bi-search"></i>
                </InputGroup.Text>
                <Form.Control
                  type="text"
                  placeholder="Search"
                  value={search}
                  onChange={(e) => handleSearch(e.target.value)}
                />
              </InputGroup>
            </Col>
          </Row>

          {loading ? (
            <p>Loading students...</p>
          ) : (
            <>
              <Table striped bordered hover responsive>
                <thead>
                  <tr>
                    <th>Branch</th>
                    <th>Roll Number</th>
                    <th>Name</th>
                    <th>Level</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {currentStudents.length > 0 ? (
                    currentStudents.map((s) => (
                      <tr key={s.id}>
                        <td>{s.location}</td>
                        <td>{s.roll_no}</td>
                        <td>{s.name}</td>
                        <td>{s.level}</td>
                        <td>
                          <Link to={`/view-book-issue/${s.id}`}>
                            <Button variant="primary" size="sm">
                              <FaEye />
                            </Button>
                          </Link>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="5" className="text-center text-muted">
                        No records found
                      </td>
                    </tr>
                  )}
                </tbody>
              </Table>

              {/* Pagination controls */}
              <Row className="mt-3">
  <Col className="d-flex justify-content-center align-items-center">
    <Button
      variant="secondary"
      size="sm"
      className="me-2"
      disabled={currentPage === 1}
      onClick={() => setCurrentPage(currentPage - 1)}
    >
      &lt; {/* Left arrow */}
    </Button>

    <span className="mx-2">
      Page {currentPage} of {totalPages}
    </span>

    <Button
      variant="secondary"
      size="sm"
      className="ms-2"
      disabled={currentPage === totalPages || totalPages === 0}
      onClick={() => setCurrentPage(currentPage + 1)}
    >
      &gt; {/* Right arrow */}
    </Button>
  </Col>
</Row>

            </>
          )}
        </Card.Body>
      </Card>
    </Container>
  );
};

export default BookIssue;
