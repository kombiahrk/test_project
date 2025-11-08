import React, { useState, useEffect, useCallback } from "react";
import { Row, Col, Card, Form, Button, Table, Spinner } from "react-bootstrap";
import { Link, useParams } from "react-router-dom";
import axios from "axios";
import Swal from "sweetalert2";

import { API_URLS } from "../../../constant/Constants";
import { TOKEN } from "../../../constant/Token";

const ManageConceptLevels = () => {
  const { conceptId } = useParams();

  const [conceptInfo, setConceptInfo] = useState(null);
  const [levels, setLevels] = useState([]);
  const [levelName, setLevelName] = useState("");

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const response = await axios.get(
        `${API_URLS.GET_CONCEPT_LEVELS}/${conceptId}/levels`,
        {
          headers: { Authorization: `Bearer ${TOKEN}` },
        }
      );
      if (response.data.status) {
        setConceptInfo(response.data.data.concept);
        setLevels(response.data.data.levels);
        setError(null);
      } else {
        setError("Failed to fetch data.");
      }
    } catch (err) {
      setError("An error occurred while fetching data.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [conceptId]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!levelName.trim()) {
      Swal.fire("Error!", "Level name cannot be empty.", "error");
      return;
    }
    setSubmitting(true);
    try {
      const response = await axios.post(
        API_URLS.SAVE_CONCEPT_LEVEL,
        { concept_id: conceptId, name: levelName },
        { headers: { Authorization: `Bearer ${TOKEN}` } }
      );

      if (response.data.status) {
        Swal.fire("Success!", "Level created successfully.", "success");
        setLevelName("");
        fetchData();
      } else {
        Swal.fire(
          "Error!",
          response.data.message || "Failed to create level.",
          "error"
        );
      }
    } catch (err) {
      Swal.fire("Error!", "An error occurred.", "error");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = (levelId, levelName) => {
    Swal.fire({
      title: "Are you sure?",
      text: `Do you want to delete "${levelName}"?`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#3085d6",
      confirmButtonText: "Yes, delete it!",
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          const response = await axios.post(
            API_URLS.DELETE_CONCEPT_LEVEL,
            { id: levelId },
            { headers: { Authorization: `Bearer ${TOKEN}` } }
          );
          if (response.data.status) {
            Swal.fire("Deleted!", "The level has been deleted.", "success");
            fetchData(); 
          } else {
            Swal.fire(
              "Error!",
              response.data.message || "Could not delete the level.",
              "error"
            );
          }
        } catch (error) {
          Swal.fire("Error!", "An error occurred while deleting.", "error");
        }
      }
    });
  };

  if (loading) {
    return (
      <div
        className="d-flex justify-content-center align-items-center"
        style={{ height: "50vh" }}
      >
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
          <li className="breadcrumb-item">
            <Link to="/all-concepts">Concepts</Link>
          </li>
          <li className="breadcrumb-item active">Manage Levels</li>
        </ol>
      </div>

      <h4 className="mb-3">
        Manage Concept Levels /{" "}
        <span className="text-primary">{conceptInfo?.name}</span>
      </h4>

      <Row>
        <Col lg={12}>
          <Card>
            <Card.Header>
              <Card.Title>Manage Concept Levels</Card.Title>
              <Link to="/all-concepts" className="btn btn-secondary btn-sm">
                Concepts
              </Link>
            </Card.Header>
            <Card.Body>
              <Form onSubmit={handleSubmit} className="mb-4">
                <Row className="align-items-end">
                  <Col md={10}>
                    <Form.Group>
                      <Form.Label>
                        Level Name <span className="text-danger">*</span>
                      </Form.Label>
                      <Form.Control
                        type="text"
                        placeholder="Enter new level name"
                        value={levelName}
                        onChange={(e) => setLevelName(e.target.value)}
                      />
                    </Form.Group>
                  </Col>
                  <Col md={2}>
                    <Button
                      variant="primary"
                      type="submit"
                      className="w-100"
                      disabled={submitting}
                    >
                      {submitting ? "Adding..." : "Submit"}
                    </Button>
                  </Col>
                </Row>
              </Form>

              <Table responsive striped>
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Name</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {levels.length > 0 ? (
                    levels.map((level, index) => (
                      <tr key={level.id}>
                        <td>{index + 1}</td>
                        <td>{level.name}</td>
                        <td>
                          <Link to={`/edit-concept-level/${level.id}`}>
                            <Button
                              variant="info"
                              size="sm"
                              className="me-2"
                              title="Edit"
                            >
                              <i className="bi bi-pencil-fill"></i>
                            </Button>
                          </Link>
                          {/* <Button
                            variant="danger"
                            size="sm"
                            title="Delete"
                            onClick={() => handleDelete(level.id, level.name)}
                          >
                            <i className="bi bi-trash-fill"></i>
                          </Button> */}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="3" className="text-center">
                        No levels found for this concept.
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

export default ManageConceptLevels;
