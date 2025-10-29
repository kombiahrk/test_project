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
  const [conceptId, setConceptId] = useState("");
  const [concepts, setConcepts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);

  const navigate = useNavigate();
  const authToken = useMemo(() => TOKEN || null, []);

  // Fetch concepts
  useEffect(() => {
    const fetchConcepts = async () => {
      try {
        const res = await fetch(API_URLS.GET_CONCEPTS_FOR_SLOTS, {
          headers: {
            Authorization: `Bearer ${authToken}`,
            "Content-Type": "application/json",
          },
        });
        const data = await res.json();
        if (data.status) {
          const activeConcepts = data.data.filter(
            (c) => c.is_active === 1 && c.deleted_at === null
          );
          setConcepts(activeConcepts);
          if (activeConcepts.length > 0) setConceptId(activeConcepts[0].id);
        } else {
          Swal.fire("Error", "Failed to load concepts", "error");
        }
      } catch (error) {
        console.error(error);
        Swal.fire("Error", "Something went wrong while fetching concepts", "error");
      }
    };

    if (authToken) fetchConcepts();
  }, [authToken]);

  // Fetch slot details
  useEffect(() => {
    const fetchSlot = async () => {
      setFetching(true);
      try {
        const res = await fetch(API_URLS.GET_ALL_TIMESLOTS, {
          headers: {
            Authorization: `Bearer ${authToken}`,
            "Content-Type": "application/json",
          },
        });
        const data = await res.json();
        if (data.status) {
          const slotData = data.data.find((s) => s.id === parseInt(id));
          if (slotData) {
            setDay(slotData.day);
            setSlot(slotData.slot);
            setMaxCapacity(slotData.max_capacity);
            setConceptId(slotData.concept_id);
          } else {
            Swal.fire("Error", "Time slot not found", "error");
            navigate("/all-time-slot");
          }
        } else {
          Swal.fire("Error", "Failed to fetch time slot", "error");
        }
      } catch (error) {
        console.error(error);
        Swal.fire("Error", "Something went wrong", "error");
      } finally {
        setFetching(false);
      }
    };

    if (authToken) fetchSlot();
  }, [authToken, id, navigate]);
  
  useEffect(() => {
  if (concepts.length > 0 && conceptId && isNaN(conceptId)) {
    const matchedConcept = concepts.find((c) => c.name === conceptId);
    if (matchedConcept) {
      setConceptId(matchedConcept.id);
    }
  }
}, [concepts, conceptId]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!day || !slot || !maxCapacity || !conceptId) {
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
          day,
          concept_id: conceptId,
          slot,
          max_capacity: parseInt(maxCapacity),
        }),
      });
      const data = await res.json();
      if (data.status) {
        Swal.fire("Success", "Time slot updated successfully", "success");
        navigate("/all-time-slot");
      } else {
        Swal.fire("Error", data.message || "Failed to update time slot", "error");
      }
    } catch (error) {
      console.error(error);
      Swal.fire("Error", "Something went wrong", "error");
    } finally {
      setLoading(false);
    }
  };

  if (fetching) {
    return (
      <div className="text-center my-5">
        <Spinner animation="border" variant="primary" />
      </div>
    );
  }

  return (
    <Row className="justify-content-center mt-4">
      <Col >
        <Card>
          <Card.Header className="d-flex justify-content-between align-items-center">
            <Card.Title>Edit Time Slot</Card.Title>
            <Button variant="secondary" onClick={() => navigate("/all-time-slot")}>
              Back
            </Button>
          </Card.Header>
          <Card.Body>
            <Form onSubmit={handleSubmit}>
             <Form.Group>
  <Form.Label>Day</Form.Label>
  <Form.Select
    value={day || ""} // works in both Add and Edit modes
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
                <Form.Label>Concept</Form.Label>
                <Form.Select
                  value={conceptId}
                  onChange={(e) => setConceptId(e.target.value)}
                  required
                >
                  {concepts.length > 0 ? (
                    concepts.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))
                  ) : (
                    <option disabled>No active concepts</option>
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
