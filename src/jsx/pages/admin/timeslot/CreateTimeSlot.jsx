// src/jsx/pages/admin/timeslot/CreateTimeSlot.jsx
import React, { useState, useEffect, useMemo } from "react";
import { Row, Col, Card, Form, Button } from "react-bootstrap";
import Swal from "sweetalert2";
import { useNavigate } from "react-router-dom";
import { API_URLS } from "../../../constant/Constants";
import { TOKEN } from "../../../constant/Token";

const CreateTimeSlot = () => {
  const [day, setDay] = useState("");
  const [slot, setSlot] = useState("");
  const [maxCapacity, setMaxCapacity] = useState("");
  const [locationId, setLocationId] = useState("");
  const [conceptId, setConceptId] = useState("");
  
  const [locations, setLocations] = useState([]);
  const [concepts, setConcepts] = useState([]);
  
  const [loading, setLoading] = useState(false);
  const [conceptLoading, setConceptLoading] = useState(false);

  const navigate = useNavigate();
  const authToken = useMemo(() => TOKEN || null, []);

  // Fetch locations
  useEffect(() => {
    document.title = "Create Time Slot | Prodigy Academy";
    const fetchLocations = async () => {
      try {
        const res = await fetch(API_URLS.GET_LOCATIONS, {
          headers: {
            Authorization: `Bearer ${authToken}`,
          },
        });
        const data = await res.json();
        if (data.status && data.data) {
          setLocations(data.data);
        } else {
          Swal.fire("Error", "Failed to load locations", "error");
        }
      } catch (error) {
        console.error(error);
        Swal.fire("Error", "Something went wrong while fetching locations", "error");
      }
    };
    if (authToken) fetchLocations();
  }, [authToken]);

  // Fetch concepts when location changes
  useEffect(() => {
    if (!locationId) {
      setConcepts([]);
      setConceptId("");
      return;
    }

    const fetchConcepts = async () => {
      setConceptLoading(true);
      try {
        const res = await fetch(API_URLS.GET_CONCEPTS_BY_LOCATION, {
          method: "POST",
          headers: {
            Authorization: `Bearer ${authToken}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ location_id: locationId }),
        });
        const data = await res.json();
        if (data.status && data.data) {
          setConcepts(data.data);
          if (data.data.length > 0) {
            setConceptId(data.data[0].id);
          } else {
            setConceptId("");
          }
        } else {
          Swal.fire("Error", "Failed to load concepts for this location", "error");
        }
      } catch (error) {
        console.error(error);
        Swal.fire("Error", "Something went wrong while fetching concepts", "error");
      } finally {
        setConceptLoading(false);
      }
    };

    if (authToken) fetchConcepts();
  }, [locationId, authToken]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!day || !slot || !maxCapacity || !locationId || !conceptId) {
      Swal.fire("Error", "Please fill all fields", "error");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(API_URLS.SAVE_TIMESLOT, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${authToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          location_id: parseInt(locationId),
          concept_id: parseInt(conceptId),
          day,
          slot,
          max_capacity: parseInt(maxCapacity),
        }),
      });

      const data = await res.json();

      if (res.status === 409) {
        Swal.fire("Warning", "This timeslot already exists", "warning");
      } else if (data.status) {
        Swal.fire("Success", "Timeslot created successfully", "success");
        navigate("/all-time-slot");
      } else {
        Swal.fire("Error", data.message || "Failed to create timeslot", "error");
      }
    } catch (error) {
      console.error(error);
      Swal.fire("Error", "Something went wrong", "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Row className="justify-content-center mt-4">
      <Col>
        <Card>
          <Card.Header className="d-flex justify-content-between align-items-center">
            <Card.Title>Create Time Slot</Card.Title>
          </Card.Header>
          <Card.Body>
            <Form onSubmit={handleSubmit}>
              {/* Day */}
              <Form.Group className="mb-3">
                <Form.Label>Day</Form.Label>
                <Form.Select
                  value={day}
                  onChange={(e) => setDay(e.target.value)}
                  required
                >
                  <option value="">Select Day</option>
                  <option value="Sun">Sunday</option>
                  <option value="Mon">Monday</option>
                  <option value="Tue">Tuesday</option>
                  <option value="Wed">Wednesday</option>
                  <option value="Thu">Thursday</option>
                  <option value="Fri">Friday</option>
                  <option value="Sat">Saturday</option>
                </Form.Select>
              </Form.Group>

              {/* Location */}
              <Form.Group className="mb-3">
                <Form.Label>Location</Form.Label>
                <Form.Select
                  value={locationId}
                  onChange={(e) => setLocationId(e.target.value)}
                  required
                >
                  <option value="">Select Location</option>
                  {locations.map((loc) => (
                    <option key={loc.id} value={loc.id}>
                      {loc.name}
                    </option>
                  ))}
                </Form.Select>
              </Form.Group>

              {/* Concept */}
              <Form.Group className="mb-3">
                <Form.Label>Concept</Form.Label>
                <Form.Select
                  value={conceptId}
                  onChange={(e) => setConceptId(e.target.value)}
                  required
                  disabled={!locationId || conceptLoading}
                >
                  {conceptLoading ? (
                    <option>Loading concepts...</option>
                  ) : concepts.length > 0 ? (
                    concepts.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))
                  ) : (
                    <option value="">No concepts found for this location</option>
                  )}
                </Form.Select>
              </Form.Group>

              {/* Slot */}
              <Form.Group className="mb-3">
                <Form.Label>Slot</Form.Label>
                <Form.Control
                  type="text"
                  value={slot}
                  onChange={(e) => setSlot(e.target.value)}
                  placeholder="Enter time slot (e.g., 10:00 AM - 11:00 AM)"
                  required
                />
              </Form.Group>

              {/* Max Capacity */}
              <Form.Group className="mb-3">
                <Form.Label>Max Capacity</Form.Label>
                <Form.Control
                  type="number"
                  value={maxCapacity}
                  onChange={(e) => setMaxCapacity(e.target.value)}
                  placeholder="Enter max capacity"
                  required
                />
              </Form.Group>

              {/* Buttons */}
              <div className="d-flex gap-2">
                <Button
                  variant="secondary"
                  onClick={() => navigate("/all-time-slot")}
                >
                  Back
                </Button>
                <Button
                  type="submit"
                  variant="success"
                  disabled={loading || !locationId || conceptLoading}
                >
                  {loading ? "Creating..." : "Create"}
                </Button>
              </div>
            </Form>
          </Card.Body>
        </Card>
      </Col>
    </Row>
  );
};

export default CreateTimeSlot;