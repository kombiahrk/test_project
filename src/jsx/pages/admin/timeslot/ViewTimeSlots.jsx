// src/pages/ViewTimeSlot.jsx
import React, { useState, useEffect, useMemo } from "react";
import { Row, Col, Card, Spinner, Button } from "react-bootstrap";
import Swal from "sweetalert2";
import { useParams, useNavigate } from "react-router-dom";
import { API_URLS } from "../../../constant/Constants";
import { TOKEN } from "../../../constant/Token";

const ViewTimeSlot = () => {
  const { id } = useParams(); // slot ID from route
  const navigate = useNavigate();
  const [slotData, setSlotData] = useState(null);
  const [loading, setLoading] = useState(true);

  // Token from constants or localStorage
  const token = useMemo(() => TOKEN, []);

  useEffect(() => {
    const fetchSlot = async () => {
      setLoading(true);
      try {
        const response = await fetch(API_URLS.SHOW_TIMESLOT, {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ id: parseInt(id) }),
        });

        const data = await response.json();
        if (data.status) {
          setSlotData(data.data);
        } else {
          Swal.fire("Error", data.message || "Failed to fetch time slot", "error");
          navigate("/all-time-slot");
        }
      } catch (error) {
        console.error(error);
        Swal.fire("Error", "Something went wrong", "error");
        navigate("/all-time-slot");
      } finally {
        setLoading(false);
      }
    };

    fetchSlot();
  }, [id, token, navigate]);

  if (loading) {
    return (
      <div className="text-center my-5">
        <Spinner animation="border" variant="primary" />
      </div>
    );
  }

  if (!slotData) {
    return null;
  }

  return (
    <Row className="justify-content-center mt-4">
      <Col >
        <Card>
          <Card.Header className="d-flex justify-content-between align-items-center">
            <Card.Title>View Time Slot</Card.Title>
            <Button variant="secondary" onClick={() => navigate("/all-time-slot")}>
              Back
            </Button>
          </Card.Header>
          <Card.Body>
            <p><strong>ID:</strong> {slotData.id}</p>
            <p><strong>Location:</strong> {slotData.location_name}</p>
            <p><strong>Concept:</strong> {slotData.concept_name}</p>
            <p><strong>Day:</strong> {slotData.day}</p>
            <p><strong>Slot:</strong> {slotData.slot}</p>
            <p><strong>Max Capacity:</strong> {slotData.max_capacity}</p>
          </Card.Body>
        </Card>
      </Col>
    </Row>
  );
};

export default ViewTimeSlot;
