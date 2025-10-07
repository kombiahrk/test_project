import React, { useEffect, useState, useMemo } from "react";
import { Row, Col, Card, Button, Badge, Spinner } from "react-bootstrap";
import { Link, useParams } from "react-router-dom";
import axios from "axios";

const ViewUser = () => {
  const { id } = useParams();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const token = useMemo(() => {
    const tokenDetailsString = localStorage.getItem("userDetails");
    if (tokenDetailsString) {
      try {
        const tokenDetails = JSON.parse(tokenDetailsString);
        return tokenDetails ? tokenDetails.idToken : null;
      } catch (e) {
        console.error("Error parsing userDetails", e);
      }
    }
    return null;
  }, []);

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const res = await axios.post(
          "https://darkviolet-sardine-199164.hostingersite.com/api/view-user",
          { id },
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        if (res.data?.status_code === 200) {
          const u = res.data.data.user;

          setUser({
            image: u.photo_name
              ? `https://darkviolet-sardine-199164.hostingersite.com/uploads/${u.photo_name}`
              : "https://via.placeholder.com/300x200.png?text=Student+Image",
            fullName: u.name,
            userId: u.user_id,
            rollNumber: u.roll_no,
            dateOfJoining: u.doj,
            location: u.location,
            calibre: u.level,
            parentName: u.parent,
            email: u.email,
            dob: u.dob,
            sex: u.sex,
            contact: u.contact_1,
            whatsapp: u.contact_2,
            slot1: u.slot_1_day
              ? `${u.slot_1_day} (${u.slot_1_from} - ${u.slot_1_to})`
              : "-",
            slot2: u.slot_2_day
              ? `${u.slot_2_day} (${u.slot_2_from} - ${u.slot_2_to})`
              : "-",
            address: u.address,
            tests: res.data.data.assigned_tests || [],
            concepts: (u.concept_slots || []).map((c) => ({
              title: c.concept_name,
              staff: c.staff_name,
              level: c.level_name,
            })),
          });
        }
      } catch (error) {
        console.error("Error fetching user:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchUser();
  }, [id]);

  // Reusable Action Buttons
  const ActionButtons = () => (
    <div className="d-flex justify-content-end mt-3">
      <Link to="/all-user">
        <Button variant="secondary" size="sm" className="me-2">
          Users
        </Button>
      </Link>
      <Button variant="primary" size="sm" className="me-2">
        Edit
      </Button>
      <Button variant="warning" size="sm" className="me-2">
        Disable
      </Button>
      <Button variant="danger" size="sm">
        Delete
      </Button>
    </div>
  );

  if (loading) {
    return (
      <div
        className="d-flex justify-content-center align-items-center"
        style={{ minHeight: "60vh" }}
      >
        <Spinner animation="border" />
      </div>
    );
  }

  if (!user) {
    return <div className="alert alert-danger">User not found!</div>;
  }

  return (
    <>
      {/* Breadcrumb */}
      <div className="page-titles">
        <ol className="breadcrumb">
          <li className="breadcrumb-item">
            <Link to="/dashboard">Home</Link>
          </li>
          <li className="breadcrumb-item active">
            <Link to="/all-user">Users</Link>
          </li>
          <li className="breadcrumb-item active">Student Details</li>
        </ol>
      </div>

      <Card className="p-3 shadow-sm border-0">
        {/* Header */}
        <div className="d-flex justify-content-between align-items-center mb-3">
          <h5 className="mb-0" style={{ fontSize: "20px" }}>
            Student Details
          </h5>
          <ActionButtons />
        </div>
        <div>
          {/* Image */}
          <Col md={3} className="mb-3">
            <Card className="p-2 shadow-sm text-center">
              <img
                src={user.image}
                alt="student"
                className="img-fluid rounded"
                style={{ width: "100%", height: "auto" }}
              />
            </Card>
          </Col>
        </div>

        <Row>
          {/* Details */}
          <Col md={9}>
            {/* First Row */}
            <Row>
              <Col md={3}>
                <strong style={{ fontSize: "20px" }}>Full Name</strong>
                <div className="text-muted" style={{ fontSize: "15px" }}>
                  {user.fullName}
                </div>
              </Col>
              <Col md={3}>
                <strong style={{ fontSize: "20px" }}>User ID</strong>
                <div className="text-muted" style={{ fontSize: "15px" }}>
                  {user.userId}
                </div>
              </Col>
              <Col md={3}>
                <strong style={{ fontSize: "20px" }}>Roll Number</strong>
                <div className="text-muted" style={{ fontSize: "15px" }}>
                  {user.rollNumber}
                </div>
              </Col>
              <Col md={3}>
                <strong style={{ fontSize: "20px" }}>Date of Joining</strong>
                <div className="text-muted" style={{ fontSize: "15px" }}>
                  {user.dateOfJoining}
                </div>
              </Col>
            </Row>

            {/* Second Row */}
            <Row className="mt-3">
              <Col md={3}>
                <strong style={{ fontSize: "20px" }}>Location</strong>
                <div className="text-muted" style={{ fontSize: "15px" }}>
                  {user.location}
                </div>
              </Col>
              <Col md={3}>
                <strong style={{ fontSize: "20px" }}>Calibre</strong>
                <div>
                  <Badge bg="info" style={{ fontSize: "15px" }}>
                    {user.calibre}{" "}
                  </Badge>
                </div>
              </Col>
              <Col md={3}>
                <strong style={{ fontSize: "20px" }}>Parent's Name</strong>
                <div className="text-muted" style={{ fontSize: "15px" }}>
                  {user.parentName}
                </div>
              </Col>
              <Col md={3}>
                <strong style={{ fontSize: "20px" }}>Email</strong>
                <div className="text-muted" style={{ fontSize: "15px" }}>
                  {user.email}
                </div>
              </Col>
            </Row>

            {/* Third Row */}
            <Row className="mt-3">
              <Col md={3}>
                <strong style={{ fontSize: "20px" }}>Date of Birth</strong>
                <div className="text-muted" style={{ fontSize: "15px" }}>
                  {user.dob}
                </div>
              </Col>
              <Col md={3}>
                <strong style={{ fontSize: "20px" }}>Sex</strong>
                <div className="text-muted" style={{ fontSize: "15px" }}>
                  {user.sex}
                </div>
              </Col>
              <Col md={3}>
                <strong style={{ fontSize: "20px" }}>Contact</strong>
                <div className="text-muted" style={{ fontSize: "15px" }}>
                  {user.contact}
                </div>
              </Col>
              <Col md={3}>
                <strong style={{ fontSize: "20px" }}>Whatsapp</strong>
                <div className="text-muted" style={{ fontSize: "15px" }}>
                  {user.whatsapp}
                </div>
              </Col>
            </Row>

            {/* Fourth Row */}
            <Row className="mt-3">
              <Col md={3}>
                <strong style={{ fontSize: "20px" }}>Slot 1</strong>
                <div className="text-muted" style={{ fontSize: "15px" }}>
                  {user.slot1}
                </div>
              </Col>
              <Col md={3}>
                <strong style={{ fontSize: "20px" }}>Slot 2</strong>
                <div className="text-muted" style={{ fontSize: "15px" }}>
                  {user.slot2}
                </div>
              </Col>
              <Col md={6}>
                <strong style={{ fontSize: "20px" }}>Address</strong>
                <div className="text-muted" style={{ fontSize: "15px" }}>
                  {user.address}
                </div>
              </Col>
            </Row>
          </Col>
        </Row>

        {/* Assigned Tests */}
        <div className="mt-4">
          <h6 style={{ fontSize: "20px" }}>Assigned Tests</h6>
          <div className="d-flex flex-wrap" style={{ fontSize: "15px" }}>
            {user.tests.map((test, idx) => (
              <Badge key={idx} bg="primary" className="me-2 mb-2">
                {test}
              </Badge>
            ))}
          </div>
        </div>

        {/* Assigned Concepts */}
        <div className="mt-4">
          <h6 style={{ fontSize: "20px" }}>Assigned Concepts</h6>
          <Row>
            {user.concepts.map((concept, idx) => (
              <Col md={4} sm={6} xs={12} key={idx} className="mb-3">
                <Card className="">
                  <h6 className="mb-3" style={{ fontSize: "20px" }}>
                    {concept.title}
                  </h6>
                  <div>
                    <strong style={{ fontSize: "20px" }}>Staff</strong>
                    <div className="text-success" style={{ fontSize: "15px" }}>
                      {concept.staff}
                    </div>
                  </div>
                  <div className="mt-2">
                    <strong style={{ fontSize: "20px" }}>Level</strong>
                    <div className="text-primary" style={{ fontSize: "15px" }}>
                      {concept.level}
                    </div>
                  </div>
                </Card>
              </Col>
            ))}
          </Row>
        </div>

        {/* Bottom Buttons */}
        <ActionButtons />
      </Card>
    </>
  );
};

export default ViewUser;
