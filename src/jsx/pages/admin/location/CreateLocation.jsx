import React, { useState } from "react";
import { Row, Col, Card, Form, Button } from "react-bootstrap";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import Swal from "sweetalert2";
import { API_URLS } from "../../../constant/Constants";
import { TOKEN } from "../../../constant/Token"; 

const CreateLocation = () => {
   document.title = "Create Location | Prodigy Academy";
  const [locationName, setLocationName] = useState("");
  const [locationType, setLocationType] = useState("");
  const navigate = useNavigate();

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!locationName || !locationType) {
      Swal.fire({
        icon: "error",
        title: "Validation Error", 
        text: "Both Location Name and Location Type are required.",
      });
      return;
    }

    createLocationAPICall();
  };

  const createLocationAPICall = async () => {
    if (!TOKEN) {
      Swal.fire({
        icon: "error",
        title: "Authentication Error",
        text: "Your session has expired. Please login again.",
      });
      return;
    }

    Swal.fire({
      title: "Creating Location...",
      text: "Please wait.",
      allowOutsideClick: false,
      didOpen: () => {
        Swal.showLoading();
      },
    });

    const payload = {
      name: locationName,
      type: locationType,
    };

    try {
      const response = await axios.post(API_URLS.CREATE_LOCATION, payload, {
        headers: {
          Authorization: `Bearer ${TOKEN}`, 
        },
      });

      if (response.data && response.data.status === true) {
        Swal.fire({
          icon: "success",
          title: "Created!",
          text: "Location created successfully!",
          timer: 2000,
          showConfirmButton: false,
        }).then(() => {
          navigate("/all-location");
        });
      } else {
        Swal.fire({
          icon: "error",
          title: "Oops...",
          text: response.data.message || "An unknown error occurred.",
        });
      }
    } catch (err) {
      console.error("Failed to create location:", err);
      Swal.fire({
        icon: "error",
        title: "Error!",
        text:
          err.response?.data?.message ||
          "An error occurred while creating the location.",
      });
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
            <Link to="/all-location">Locations</Link>
          </li>
          <li className="breadcrumb-item active">Create Location</li>
        </ol>
      </div>

      <Row className="justify-content-center">
        <Col xl={8} lg={15}>
          <Card>
            <Form onSubmit={handleSubmit}>
              <Card.Header className="d-flex justify-content-between align-items-center">
                <Card.Title>Create Location</Card.Title>
              </Card.Header>
              <Card.Body>
                <Row>
                  <Col md={12} className="mb-3">
                    <Form.Group>
                      <Form.Label>
                        Location Type <span className="text-danger">*</span>
                      </Form.Label>
                      <Form.Select
                        value={locationType}
                        onChange={(e) => setLocationType(e.target.value)}
                        required
                      >
                        <option value="">Select Location Type</option>
                        <option value="Associate">Associate</option>
                        <option value="Branch">Branch</option>
                        <option value="Corporate">Corporate</option>
                      </Form.Select>
                    </Form.Group>
                  </Col>
                  <Col md={12} className="mb-3">
                    <Form.Group>
                      <Form.Label>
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
                <div className="text-end mt-4">
                  <Link
                    to="/all-location"
                    className="btn btn-secondary me-2"
                    style={{
                      backgroundColor: "#5a6268",
                      borderColor: "#5a6268",
                    }}
                  >
                    Back
                  </Link>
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
              </Card.Body>
            </Form>
          </Card>
        </Col>
      </Row>
    </>
  );
};

export default CreateLocation;