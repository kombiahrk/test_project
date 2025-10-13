import React, { useState, useEffect } from "react";
import {
  Row,
  Col,
  Card,
  Form,
  Button,
  Table,
  Spinner,
  Alert,
} from "react-bootstrap";
import { Link } from "react-router-dom";
import Swal from "sweetalert2";
import { TOKEN } from "../../constant/Token";
import { API_URLS } from "../../constant/Constants";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";

const formatDateForAPI = (date) => {
  if (!date) return null;
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0'); 
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const EnterAttendance = () => {
  // Page states
  const [locations, setLocations] = useState([]);
  const [concepts, setConcepts] = useState([]);
  const [staffs, setStaffs] = useState([]);
  const [filters, setFilters] = useState({
    date: new Date(),
    day: new Date().toLocaleString("en-US", { weekday: "long" }),
    locationId: "",
    conceptId: "",
    staffId: "",
  });

  const [students, setStudents] = useState([]);
  const [filteredStudents, setFilteredStudents] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");

  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);

  const [isLoading, setIsLoading] = useState({
    page: true,
    concepts: false,
    students: false,
    saving: false,
  });
  const [apiError, setApiError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  useEffect(() => {
     document.title = "Enter Attendance | Prodigy Academy";
    const fetchInitialData = async () => {
      if (!TOKEN) {
        setApiError("Login session not found. Please login again.");
        setIsLoading((prev) => ({ ...prev, page: false }));
        return;
      }
      try {
        const [locationsRes, staffsRes] = await Promise.all([
          fetch(API_URLS.GET_LOCATIONS, {
            headers: { Authorization: `Bearer ${TOKEN}` },
          }),
          fetch(API_URLS.GET_STAFFS, {
            headers: { Authorization: `Bearer ${TOKEN}` },
          }),
        ]);
        if (!locationsRes.ok || !staffsRes.ok)
          throw new Error("Failed to fetch initial page data.");
        const locationsData = await locationsRes.json();
        const staffsData = await staffsRes.json();
        if (locationsData.status) setLocations(locationsData.data || []);
        if (staffsData.status) setStaffs(staffsData.data || []);
      } catch (err) {
        setApiError("Failed to load page data. Please refresh.");
      } finally {
        setIsLoading((prev) => ({ ...prev, page: false }));
      }
    };
    fetchInitialData();
  }, []);

  useEffect(() => {
    const fetchConcepts = async () => {
      if (filters.locationId && TOKEN) {
        setIsLoading((prev) => ({ ...prev, concepts: true }));
        setConcepts([]);
        try {
          const response = await fetch(API_URLS.GET_CONCEPT_LOCATIONS, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${TOKEN}`,
            },
            body: JSON.stringify({ location_id: filters.locationId }),
          });
          if (!response.ok) throw new Error(`Server error: ${response.status}`);
          const conceptsData = await response.json();
          if (conceptsData.status) setConcepts(conceptsData.data || []);
          else
            throw new Error(conceptsData.message || "Could not load concepts.");
        } catch (err) {
          setApiError(err.message);
        } finally {
          setIsLoading((prev) => ({ ...prev, concepts: false }));
        }
      } else {
        setConcepts([]);
      }
    };
    fetchConcepts();
  }, [filters.locationId]);

  useEffect(() => {
    if (!searchTerm) {
      setFilteredStudents(students);
    } else {
      const lowercasedTerm = searchTerm.toLowerCase();
      const filtered = Array.isArray(students)
        ? students.filter(
            (student) =>
              student.name.toLowerCase().includes(lowercasedTerm) ||
              (student.roll_no &&
                student.roll_no.toLowerCase().includes(lowercasedTerm))
          )
        : [];
      setFilteredStudents(filtered);
    }
    // setCurrentPage(1);
  }, [searchTerm, students]);

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters((prev) => {
      const newFilters = { ...prev, [name]: value };
      if (name === "locationId") newFilters.conceptId = "";
      return newFilters;
    });
  };
  const handleDateChange = (date) => {
    setFilters((prev) => ({
      ...prev,
      date: date,
      day: date.toLocaleString("en-US", { weekday: "long" }),
    }));
  };
  const handleAttendanceChange = (studentId, field, value) => {
    const updatedStudents = students.map((s) =>
      s.id === studentId ? { ...s, [field]: value } : s
    );
    setStudents(updatedStudents);
  };
  const handleAdjustScore = (studentId, operation, value) => {
    const amount = parseInt(value, 10);
    if (isNaN(amount)) return;
    const updatedStudents = students.map((s) => {
      if (s.id === studentId) {
        const currentScore = parseInt(s.score, 10) || 0;
        let newScore =
          operation === "add"
            ? currentScore + amount
            : Math.max(0, currentScore - amount);
        return { ...s, score: newScore };
      }
      return s;
    });
    setStudents(updatedStudents);
  };

  const handleSearch = async (page = 1) => {
    if (!filters.locationId || !filters.conceptId) {
      setApiError(
        "Please select at least Location and Concept before searching."
      );
      return;
    }
    setIsLoading((prev) => ({ ...prev, students: true }));
    setApiError("");
    setStudents([]);
    setFilteredStudents([]);
    setSuccessMessage("");
    let response;
    try {
      let isStaffSearch = !!filters.staffId;
      if (isStaffSearch) {
        const fetchURL = `${API_URLS.GET_ATTENDANCE_SEARCH_DETAILS}?page=${page}`;
        const searchPayload = {
          location_id: filters.locationId,
          concept_id: filters.conceptId,
          day: filters.day,
        };
        response = await fetch(fetchURL, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${TOKEN}`,
          },
          body: JSON.stringify(searchPayload),
        });
      } else {
         const url = new URL(API_URLS.GET_STUDENTS_FOR_ATTENDANCE_DATA);
        url.searchParams.append("page", page);

        url.searchParams.append("date", filters.date.toISOString().split("T")[0]);

        response = await fetch(url, {
          headers: { Authorization: `Bearer ${TOKEN}` },
        });
      }
      if (!response.ok) throw new Error(`Server error: ${response.status}`);
      const searchData = await response.json();

      console.log("API Response:", JSON.stringify(searchData, null, 2));

      if (searchData.status) {
        let studentList = [];
        let paginationInfo = {};

        if (isStaffSearch) {
          paginationInfo = searchData.staffs;
          studentList = paginationInfo?.data || [];
        } else {
          paginationInfo = searchData.data;
          studentList = paginationInfo?.data || [];
        }
        const dataArray = Array.isArray(studentList) ? studentList : [];

        if (!Array.isArray(studentList)) {
          console.error(
            "The student list from API is not an array!",
            studentList
          );
          throw new Error("Received invalid data from server.");
        }
        const formattedStudents = dataArray.map((student) => ({
          id: student.id,
          roll_no: student.roll_no || "N/A",
          branch_name:
            locations.find((loc) => loc.id == filters.locationId)?.name ||
            "N/A",
          name: student.name || "Unknown",
          calibre: student.level || "N/A",
          present: "0",
          hours: "1",
          time: "0",
          hw: "0",
          score: 0,
        }));
        setStudents(formattedStudents);
        setCurrentPage(paginationInfo.current_page);
        setTotalPages(paginationInfo.last_page);

        setFilteredStudents(formattedStudents);
        // setCurrentPage(1);
        if (formattedStudents.length === 0) {
          setApiError("No students found for the selected criteria.");
        }
      } else {
        throw new Error(searchData.message || "Failed to search for students.");
      }
    } catch (err) {
      setApiError(err.message);
    } finally {
      setIsLoading((prev) => ({ ...prev, students: false }));
    }
  };

  const handleSave = async () => {
    const studentsToSave = students.filter((s) => s.present === "1");

    if (studentsToSave.length === 0) {
      Swal.fire({
        icon: "warning",
        title: "No Students Selected",
        text: 'Please mark students as "Present" to save their attendance.',
      });
      return;
    }

    setIsLoading((prev) => ({ ...prev, saving: true }));
    setApiError("");

    const attendancePayload = {
      date: formatDateForAPI(filters.date),
      attendances: studentsToSave.map((s) => ({
        user_id: parseInt(s.id, 10),
        concept_id: parseInt(filters.conceptId, 10),
        present: "1",
        hours: parseInt(s.hours, 10) || 0,
        time: parseInt(s.time, 10) || 0,
        hw: parseInt(s.hw, 10) || 0,
        score: s.score === "" ? 0 : parseInt(s.score, 10) || 0,
      })),
    };

    try {
      const response = await fetch(API_URLS.STORE_ATTENDANCE, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${TOKEN}`,
        },
        body: JSON.stringify(attendancePayload),
      });

      const responseData = await response.json();

      if (response.ok) {
        Swal.fire({
          icon: "success",
          title: "Saved!",
          text: responseData.message || "Attendance saved successfully.",
          timer: 2000,
          showConfirmButton: false,
        });

        // const savedStudentIds = studentsToSave.map((s) => s.id);
        // const remainingStudents = students.filter(
        //   (s) => !savedStudentIds.includes(s.id)
        // );
        // setStudents(remainingStudents);
        // const remainingFilteredStudents = filteredStudents.filter(
        //   (s) => !savedStudentIds.includes(s.id)
        // );
        // setFilteredStudents(remainingFilteredStudents);
            handleSearch(currentPage);
        setSearchTerm("");
      } else {
        throw new Error(responseData.message || "Failed to save attendance.");
      }
    } catch (err) {
      setApiError(err.message);
    } finally {
      setIsLoading((prev) => ({ ...prev, saving: false }));
    }
  };

  const paginate = (pageNumber) => {
    if (
      pageNumber > 0 &&
      pageNumber <= totalPages &&
      pageNumber !== currentPage
    ) {
      handleSearch(pageNumber);
    }
  };

  if (isLoading.page) {
    return (
      <div className="d-flex justify-content-center align-items-center vh-100">
        <Spinner animation="border" /> <h4 className="ms-3">Loading Page...</h4>
      </div>
    );
  }

  return (
    <>
      <div className="page-titles">
        <ol className="breadcrumb">
          <li className="breadcrumb-item">
            <Link to="/panel/dashboard">Home</Link>
          </li>
          <li className="breadcrumb-item active">Enter Attendance</li>
        </ol>
      </div>
      <Row>
        <Col lg={12}>
          <Card>
            <Card.Header>
              <Card.Title>Enter Attendance</Card.Title>
            </Card.Header>
            <Card.Body>
              <div className="d-flex flex-wrap align-items-end mb-4">
                {/* All filters and buttons */}
                <Form.Group className="me-3 mb-2">
                  <Form.Label>Date</Form.Label>
                  <DatePicker
                    selected={filters.date}
                    onChange={handleDateChange}
                    dateFormat="dd-MM-yyyy"
                    className="form-control"
                  />
                </Form.Group>
                <Form.Group className="me-3 mb-2">
                  <Form.Label>Day</Form.Label>
                  <Form.Control
                    type="text"
                    value={filters.day}
                    readOnly
                    style={{ backgroundColor: "#e9ecef" }}
                  />
                </Form.Group>
                <Form.Group className="me-3 mb-2" style={{ minWidth: "150px" }}>
                  <Form.Label>Location</Form.Label>
                  <Form.Select
                    name="locationId"
                    value={filters.locationId}
                    onChange={handleFilterChange}
                  >
                    <option value="">Select Location</option>
                    {locations.map((loc) => (
                      <option key={loc.id} value={loc.id}>
                        {loc.name}
                      </option>
                    ))}
                  </Form.Select>
                </Form.Group>
                <Form.Group className="me-3 mb-2" style={{ minWidth: "150px" }}>
                  <Form.Label>Concepts</Form.Label>
                  <Form.Select
                    name="conceptId"
                    value={filters.conceptId}
                    onChange={handleFilterChange}
                    disabled={isLoading.concepts || !filters.locationId}
                  >
                    {isLoading.concepts ? (
                      <option>Loading...</option>
                    ) : (
                      <option value="">Select Concept</option>
                    )}
                    {concepts.map((con) => (
                      <option key={con.id} value={con.id}>
                        {con.name}
                      </option>
                    ))}
                  </Form.Select>
                </Form.Group>
                <Form.Group className="me-3 mb-2" style={{ minWidth: "150px" }}>
                  <Form.Label>Staff</Form.Label>
                  <Form.Select
                    name="staffId"
                    value={filters.staffId}
                    onChange={handleFilterChange}
                  >
                    <option value="">Select Staff</option>
                    {staffs.map((staff) => (
                      <option key={staff.id} value={staff.id}>
                        {staff.name}
                      </option>
                    ))}
                  </Form.Select>
                </Form.Group>
                <Form.Group className="me-2 mb-2">
                  <Form.Label
                    className="d-block"
                    style={{ visibility: "hidden" }}
                  >
                    Search
                  </Form.Label>
                  <Form.Control
                    type="text"
                    placeholder="Search..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    disabled={students.length === 0}
                  />
                </Form.Group>
                <div className="mb-2">
                  <Form.Label
                    className="d-block"
                    style={{ visibility: "hidden" }}
                  >
                    Action
                  </Form.Label>
                  <Button
                    variant="primary"
                    className="me-2"
                    onClick={() => handleSearch(1)}
                    disabled={isLoading.students}
                  >
                    {isLoading.students ? (
                      <>
                        <Spinner as="span" size="sm" /> Searching...
                      </>
                    ) : (
                      "Search"
                    )}
                  </Button>
                  <Button
                    variant="warning"
                    className="text-white"
                    onClick={handleSave}
                    disabled={isLoading.saving || students.length === 0}
                  >
                    {isLoading.saving ? (
                      <>
                        <Spinner as="span" size="sm" /> Saving...
                      </>
                    ) : (
                      "Save"
                    )}
                  </Button>
                </div>
              </div>

              {successMessage && !apiError && (
                <Alert
                  variant="success"
                  className="mb-3"
                  onClose={() => setSuccessMessage("")}
                  dismissible
                >
                  {successMessage}
                </Alert>
              )}

              {apiError && (
                <Alert
                  variant="danger"
                  className="mb-3"
                  onClose={() => setApiError("")}
                  dismissible
                >
                  {apiError}
                </Alert>
              )}

              <Table responsive striped hover>
                <thead className="table-light">
                  <tr>
                    <th>Branch</th>
                    <th>Roll Number</th>
                    <th>Name</th>
                    <th>Calibre</th>
                    <th className="text-center">Present</th>
                    <th className="text-center">Hours</th>
                    <th className="text-center">Time</th>
                    <th className="text-center">HW</th>
                    <th className="text-center">Score</th>
                    <th className="text-center">Adjust Score</th>
                  </tr>
                </thead>
                <tbody>
                  {isLoading.students ? (
                    <tr>
                      <td colSpan="10" className="text-center p-4">
                        <Spinner /> Fetching Students...
                      </td>
                    </tr>
                  ) : filteredStudents.length > 0 ? (
                    filteredStudents.map((student) => (
                      <tr key={student.id}>
                        <td className="align-middle">{student.branch_name}</td>
                        <td className="align-middle">{student.roll_no}</td>
                        <td className="align-middle">{student.name}</td>
                        <td className="align-middle">{student.calibre}</td>
                        <td className="text-center align-middle">
                          <Form.Check
                            type="checkbox"
                            style={{ transform: "scale(1.3)" }}
                            checked={student.present === "1"}
                            onChange={(e) =>
                              handleAttendanceChange(
                                student.id,
                                "present",
                                e.target.checked ? "1" : "0"
                              )
                            }
                          />
                        </td>
                        <td className="text-center">
                          <Form.Check
                            inline
                            type="radio"
                            label="1"
                            name={`hours-${student.id}`}
                            value="1"
                            checked={student.hours === "1"}
                            disabled={student.present !== "1"}
                            onChange={(e) =>
                              handleAttendanceChange(
                                student.id,
                                "hours",
                                e.target.value
                              )
                            }
                          />
                          <Form.Check
                            inline
                            type="radio"
                            label="2"
                            name={`hours-${student.id}`}
                            value="2"
                            checked={student.hours === "2"}
                            disabled={student.present !== "1"}
                            onChange={(e) =>
                              handleAttendanceChange(
                                student.id,
                                "hours",
                                e.target.value
                              )
                            }
                          />
                        </td>
                        <td className="text-center">
                          <Form.Check
                            inline
                            type="radio"
                            label="0"
                            name={`time-${student.id}`}
                            value="0"
                            checked={student.time === "0"}
                            disabled={student.present !== "1"}
                            onChange={(e) =>
                              handleAttendanceChange(
                                student.id,
                                "time",
                                e.target.value
                              )
                            }
                          />
                          <Form.Check
                            inline
                            type="radio"
                            label="1"
                            name={`time-${student.id}`}
                            value="1"
                            checked={student.time === "1"}
                            disabled={student.present !== "1"}
                            onChange={(e) =>
                              handleAttendanceChange(
                                student.id,
                                "time",
                                e.target.value
                              )
                            }
                          />
                        </td>
                        <td className="text-center">
                          <Form.Check
                            inline
                            type="radio"
                            label="0"
                            name={`hw-${student.id}`}
                            value="0"
                            checked={student.hw === "0"}
                            disabled={student.present !== "1"}
                            onChange={(e) =>
                              handleAttendanceChange(
                                student.id,
                                "hw",
                                e.target.value
                              )
                            }
                          />
                          <Form.Check
                            inline
                            type="radio"
                            label="1"
                            name={`hw-${student.id}`}
                            value="1"
                            checked={student.hw === "1"}
                            disabled={student.present !== "1"}
                            onChange={(e) =>
                              handleAttendanceChange(
                                student.id,
                                "hw",
                                e.target.value
                              )
                            }
                          />
                        </td>
                        <td
                          className="align-middle text-center fw-bold fs-5"
                          style={{
                            color:
                              student.present !== "1" ? "#adb5bd" : "inherit",
                          }}
                        >
                          {student.score}
                        </td>
                        <td className="align-middle">
                          <div className="d-flex align-items-center justify-content-center">
                            <span className="text-success fw-bold me-1">+</span>
                            <Form.Select
                              size="sm"
                              style={{ width: "70px" }}
                              disabled={student.present !== "1"}
                              onChange={(e) => {
                                handleAdjustScore(
                                  student.id,
                                  "add",
                                  e.target.value
                                );
                                e.target.value = "0";
                              }}
                              defaultValue="0"
                            >
                              {[...Array(11).keys()].map((i) => (
                                <option key={i} value={i}>
                                  {i}
                                </option>
                              ))}
                            </Form.Select>
                            <span className="text-danger fw-bold ms-2 me-1">
                              -
                            </span>
                            <Form.Select
                              size="sm"
                              style={{ width: "70px" }}
                              disabled={student.present !== "1"}
                              onChange={(e) => {
                                handleAdjustScore(
                                  student.id,
                                  "subtract",
                                  e.target.value
                                );
                                e.target.value = "0";
                              }}
                              defaultValue="0"
                            >
                              {[...Array(11).keys()].map((i) => (
                                <option key={i} value={i}>
                                  {i}
                                </option>
                              ))}
                            </Form.Select>
                          </div>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="10" className="text-center p-4">
                        Please select filters and click Search to get student
                        list.
                      </td>
                    </tr>
                  )}
                </tbody>
              </Table>
              {!isLoading.students && students.length > 0 && (
                <div className="text-end mt-3">
                  <Button
                    variant="warning"
                    className="text-white"
                    onClick={handleSave}
                    disabled={isLoading.saving}
                  >
                    {isLoading.saving ? (
                      <>
                        <Spinner as="span" size="sm" /> Saving...
                      </>
                    ) : (
                      "Save"
                    )}
                  </Button>
                </div>
              )}
            </Card.Body>
            {!isLoading.students && totalPages > 1 && (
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

                  {/* Logic to show first page and ellipsis */}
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

                  {/* Logic to show page numbers */}
                  {Array.from(
                    { length: Math.min(totalPages, 5) },
                    (_, index) => {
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
                            {page}
                          </Button>
                        );
                      }
                      return null;
                    }
                  )}

                  {/* Logic to show last page and ellipsis */}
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

export default EnterAttendance;
