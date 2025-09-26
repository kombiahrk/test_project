import React, { useState, useEffect, useMemo } from "react";
import { Card, Form, Button } from "react-bootstrap";
import { Link, useNavigate, useParams } from "react-router-dom";
import axios from "axios";

const EditConcept = () => {
  const { id } = useParams(); // concept ID from URL
  const navigate = useNavigate();

  const [conceptName, setConceptName] = useState("");
  const [loading, setLoading] = useState(false);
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

  // 🔹 Fetch concept details
  useEffect(() => {
    const fetchConcept = async () => {
      try {
        // First try direct endpoint
        const response = await axios.get(
          `https://darkviolet-sardine-199164.hostingersite.com/api/get-concept/${id}`,
          { headers: { Authorization: `Bearer ${token}` } }
        );

        if (response.data?.data) {
          setConceptName(response.data.data.name);
        } else {
          throw new Error("No data from get-concept/:id");
        }
      } catch (err) {
        console.warn("get-concept/:id failed, falling back to get-concepts…");

        // Fallback: fetch all and filter by id
        try {
          const listRes = await axios.get(
            "https://darkviolet-sardine-199164.hostingersite.com/api/get-concepts",
            { headers: { Authorization: `Bearer ${token}` } }
          );

          const concept = listRes.data?.data?.find(
            (c) => c.id === parseInt(id)
          );
          if (concept) {
            setConceptName(concept.name);
          } else {
            setError("Concept not found.");
          }
        } catch (listErr) {
          console.error("Error fetching concepts list:", listErr);
          setError("Error fetching data.");
        }
      }
    };

    fetchConcept();
  }, [id, token]);

  // 🔹 Handle form submit
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const response = await axios.post(
        "https://darkviolet-sardine-199164.hostingersite.com/api/edit-concept",
        { id: id, name: conceptName },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (response.data.status_code === 200) {
        alert(response.data.message); // "Concept updated successfully."
        navigate("/all-concepts");
      } else {
        setError("Failed to update concept.");
      }
    } catch (err) {
      console.error("Error updating concept:", err);
      setError("Error updating data.");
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
          <li className="breadcrumb-item active">Edit Concept</li>
        </ol>
      </div>

      <Card style={{ maxWidth: "600px", margin: "auto" }}>
        <Card.Header>Edit Concept</Card.Header>
        <Card.Body>
          <Form onSubmit={handleSubmit}>
            <Form.Group className="mb-3">
              <Form.Label>
                Concept Name <span style={{ color: "red" }}>*</span>
              </Form.Label>
              <Form.Control
                type="text"
                value={conceptName}
                onChange={(e) => setConceptName(e.target.value)}
                required
              />
            </Form.Group>

            {error && <p style={{ color: "red" }}>{error}</p>}

            <div className="d-flex justify-content-between">
              <Link to="/all-concepts" className="btn btn-secondary">
                ← Concepts
              </Link>
              <Button
                type="submit"
                style={{ backgroundColor: "#0D9E81", borderColor: "#0D9E81" }}
                disabled={loading}
              >
                {loading ? "Updating..." : "Submit"}
              </Button>
            </div>
          </Form>
        </Card.Body>
      </Card>
    </>
  );
};

export default EditConcept;
