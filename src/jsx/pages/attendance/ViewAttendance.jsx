import React, { useState, useEffect, useCallback } from "react";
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
import Swal from "sweetalert2";
import { TOKEN } from "../../constant/Token";
import { API_URLS } from "../../constant/Constants";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";

const useDebounce = (value, delay) => {
  const [debouncedValue, setDebouncedValue] = useState(value);
  useEffect(() => {
    document.title = "View Attendance | Prodigy Academy";
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);
    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);
  return debouncedValue;
};

const ViewAttendance = () => {
  const [students, setStudents] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const itemsPerPage = 10;

  const [filters, setFilters] = useState({
      dateFrom: null,
      dateTo: null,
    });

  const debouncedSearchTerm = useDebounce(searchTerm, 500);

  const fetchStudents = useCallback(
    async (pageToFetch) => {
      setIsLoading(true);
      setError("");
      if (!TOKEN) {
        setError("Login session not found. Please login again.");
        setIsLoading(false);
        return;
      }

      try {
        const url = new URL(API_URLS.GET_STUDENTS_FOR_ATTENDANCE);
        url.searchParams.append("page", currentPage);
        url.searchParams.append("limit", itemsPerPage);

        if (debouncedSearchTerm) {
          url.searchParams.append("search", debouncedSearchTerm);
        }

        console.log("Fetching with search term:", debouncedSearchTerm);

        const response = await fetch(url, {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${TOKEN}`,
          },
          cache: "no-cache",
        });

        if (!response.ok) throw new Error(`Server error: ${response.status}`);
        const responseData = await response.json();

        if (responseData.status || responseData.success) {
          const studentList = responseData.data?.data || [];
          const totalApiPages =
            responseData.data?.last_page || responseData.data?.total_pages || 1;

          if (studentList.length === 0 && pageToFetch > 1) {
            setCurrentPage(pageToFetch - 1);
            return;
          }

          setStudents(Array.isArray(studentList) ? studentList : []);
          setTotalPages(totalApiPages);

          if (studentList.length === 0) {
            setError("No students found.");
          }
        } else {
          throw new Error(responseData.message || "Failed to fetch students.");
        }
      } catch (err) {
        setError(
          "Failed to fetch data. Please check the API connection and try again."
        );
        console.error("Fetch Error:", err);
        setStudents([]);
      } finally {
        setIsLoading(false);
      }
    },
    [currentPage, debouncedSearchTerm]
  );

  useEffect(() => {
    fetchStudents();
  }, [fetchStudents]);

  useEffect(() => {
    if (searchTerm) {
      setCurrentPage(1);
    }
  }, [debouncedSearchTerm, searchTerm]);

  // const handleDelete = (studentId) => {
  //   Swal.fire({
  //     title: "Are you sure?",
  //     text: "You won't be able to revert this!",
  //     icon: "warning",
  //     showCancelButton: true,
  //     confirmButtonColor: "#3085d6",
  //     cancelButtonColor: "#d33",
  //     confirmButtonText: "Yes, delete it!",
  //   }).then(async (result) => {
  //     if (result.isConfirmed) {
  //       try {
  //         const response = await fetch(API_URLS.DELETE_ATTENDANCE, {
  //           method: "POST",
  //           headers: {
  //             "Content-Type": "application/json",
  //             Authorization: `Bearer ${TOKEN}`,
  //           },
  //           body: JSON.stringify({ id: studentId }),
  //         });

  //         if (!response.ok) throw new Error("Failed to delete the record.");
  //         const responseData = await response.json();

  //          if (responseData.status || responseData.success) {
  //           Swal.fire(
  //             "Deleted!",
  //             responseData.message || "The record has been deleted.",
  //             "success"
  //           );
  //           setStudents(currentStudents =>
  //               currentStudents.filter(student => student.id !== studentId)
  //           );
  //         }else {
  //           throw new Error(responseData.message || "Deletion failed.");
  //         }
  //       } catch (err) {
  //         Swal.fire("Error!", err.message || "Something went wrong.", "error");
  //       }
  //     }
  //   });
  // };

  const paginate = (pageNumber) => {
    if (pageNumber > 0 && pageNumber <= totalPages) {
      setCurrentPage(pageNumber);
    }
  };
  const ActionButtons = () => (
      <div className="d-flex">
          <Button className="btn btn-secondary" onClick={exportToCSV} >
            <i className="bi bi-download me-1"></i>Export CSV
          </Button>
      </div>
  );
const handleDateChange = (name, date) => {
  setFilters((prev) => ({ ...prev, [name]: date }));
};
const exportToCSV = async () => {
  try {
    if (!filters.dateFrom || !filters.dateTo) {
          Swal.fire(
            "Missing Info",
            "Please select From Date, To Date download.",
            "warning"
          );
          return;
        }
    const from_date = filters.dateFrom.toISOString().split("T")[0];
    const to_date = filters.dateTo.toISOString().split("T")[0];
    const url = new URL(API_URLS.GET_STUDENTS_FOR_ATTENDANCE_DATA);
    url.searchParams.append("from_date", from_date);
    url.searchParams.append("to_date", to_date);
    const response = await fetch(url, {
      headers: { Authorization: `Bearer ${TOKEN}` },
    });

    if (!response.ok) {
      throw new Error(`Server error: ${response.status}`);
    }

    const responseData = await response.json();
    const studentsExport = responseData.data || [];

    if (!studentsExport.length) {
      alert("No student data available to export.");
      return;
    }

    const headers = ["ID", "Name", "Roll Number", "Calibre", "Branch"];

    const rows = studentsExport.map((a) => [
      a.id,
      a.name,
      a.roll_no,
      a.level,
      a.location,
    ]);

    const csvContent = [
      headers.join(","),
      ...rows.map((r) => r.map((v) => `"${v ?? ""}"`).join(",")),
    ].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    saveAs(blob, "attendance.csv");

  } catch (error) {
    console.error("Export failed:", error);
    alert("Failed to export CSV. Please try again later.");
  }
};

  

  return (
    <>
      <div className="page-titles">
        <ol className="breadcrumb">
          <li className="breadcrumb-item">
            <Link to="/panel/dashboard">Home</Link>
          </li>
          <li className="breadcrumb-item active">View Attendance</li>
        </ol>
      </div>

      <Row>
        <Col lg={12}>
          <Card>
            <Card.Header className="d-flex flex-wrap justify-content-between align-items-center">
              {/* Left: Title + Search */}
              <div
                className="d-flex flex-wrap align-items-center"
                style={{ gap: "1rem" }}
              >
                <Card.Title className="mb-2 mb-md-0">
                  All Students Attendance
                </Card.Title>
                <InputGroup style={{ width: "300px" }}>
                  <Form.Control
                    type="search"
                    placeholder="Search..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </InputGroup>
              </div>
              {/* <div className="me-3 mb-2 mb-lg-0">
                <DatePicker
                  selected={filters.dateFrom}
                  onChange={(date) => handleDateChange("dateFrom", date)}
                  placeholderText="From dd-mm-yyyy"
                  dateFormat="dd-MM-yyyy"
                  className="form-control"
                  style={{ width: "180px" }}
                />
              </div>
              <div className="me-3 mb-2 mb-lg-0">
                <DatePicker
                  selected={filters.dateTo}
                  onChange={(date) => handleDateChange("dateTo", date)}
                  placeholderText="To dd-mm-yyyy"
                  dateFormat="dd-MM-yyyy"
                  className="form-control"
                  style={{ width: "180px" }}
                />
              </div>
              <ActionButtons /> */}
            </Card.Header>

            <Card.Body>
              {error && !isLoading && students.length === 0 && (
                <Alert variant="info">{error}</Alert>
              )}

              <Table responsive striped hover>
                <thead>
                  <tr className="text-center">
                    <th className="text-start">Name</th>
                    <th>Roll Number</th>
                    <th>Calibre</th>
                    <th>Branch</th>
                    <th>Latest Notes</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {isLoading ? (
                    <tr>
                      <td colSpan="5" className="text-center p-5">
                        <Spinner animation="border" />
                      </td>
                    </tr>
                  ) : students.length > 0 ? (
                    students.map((student) => (
                      <tr key={student.id} className="text-center">
                        <td className="text-start">{student.name}</td>
                        <td>{student.roll_no}</td>
                        <td>{student.level}</td>
                        <td>{student.location}</td>
                        <td
                          className="text-center"
                          style={{
                            maxWidth: "200px",
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                            whiteSpace: "nowrap",
                          }}
                          title={student.latest_notes}
                        >
                          {student.latest_notes || "-"}
                        </td>
                        <td>
                          <Link
                            to={`/attendance/history/${student.id}`}
                            state={{ student: student }}
                          >
                            <Button
                              variant="primary"
                              size="sm"
                              className="me-2"
                              title="View History"
                            >
                              <i className="bi bi-eye-fill"></i>
                            </Button>
                          </Link>
                          {/* <Button
                            variant="danger"
                            size="sm"
                            onClick={() => handleDelete(student.id)}
                            title="Delete"
                          >
                            <i className="fa-solid fa-trash"></i>
                          </Button> */}
                        </td>
                      </tr>
                    ))
                  ) : (
                    !isLoading && (
                      <tr>
                        <td colSpan="5" className="text-center p-5">
                          No matching students found.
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

export default ViewAttendance;
