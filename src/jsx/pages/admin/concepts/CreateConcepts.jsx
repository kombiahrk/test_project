import React, { useState } from "react";
import { Row, Col, Card, Form, Button } from "react-bootstrap";
import { Link, useNavigate } from "react-router-dom";
import Swal from "sweetalert2"; 
import { API_URLS } from "../../../constant/Constants";
import { TOKEN } from "../../../constant/Token";

const CreateConcept = () => {
   document.title = "Create Concept | Prodigy Academy";
  const [conceptName, setConceptName] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!conceptName.trim()) {
      setError("Concept name cannot be empty.");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await fetch(API_URLS.CREATE_CONCEPT, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${TOKEN}`,
        },
        body: JSON.stringify({
          name: conceptName,
        }),
      });

      const data = await response.json();

      if (data.status === true) {
        Swal.fire({
          icon: "success",
          title: "Created!",
          text: "Concept has been created successfully.",
          showConfirmButton: false,
          timer: 1500,
        }).then(() => {
          navigate("/all-concepts", { state: { refresh: true } });
        });
      } else {
        const errorMessage =
          data.errors && data.errors.name
            ? data.errors.name[0]
            : data.message || "Failed to create concept.";

        setError(errorMessage); 

        Swal.fire({
          icon: "error",
          title: "Oops...",
          text: errorMessage,
        });
      }
    } catch (err) {
      Swal.fire({
        icon: "error",
        title: "Network Error",
        text: "An error occurred. Please try again later.",
      });
      console.error("API call failed:", err);
    } finally {
      setLoading(false);
    }
  };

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
          <li className="breadcrumb-item active">Create Concepts</li>
        </ol>
      </div>

      <Row className="justify-content-center">
        <Col xl={8} lg={20}>
          <Form onSubmit={handleSubmit}>
            <Card>
              <Card.Header className="d-flex justify-content-between align-items-center">
                <Card.Title>Create Concepts</Card.Title>
                <div>
                  <Link
                    to="/all-concepts"
                    className="btn btn-secondary btn-sm me-2"
                  >
                    Concepts
                  </Link>
                  <Button
                    variant="primary"
                    type="submit"
                    size="sm"
                    style={{
                      backgroundColor: "#6C42A1",
                      borderColor: "#6C42A1",
                    }}
                    disabled={loading}
                  >
                    {loading ? "Submitting..." : "Submit"}
                  </Button>
                </div>
              </Card.Header>
              <Card.Body>
                <Row>
                  <Col md={12} className="mb-3">
                    <Form.Group>
                      <Form.Label>
                        Concept Name <span className="text-danger">*</span>
                      </Form.Label>
                      <Form.Control
                        type="text"
                        placeholder="Concept Name"
                        value={conceptName}
                        onChange={(e) => setConceptName(e.target.value)}
                        required
                      />
                    </Form.Group>
                    {error && <div className="text-danger mt-2">{error}</div>}
                  </Col>
                </Row>
                <div className="text-end mt-4">
                  <Link to="/all-concepts" className="btn btn-secondary me-2">
                    Concepts
                  </Link>
                  <Button
                    variant="primary"
                    type="submit"
                    style={{
                      backgroundColor: "#6C42A1",
                      borderColor: "#6C42A1",
                    }}
                    disabled={loading}
                  >
                    {loading ? "Submitting..." : "Submit"}
                  </Button>
                </div>
              </Card.Body>
            </Card>
          </Form>
        </Col>
      </Row>
    </>
  );
};

export default CreateConcept;
