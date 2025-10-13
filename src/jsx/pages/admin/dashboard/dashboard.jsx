import React, { useState, useEffect } from "react";
import { Card, Table, Form, Spinner } from "react-bootstrap";
import "bootstrap-icons/font/bootstrap-icons.css";
import axios from "axios";
import { API_URLS } from "../../../constant/Constants";
import { TOKEN } from "../../../constant/Token";

const Dashboard = () => {
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [searchTerm, setSearchTerm] = useState("");
  const [filteredLocationDetails, setFilteredLocationDetails] = useState(null);
  const [calibreHeaders, setCalibreHeaders] = useState([]);
  const [locations, setLocations] = useState([]);
  const [selectedLocation, setSelectedLocation] = useState(null);
  const [concepts, setConcepts] = useState([]);
  const [conceptLoading, setConceptLoading] = useState(false);


  

  // 🌀 Prevent multiple refreshes
  const [hasRefreshed, setHasRefreshed] = useState(false);
  const fetchLocations = async () => {
  try {
    const response = await axios.get(
      "https://darkviolet-sardine-199164.hostingersite.com/api/get-locations",
      {
        headers: {
          Authorization: `Bearer ${TOKEN}`,
        },
      }
    );

    if (response.data.status) {
      setLocations(response.data.data);

      // ✅ Auto-select first location on load
      if (response.data.data.length > 0 && !selectedLocation) {
        const firstLoc = response.data.data[0];
        setSelectedLocation(firstLoc.name);
        fetchConcepts(firstLoc.id);
      }
    } else {
      console.error("Failed to fetch locations");
    }
  } catch (err) {
    console.error("Error fetching locations:", err);
  }
};


useEffect(() => {
  if (dashboardData && dashboardData.location_details) {
    let filtered = dashboardData.location_details;

    if (selectedLocation) {
      filtered = {
        [selectedLocation]: dashboardData.location_details[selectedLocation] || {},
      };
    }

    if (searchTerm.trim() !== "") {
      filtered = Object.keys(filtered)
        .filter((loc) =>
          loc.toLowerCase().includes(searchTerm.toLowerCase())
        )
        .reduce((obj, key) => {
          obj[key] = filtered[key];
          return obj;
        }, {});
    }

    setFilteredLocationDetails(filtered);
  }
}, [searchTerm, selectedLocation, dashboardData]);


  const fetchDashboardData = async () => {
    if (!TOKEN) {
      setError("User token not found. Please login again.");
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      const response = await axios.get(API_URLS.GET_DASHBOARD_DATA, {
        headers: {
          Authorization: `Bearer ${TOKEN}`,
        },
      });

      if (response.data.status) {
        const data = response.data.data;
        setDashboardData(data);
        setFilteredLocationDetails(data.location_details);
        if (data.stud_count) {
          setCalibreHeaders(Object.keys(data.stud_count));
        }
        setError(null);
      } else {
        setError("Failed to fetch dashboard data.");
      }
    } catch (err) {
      console.error("Error fetching dashboard data:", err);
      setError("Failed to load dashboard data. Please try again later.");
    } finally {
      setLoading(false);
    }
  };

  // 🔹 Initial fetch
  useEffect(() => {
  if (selectedLocation) {
    fetchConcepts(selectedLocation);
  }
}, [selectedLocation]);



  // 🔁 Auto-refresh the page ONCE if a fetch error occurs
  useEffect(() => {
    if (
      error &&
      !hasRefreshed &&
      (error.includes("User token not found") ||
        error.includes("Failed to load dashboard data"))
    ) {
      console.warn("⚠️ Error occurred, auto-refreshing page once...");
      setHasRefreshed(true);
      setTimeout(() => {
        window.location.reload();
      }, 1000); // refresh after 1 second
    }
  }, [error, hasRefreshed]);
const fetchConcepts = async (locationId) => {
  if (!locationId) {
    setConcepts([]);
    return;
  }

  setConceptLoading(true);
  try {
    const response = await axios.post(
      "https://darkviolet-sardine-199164.hostingersite.com/api/get-concept-locations",
      { location_id: locationId }, // ✅ FIX: send location_id instead of name
      {
        headers: {
          Authorization: `Bearer ${TOKEN}`,
          "Content-Type": "application/json",
        },
      }
    );

    console.log("API response:", response.data);

    if (response.data.status && Array.isArray(response.data.data)) {
      // ✅ Filter only active (non-deleted) concepts
      const activeConcepts = response.data.data.filter(
        (c) => c.deleted_at === null
      );
      setConcepts(activeConcepts);
    } else {
      setConcepts([]);
    }
  } catch (err) {
    console.error("Error fetching concepts:", err);
    setConcepts([]);
  } finally {
    setConceptLoading(false);
  }
};




 useEffect(() => {
  fetchDashboardData();
  fetchLocations();
}, []);



  // 🔍 Search filtering
  useEffect(() => {
    if (dashboardData && dashboardData.location_details) {
      if (searchTerm.trim() === "") {
        setFilteredLocationDetails(dashboardData.location_details);
      } else {
        const filtered = Object.keys(dashboardData.location_details)
          .filter((locationName) =>
            locationName.toLowerCase().includes(searchTerm.toLowerCase())
          )
          .reduce((obj, key) => {
            obj[key] = dashboardData.location_details[key];
            return obj;
          }, {});
        setFilteredLocationDetails(filtered);
      }
    }
  }, [searchTerm, dashboardData]);

  // ⏳ Loading state
  if (loading) {
    return (
      <div
        className="d-flex justify-content-center align-items-center"
        style={{ height: "80vh" }}
      >
        <Spinner animation="border" role="status" />
        <h4 className="ms-3">Loading Dashboard...</h4>
      </div>
    );
  }

  // ❌ Error state
  if (error) {
    return <div className="alert alert-danger m-4">{error}</div>;
  }

  // ⚠️ No data
  if (!dashboardData) {
    return (
      <div className="alert alert-warning m-4">
        No dashboard data available.
      </div>
    );
  }

  const { students, tests, stud_count, total_books } = dashboardData;
  const grandTotal = stud_count
    ? Object.values(stud_count).reduce((sum, count) => sum + count, 0)
    : 0;

  // 🧭 Main UI
  return (
    <div className="container-fluid mt-4">
      <div className="d-flex justify-content-between align-items-center mb-4 bg-white p-2 rounded">
        <h4 className="mb-0">Dashboard</h4>
        <nav aria-label="breadcrumb">
          <ol className="breadcrumb bg-transparent mb-0">
            <li className="breadcrumb-item">Home</li>
            <li className="breadcrumb-item active" aria-current="page">
              Dashboard
            </li>
          </ol>
        </nav>
      </div>
      <div className=" justify-content-between align-items-center mb-4 bg-white p-2 " >
        <h5 className="mb-3 pb-2 border-bottom">Location</h5>
       
  <div className="d-flex align-items-center flex-wrap border-bottom pb-2">
    {locations.map((loc) => (
  <div
  key={loc.id}
  onClick={() => {
    setSelectedLocation(loc.name);
    fetchConcepts(loc.id); // ✅ Call with ID, not name
  }}
  className={`d-flex align-items-center me-4 mb-2 pb-2 px-2 cursor-pointer ${
    selectedLocation === loc.name
      ? "border-bottom border-3 border-primary text-primary fw-semibold"
      : "text-secondary"
  }`}
  style={{
    cursor: "pointer",
    fontSize: "15px",
    transition: "all 0.2s ease",
  }}
>
  {loc.name}
</div>
))}

  </div>



        
       
  {conceptLoading ? (
    <div className="text-center my-4">
      <Spinner animation="border" variant="primary" />
      <p className="mt-2">Loading concepts...</p>
    </div>
  ) : concepts.length > 0 ? (
    <div className="row">
      {concepts.map((concept) => (
        <div className="col-md-3 mb-3" key={concept.id}>
          <Card className="shadow-sm border-0 text-center p-3 hover-shadow">
            <Card.Body>
              <h6 className="fw-semibold text-primary mb-1">{concept.name}</h6>
              <small className="text-muted">
                {concept.is_active ? "Active" : "Inactive"}
              </small>
            </Card.Body>
          </Card>
        </div>
      ))}
    </div>
  ) : selectedLocation ? (
    <p className="text-center text-muted my-4">
      No concepts found for <strong>{selectedLocation}</strong>.
    </p>
  ) : null}

</div>




      

      {/* --- Students Section --- */}
      <div className="p-3 mb-4 bg-white rounded border shadow-sm">
        
        <h5 className="mb-3 pb-2 border-bottom">Students</h5>
        <div className="row g-3">
          <div className="col-md-6 col-lg-3">
            <Card
              className="border-0 text-white"
              style={{ backgroundColor: "#4285F4" }}
            >
              <Card.Body className="d-flex align-items-center justify-content-between p-3">
                <i className="bi bi-people-fill fs-2 me-2"></i>
                <div className="text-end">
                  <h3 className="mb-0 text-white">
                    {students?.all_users_count || 0}
                  </h3>
                  <p className="mb-0">Total</p>
                </div>
              </Card.Body>
            </Card>
          </div>

          <div className="col-md-6 col-lg-3">
            <Card
              className="border-0 text-white"
              style={{ backgroundColor: "#34C759" }}
            >
              <Card.Body className="d-flex align-items-center justify-content-between p-3">
                <i className="bi bi-person-fill fs-2 me-2"></i>
                <div className="text-end">
                  <h3 className="mb-0 text-white">
                    {students?.active_users_count || 0}
                  </h3>
                  <p className="mb-0">Active</p>
                </div>
              </Card.Body>
            </Card>
          </div>

          <div className="col-md-6 col-lg-3">
            <Card
              className="border-0 text-white"
              style={{ backgroundColor: "#FF9F0A" }}
            >
              <Card.Body className="d-flex align-items-center justify-content-between p-3">
                <i className="bi bi-slash-circle-fill fs-2 me-2"></i>
                <div className="text-end">
                  <h3 className="mb-0 text-white">
                    {students?.blocked_users_count || 0}
                  </h3>
                  <p className="mb-0">Blocked</p>
                </div>
              </Card.Body>
            </Card>
          </div>

          <div className="col-md-6 col-lg-3">
            <Card
              className="border-0 text-white"
              style={{ backgroundColor: "#FF3B30" }}
            >
              <Card.Body className="d-flex align-items-center justify-content-between p-3">
                <i className="bi bi-person-x-fill fs-2 me-2"></i>
                <div className="text-end">
                  <h3 className="mb-0 text-white">
                    {students?.deleted_users_count || 0}
                  </h3>
                  <p className="mb-0">Deleted</p>
                </div>
              </Card.Body>
            </Card>
          </div>
        </div>
      </div>

      {/* --- Tests Section --- */}
      <div className="p-3 mb-4 bg-white rounded border shadow-sm">
        <h5 className="mb-3 pb-2 border-bottom">Tests</h5>
        <div className="row g-3">
          <div className="col-md-6 col-lg-4">
            <Card
              className="border-0 text-white"
              style={{ backgroundColor: "#4285F4" }}
            >
              <Card.Body className="d-flex align-items-center justify-content-between p-3">
                <i className="bi bi-book-fill fs-2 me-2"></i>
                <div className="text-end">
                  <h3 className="mb-0 text-white">{total_books || 0}</h3>
                  <p className="mb-0">Books</p>
                </div>
              </Card.Body>
            </Card>
          </div>

          <div className="col-md-6 col-lg-4">
            <Card
              className="border-0 text-white"
              style={{ backgroundColor: "#00C7BE" }}
            >
              <Card.Body className="d-flex align-items-center justify-content-between p-3">
                <i className="bi bi-rocket-fill fs-2 me-2"></i>
                <div className="text-end">
                  <h3 className="mb-0 text-white">{tests?.speed_tests || 0}</h3>
                  <p className="mb-0">Speed Tests</p>
                </div>
              </Card.Body>
            </Card>
          </div>

          <div className="col-md-6 col-lg-4">
            <Card
              className="border-0 text-white"
              style={{ backgroundColor: "#F4B428" }}
            >
              <Card.Body className="d-flex align-items-center justify-content-between p-3">
                <i className="bi bi-file-earmark-text-fill fs-2 me-2"></i>
                <div className="text-end">
                  <h3 className="mb-0 text-white">
                    {tests?.assessment_tests || 0}
                  </h3>
                  <p className="mb-0">Assessment Tests</p>
                </div>
              </Card.Body>
            </Card>
          </div>
        </div>
      </div>

      {/* --- Location Details Section --- */}
      <div className="p-3 mb-4 bg-white rounded border shadow-sm">
        <div className="d-flex justify-content-between align-items-center mb-3">
          <h5 style={{ color: "#555", fontWeight: "normal" }}>Location Details</h5>
        </div>
        <div className="d-flex justify-content-end mb-3">
          <Form className="d-flex">
            <Form.Control
              type="search"
              placeholder="Search Location..."
              className="me-2"
              style={{ width: "250px" }}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </Form>
        </div>
        <div className="table-responsive">
          <Table striped bordered hover className="mb-0">
            <thead className="table-light">
              <tr>
                <th rowSpan="2" className="align-middle text-center">LOCATION</th>
                <th colSpan={calibreHeaders.length} className="text-center">CALIBRE</th>
                <th rowSpan="2" className="align-middle text-center">Total</th>
              </tr>
              <tr>
                {calibreHeaders.map((header) => (
                  <th key={header} style={{ minWidth: "100px" }}>
                    {header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filteredLocationDetails && Object.keys(filteredLocationDetails).length > 0 ? (
                Object.keys(filteredLocationDetails).map((locationName) => {
                  const details = filteredLocationDetails[locationName];
                  return (
                    <tr key={locationName}>
                      <td>{locationName}</td>
                      {calibreHeaders.map((header) => (
                        <td key={header}>
                          {details[header] !== undefined ? details[header] : 0}
                        </td>
                      ))}
                      <td>{details?.total || 0}</td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={calibreHeaders.length + 2} className="text-center p-4">
                    No matching locations found.
                  </td>
                </tr>
              )}

              {stud_count && (
                <tr style={{ fontWeight: "bold", backgroundColor: "#f8f9fa" }}>
                  <td>Total</td>
                  {calibreHeaders.map((header) => (
                    <td key={header}>{stud_count[header] || 0}</td>
                  ))}
                  <td>{grandTotal}</td>
                </tr>
              )}
            </tbody>
          </Table>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
