import React, { useState, useEffect } from "react";
import { Row, Col, Card, Form, Button } from "react-bootstrap";
import { Link, useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import Swal from "sweetalert2";

import { API_URLS } from "../../../constant/Constants";
import { TOKEN } from "../../../constant/Token";

const EditConcepts = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [conceptName, setConceptName] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchConceptDetails = async () => {
      try {
        const response = await axios.post(
          API_URLS.GET_CONCEPT_DETAILS,
          { id: id },
          { headers: { Authorization: `Bearer ${TOKEN}` } }
        );

        if (response.data.status) {
          setConceptName(response.data.data.name);
        } else {
          setError("Failed to fetch concept details.");
        }
      } catch (err) {
        setError("An error occurred while fetching data.");
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchConceptDetails();
  }, [id]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    try {
      const response = await axios.post(
        API_URLS.UPDATE_CONCEPT,
        {
          id: id,
          name: conceptName,
        },
        {
          headers: { Authorization: `Bearer ${TOKEN}` },
        }
      );

      if (response.data.status) {
        Swal.fire({
          icon: "success",
          title: "Updated!",
          text: "Concept has been updated successfully.",
          timer: 1500,
          showConfirmButton: false,
        }).then(() => {
          navigate("/all-concepts", { state: { refresh: true } });
        });
      } else {
        Swal.fire({
          icon: "error",
          title: "Error",
          text: response.data.message || "Update failed!",
        });
      }
    } catch (err) {
      Swal.fire({
        icon: "error",
        title: "Oops...",
        text: "Something went wrong!",
      });
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div>Loading concept...</div>;
  if (error) return <div>Error: {error}</div>;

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
          <li className="breadcrumb-item active">Edit Concepts</li>
        </ol>
      </div>

      <Row className="justify-content-center">
        <Col xl={8} lg={12}>
          <Card>
            <Card.Header>
              <Card.Title>Edit Concepts</Card.Title>
            </Card.Header>
            <Card.Body>
              <Form onSubmit={handleSubmit}>
                <Row>
                  <Col md={12} className="mb-3">
                    <Form.Group>
                      <Form.Label>
                        Concept Name <span className="text-danger">*</span>
                      </Form.Label>
                      <Form.Control
                        type="text"
                        value={conceptName}
                        onChange={(e) => setConceptName(e.target.value)}
                        placeholder="Concept Name"
                        required
                      />
                    </Form.Group>
                  </Col>
                </Row>
                <div className="text-end mt-4">
                  <Link to="/all-concepts" className="btn btn-secondary me-2">
                    Concepts
                  </Link>
                  <Button
                    variant="primary"
                    type="submit"
                    disabled={submitting}
                    style={{
                      backgroundColor: "#00A3FF",
                      borderColor: "#00A3FF",
                    }}
                  >
                    {submitting ? "Submitting..." : "Submit"}
                  </Button>
                </div>
              </Form>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </>
  );
};

export default EditConcepts;
