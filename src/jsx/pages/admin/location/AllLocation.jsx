import React, { useState, useEffect, useMemo } from "react";
import {
  Row,
  Col,
  Card,
  Form,
  Button,
  Table,
  InputGroup,
} from "react-bootstrap";
import { Link } from "react-router-dom";
import axios from "axios";

const useWindowSize = () => {
  const [windowSize, setWindowSize] = useState({ width: undefined });
  useEffect(() => {
    function handleResize() {
      setWindowSize({ width: window.innerWidth });
    }
    window.addEventListener("resize", handleResize);
    handleResize();
    return () => window.removeEventListener("resize", handleResize);
  }, []);
  return windowSize;
};

const AllLocations = () => {
  const { width } = useWindowSize();
  const isMobile = width <= 768;

  const styles = {
    headerContainer: {
      display: "flex",
      flexDirection: isMobile ? "column" : "row",
      alignItems: isMobile ? "stretch" : "center",
      justifyContent: "space-between",
      width: "100%",
      gap: "1rem",
    },
    headerRightSection: {
      display: "flex",
      flexDirection: isMobile ? "column" : "row",
      alignItems: isMobile ? "stretch" : "center",
      gap: "0.5rem",
    },
    actionButtons: { display: "flex", gap: "0.5rem" },
  };

  // State to store locations
  const [locations, setLocations] = useState([]);
  const [loading, setLoading] = useState(true);

  // Retrieve token from local storage (or wherever it's stored)
  const token = useMemo(() => {
    const tokenDetailsString = localStorage.getItem("userDetails");
    if (tokenDetailsString) {
      try {
        const tokenDetails = JSON.parse(tokenDetailsString);
        return tokenDetails ? tokenDetails.idToken : null;
      } catch (e) {
        console.error("Error parsing userDetails from localStorage", e);
        return null;
      }
    }
    return null;
  }, []);

  useEffect(() => {
    // Fetch locations from API
    const fetchLocations = async () => {
      try {
        const response = await axios.get(
          "https://darkviolet-sardine-199164.hostingersite.com/api/get-locations",
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );
        if (response.data.status) {
          setLocations(response.data.data);
        }
      } catch (error) {
        console.error("Error fetching locations:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchLocations();
  }, [token]);

  if (loading) {
    return <div>Loading...</div>;
  }

  return (
    <>
      <div className="page-titles">
        <ol className="breadcrumb">
          <li className="breadcrumb-item">
            <Link to="/dashboard">Home</Link>
          </li>
          <li className="breadcrumb-item active">Locations</li>
        </ol>
      </div>

      <Row>
        <Col lg={12}>
          <Card>
            <Card.Header>
              <div style={styles.headerContainer}>
                <Card.Title className="mb-0">All Locations</Card.Title>
                <div style={styles.headerRightSection}>
                  <Link
                    to="/create-location"
                    className="btn btn-primary"
                    style={{
                      backgroundColor: "#0D9E81",
                      borderColor: "#0D9E81",
                    }}
                  >
                    <i className="bi bi-plus-lg me-1"></i>Create
                  </Link>
                  <InputGroup style={{ width: "250px" }}>
                    <InputGroup.Text>
                      <i className="bi bi-search"></i>
                    </InputGroup.Text>
                    <Form.Control type="search" placeholder="Search" />
                  </InputGroup>
                </div>
              </div>
            </Card.Header>
            <Card.Body>
              <Table responsive striped>
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Name</th>
                    <th>Type</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {locations.map((loc, index) => (
                    <tr key={index}>
                      <td>{loc.id}</td>
                      <td>{loc.name}</td>
                      <td>{loc.type}</td>
                      <td>{loc.is_active === 1 ? "Active" : "Inactive"}</td>
                      <td>
                        <div style={styles.actionButtons}>
                          <Link to={`/edit-location/${loc.id}`}>
                            <Button
                              size="sm"
                              style={{
                                backgroundColor: "#7E4BF4",
                                borderColor: "#7E4BF4",
                              }}
                            >
                              <i className="bi bi-pencil-fill"></i>
                            </Button>
                          </Link>
                          <Link to={`/concept-mapping/${loc.id}`}>
                            <Button
                              size="sm"
                              style={{
                                backgroundColor: "primary",
                                borderColor: "primary",
                              }}
                            >
                              <i className="bi bi-gear-fill"></i>
                            </Button>
                          </Link>
                          <Button variant="danger" size="sm">
                            <i className="bi bi-trash-fill"></i>
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </>
  );
};

export default AllLocations;
