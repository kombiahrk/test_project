import React, { useState, useEffect } from "react";
import { Card, Row, Table, Form, Button, Spinner } from "react-bootstrap";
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


  const fetchDashboardData = async () => {
    if (!TOKEN) {
      setError("User token not found. Please login again.");
      setLoading(false);
      return;
    }

    try {
      const response = await axios.get(API_URLS.GET_DASHBOARD_DATA, {
        headers: {
          Authorization: `Bearer ${TOKEN}`,
        },
      });

      setDashboardData(response.data.data);
      setError(null);
    } catch (err) {
      console.error("Error fetching dashboard data:", err);
      setError("Failed to load dashboard data. Please try again later.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

   useEffect(() => {
    if (dashboardData && dashboardData.location_details) {
      if (searchTerm.trim() === "") {
        setFilteredLocationDetails(dashboardData.location_details);
      } else {
        const filtered = Object.keys(dashboardData.location_details)
          .filter(locationName => 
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

  if (loading) {
    return (
      <div
        className="d-flex justify-content-center align-items-center"
        style={{ height: "80vh" }}
      >
        <Spinner animation="border" role="status">
          <span className="visually-hidden">Loading...</span>
        </Spinner>
        <h4 className="ms-3">Loading Dashboard...</h4>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container-fluid mt-4">
        <div className="alert alert-danger">{error}</div>
      </div>
    );
  }

  if (!dashboardData) {
    return (
      <div className="container-fluid mt-4">
        <div className="alert alert-warning">No dashboard data available.</div>
      </div>
    );
  }

  const { students, tests, location_details, total_books } = dashboardData;

  return (
    <div className="container-fluid mt-4">
      <div
        className="d-flex justify-content-between align-items-center mb-4"
        style={{
          backgroundColor: "white",
          padding: "10px",
          borderRadius: "5px",
        }}
      >
        <div className="dashboard-title">
          <h4 className="mb-0">Dashboard</h4>
        </div>
        <div className="breadcrumb-container">
          <nav aria-label="breadcrumb">
            <ol
              className="breadcrumb"
              style={{ backgroundColor: "transparent" }}
            >
              <li className="breadcrumb-item" style={{ color: "#333" }}>
                Home
              </li>
              <li
                className="breadcrumb-item active"
                aria-current="page"
                style={{ color: "#333" }}
              >
                Dashboard
              </li>
            </ol>
          </nav>
        </div>
      </div>

      <div
        className="p-3 mb-4"
        style={{
          backgroundColor: "#fff",
          borderRadius: "5px",
          border: "1px solid #eee",
          boxShadow: "0 2px 4px rgba(0,0,0,0.05)",
        }}
      >
        <h5
          className="mb-3"
          style={{
            color: "#555",
            fontWeight: "normal",
            borderBottom: "1px solid #ddd",
            paddingBottom: "10px",
          }}
        >
          Students
        </h5>
        <div className="row g-3">
          <div className="col-md-6 col-lg-3">
            <Card
              className="border-0"
              style={{
                backgroundColor: "#4285F4",
                borderRadius: "5px",
                boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
                color: "#fff",
              }}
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
              className="border-0"
              style={{
                backgroundColor: "#34C759",
                borderRadius: "5px",
                boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
                color: "#fff",
              }}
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
              className="border-0"
              style={{
                backgroundColor: "#FF9F0A",
                borderRadius: "5px",
                boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
                color: "#fff",
              }}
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
              className="border-0"
              style={{
                backgroundColor: "#FF3B30",
                borderRadius: "5px",
                boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
                color: "#fff",
              }}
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

      <div
        className="p-3 mb-4"
        style={{
          backgroundColor: "#fff",
          borderRadius: "5px",
          border: "1px solid #eee",
          boxShadow: "0 2px 4px rgba(0,0,0,0.05)",
        }}
      >
        <h5
          className="mb-3"
          style={{
            color: "#555",
            fontWeight: "normal",
            borderBottom: "1px solid #ddd",
            paddingBottom: "10px",
          }}
        >
          Tests
        </h5>
        <div className="row g-3">
          <div className="col-md-6 col-lg-4">
            <Card
              className="border-0"
              style={{
                backgroundColor: "#4285F4",
                borderRadius: "5px",
                boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
                color: "#fff",
              }}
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
              className="border-0"
              style={{
                backgroundColor: "#00C7BE",
                borderRadius: "5px",
                boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
                color: "#fff",
              }}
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
              className="border-0"
              style={{
                backgroundColor: "#F4B428",
                borderRadius: "5px",
                boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
                color: "#fff",
              }}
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

      <div
        className="p-3 mb-4"
        style={{
          backgroundColor: "#fff",
          borderRadius: "5px",
          border: "1px solid #eee",
          boxShadow: "0 2px 4px rgba(0,0,0,0.05)",
        }}
      >
        <div className="d-flex justify-content-between align-items-center mb-3">
          <h5
            style={{
              color: "#555",
              fontWeight: "normal",
              paddingBottom: "0",
            }}
          >
            Location Details
          </h5>
          {/* <Button
            variant="primary"
            className="d-flex align-items-center"
            style={{ backgroundColor: "#007bff", borderColor: "#007bff" }}
          >
            <i className="bi bi-download me-2"></i> Download
          </Button> */}
        </div>
        <div className="d-flex justify-content-end mb-3">
          <Form className="d-flex">
            <Form.Control
              type="search"
              placeholder="Search"
              className="me-2"
              aria-label="Search"
              style={{ width: "200px" }}
                 value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            <Button variant="outline-success" style={{ display: "none" }}>
              Search
            </Button>
          </Form>
        </div>
        <div className="table-responsive">
          <Table striped bordered hover className="mb-0">
            <thead>
              <tr style={{ backgroundColor: "#f2f2f2" }}>
                <th rowSpan="2" className="align-middle text-center">
                  LOCATION
                </th>
                <th colSpan="11" className="text-center">
                  CALIBRE
                </th>
                <th colSpan="10" className="text-center"></th>
                <th rowSpan="2" className="align-middle text-center">
                  Total
                </th>
              </tr>
              <tr style={{ backgroundColor: "#f2f2f2" }}>
                <th>Nimble</th>
                <th>Winner</th>
                <th>Proficient</th>
                <th>Ace</th>
                <th>Master</th>
                <th>Adroit</th>
                <th>Wizard</th>
                <th>Virtuoso</th>
                <th>Adept</th>
                <th>Genius</th>
                <th>Prodigy</th>
                <th>Seed (Primary)</th>
                <th>Stem (Secondary)</th>
                <th>Shoot (Middle)</th>
                <th>Bloom (Advanced)</th>
                <th>Buds</th>
                <th>Roots</th>
                <th>Shoots KS</th>
                <th>Buds KS</th>
                <th>Roots 1</th>
                <th>Embark 1</th>
              </tr>
            </thead>
            <tbody>
              {filteredLocationDetails &&
                Object.keys(filteredLocationDetails).map((locationName) => {
                  const details = filteredLocationDetails[locationName];
                  return (
                    <tr key={locationName}>
                      <td>{locationName}</td>
                      <td>{details?.Nimble || 0}</td>
                      <td>{details?.Winner || 0}</td>
                      <td>{details?.Proficient || 0}</td>
                      <td>{details?.Ace || 0}</td>
                      <td>{details?.Master || 0}</td>
                      <td>{details?.Adroit || 0}</td>
                      <td>{details?.Wizard || 0}</td>
                      <td>{details?.Virtuoso || 0}</td>
                      <td>{details?.Adept || 0}</td>
                      <td>{details?.Genius || 0}</td>
                      <td>{details?.Prodigy || 0}</td>
                      <td>{details["Seed (Primary)"] || 0}</td>
                      <td>{details["Stem (Secondary)"] || 0}</td>
                      <td>{details["Shoot (Middle)"] || 0}</td>
                      <td>{details["Bloom (Advanced)"] || 0}</td>
                      <td>{details?.Buds || 0}</td>
                      <td>{details?.Roots || 0}</td>
                      <td>{details["Shoots KS"] || 0}</td>
                      <td>{details["Buds KS"] || 0}</td>
                      <td>{details["Roots 1"] || 0}</td>
                      <td>{details["Embark 1"] || 0}</td>
                      <td>{details?.total || 0}</td>
                    </tr>
                  );
                })}
            </tbody>
          </Table>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
