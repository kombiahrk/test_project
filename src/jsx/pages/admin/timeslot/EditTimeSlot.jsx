// src/jsx/pages/admin/timeslot/EditTimeSlot.jsx
import React, { useState, useEffect, useMemo } from "react";
import { Row, Col, Card, Form, Button, Spinner } from "react-bootstrap";
import Swal from "sweetalert2";
import { useNavigate, useParams } from "react-router-dom";
import { API_URLS } from "../../../constant/Constants";
import { TOKEN } from "../../../constant/Token";

const EditTimeSlot = () => {
  const { id } = useParams();
  const [day, setDay] = useState("");
  const [slot, setSlot] = useState("");
  const [maxCapacity, setMaxCapacity] = useState("");
  const [locationId, setLocationId] = useState("");
  const [conceptId, setConceptId] = useState("");

  const [locations, setLocations] = useState([]);
  const [concepts, setConcepts] = useState([]);
  
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [conceptLoading, setConceptLoading] = useState(false);
  
  const [initialConceptId, setInitialConceptId] = useState(null);

  const navigate = useNavigate();
  const authToken = useMemo(() => TOKEN || null, []);

  // 1. Fetch all locations on mount
  useEffect(() => {
    document.title = "Edit Time Slot | Prodigy Academy";
    const fetchLocations = async () => {
      try {
        const res = await fetch(API_URLS.GET_LOCATIONS, {
          headers: { Authorization: `Bearer ${authToken}` },
        });
        const data = await res.json();
        if (data.status && data.data) {
          setLocations(data.data);
        } else {
          Swal.fire("Error", "Failed to load locations", "error");
        }
      } catch (error) {
        Swal.fire("Error", "Error fetching locations", "error");
      }
    };
    if (authToken) fetchLocations();
  }, [authToken]);

  // 2. Fetch the specific timeslot data to edit
  useEffect(() => {
    const fetchSlot = async () => {
      setFetching(true);
      try {
        const res = await fetch(API_URLS.SHOW_TIMESLOT, {
            method: "POST",
            headers: {
                Authorization: `Bearer ${authToken}`,
                "Content-Type": "application/json",
            },
            body: JSON.stringify({ id: parseInt(id) }),
        });
        const data = await res.json();
        if (data.status && data.data) {
          const slotData = data.data;
          setDay(slotData.day);
          setSlot(slotData.slot);
          setMaxCapacity(slotData.max_capacity);
          setLocationId(slotData.location_id); // This will trigger the concept fetch
          setInitialConceptId(slotData.concept_id); // Store the initial concept ID
        } else {
          Swal.fire("Error", data.message || "Time slot not found", "error");
          navigate("/all-time-slot");
        }
      } catch (error) {
        Swal.fire("Error", "Something went wrong", "error");
      } finally {
        setFetching(false);
      }
    };
    if (authToken) fetchSlot();
  }, [authToken, id, navigate]);

  // 3. Fetch concepts when locationId is set
  useEffect(() => {
    if (!locationId) return;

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
        } else {
          setConcepts([]);
          Swal.fire("Warning", "No concepts found for this location", "warning");
        }
      } catch (error) {
        Swal.fire("Error", "Error fetching concepts", "error");
      } finally {
        setConceptLoading(false);
      }
    };

    if (authToken) fetchConcepts();
  }, [locationId, authToken]);

  // 4. Set the conceptId once concepts are loaded
  useEffect(() => {
    if (concepts.length > 0 && initialConceptId) {
      const conceptExists = concepts.some(c => c.id === initialConceptId);
      if (conceptExists) {
        setConceptId(initialConceptId);
      }
    }
  }, [concepts, initialConceptId]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!day || !slot || !maxCapacity || !locationId || !conceptId) {
      Swal.fire("Error", "Please fill all fields", "error");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(API_URLS.UPDATE_TIMESLOT, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${authToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          id: parseInt(id),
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
        Swal.fire("Success", "Timeslot updated successfully", "success");
        navigate("/all-time-slot");
      } else {
        Swal.fire("Error", data.message || "Failed to update timeslot", "error");
      }
    } catch (error) {
      Swal.fire("Error", "Something went wrong", "error");
    } finally {
      setLoading(false);
    }
  };

  if (fetching) {
    return (
      <div className="text-center my-5">
        <Spinner animation="border" variant="primary" />
        <p>Loading timeslot data...</p>
      </div>
    );
  }

  return (
    <Row className="justify-content-center mt-4">
      <Col>
        <Card>
          <Card.Header className="d-flex justify-content-between align-items-center">
            <Card.Title>Edit Time Slot</Card.Title>
            <Button variant="secondary" onClick={() => navigate("/all-time-slot")}>
              Back
            </Button>
          </Card.Header>
          <Card.Body>
            <Form onSubmit={handleSubmit}>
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
                    <option value="">Select a location to see concepts</option>
                  )}
                </Form.Select>
              </Form.Group>

              <Form.Group className="mb-3">
                <Form.Label>Slot</Form.Label>
                <Form.Control
                  type="text"
                  value={slot}
                  onChange={(e) => setSlot(e.target.value)}
                  placeholder="Enter time slot"
                  required
                />
              </Form.Group>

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

              <div className="d-flex gap-2">
                <Button variant="secondary" onClick={() => navigate("/all-time-slot")}>
                  Back
                </Button>
                <Button type="submit" variant="primary" disabled={loading}>
                  {loading ? "Updating..." : "Update"}
                </Button>
              </div>
            </Form>
          </Card.Body>
        </Card>
      </Col>
    </Row>
  );
};

export default EditTimeSlot;