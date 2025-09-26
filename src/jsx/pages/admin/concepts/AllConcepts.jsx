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
import axios from "axios"; // Don't forget to import axios for API calls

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

const AllConcepts = () => {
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

  // State for concepts
  const [concepts, setConcepts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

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

  // Fetch concepts data from backend
  useEffect(() => {
    const fetchConcepts = async () => {
      try {
        const response = await axios.get(
          "https://darkviolet-sardine-199164.hostingersite.com/api/get-concepts",
          {
            headers: {
              Authorization: `Bearer ${token}`, // Use token for authentication
            },
          }
        );

        if (response.data.status) {
          setConcepts(response.data.data); // Update state with fetched data
        } else {
          setError("Failed to fetch concepts data.");
        }
      } catch (err) {
        console.error("Error fetching concepts:", err);
        setError("Error fetching data.");
      } finally {
        setLoading(false); // Set loading to false once the data is fetched
      }
    };

    fetchConcepts();
  }, []); // Run this only once when the component mounts

  if (loading) return <p>Loading...</p>;
  if (error) return <p style={{ color: "red" }}>{error}</p>;

  return (
    <>
      <div className="page-titles">
        <ol className="breadcrumb">
          <li className="breadcrumb-item">
            <Link to="/dashboard">Home</Link>
          </li>
          <li className="breadcrumb-item active">Concepts</li>
        </ol>
      </div>

      <Row>
        <Col lg={12}>
          <Card>
            <Card.Header>
              <div style={styles.headerContainer}>
                <Card.Title className="mb-0">All Concepts</Card.Title>
                <div style={styles.headerRightSection}>
                  <Link
                    to="/create-concept"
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
                    <th>Students</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {concepts.map((concept, index) => (
                    <tr key={concept.id}>
                      <td>{concept.id}</td>
                      <td>{concept.name}</td>
                      <td>{concept.students}</td>
                      <td>
                        <div style={styles.actionButtons}>
                          <Button variant="primary" size="sm">
                            <i className="bi bi-gear-fill"></i>
                          </Button>
                          <Button
                            size="sm"
                            style={{
                              backgroundColor: "#7E4BF4",
                              borderColor: "#7E4BF4",
                            }}
                          >
                            <i className="bi bi-pencil-fill"></i>
                          </Button>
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

export default AllConcepts;
