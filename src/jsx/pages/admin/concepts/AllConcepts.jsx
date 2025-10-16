import React, { useState, useEffect, useCallback } from "react";
import {
  Row,
  Col,
  Card,
  Form,
  Button,
  Table,
  InputGroup,
  Spinner, 
} from "react-bootstrap";
import { Link } from "react-router-dom";
import axios from "axios";
import Swal from "sweetalert2";

import { API_URLS } from "../../../constant/Constants";
import { TOKEN } from "../../../constant/Token";

const useWindowSize = () => {
  const [windowSize, setWindowSize] = useState({ width: undefined });
  useEffect(() => {
     document.title = "Concepts | Prodigy Academy";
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

  const [concepts, setConcepts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState(""); 

  const fetchConcepts = useCallback(async () => {
    setLoading(true);
    if (!TOKEN) {
      setError("Authentication token not found. Please log in again.");
      setLoading(false);
      return;
    }

    try {
      const response = await axios.get(API_URLS.GET_ALL_CONCEPTS, {
        headers: { Authorization: `Bearer ${TOKEN}` },
      });

      if (
        response.data &&
        response.data.status &&
        Array.isArray(response.data.data)
      ) {
        setConcepts(response.data.data);
        setError(null);
      } else {
        console.warn("Unexpected API response format:", response.data);
        setConcepts([]);
        setError("Failed to fetch concepts: Unexpected data format.");
      }
    } catch (err) {
      console.error("Error fetching concepts:", err);
      setError("Error fetching data. Please try again later.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchConcepts();
  }, [fetchConcepts]);

  const handleDelete = (conceptId, conceptName) => {
    Swal.fire({
      title: "Are you sure?",
      text: `Do you really want to delete "${conceptName}"? This cannot be undone!`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#3085d6",
      confirmButtonText: "Yes, delete it!",
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          const response = await axios.post(
            API_URLS.DELETE_CONCEPT,
            { id: conceptId },
            { headers: { Authorization: `Bearer ${TOKEN}` } }
          );

          if (response.data.status) {
            Swal.fire(
              "Deleted!",
              `"${conceptName}" has been deleted.`,
              "success"
            );
            fetchConcepts();
          } else {
            Swal.fire(
              "Failed!",
              response.data.message || "Could not delete the concept.",
              "error"
            );
          }
        } catch (err) {
          Swal.fire("Error!", "An error occurred during deletion.", "error");
        }
      }
    });
  };

  // Search logic
  const filteredConcepts = concepts.filter((concept) =>
    concept.name.toLowerCase().includes(searchTerm.toLowerCase())
  );
  
  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center" style={{ height: "50vh" }}>
        <Spinner animation="border" role="status">
          <span className="visually-hidden">Loading...</span>
        </Spinner>
      </div>
    );
  }

  if (error) return <p className="text-center text-danger p-4">{error}</p>;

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
                    to="/create-concepts"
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
                    <Form.Control
                      type="search"
                      placeholder="Search by name..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)} 
                    />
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
                    {/* <th>Students</th> */}
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredConcepts.length > 0 ? ( 
                    filteredConcepts.map((concept, index) => (
                      <tr key={concept.id}>
                        <td>{index + 1}</td>
                        <td>{concept.name}</td>
                        {/* <td>{concept.students_count}</td> */}
                        <td>
                          <div style={styles.actionButtons}>
                            <Link to={`/manage-concept-levels/${concept.id}`}>
                              <Button variant="primary" size="sm">
                                <i className="bi bi-gear-fill"></i>
                              </Button>
                            </Link>
                            <Link to={`/edit-concept/${concept.id}`}>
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
                            <Button
                              variant="danger"
                              size="sm"
                              onClick={() =>
                                handleDelete(concept.id, concept.name)
                              }
                            >
                              <i className="bi bi-trash-fill"></i>
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="4" className="text-center">
                        No concepts found.
                      </td>
                    </tr>
                  )}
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