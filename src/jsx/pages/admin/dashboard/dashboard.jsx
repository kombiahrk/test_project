import React, { useState, useEffect } from "react";
import { Card, Table, Form, Spinner, Tabs, Tab } from "react-bootstrap";
import "bootstrap-icons/font/bootstrap-icons.css";
import axios from "axios";
import { API_URLS } from "../../../constant/Constants";
import { TOKEN } from "../../../constant/Token";
import { saveAs } from "file-saver";
import PageTitle from "../../../layouts/PageTitle";
import { Navigate } from "react-router-dom";

const Dashboard = () => {
  const userType = JSON.parse(localStorage.getItem("userDetails"))?.userType;
  // 🔐 Guard: only students allowed
  if (userType == "student") {
    return <Navigate to="/dashboard" replace />;
  } else if (userType !== "admin" && userType !== "staff") {
    return <Navigate to="/login" replace />;
  }
  
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [searchTerm, setSearchTerm] = useState("");
  const [filteredLocationDetails, setFilteredLocationDetails] = useState(null);
  const [calibreHeaders, setCalibreHeaders] = useState([]);

  // 🌀 Prevent multiple refreshes
  const [hasRefreshed, setHasRefreshed] = useState(false);

  // 🌍 Locations API states
  const [locations, setLocations] = useState([]);
  const [activeLocation, setActiveLocation] = useState(null);

  // 🧩 Concepts API states
  const [concepts, setConcepts] = useState([]);
  const [loadingConcepts, setLoadingConcepts] = useState(false);

  useEffect(() => {
    document.title = "Dashboard Admin | Prodigy Academy";
  }, []);

  const exportLocationDetailsCSV = () => {
    if (!filteredLocationDetails || Object.keys(filteredLocationDetails).length === 0) return;

    // CSV headers: LOCATION, Total, and all displayed calibre headers
    const headers = ["LOCATION", "Total", ...displayedCalibreHeaders];

    // Get only displayed rows (after search)
    const rows = Object.keys(filteredLocationDetails).map((locationName) => {
      const details = filteredLocationDetails[locationName];
      return [locationName, details.total || 0, ...displayedCalibreHeaders.map((header) => details[header] ?? 0)];
    });

    // Add Total row only for displayed data
    if (displayedLocations.length > 0 && stud_count) {
      const displayedTotals = displayedCalibreHeaders.map((header) => displayedLocations.reduce((sum, loc) => sum + (filteredLocationDetails[loc]?.[header] ?? 0), 0));
      const grandTotal = displayedLocations.reduce((sum, loc) => sum + (filteredLocationDetails[loc]?.total ?? 0), 0);
      rows.push(["Total", grandTotal, ...displayedTotals]);
    }

    // Convert to CSV string
    const csvContent = [headers.join(","), ...rows.map((r) => r.map((v) => `"${v}"`).join(","))].join("\n");

    // Download CSV
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    saveAs(blob, `location_details_${new Date().toLocaleDateString("en-CA")}.csv`);
  };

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

  // 🌍 Fetch Locations
  const fetchLocations = async () => {
    try {
      const response = await axios.get(API_URLS.GET_LOCATIONS);
      if (response.data.status && Array.isArray(response.data.data)) {
        setLocations(response.data.data);
        setActiveLocation(response.data.data[0]?.name || null);

        // Fetch concepts for first location by default
        if (response.data.data[0]?.id) {
          fetchConceptsByLocation(response.data.data[0].id);
        }
      }
    } catch (err) {
      console.error("Error fetching locations:", err);
    }
  };

  // 🧩 Fetch concepts by location
  // --- Function to fetch concepts for a location using fetch() ---
  const fetchConceptsByLocation = async (locationId) => {
    if (!locationId) {
      console.warn("⚠️ No location ID provided to fetch concepts.");
      return;
    }

    setLoadingConcepts(true);

    try {
      const response = await fetch(API_URLS.GET_CONCEPT_LOCATIONS, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({ location_id: locationId }),
      });

      if (!response.ok) {
        const text = await response.text();
        console.error("❌ Server error response:", response.status, text);
        throw new Error(`Server returned ${response.status}`);
      }

      const data = await response.json();
      console.log("✅ Concepts response:", data);

      if (data.status && Array.isArray(data.data)) {
        setConcepts(data.data);
      } else {
        setConcepts([]);
      }
    } catch (err) {
      console.error("Error fetching concepts:", err);
      setConcepts([]);
    } finally {
      setLoadingConcepts(false);
    }
  };

  // 🔹 Initial fetch
  useEffect(() => {
    const checkAndFetch = () => {
      const token = localStorage.getItem("userDetails");
      if (token) {
        fetchDashboardData();
        fetchLocations();
      } else {
        console.warn("Token not found yet. Retrying in 500ms...");
        setTimeout(checkAndFetch, 500);
      }
    };

    checkAndFetch();
  }, []);

  // 🔁 Auto-refresh once on error
  useEffect(() => {
    if (error && !hasRefreshed && (error.includes("User token not found") || error.includes("Failed to load dashboard data"))) {
      console.warn("⚠️ Error occurred, auto-refreshing page once...");
      setHasRefreshed(true);
    }
  }, [error, hasRefreshed]);

  // 🔍 Search filtering
  useEffect(() => {
    if (dashboardData && dashboardData.location_details) {
      if (searchTerm.trim() === "") {
        setFilteredLocationDetails(dashboardData.location_details);
      } else {
        const filtered = Object.keys(dashboardData.location_details)
          .filter((locationName) => locationName.toLowerCase().includes(searchTerm.toLowerCase()))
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
      <div className="d-flex justify-content-center align-items-center" style={{ height: "80vh" }}>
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
    return <div className="alert alert-warning m-4">No dashboard data available.</div>;
  }

  const { students, tests, stud_count, total_books } = dashboardData;
  const grandTotal = stud_count ? Object.values(stud_count).reduce((sum, count) => sum + count, 0) : 0;

  const displayedCalibreHeaders = calibreHeaders.filter((header) => {
    return Object.values(filteredLocationDetails).some((loc) => (loc[header] ?? 0) > 0);
  });

  const displayedLocations = Object.keys(filteredLocationDetails);

  // 🧭 Main UI
  return (
    <div className="container-fluid mt-4">
      <PageTitle activeMenu="Dashboard" motherMenu="Home" />

      {/* --- 🌍 Locations Tab Section --- */}
      <div className="p-3 mb-4 bg-white rounded border shadow-sm">
        <h5 className="mb-3 pb-2 border-bottom">Locations</h5>
        {locations.length === 0 ? (
          <div className="text-center text-muted p-3">No locations found.</div>
        ) : (
          <Tabs
            id="locations-tabs"
            activeKey={activeLocation}
            onSelect={(k) => {
              const selectedLoc = locations.find((loc) => loc.name === k);
              setActiveLocation(k);
              fetchConceptsByLocation(selectedLoc?.id);
            }}
            className="mb-3 "
          >
            {locations.map((loc) => (
              <Tab eventKey={loc.name} title={loc.name} key={loc.id}>
                <div className="mt-4">
                  {loadingConcepts ? (
                    <div className="d-flex align-items-center">
                      <Spinner animation="border" size="sm" className="me-2" />
                      <span>Loading concepts...</span>
                    </div>
                  ) : concepts.length > 0 ? (
                    <div className="row g-3 mt-3">
                      {concepts.map((c, index) => {
                        // Define an array of colors
                        const colors = ["#4285F4", "#34C759", "#FF9F0A", "#FF3B30", "#00C7BE", "#F4B428"];
                        const color = colors[index % colors.length]; // cycle through colors

                        return (
                          <div className="col-md-6 col-lg-3" key={c.id}>
                            <Card className="border-0 text-white" style={{ backgroundColor: color }}>
                              <Card.Body className="d-flex align-items-center justify-content-between p-3">
                                <i className="bi bi-people-fill fs-2 me-2"></i>
                                <div className="text-end">
                                  <h3 style={{ color: "white" }} className="mb-0">
                                    {c.users_count || 0}
                                  </h3>
                                  <p className="mb-0">{c.name}</p>
                                </div>
                              </Card.Body>
                            </Card>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <p className="text-muted">No concepts found for this location.</p>
                  )}
                </div>
              </Tab>
            ))}
          </Tabs>
        )}
      </div>

      {/* --- Students Section --- */}
      <div className="p-3 mb-4 bg-white rounded border shadow-sm">
        <h5 className="mb-3 pb-2 border-bottom">Students</h5>
        <div className="row g-3">
          <div className="col-md-6 col-lg-3">
            <Card className="border-0 text-white" style={{ backgroundColor: "#4285F4" }}>
              <Card.Body className="d-flex align-items-center justify-content-between p-3">
                <i className="bi bi-people-fill fs-2 me-2"></i>
                <div className="text-end">
                  <h3 className="mb-0 text-white">{students?.all_users_count || 0}</h3>
                  <p className="mb-0">Total</p>
                </div>
              </Card.Body>
            </Card>
          </div>

          <div className="col-md-6 col-lg-3">
            <Card className="border-0 text-white" style={{ backgroundColor: "#34C759" }}>
              <Card.Body className="d-flex align-items-center justify-content-between p-3">
                <i className="bi bi-person-fill fs-2 me-2"></i>
                <div className="text-end">
                  <h3 className="mb-0 text-white">{students?.active_users_count || 0}</h3>
                  <p className="mb-0">Active</p>
                </div>
              </Card.Body>
            </Card>
          </div>

          <div className="col-md-6 col-lg-3">
            <Card className="border-0 text-white" style={{ backgroundColor: "#FF9F0A" }}>
              <Card.Body className="d-flex align-items-center justify-content-between p-3">
                <i className="bi bi-slash-circle-fill fs-2 me-2"></i>
                <div className="text-end">
                  <h3 className="mb-0 text-white">{students?.blocked_users_count || 0}</h3>
                  <p className="mb-0">Blocked</p>
                </div>
              </Card.Body>
            </Card>
          </div>

          <div className="col-md-6 col-lg-3">
            <Card className="border-0 text-white" style={{ backgroundColor: "#FF3B30" }}>
              <Card.Body className="d-flex align-items-center justify-content-between p-3">
                <i className="bi bi-person-x-fill fs-2 me-2"></i>
                <div className="text-end">
                  <h3 className="mb-0 text-white">{students?.deleted_users_count || 0}</h3>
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
          <div className="col-md-6 col-lg-3">
            <Card className="border-0 text-white" style={{ backgroundColor: "#4285F4" }}>
              <Card.Body className="d-flex align-items-center justify-content-between p-3">
                <i className="bi bi-book-fill fs-2 me-2"></i>
                <div className="text-end">
                  <h3 className="mb-0 text-white">{total_books || 0}</h3>
                  <p className="mb-0">Books</p>
                </div>
              </Card.Body>
            </Card>
          </div>

          <div className="col-md-6 col-lg-3">
            <Card className="border-0 text-white" style={{ backgroundColor: "#00C7BE" }}>
              <Card.Body className="d-flex align-items-center justify-content-between p-3">
                <i className="bi bi-rocket-fill fs-2 me-2"></i>
                <div className="text-end">
                  <h3 className="mb-0 text-white">{tests?.speed_tests || 0}</h3>
                  <p className="mb-0">Speed Tests</p>
                </div>
              </Card.Body>
            </Card>
          </div>

          <div className="col-md-6 col-lg-3">
            <Card className="border-0 text-white" style={{ backgroundColor: "#F4B428" }}>
              <Card.Body className="d-flex align-items-center justify-content-between p-3">
                <i className="bi bi-file-earmark-text-fill fs-2 me-2"></i>
                <div className="text-end">
                  <h3 className="mb-0 text-white">{tests?.assessment_tests || 0}</h3>
                  <p className="mb-0">Assessment Tests</p>
                </div>
              </Card.Body>
            </Card>
          </div>
          <div className="col-md-6 col-lg-3">
            <Card className="border-0 text-white" style={{ backgroundColor: "#FF3B30" }}>
              <Card.Body className="d-flex align-items-center justify-content-between p-3">
                <i className="bi bi-file-earmark-text-fill fs-2 me-2"></i>
                <div className="text-end">
                  <h3 className="mb-0 text-white">{tests?.rapidTests || 0}</h3>
                  <p className="mb-0">Rapid Tests</p>
                </div>
              </Card.Body>
            </Card>
          </div>
        </div>
      </div>

      {/* --- Location Details Section --- */}
      <div className="p-3 mb-4 bg-white rounded border shadow-sm">
        <div className="d-flex justify-content-between align-items-center mb-3">
          {/* Left: Title */}
          <h5 style={{ color: "#555", fontWeight: "normal" }}>Location Details</h5>

          {/* Right: Search + Export */}
          <div className="d-flex align-items-center">
            <Form className="d-flex me-2">
              <Form.Control type="search" placeholder="Search Location..." style={{ width: "250px" }} value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
            </Form>
            <button className="btn btn-secondary" onClick={exportLocationDetailsCSV}>
              <i className="bi bi-download me-1"></i> Export CSV
            </button>
          </div>
        </div>

        <div className="table-responsive">
          <Table striped bordered hover className="mb-0">
            <thead className="table-light">
              <tr>
                <th rowSpan="2" className="align-middle text-center">
                  LOCATION
                </th>
                <th rowSpan="2" className="align-middle text-center">
                  Total
                </th>
                <th colSpan={displayedCalibreHeaders.length} className="text-center">
                  CALIBRE
                </th>
              </tr>
              <tr>
                {displayedCalibreHeaders.map((header) => (
                  <th key={header} style={{ minWidth: "100px" }}>
                    {header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {displayedLocations.length > 0 ? (
                displayedLocations.map((locationName) => {
                  const details = filteredLocationDetails[locationName];
                  return (
                    <tr key={locationName}>
                      <td>{locationName}</td>
                      <td>{details.total || 0}</td>
                      {displayedCalibreHeaders.map((header) => (
                        <td key={header}>{details[header] || 0}</td>
                      ))}
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={displayedCalibreHeaders.length + 2} className="text-center p-4">
                    No matching locations found.
                  </td>
                </tr>
              )}

              {/* Total row */}
              {stud_count && displayedCalibreHeaders.length > 0 && (
                <tr style={{ fontWeight: "bold", backgroundColor: "#f8f9fa" }}>
                  <td>Total</td>
                  <td>{grandTotal}</td>
                  {displayedCalibreHeaders.map((header) => (
                    <td key={header}>{stud_count[header] || 0}</td>
                  ))}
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
