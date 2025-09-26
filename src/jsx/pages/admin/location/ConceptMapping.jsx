import React, { useState, useEffect, useMemo } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import { Card, Form, Button, Spinner } from "react-bootstrap";
import Swal from "sweetalert2";
import { API_URLS } from "../../../constant/Constants";

const ConceptMapping = () => {
  // --- States and Hooks ---
  const { id } = useParams();
  const navigate = useNavigate();

  const [locationName, setLocationName] = useState("");
  const [allConcepts, setAllConcepts] = useState([]);
  const [selectedConcepts, setSelectedConcepts] = useState([]);
  const [loading, setLoading] = useState(true);

  // --- Token Logic ---
  const token = useMemo(() => {
    const tokenDetailsString = localStorage.getItem("userDetails");
    if (tokenDetailsString) {
      try {
        const tokenDetails = JSON.parse(tokenDetailsString);
        return tokenDetails ? tokenDetails.idToken : null;
      } catch (e) {
        return null;
      }
    }
    return null;
  }, []);

  useEffect(() => {
    const fetchData = async () => {
      if (!id || !token) {
        Swal.fire("Error", "Could not find Location ID or Token.", "error");
        setLoading(false);
        return;
      }

      try {
        const [locationRes, conceptsRes] = await Promise.all([
          axios.get(`${API_URLS.GET_LOCATION_DETAILS}/${id}`, {
            headers: { Authorization: `Bearer ${token}` },
          }),
          axios.get(API_URLS.GET_CONCEPTS, {
            headers: { Authorization: `Bearer ${token}` },
          }),
        ]);

        if (locationRes.data && locationRes.data.status) {
          setLocationName(locationRes.data.data.name);
          const initiallySelected = locationRes.data.data.concepts.map(
            (concept) => concept.id
          );
          setSelectedConcepts(initiallySelected);
        }

        if (conceptsRes.data && conceptsRes.data.status) {
          setAllConcepts(conceptsRes.data.data);
        }
      } catch (err) {
        Swal.fire("Error", "Failed to fetch initial data.", "error");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [id, token]);

  const handleCheckboxChange = (conceptId) => {
    setSelectedConcepts((prevSelected) => {
      if (prevSelected.includes(conceptId)) {
        return prevSelected.filter((cid) => cid !== conceptId);
      } else {
        return [...prevSelected, conceptId];
      }
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const response = await axios.post(
        `${API_URLS.MAP_CONCEPTS_TO_LOCATION}/${id}`,
        {
          concept_ids: selectedConcepts,
        },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      if (response.data && response.data.status) {
        Swal.fire(
          "Success!",
          "Concept mapping updated successfully!",
          "success"
        ).then(() => navigate("/all-location"));
      } else {
        Swal.fire(
          "Failed!",
          response.data.message || "Could not update mapping.",
          "error"
        );
      }
    } catch (err) {
      const errorMessage =
        err.response?.data?.message || "An error occurred during update.";
      Swal.fire("Error!", errorMessage, "error");
    }
  };

  if (loading) {
  }

  return (
    <div
      style={{
        padding: "20px",
        backgroundColor: "#f9f9f9",
        minHeight: "100vh",
      }}
    >
      {/* Breadcrumb Header */}
      <div className="page-titles">
        <ol className="breadcrumb">
          <li className="breadcrumb-item">
            <Link to="/dashboard">Home</Link>
          </li>
          <li className="breadcrumb-item">
            <Link to="/all-location">Locations</Link>
          </li>
          <li className="breadcrumb-item active">Concept Mappings</li>
        </ol>
      </div>

      <div className="row justify-content-center">
        <div className="col-xl-8 col-lg-10">
          <Card>
            <Card.Header
              style={{
                backgroundColor: "#fff",
                borderBottom: "1px solid #eee",
              }}
            >
              <Card.Title>Concept Mappings / {locationName}</Card.Title>
            </Card.Header>
            <Form onSubmit={handleSubmit}>
              <Card.Body>
                {loading ? (
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "center",
                      alignItems: "center",
                      minHeight: "200px",
                    }}
                  >
                    <Spinner animation="border" />
                  </div>
                ) : (
                  <Form.Group>
                    <Form.Label
                      style={{
                        fontWeight: "600",
                        marginBottom: "16px",
                        display: "block",
                      }}
                    >
                      Concepts <span className="text-danger">*</span>
                    </Form.Label>
                    <div
                      style={{ display: "flex", flexWrap: "wrap", gap: "20px" }}
                    >
                      {allConcepts.map((concept) => (
                        <Form.Check
                          key={concept.id}
                          type="checkbox"
                          id={`concept-${concept.id}`}
                          label={concept.name.toUpperCase()}
                          checked={selectedConcepts.includes(concept.id)}
                          onChange={() => handleCheckboxChange(concept.id)}
                        />
                      ))}
                    </div>
                  </Form.Group>
                )}
              </Card.Body>
              <Card.Footer
                style={{
                  textAlign: "right",
                  backgroundColor: "#fff",
                  borderTop: "1px solid #eee",
                }}
              >
                <Link
                  to="/all-location"
                  className="btn me-2"
                  style={{
                    backgroundColor: "#5a6268",
                    borderColor: "#5a6268",
                    color: "white",
                  }}
                >
                  Back
                </Link>
                <Button
                  type="submit"
                  style={{
                    backgroundColor: "#0D9E81",
                    color: "white",
                    borderColor: "#0D9E81",
                  }}
                >
                  Submit
                </Button>
              </Card.Footer>
            </Form>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default ConceptMapping;
