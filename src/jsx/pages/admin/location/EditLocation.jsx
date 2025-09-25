import React, { useState, useEffect, useMemo } from "react";
import { Row, Col, Card, Form, Button, Spinner } from "react-bootstrap";
import { Link, useNavigate, useParams } from "react-router-dom";
import axios from "axios";
import Swal from "sweetalert2";
import { API_URLS } from "../../../constant/Constants";

const EditLocation = () => {
  // --- States and Hooks ---
  const { id } = useParams();
  const navigate = useNavigate();

  const [locationName, setLocationName] = useState("");
  const [locationType, setLocationType] = useState("");
  const [loading, setLoading] = useState(true);
  const [initialLocationName, setInitialLocationName] = useState("");

  // --- Token ---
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

  // --- Data va fetch panra logic ---
  useEffect(() => {
    const fetchLocationDetails = async () => {
      if (!id || !token) {
        setLoading(false);
        Swal.fire("Error!", "Location ID or Token not found.", "error");
        return;
      }
      try {
        const response = await axios.get(
          `${API_URLS.GET_LOCATION_DETAILS}/${id}`,
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );

        if (response.data && response.data.status) {
          const { name, type } = response.data.data;
          setLocationName(name);
          setLocationType(type);
          setInitialLocationName(name);
        } else {
          Swal.fire(
            "Error!",
            response.data.message || "Could not fetch location details.",
            "error"
          );
        }
      } catch (err) {
        Swal.fire("Error!", "An error occurred while fetching data.", "error");
      } finally {
        setLoading(false);
      }
    };

    fetchLocationDetails();
  }, [id, token]);

  // --- Form Submit Panra Logic ---
  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!locationName || !locationType) {
      Swal.fire("Validation Error", "Please fill in all fields.", "warning");
      return;
    }

    const payload = {
      name: locationName,
      type: locationType,
    };

    try {
      const response = await axios.post(
        `${API_URLS.UPDATE_LOCATION}/${id}`,
        payload,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      if (response.data && response.data.status) {
        Swal.fire(
          "Updated!",
          "Location has been updated successfully.",
          "success"
        ).then(() => {
          navigate("/all-location");
        });
      } else {
        Swal.fire(
          "Failed!",
          response.data.message || "Could not update location.",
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
    <>
      {/* Breadcrumb Header */}
      <div className="page-titles">
        <ol className="breadcrumb">
          <li className="breadcrumb-item">
            <Link to="/dashboard">Home</Link>
          </li>
          <li className="breadcrumb-item">
            <Link to="/all-location">Locations</Link>
          </li>
          <li className="breadcrumb-item active">Edit Location</li>
        </ol>
      </div>

      <Row className="justify-content-center">
        <Col xl={8} lg={10}>
          <Card>
            <Card.Header
              style={{
                backgroundColor: "#fff",
                borderBottom: "1px solid #eee",
              }}
            >
              <Card.Title>Edit Location</Card.Title>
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
                  <Row>
                    <Col md={12} className="mb-4">
                      <Form.Group>
                        <Form.Label
                          style={{ fontWeight: "600", marginBottom: "8px" }}
                        >
                          Location Type <span className="text-danger">*</span>
                        </Form.Label>
                        <Form.Select
                          value={locationType}
                          onChange={(e) => setLocationType(e.target.value)}
                          required
                        >
                          <option value="Associate">Associate</option>
                          <option value="Branch">Branch</option>
                          <option value="Corporate">Corporate</option>
                        </Form.Select>
                      </Form.Group>
                    </Col>

                    <Col md={12} className="mb-3">
                      <Form.Group>
                        <Form.Label
                          style={{ fontWeight: "600", marginBottom: "8px" }}
                        >
                          Location Name <span className="text-danger">*</span>
                        </Form.Label>
                        <Form.Control
                          type="text"
                          placeholder="Location Name"
                          value={locationName}
                          onChange={(e) => setLocationName(e.target.value)}
                          required
                        />
                      </Form.Group>
                    </Col>
                  </Row>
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
                  variant="primary"
                  type="submit"
                  style={{
                    backgroundColor: "#0D9E81",
                    borderColor: "#0D9E81",
                  }}
                >
                  Submit
                </Button>
              </Card.Footer>
            </Form>
          </Card>
        </Col>
      </Row>
    </>
  );
};

export default EditLocation;
