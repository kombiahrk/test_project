import React, { useState } from "react"; // Removed useMemo and useRef as they are not needed for this solution
import { Row, Col, Card, Form, Button } from "react-bootstrap";
import { Link, useNavigate } from "react-router-dom";
import { TOKEN } from "../../../constant/Token";

const CreateConcept = () => {
  const [conceptName, setConceptName] = useState("");
  const navigate = useNavigate();

  // Make handleSubmit a regular function, not dependent on an event object from a native form submit
  const handleSubmit = async (e) => {
    // Prevent default only if triggered by a form's native submit event
    if (e && e.preventDefault) {
      e.preventDefault();
    }

    if (!conceptName) {
      alert("Concept name is required!");
      return;
    }

    try {
      const response = await fetch(
        "https://darkviolet-sardine-199164.hostingersite.com/api/create-concept",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${TOKEN}`,
          },
          body: JSON.stringify({ name: conceptName }),
        }
      );

      if (!response.ok) {
        const errorData = await response.json();
        console.error("Backend error:", errorData);
        alert(`Error: ${errorData.message || "Failed to create concept."}`);
      } else {
        const data = await response.json();
        console.log("Concept created successfully:", data);
        navigate("/all-concepts");
      }
    } catch (error) {
      console.error("Network error:", error);
      alert("Network error. Please try again.");
    }
  };

  const handleHeaderSubmitClick = () => {
    // Directly call the handleSubmit function
    handleSubmit();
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
        <Col xl={15} lg={20}>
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
                {/* Add onClick handler to the header button */}
                <Button
                  variant="primary"
                  size="sm"
                  style={{ backgroundColor: "#6C42A1", borderColor: "#6C42A1" }}
                  onClick={handleHeaderSubmitClick} // This will now directly call handleSubmit
                >
                  Submit
                </Button>
              </div>
            </Card.Header>
            <Card.Body>
              {/* The form's onSubmit still calls handleSubmit, which will prevent default behavior */}
              <Form onSubmit={handleSubmit}>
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
                  </Col>
                </Row>
                <div className="text-end mt-4">
                  <Link to="/all-concepts" className="btn btn-secondary me-2">
                    Concepts
                  </Link>
                  {/* This button still works as before */}
                  <Button
                    variant="primary"
                    type="submit"
                    style={{
                      backgroundColor: "#6C42A1",
                      borderColor: "#6C42A1",
                    }}
                  >
                    Submit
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

export default CreateConcept;
