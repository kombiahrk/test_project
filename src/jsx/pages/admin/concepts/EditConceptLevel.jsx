import React, { useState, useEffect, useCallback } from "react";
import { Row, Col, Card, Form, Button, Spinner } from "react-bootstrap";
import { Link, useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import Swal from "sweetalert2";

import { API_URLS } from "../../../constant/Constants";
import { TOKEN } from "../../../constant/Token";

const EditConceptLevel = () => {
  const { levelId } = useParams();
  const navigate = useNavigate();

  const [levelName, setLevelName] = useState("");
  const [conceptId, setConceptId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  const fetchLevelDetails = useCallback(async () => {
    setLoading(true);
    try {
      const response = await axios.get(
        `${API_URLS.GET_LEVEL_DETAILS}/${levelId}`,
        {
          headers: { Authorization: `Bearer ${TOKEN}` },
        }
      );

      if (response.data.status) {
        setLevelName(response.data.data.name);
        setConceptId(response.data.data.concept_id);
      } else {
        setError("Failed to fetch level details.");
      }
    } catch (err) {
      setError("An error occurred while fetching level details.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [levelId]);

  useEffect(() => {
    fetchLevelDetails();
  }, [fetchLevelDetails]);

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
        {
          id: levelId,
          name: levelName,
          concept_id: conceptId,
        },
        { headers: { Authorization: `Bearer ${TOKEN}` } }
      );

      if (response.data.status) {
        Swal.fire("Success!", "Level updated successfully.", "success");
        navigate(`/manage-concept-levels/${conceptId}`);
      } else {
        Swal.fire(
          "Error!",
          response.data.message || "Failed to update level.",
          "error"
        );
      }
    } catch (err) {
      const errorMessage =
        err.response?.data?.message || "An error occurred while updating.";
      Swal.fire("Error!", errorMessage, "error");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div
        className="d-flex justify-content-center align-items-center"
        style={{ height: "50vh" }}
      >
        <Spinner animation="border" />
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
          <li className="breadcrumb-item active">Edit Level</li>
        </ol>
      </div>

      <Row>
        <Col lg={12}>
          <Card>
            <Card.Header>
              <Card.Title>Edit Concept Level</Card.Title>
            </Card.Header>
            <Card.Body>
              <Form onSubmit={handleSubmit}>
                <Form.Group className="mb-3">
                  <Form.Label>
                    Level Name <span className="text-danger">*</span>
                  </Form.Label>
                  <Form.Control
                    type="text"
                    placeholder="Enter new level name"
                    value={levelName}
                    onChange={(e) => setLevelName(e.target.value)}
                    required
                  />
                  <Form.Text className="text-muted">
                    You are editing level with ID: {levelId}. Please enter the
                    new name.
                  </Form.Text>
                </Form.Group>

                <Button
                  variant="primary"
                  type="submit"
                  disabled={submitting || !conceptId}
                  className="me-2"
                >
                  {submitting ? "Updating..." : "Update Level"}
                </Button>
                <Button variant="secondary" onClick={() => navigate(-1)}>
                  Cancel
                </Button>
              </Form>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </>
  );
};

export default EditConceptLevel;
