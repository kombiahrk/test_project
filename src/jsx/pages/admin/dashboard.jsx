import React from "react";
import { Card, Col, Row, Table, Form, Button } from "react-bootstrap";
import "bootstrap-icons/font/bootstrap-icons.css"; // Make sure to import Bootstrap Icons CSS

const Dashboard = () => {
  return (
    <div className="container-fluid mt-4">
      {/* Using container-fluid for wider layout */}
      <div className="d-flex justify-content-between align-items-center mb-4">
        {/* Left Side - Dashboard Title */}
        <h4 className="mb-0">Dashboard</h4>

        {/* Right Side - Breadcrumb */}
        <nav aria-label="breadcrumb">
          <ol className="breadcrumb" style={{ backgroundColor: "transparent" }}>
            <li className="breadcrumb-item" style={{ color: "#888" }}>
              Home
            </li>
            <li
              className="breadcrumb-item active"
              aria-current="page"
              style={{ color: "#333", fontWeight: "bold" }}
            >
              Dashboard
            </li>
          </ol>
        </nav>
      </div>

      {/* Students Section */}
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
            borderBottom: "1px solid #ddd", // Changed the underline color to light gray
            paddingBottom: "10px",
          }}
        >
          Students
        </h5>
        <div className="row g-3">
          {/* Total Students Card */}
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
                  <h3 className="mb-0 text-white">1195</h3>
                  <p className="mb-0">Total</p>
                </div>
              </Card.Body>
            </Card>
          </div>
          {/* Active Students Card */}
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
                  <h3 className="mb-0 text-white">343</h3>
                  <p className="mb-0">Active</p>
                </div>
              </Card.Body>
            </Card>
          </div>
          {/* Blocked Students Card */}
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
                  <h3 className="mb-0 text-white">849</h3>
                  <p className="mb-0">Blocked</p>
                </div>
              </Card.Body>
            </Card>
          </div>
          {/* Deleted Students Card */}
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
                  <h3 className="mb-0 text-white">3</h3>
                  <p className="mb-0">Deleted</p>
                </div>
              </Card.Body>
            </Card>
          </div>
        </div>
      </div>

      {/* Tests Section */}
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
            borderBottom: "1px solid #ddd", // Changed the underline color to light gray
            paddingBottom: "10px",
          }}
        >
          Tests
        </h5>
        <div className="row g-3">
          {/* Books Card */}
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
                  <h3 className="mb-0 text-white">120</h3>
                  <p className="mb-0">Books</p>
                </div>
              </Card.Body>
            </Card>
          </div>
          {/* Speed Tests Card */}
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
                  <h3 className="mb-0 text-white">38</h3>
                  <p className="mb-0">Speed Tests</p>
                </div>
              </Card.Body>
            </Card>
          </div>
          {/* Assessment Tests Card */}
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
                  <h3 className="mb-0 text-white">23</h3>
                  <p className="mb-0">Assessment Tests</p>
                </div>
              </Card.Body>
            </Card>
          </div>
        </div>
      </div>

      {/* Location Details Section */}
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
              paddingBottom: "0", // No bottom border here as it's a sub-header
            }}
          >
            Location Details
          </h5>
          <Button
            variant="primary"
            className="d-flex align-items-center"
            style={{ backgroundColor: "#007bff", borderColor: "#007bff" }}
          >
            <i className="bi bi-download me-2"></i> Download
          </Button>
        </div>

        <div className="d-flex justify-content-end mb-3">
          <Form className="d-flex">
            <Form.Control
              type="search"
              placeholder="Search"
              className="me-2"
              aria-label="Search"
              style={{ width: "200px" }}
            />
            <Button variant="outline-success" style={{ display: "none" }}>
              Search
            </Button>{" "}
            {/* Hidden button, just for styling consistency if needed */}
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
                <th colSpan="9" className="text-center">
                  STATUS
                </th>{" "}
                {/* Changed colspan and added "STATUS" header */}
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
                <th>Embark 1</th> {/* Added the missing "Embark 1" header */}
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Madambakkam</td>
                <td>187</td>
                <td>28</td>
                <td>36</td>
                <td>25</td>
                <td>13</td>
                <td>9</td>
                <td>7</td>
                <td>9</td>
                <td>4</td>
                <td>4</td>
                <td>5</td>
                <td>0</td>
                <td>0</td>
                <td>0</td>
                <td>0</td>
                <td>0</td>
                <td>0</td>
                <td>0</td>
                <td>0</td>
                <td>0</td>
                <td>0</td>
                <td>327</td>
              </tr>
              <tr>
                <td>Kamarajapuram</td>
                <td>0</td>
                <td>0</td>
                <td>0</td>
                <td>0</td>
                <td>0</td>
                <td>0</td>
                <td>0</td>
                <td>0</td>
                <td>0</td>
                <td>0</td>
                <td>0</td>
                <td>0</td>
                <td>0</td>
                <td>0</td>
                <td>0</td>
                <td>0</td>
                <td>0</td>
                <td>0</td>
                <td>0</td>
                <td>0</td>
                <td>0</td>
                <td>0</td>
              </tr>
              <tr>
                <td>BLR - ADONAI</td>
                <td>0</td>
                <td>0</td>
                <td>0</td>
                <td>0</td>
                <td>0</td>
                <td>0</td>
                <td>0</td>
                <td>0</td>
                <td>0</td>
                <td>0</td>
                <td>0</td>
                <td>0</td>
                <td>0</td>
                <td>0</td>
                <td>0</td>
                <td>0</td>
                <td>0</td>
                <td>0</td>
                <td>0</td>
                <td>0</td>
                <td>0</td>
                <td>0</td>
              </tr>
              <tr>
                <td>KYTE Pallavaram</td>
                <td>0</td>
                <td>0</td>
                <td>0</td>
                <td>0</td>
                <td>0</td>
                <td>0</td>
                <td>0</td>
                <td>0</td>
                <td>0</td>
                <td>0</td>
                <td>0</td>
                <td>0</td>
                <td>0</td>
                <td>0</td>
                <td>0</td>
                <td>0</td>
                <td>0</td>
                <td>0</td>
                <td>0</td>
                <td>0</td>
                <td>0</td>
                <td>0</td>
              </tr>
              <tr>
                <td>VPS Selaiyur</td>
                <td>0</td>
                <td>0</td>
                <td>0</td>
                <td>0</td>
                <td>0</td>
                <td>0</td>
                <td>0</td>
                <td>0</td>
                <td>0</td>
                <td>0</td>
                <td>0</td>
                <td>0</td>
                <td>0</td>
                <td>0</td>
                <td>0</td>
                <td>0</td>
                <td>0</td>
                <td>0</td>
                <td>0</td>
                <td>0</td>
                <td>0</td>
                <td>0</td>
              </tr>
              <tr>
                <td>Online</td>
                <td>0</td>
                <td>0</td>
                <td>0</td>
                <td>0</td>
                <td>0</td>
                <td>0</td>
                <td>0</td>
                <td>0</td>
                <td>0</td>
                <td>0</td>
                <td>0</td>
                <td>0</td>
                <td>0</td>
                <td>0</td>
                <td>0</td>
                <td>0</td>
                <td>0</td>
                <td>0</td>
                <td>0</td>
                <td>0</td>
                <td>0</td>
                <td>0</td>
              </tr>
              <tr>
                <td>PREJANS</td>
                <td>2</td>
                <td>2</td>
                <td>1</td>
                <td>0</td>
                <td>0</td>
                <td>0</td>
                <td>2</td>
                <td>0</td>
                <td>0</td>
                <td>0</td>
                <td>0</td>
                <td>0</td>
                <td>0</td>
                <td>0</td>
                <td>0</td>
                <td>0</td>
                <td>0</td>
                <td>0</td>
                <td>0</td>
                <td>0</td>
                <td>0</td>
                <td>7</td>
              </tr>
              <tr>
                <td>UNIHOMES</td>
                <td>0</td>
                <td>0</td>
                <td>0</td>
                <td>0</td>
                <td>0</td>
                <td>0</td>
                <td>0</td>
                <td>0</td>
                <td>0</td>
                <td>0</td>
                <td>0</td>
                <td>0</td>
                <td>0</td>
                <td>0</td>
                <td>0</td>
                <td>0</td>
                <td>0</td>
                <td>0</td>
                <td>0</td>
                <td>0</td>
                <td>0</td>
                <td>0</td>
              </tr>
              <tr>
                <td>ADHI Global</td>
                <td>0</td>
                <td>0</td>
                <td>0</td>
                <td>0</td>
                <td>0</td>
                <td>0</td>
                <td>0</td>
                <td>0</td>
                <td>0</td>
                <td>0</td>
                <td>0</td>
                <td>0</td>
                <td>0</td>
                <td>0</td>
                <td>0</td>
                <td>0</td>
                <td>0</td>
                <td>0</td>
                <td>0</td>
                <td>0</td>
                <td>0</td>
                <td>0</td>
              </tr>
              <tr>
                <td>STAFF</td>
                <td>0</td>
                <td>0</td>
                <td>0</td>
                <td>0</td>
                <td>0</td>
                <td>0</td>
                <td>0</td>
                <td>0</td>
                <td>0</td>
                <td>0</td>
                <td>0</td>
                <td>0</td>
                <td>0</td>
                <td>0</td>
                <td>0</td>
                <td>0</td>
                <td>0</td>
                <td>0</td>
                <td>0</td>
                <td>0</td>
                <td>0</td>
                <td>0</td>
              </tr>
              <tr>
                <td>ADONAI - BLR</td>
                <td>0</td>
                <td>0</td>
                <td>0</td>
                <td>0</td>
                <td>0</td>
                <td>0</td>
                <td>0</td>
                <td>0</td>
                <td>0</td>
                <td>0</td>
                <td>0</td>
                <td>0</td>
                <td>0</td>
                <td>0</td>
                <td>0</td>
                <td>0</td>
                <td>0</td>
                <td>0</td>
                <td>0</td>
                <td>0</td>
                <td>0</td>
                <td>0</td>
              </tr>
              <tr style={{ fontWeight: "bold", backgroundColor: "#f2f2f2" }}>
                <td>Total</td>
                <td>189</td>
                <td>30</td>
                <td>37</td>
                <td>25</td>
                <td>13</td>
                <td>9</td>
                <td>9</td>
                <td>9</td>
                <td>4</td>
                <td>4</td>
                <td>5</td>
                <td>0</td>
                <td>0</td>
                <td>0</td>
                <td>0</td>
                <td>0</td>
                <td>0</td>
                <td>0</td>
                <td>0</td>
                <td>0</td>
                <td>0</td>
                <td>335</td>{" "}
                {/* Updated total based on the sum of all calibre columns from image */}
              </tr>
            </tbody>
          </Table>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
