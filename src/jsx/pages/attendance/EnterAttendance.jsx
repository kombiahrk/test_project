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
import GoToTopButton from "../../components/GoToTopButton";

const formatDateForAPI = (date) => {
  if (!date) return null;
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const EnterAttendance = () => {
  const [locations, setLocations] = useState([]);
  const [concepts, setConcepts] = useState([]);
  const [staffs, setStaffs] = useState([]);
  const [timeslots, setTimeslots] = useState([]); // 1. Add timeslots state
  const [filters, setFilters] = useState({
    date: new Date(),
    day: new Date().toLocaleString("en-US", { weekday: "long" }),
    locationId: "",
    conceptId: "",
    staffId: "",
    timeslotId: "", // 2. Add timeslotId to filters
  });

  const [students, setStudents] = useState([]);
  const [filteredStudents, setFilteredStudents] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");

  const [isLoading, setIsLoading] = useState({
    page: true,
    concepts: false,
    timeslots: false, // 1. Add timeslots loading state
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
            body: JSON.stringify({
              location_id: parseInt(filters.locationId, 10),
            }),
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

  // 3. Add useEffect to fetch timeslots
  useEffect(() => {
    const fetchTimeslots = async () => {
      if (filters.locationId && filters.conceptId && TOKEN) {
        setIsLoading((prev) => ({ ...prev, timeslots: true }));
        setTimeslots([]);
        try {
          const response = await fetch(API_URLS.GET_TIMESLOTS_FOR_ATTENDANCE, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${TOKEN}`,
            },
            body: JSON.stringify({
              location_id: parseInt(filters.locationId, 10),
              concept_id: parseInt(filters.conceptId, 10),
              day: filters.date.toLocaleString("en-US", { weekday: "short" }),
            }),
          });
          if (!response.ok) throw new Error(`Server error: ${response.status}`);
          const timeslotsData = await response.json();
          if (timeslotsData.status) setTimeslots(timeslotsData.data || []);
          else
            throw new Error(timeslotsData.message || "Could not load timeslots.");
        } catch (err) {
          setApiError(err.message);
        } finally {
          setIsLoading((prev) => ({ ...prev, timeslots: false }));
        }
      } else {
        setTimeslots([]);
      }
    };
    fetchTimeslots();
  }, [filters.locationId, filters.conceptId, filters.date]);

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
  }, [searchTerm, students]);

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters((prev) => {
      const newFilters = { ...prev, [name]: value };
      if (name === "locationId") {
        newFilters.conceptId = "";
        newFilters.timeslotId = ""; // 6. Reset timeslotId
      }
      if (name === "conceptId") {
        newFilters.timeslotId = ""; // 6. Reset timeslotId
      }
      return newFilters;
    });
  };

  const handleDateChange = (date) => {
    setFilters((prev) => ({
      ...prev,
      date,
      day: date.toLocaleString("en-US", { weekday: "long" }),
    }));
  };

  const handleAttendanceChange = (studentId, timeSlotId, field, value) => {
    setStudents((prev) =>
      prev.map((s) => {
        if (s.id !== studentId || s.timeslot_id !== timeSlotId) return s;

        let updatedStudent = { ...s, [field]: value };

        // Adjust score automatically when 'hw' or 'time' changes
        if (field === "hw" || field === "time") {
          const currentScore = parseInt(s.score, 10) || 0;
          const val = parseInt(value, 10);

          if (val === 0) {
            updatedStudent.score = Math.max(0, currentScore - 1); // minus 1
          } else if (val === 1) {
            updatedStudent.score = currentScore + 1; // add 1
          }
        }

        return updatedStudent;
      })
    );

  };

  const handleAdjustScore = (studentId, timeSlotId, operation, value) => {
    const amount = parseInt(value, 10);
    if (isNaN(amount)) return;
    setStudents((prev) =>
      prev.map((s) => {
        if (s.id === studentId && s.timeslot_id === timeSlotId) {
          const currentScore = parseInt(s.score, 10) || 0;
          const newScore =
            operation === "add"
              ? currentScore + amount
              : Math.max(0, currentScore - amount);
          return { ...s, score: newScore };
        }
        return s;
      })
    );
  };

  const handleSearch = async () => {
    if (!filters.locationId || !filters.conceptId) {
      setApiError(
        "Please select Location and Concept before searching."
      );
      return;
    }
    setIsLoading((prev) => ({ ...prev, students: true }));
    setApiError("");
    setStudents([]);
    setFilteredStudents([]);
    setSuccessMessage("");

    try {
      const url = new URL(API_URLS.GET_SCHEDULE_STUDENTS_FOR_ATTENDANCE);
      // url.searchParams.append("date", filters.date.toISOString().split("T")[0]);
      const date = filters.date.toLocaleDateString("en-CA"); 
      url.searchParams.append("date", date);
      url.searchParams.append("location_id", filters.locationId);
      url.searchParams.append("concept_id", filters.conceptId);
      if (filters.staffId){
        url.searchParams.append("staff_id", filters.staffId);
      }
      // url.searchParams.append("day", filters.day);
      // 5. Modify handleSearch to include timeslot_id
      if (filters.timeslotId) {
        url.searchParams.append("timeslot_id", filters.timeslotId);
      }

      const response = await fetch(url, {
        headers: { Authorization: `Bearer ${TOKEN}` },
      });

      if (!response.ok) throw new Error(`Server error: ${response.status}`);

      const searchData = await response.json();

      if (searchData.status) {
        const studentList = Array.isArray(searchData.data)
          ? searchData.data
          : [];
        const formattedStudents = studentList.map((student) => ({
          id: student.id,
          roll_no: student.roll_no || "N/A",
          plan_month: student.plan_month > 0 ? student.plan_month : 0,
          branch_name:
            locations.find((loc) => loc.id == filters.locationId)?.name ||
            "N/A",
          name: student.name || "Unknown",
          calibre: student.level || "N/A",
          timeslot_id: student.timeslot_id, // Store the timeslot_id
          staff_id: student.staff_id || "N/A", // Store the staff_id
          slot_time: student.slot_time || "N/A", // New: Store the slot_time
          staff_name: student.staff_name || "N/A", // New: Store the staff_name
          present: "0",
          hours: "1",
          time: "1",
          hw: "1",
          score: 4,
          rough_work: "",
        }));
        setStudents(formattedStudents);
        setFilteredStudents(formattedStudents);

        if (formattedStudents.length === 0)
          setApiError("No students found for the selected criteria.");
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
        location_id: parseInt(filters.locationId, 10),
        staff_id: parseInt(s.staff_id, 10) || null,
        timeslot_id: parseInt(s.timeslot_id, 10),
        present: "1",
        hours: parseInt(s.hours, 10) || 0,
        time: parseInt(s.time, 10) || 0,
        hw: parseInt(s.hw, 10) || 0,
        score: s.score === "" ? 0 : parseInt(s.score, 10) || 0,
        notes: s.rough_work || null,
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
        handleSearch();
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

  const exportAttendanceCSV = () => {
    if (!filteredStudents || filteredStudents.length === 0) {
      Swal.fire({
        icon: "info",
        title: "No Data",
        text: "No students available to export.",
      });
      return;
    }

    const headers = [
      "Branch",
      "Roll Number",
      "Plan Month",
      "Name",
      "Calibre",
      'Slot Time',
      'Staff Name',
      "Present",
      "Hours",
      "Time",
      "HW",
      "Score",
    ];
    const rows = filteredStudents.map((s) => [
      s.branch_name,
      s.roll_no,
      s.plan_month,
      s.name,
      s.calibre,
      s.slot_time,
      s.staff_name || "N/A",
      s.present === "1" ? "Yes" : "No",
      s.hours,
      s.time,
      s.hw,
      s.score,
    ]);

    const csvContent =
      "data:text/csv;charset=utf-8," +
      [headers, ...rows].map((e) => e.join(",")).join("\n");

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute(
      "download",
      `attendance_${formatDateForAPI(filters.date)}.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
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
                <Form.Group className="me-3 mb-2">
                  <Form.Label>Date</Form.Label>
                  <DatePicker
                    selected={filters.date}
                    onChange={handleDateChange}
                    dateFormat="dd-MM-yyyy"
                    className="form-control"
                    maxDate={new Date()}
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
                {/* 4. Add Timeslot dropdown */}
                <Form.Group className="me-3 mb-2" style={{ minWidth: "150px" }}>
                  <Form.Label>Timeslot</Form.Label>
                  <Form.Select
                    name="timeslotId"
                    value={filters.timeslotId}
                    onChange={handleFilterChange}
                    disabled={isLoading.timeslots || !filters.conceptId}
                  >
                    {isLoading.timeslots ? (
                      <option>Loading...</option>
                    ) : (
                      <option value="">All Timeslots</option>
                    )}
                    {timeslots.map((ts) => (
                      <option key={ts.id} value={ts.id}>
                        {ts.day} - {ts.slot}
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
                    onClick={handleSearch}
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
                    className="text-white me-2"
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
                  <Button
                    variant="secondary"
                    onClick={exportAttendanceCSV}
                    disabled={filteredStudents.length === 0}
                  >
                    <i className="bi bi-download me-1"></i> Export CSV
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

              <div
                style={{
                  maxHeight: "calc(80vh - 300px)",
                  overflowY: "auto",
                  border: "1px solid #dee2e6",
                  borderRadius: "0.25rem",
                }}
              >
                <Table responsive striped hover>
                  <thead className="table-light">
                    {" "}
                    <tr>
                      {/* <th className="text-center" style={{ width: "50px" }}>
                        #
                      </th> */}
                      <th>Branch</th>
                      <th>Plan</th>
                      <th>Name</th>
                      <th>Calibre</th>
                      <th>Slot Time</th>
                      <th>Staff Name</th>
                      <th className="text-center">Present</th>
                      <th className="text-center">Hours</th>
                      <th className="text-center">Time</th>
                      <th className="text-center">HW</th>
                      <th className="text-center">Score</th>
                      <th className="text-center">Adjust Score</th>
                      <th>Notes</th>
                    </tr>
                  </thead>
                  <tbody>
                    {isLoading.students ? (
                      <tr>
                        <td colSpan="13" className="text-center p-4">
                          <Spinner /> Fetching Students...
                        </td>
                      </tr>
                    ) : filteredStudents.length > 0 ? (
                      filteredStudents.map((student) => (
                        <tr key={`${student.id}-${student.timeslot_id}`}>
                          {/* <td className="text-center align-middle">
                            {filteredStudents.indexOf(student) + 1}
                          </td> */}
                          <td className="align-middle">
                            {student.branch_name}
                          </td>
                          <td className="align-middle">{student.plan_month}</td>
                          <td className="align-middle">{student.name}</td>
                          <td className="align-middle">{student.calibre}</td>
                          <td className="align-middle">{student.slot_time}</td>
                          <td className="align-middle">{student.staff_name || "N/A"}</td>
                          <td className="text-center align-middle">
                            <Form.Check
                              type="checkbox"
                              style={{ transform: "scale(1.3)" }}
                              checked={student.present === "1"}
                              onChange={(e) =>
                                handleAttendanceChange(
                                  student.id,
                                  student.timeslot_id,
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
                              name={`hours-${student.id}-${student.timeslot_id}`}
                              value="1"
                              checked={student.hours === "1"}
                              disabled={student.present !== "1"}
                              onChange={(e) =>
                                handleAttendanceChange(
                                  student.id,
                                  student.timeslot_id,
                                  "hours",
                                  e.target.value
                                )
                              }
                            />
                            <Form.Check
                              inline
                              type="radio"
                              label="2"
                              name={`hours-${student.id}-${student.timeslot_id}`}
                              value="2"
                              checked={student.hours === "2"}
                              disabled="true"
                              onChange={(e) =>
                                handleAttendanceChange(
                                  student.id,
                                  student.timeslot_id,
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
                              label="1"
                              name={`time-${student.id}-${student.timeslot_id}`}
                              value="1"
                              checked={student.time === "1"}
                              disabled={student.present !== "1"}
                              onChange={(e) =>
                                handleAttendanceChange(
                                  student.id,
                                  student.timeslot_id,
                                  "time",
                                  e.target.value
                                )
                              }
                            />
                            <Form.Check
                              inline
                              type="radio"
                              label="0"
                              name={`time-${student.id}-${student.timeslot_id}`}
                              value="0"
                              checked={student.time === "0"}
                              disabled={student.present !== "1"}
                              onChange={(e) =>
                                handleAttendanceChange(
                                  student.id,
                                  student.timeslot_id,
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
                              label="1"
                              name={`hw-${student.id}-${student.timeslot_id}`}
                              value="1"
                              checked={student.hw === "1"}
                              disabled={student.present !== "1"}
                              onChange={(e) =>
                                handleAttendanceChange(
                                  student.id,
                                  student.timeslot_id,
                                  "hw",
                                  e.target.value
                                )
                              }
                            />
                            <Form.Check
                              inline
                              type="radio"
                              label="0"
                              name={`hw-${student.id}-${student.timeslot_id}`}
                              value="0"
                              checked={student.hw === "0"}
                              disabled={student.present !== "1"}
                              onChange={(e) =>
                                handleAttendanceChange(
                                  student.id,
                                  student.timeslot_id,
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
                              <span className="text-success fw-bold me-1">
                                +
                              </span>
                              <Form.Select
                                size="sm"
                                style={{ width: "70px" }}
                                disabled={student.present !== "1"}
                                onChange={(e) => {
                                  handleAdjustScore(
                                    student.id,
                                    student.timeslot_id,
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
                                    student.timeslot_id,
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
                          <td
                            className="align-middle"
                            style={{ width: "50px" }}
                          >
                            <Form.Control
                              as="textarea" // Use a textarea for multi-line notes
                              rows={1}
                              value={student.rough_work}


                              style={{ minWidth: "120px" }}

                              onChange={(e) =>
                                handleAttendanceChange(
                                  student.id,
                                  student.timeslot_id,
                                  "rough_work",
                                  e.target.value
                                )
                              }
                              // Optionally disable if not present
                              disabled={student.present !== "1"}
                            />
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>

                        <td colSpan="13" className="text-center p-4">

                          Please select filters and click Search to get student
                          list.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </Table>
              </div>
            </Card.Body>
          </Card>
          <GoToTopButton />
        </Col>
      </Row>
    </>
  );
};

export default EnterAttendance;
