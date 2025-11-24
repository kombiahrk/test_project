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
import { Link, useNavigate } from "react-router-dom";
import { TOKEN } from "../../constant/Token";
import { API_URLS } from "../../constant/Constants";
import Swal from "sweetalert2";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import GoToTopButton from "../../components/GoToTopButton";

const formatDateForAPI = (date) => {
  if (!date) return null;
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0'); // Months 0-index la irukum
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const EditAttendance = () => {
  const [locations, setLocations] = useState([]);
  const [concepts, setConcepts] = useState([]);
  const [staffs, setStaffs] = useState([]);
  const [attendanceData, setAttendanceData] = useState([]);

  const [timeslots, setTimeslots] = useState([]);

  const [currentPage, setCurrentPage] = useState(1);
   const [totalPages, setTotalPages] = useState(1);

  const [isLoading, setIsLoading] = useState({
    page: true,
    concepts: false,
    timeslots: false,
    students: false,
    downloading: false,
  });
  const [error, setError] = useState("");

  const [filters, setFilters] = useState({
    dateFrom: null,
    dateTo: null,
    topLocationId: "",
    topConceptId: "",
    searchDate: null,
    locationId: "",
    conceptId: "",
    staffId: "",
    timeslotId: "",
  });

  const [dayInfo, setDayInfo] = useState({ day: "", totalEntries: 0 });
  const navigate = useNavigate();

  useEffect(() => {
     document.title = "Edit Attendance | Prodigy Academy";
    const fetchInitialData = async () => {
      if (!TOKEN) {
        setError("Login session not found.");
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
          throw new Error("Failed to fetch page data.");
        const locationsData = await locationsRes.json();
        const staffsData = await staffsRes.json();
        if (locationsData.status) setLocations(locationsData.data || []);
        if (locationsData.data && locationsData.data.length > 0) {
          console.log("First Location Item:", locationsData.data[0]);
          console.log(
            "First Location's ID:",
            locationsData.data[0].id,
            "Type:",
            typeof locationsData.data[0].id
          );
        }
        if (staffsData.status) setStaffs(staffsData.data || []);
      } catch (err) {
        setError("Failed to load page data. Please refresh.");
      } finally {
        setIsLoading((prev) => ({ ...prev, page: false }));
      }
    };
    fetchInitialData();
  }, []);

  useEffect(() => {
    const locationToFetch = filters.locationId || filters.topLocationId;
    const fetchConcepts = async () => {
      if (locationToFetch && TOKEN) {
        setIsLoading((prev) => ({ ...prev, concepts: true }));
        setConcepts([]);
        try {
          const res = await fetch(API_URLS.GET_CONCEPT_LOCATIONS, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${TOKEN}`,
            },
            body: JSON.stringify({ location_id: locationToFetch }),
          });
          if (!res.ok) throw new Error(`Server error: ${res.status}`);
          const data = await res.json();
          if (data.status) setConcepts(data.data || []);
          else throw new Error(data.message || "Could not load concepts.");
        } catch (err) {
          setError(err.message);
        } finally {
          setIsLoading((prev) => ({ ...prev, concepts: false }));
        }
      } else {
        setConcepts([]);
      }
    };
    fetchConcepts();
  }, [filters.locationId, filters.topLocationId]);

  useEffect(() => {
    const fetchTimeslots = async () => {
      if (filters.locationId && filters.conceptId && filters.searchDate && TOKEN) {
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
              day: filters.searchDate.toLocaleString("en-US", { weekday: "short" }),
            }),
          });
          if (!response.ok) throw new Error(`Server error: ${response.status}`);
          const timeslotsData = await response.json();
          if (timeslotsData.status) setTimeslots(timeslotsData.data || []);
          else
            throw new Error(timeslotsData.message || "Could not load timeslots.");
        } catch (err) {
          setError(err.message);
        } finally {
          setIsLoading((prev) => ({ ...prev, timeslots: false }));
        }
      } else {
        setTimeslots([]);
      }
    };
    fetchTimeslots();
  }, [filters.locationId, filters.conceptId, filters.searchDate]);

  const fetchAttendanceData = async (page = 1) => {
    if (!filters.searchDate || !filters.conceptId) {
      setError("Please select a Search Date, Location and Concept.");
      return;
    }
    setIsLoading((prev) => ({ ...prev, students: true }));
    setError("");
    setAttendanceData([]);

    try {
             const payload = {
               date: formatDateForAPI(filters.searchDate),
              concept_id: Number(filters.conceptId),
              location_id: Number(filters.locationId),
            };
      
            if (filters.staffId) {
              payload.staff_id = Number(filters.staffId);
            }
            if (filters.timeslotId) {
              payload.timeslot_id = Number(filters.timeslotId);
            }
       const res = await fetch(`${API_URLS.GET_ATTENDANCE_SEARCH_SUBMIT}?page=${page}`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${TOKEN}` },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        throw new Error(`Server error: ${res.status}`);
      }

      const data = await res.json();

      if (data.status) {
        const apiResponse = data.data; 
        console.log("Attendance API Response:", apiResponse);
        // const dataArray = Array.isArray(apiResponse.data) ? apiResponse.data : [];

        setAttendanceData(apiResponse);
       setCurrentPage(apiResponse.current_page);
        setTotalPages(apiResponse.last_page);

        // if (dataArray.length === 0) {
        //   setError("No records found.");
        // } else {
        //   setError("");
        // }

        const dayName = filters.searchDate.toLocaleDateString("en-US", { weekday: "long" });
        setDayInfo({ day: dayName, totalEntries: apiResponse.length || 0 });
      } else {
        throw new Error(data.message || "Failed to fetch records.");
      }
    } catch (err) {
      setError(err.message);
      console.error("Fetch attendance failed:", err);
    } finally {
      setIsLoading((prev) => ({ ...prev, students: false }));
    }
  };

  // Handlers
  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters((prev) => {
      const newFilters = { ...prev, [name]: value };
      if (name === "locationId") {
        newFilters.conceptId = "";
        newFilters.timeslotId = "";
      }
      if (name === "conceptId") {
        newFilters.timeslotId = "";
      }
      return newFilters;
    });
  };
  const handleDateChange = (name, date) => {
    setFilters((prev) => {
      const newFilters = { ...prev, [name]: date };
      newFilters.locationId = "";
      newFilters.conceptId = "";
      newFilters.timeslotId = "";
      newFilters.staffId = "";      
      return newFilters;
    });
  };

  const handleEdit = (item) => {
    navigate(`/attendance/edit-entry/${item.id}`, {
      state: { entryData: item },
    });
  };

  const handleDelete = (attendanceId) => {
    Swal.fire({
      title: "Are you sure to delete?",
      text: "Entry will be deleted!",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#3085d6",
      confirmButtonText: "Yes, delete it!",
    }).then((result) => {
      if (result.isConfirmed) performDelete(attendanceId);
    });
  };

  const performDelete = async (attendanceId) => {
    try {
      const response = await fetch(API_URLS.DELETE_ATTENDANCE, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${TOKEN}`,
        },
        body: JSON.stringify({ id: attendanceId }),
      });
      if (!response.ok) throw new Error("Failed to delete");
      setAttendanceData((prevData) =>
        prevData.filter((item) => item.id !== attendanceId)
      );
      Swal.fire(
        "Deleted!",
        "The attendance record has been deleted.",
        "success"
      );
    } catch (err) {
      Swal.fire(
        "Error!",
        err.message || "Could not delete the record.",
        "error"
      );
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    fetchAttendanceData(1);
  };

  const handleDownload = async () => {
    if (!filters.dateFrom || !filters.dateTo || !filters.topLocationId || !filters.topConceptId) {
      Swal.fire(
        "Missing Info",
        "Please select From Date, To Date, a Location and a Concept to download.",
        "warning"
      );
      return;
    }
    setIsLoading((prev) => ({ ...prev, downloading: true }));
    try {
      const from_date = filters.dateFrom.toLocaleDateString("en-CA");
      const to_date = filters.dateTo.toLocaleDateString("en-CA");
      const url = new URL(API_URLS.ATTENDANCE_DOWNLOAD);
      url.searchParams.append("from_date", from_date);
      url.searchParams.append("to_date", to_date);
      url.searchParams.append("location_id", filters.topLocationId || "");
      url.searchParams.append("concept_id", filters.topConceptId || "");
      const response = await fetch(url, {
        headers: { Authorization: `Bearer ${TOKEN}` },
      });
      if (!response.ok) {
        throw new Error("Download failed. Server returned an error.");
      }
      const blob = await response.blob();
      const downloadUrl = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = downloadUrl;
      a.download = `attendance_${from_date}_to_${to_date}.xlsx`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(downloadUrl);
    } catch (err) {
      Swal.fire("Download Error", err.message, "error");
    } finally {
      setIsLoading((prev) => ({ ...prev, downloading: false }));
    }
  };

  const paginate = (pageNumber) => {
    if (pageNumber > 0 && pageNumber <= totalPages && pageNumber !== currentPage) {
      fetchAttendanceData(pageNumber);
    }
  };

  const selectedBranchName =
    locations.find((loc) => loc.id == filters.locationId)?.name ?? "N/A";

  if (isLoading.page) {
    return (
      <div className="d-flex justify-content-center align-items-center vh-100">
        <Spinner animation="border" />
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
          <li className="breadcrumb-item active">Edit Attendance</li>
        </ol>
      </div>

      <Card>
        <Card.Header className="d-flex flex-wrap justify-content-between align-items-center">
          <h4 className="card-title mb-2 mb-lg-0">Edit Attendance</h4>
          <div className="d-flex flex-wrap align-items-center">
            <div className="me-3 mb-2 mb-lg-0">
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
            <Form.Select
              className="me-3 mb-2 mb-lg-0"
              style={{ width: "180px" }}
              name="topLocationId"
              value={filters.topLocationId}
              onChange={handleFilterChange}
            >
              <option value="">All Location</option>
              {locations.map((loc) => (
                <option key={loc.id} value={loc.id}>
                  {loc.name}
                </option>
              ))}
            </Form.Select>
            <Form.Select
              className="me-3 mb-2 mb-lg-0"
              style={{ width: "180px" }}
              name="topConceptId"
              value={filters.topConceptId}
              onChange={handleFilterChange}
              disabled={!filters.topLocationId}
            >
              <option value="">All Concepts</option>
              {concepts.map((con) => (
                <option key={con.id} value={con.id}>
                  {con.name}
                </option>
              ))}
            </Form.Select>
            <Button
              variant="warning"
              className="me-2 mb-2 mb-lg-0 text-white"
              onClick={handleDownload}
              disabled={isLoading.downloading}
            >
              {isLoading.downloading ? (
                <>
                  <Spinner size="sm" /> Downloading...
                </>
              ) : (
                "Download"
              )}
            </Button>
            <Link
              to="/enter-attendance"
              className="btn btn-primary mb-2 mb-lg-0"
            >
              + Enter Attendance
            </Link>
          </div>
        </Card.Header>
        <Card.Body>
          <Form onSubmit={handleSubmit} className="mb-4">
            <Row className="align-items-end g-2">
              <Col>
                <Form.Group>
                  <Form.Label>Date</Form.Label>
                  <DatePicker
                    selected={filters.searchDate}
                    onChange={(date) => handleDateChange("searchDate", date)}
                    placeholderText="dd-mm-yyyy"
                    dateFormat="dd-MM-yyyy"
                    className="form-control"
                    required
                  />
                </Form.Group>
              </Col>
              <Col>
                <Form.Group>
                  <Form.Label>All Location</Form.Label>
                  <Form.Select
                    name="locationId"
                    value={filters.locationId}
                    onChange={handleFilterChange}
                  >
                    <option value="">All Location</option>
                    {locations.map((loc) => (
                      <option key={loc.id} value={loc.id}>
                        {loc.name}
                      </option>
                    ))}
                  </Form.Select>
                </Form.Group>
              </Col>
              <Col>
                <Form.Group>
                  <Form.Label>All Concepts</Form.Label>
                  <Form.Select
                    name="conceptId"
                    value={filters.conceptId}
                    onChange={handleFilterChange}
                    disabled={isLoading.concepts || !filters.locationId}
                    required
                  >
                    <option value="">All Concepts</option>
                    {concepts.map((con) => (
                      <option key={con.id} value={con.id}>
                        {con.name}
                      </option>
                    ))}
                  </Form.Select>
                </Form.Group>
              </Col>
              <Col>
                <Form.Group>
                  <Form.Label>Timeslot</Form.Label>
                  <Form.Select
                    name="timeslotId"
                    value={filters.timeslotId}
                    onChange={handleFilterChange}
                    disabled={isLoading.timeslots || !filters.conceptId || !filters.searchDate}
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
              </Col>
              <Col>
                <Form.Group>
                  <Form.Label>All Staff</Form.Label>
                  <Form.Select
                    name="staffId"
                    value={filters.staffId}
                    onChange={handleFilterChange}
                  >
                    <option value="">All Staff</option>
                    {staffs.map((staff) => (
                      <option key={staff.id} value={staff.id}>
                        {staff.name}
                      </option>
                    ))}
                  </Form.Select>
                </Form.Group>
              </Col>
              <Col xs="auto">
                <Button variant="primary" type="submit" className="w-100">
                  Submit
                </Button>
              </Col>
              <Col>
                <span className="d-block">Day - {dayInfo.day}</span>
                <span className="d-block">
                  Total Entries - {dayInfo.totalEntries}
                </span>
              </Col>
            </Row>
          </Form>

          {error && <Alert variant="danger">{error}</Alert>}

          <Table responsive striped>
            <thead className="table-light">
              <tr>
                <th>Location</th>
                <th>Concepts</th>
                <th>Roll Number</th>
                <th>Name</th>
                <th>Slot</th>
                <th>Staff</th>
                <th>Present</th>
                <th>Hours</th>
                <th>Time</th>
                <th>HW</th>
                <th>Score</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {isLoading.students ? (
                <tr>
                  <td colSpan="12" className="text-center">
                    <Spinner size="sm" /> Searching...
                  </td>
                </tr>
              ) : attendanceData.length > 0 ? (
                 attendanceData.map((item) => (
                  <tr key={item.id}>
                    <td>{selectedBranchName}</td>
                    <td>{item.concept_name || "N/A"}</td>
                    <td>{item.user?.roll_no || "N/A"}</td>
                    <td>{item.student_name}</td>
                    <td>{item.timeslot_name || "N/A"}</td>
                    <td>{item.staff_name || "N/A"}</td>
                    <td>{item.present}</td>
                    <td>{item.hours}</td>
                    <td>{item.time}</td>
                    <td>{item.hw}</td>
                    <td>{item.score}</td>
                    <td>
                      <Button
                        variant="outline-primary"
                        size="sm"
                        className="me-2"
                        onClick={() => handleEdit(item)}
                      >
                        ✏️
                      </Button>
                      <Button
                        variant="outline-danger"
                        size="sm"
                        onClick={() => handleDelete(item.id)}
                      >
                        🗑️
                      </Button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="12" className="text-center">
                    Select filters and submit to view attendance.
                  </td>
                </tr>
              )}
            </tbody>
          </Table>
          <div className="d-flex justify-content-between align-items-center mt-4">
            <span>** Delete the entry to mark absent</span>
            <Link to="/enter-attendance" className="btn btn-primary">
              + Enter Attendance
            </Link>
          </div>
        </Card.Body>

    {!isLoading.students && totalPages > 1 && (
        <Card.Footer className="bg-white">
          <div className="d-flex justify-content-center align-items-center">
            <Button variant="link" className="text-primary p-0" onClick={() => paginate(currentPage - 1)} disabled={currentPage === 1}>
              <i className="bi bi-chevron-left" style={{ fontSize: "1.5rem" }}></i>
            </Button>

            {Array.from({ length: totalPages }, (_, i) => i + 1)
              .filter(page => {
                if (totalPages <= 7) return true;
                if (page === 1 || page === totalPages) return true;
                if (page >= currentPage - 2 && page <= currentPage + 2) return true;
                return false;
              })
              .map((page, index, array) => (
                <React.Fragment key={page}>
                  {index > 0 && array[index - 1] + 1 !== page && <span className="text-muted mx-2">...</span>}
                  <Button variant="link" className={`text-primary p-0 mx-2 ${page === currentPage ? "fw-bold" : ""}`} onClick={() => paginate(page)}>
                    {page}
                  </Button>
                </React.Fragment>
              ))}

            <Button variant="link" className="text-primary p-0" onClick={() => paginate(currentPage + 1)} disabled={currentPage === totalPages}>
              <i className="bi bi-chevron-right" style={{ fontSize: "1.5rem" }}></i>
            </Button>
          </div>
        </Card.Footer>
      )}
      </Card>
      <GoToTopButton />
    </>
  );
};

export default EditAttendance;
