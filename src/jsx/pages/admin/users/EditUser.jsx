// src/pages/users/EditUser.jsx
import React, { useEffect, useState } from "react";
import {
  Row,
  Col,
  Card,
  Form,
  Button,
  InputGroup,
} from "react-bootstrap";
import { Link, useParams } from "react-router-dom";
import axios from "axios";

const EditUser = () => {
  const { id } = useParams();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const res = await axios.post(
          "https://darkviolet-sardine-199164.hostingersite.com/api/view-user",
          { id }
        );

        if (res.data?.status_code === 200) {
          setUser(res.data.data.user);
        }
      } catch (error) {
        console.error("Error:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchUser();
  }, [id]);

  if (loading) return <div>Loading...</div>;
  if (!user) return <div>User not found</div>;

  return (
    <>
      {/* Breadcrumb */}
      <div className="page-titles">
        <ol className="breadcrumb">
          <li className="breadcrumb-item">
            <Link to="/dashboard">Home</Link>
          </li>
          <li className="breadcrumb-item">
            <Link to="/all-user">Users</Link>
          </li>
          <li className="breadcrumb-item active">Edit Student</li>
        </ol>
      </div>

      <Card className="p-4 shadow-sm border-0">
  {/* Header row with title and buttons */}
  <div className="d-flex justify-content-between align-items-center mb-3">
    <h5 className="mb-0">Edit Student</h5>
    <div>
      <Link to="/all-user">
        <Button variant="secondary" className="me-2">
          Users
        </Button>
      </Link>
      <Button variant="success" type="submit">
        Submit
      </Button>
    </div>
  </div>

  

        <Form>
            
          <Row className="mb-3">
            <Col md={6}>
  <Form.Group className="d-flex align-items-center">
    <Form.Label className="me-2 mb-0" style={{ whiteSpace: "nowrap" }}>
      Full Name *
    </Form.Label>
    <Form.Control defaultValue={user.name} />
  </Form.Group>
</Col>

            <Col md={6}>
  <Form.Group className="d-flex align-items-center">
    <Form.Label className="me-2 mb-0" style={{ whiteSpace: "nowrap", minWidth: "120px" }}>
      Roll Number *
    </Form.Label>
    <Form.Control defaultValue={user.roll_no} />
  </Form.Group>
</Col>

          </Row>

          <Row className="mb-3">
  <Col md={6}>
    <Form.Group className="d-flex align-items-center">
      <Form.Label className="me-2 mb-0" style={{ whiteSpace: "nowrap", minWidth: "120px" }}>
        User ID *
      </Form.Label>
      <Form.Control defaultValue={user.user_id} disabled />
    </Form.Group>
  </Col>

  
</Row>


          <Row className="mb-3">
            <Col md={6}>
    <Form.Group className="d-flex align-items-center">
      <Form.Label className="me-2 mb-0" style={{ whiteSpace: "nowrap", minWidth: "120px" }}>
        Email Address *
      </Form.Label>
      <Form.Control defaultValue={user.email} />
    </Form.Group>
  </Col>
  <Col md={6}>
    <Form.Group className="d-flex align-items-center">
      <Form.Label
        className="me-2 mb-0"
        style={{ whiteSpace: "nowrap", minWidth: "140px" }}
      >
        Date of Joining *
      </Form.Label>
      <Form.Control type="date" defaultValue={user.doj} />
    </Form.Group>
  </Col>
  
  
</Row>


          <Row className="mb-3">
            <Col md={6}>
    <Form.Group className="d-flex align-items-center">
      <Form.Label
        className="me-2 mb-0"
        style={{ whiteSpace: "nowrap", minWidth: "140px" }}
      >
        Location *
      </Form.Label>
      <Form.Select defaultValue={user.location}>
        <option>Madambakkam</option>
        <option>Chennai</option>
      </Form.Select>
    </Form.Group>
  </Col>

  
</Row>
<Row style={{marginBottom: "20px"}}>
    <Col md={6} >
    <Form.Group className="d-flex align-items-center">
      <Form.Label
        className="me-2 mb-0"
        style={{ whiteSpace: "nowrap", minWidth: "120px" }}
      >
        User Type *
      </Form.Label>
      <Form.Select defaultValue={user.type}>
        <option>Student</option>
        <option>Staff</option>
      </Form.Select>
    </Form.Group>
  </Col>
</Row>


          <Row className="mb-3">
  <Col md={3}>
    <Button variant="primary" className="w-100">
      Speed Tests
    </Button>
  </Col>
  <Col md={3}>
    <Button variant="primary" className="w-100">
      Assessments Tests
    </Button>
  </Col>
  <Col md={3}>
    <Button variant="primary" className="w-100">
      Books
    </Button>
  </Col>
  <Col md={3}>
    <Button variant="primary" className="w-100">
      Rapid Tests
    </Button>
  </Col>
</Row>


          <Row className="mb-3">
  <Col md={6}>
    <Form.Group className="d-flex align-items-center">
      <Form.Label
        className="me-2 mb-0"
        style={{ whiteSpace: "nowrap", minWidth: "130px" }}
      >
        Parent's Name
      </Form.Label>
      <Form.Control defaultValue={user.parent} />
    </Form.Group>
  </Col>

  <Col md={6}>
    <Form.Group className="d-flex align-items-center">
      <Form.Label
        className="me-2 mb-0"
        style={{ whiteSpace: "nowrap", minWidth: "130px" }}
      >
        Date of Birth *
      </Form.Label>
      <Form.Control type="date" defaultValue={user.dob} />
    </Form.Group>
  </Col>
</Row>


          <Row className="mb-3">
  {/* Sex */}
  <Col md={6}>
    <Form.Group className="d-flex align-items-center">
      <Form.Label
        className="me-2 mb-0"
        style={{ whiteSpace: "nowrap", minWidth: "100px" }}
      >
        Sex *
      </Form.Label>
      <div>
        <Form.Check
          inline
          type="radio"
          label="Male"
          defaultChecked={user.sex === "Male"}
        />
        <Form.Check
          inline
          type="radio"
          label="Female"
          defaultChecked={user.sex === "Female"}
        />
      </div>
    </Form.Group>
  </Col>

  {/* Address */}
  <Col md={6}>
    <Form.Group className="d-flex align-items-center">
      <Form.Label
        className="me-2 mb-0"
        style={{ whiteSpace: "nowrap", minWidth: "100px" }}
      >
        Address
      </Form.Label>
      <Form.Control defaultValue={user.address} />
    </Form.Group>
  </Col>
</Row>


          <Row className="mb-3">
  {/* Contact */}
  <Col md={6}>
    <Form.Group className="d-flex align-items-center">
      <Form.Label
        className="me-2 mb-0"
        style={{ whiteSpace: "nowrap", minWidth: "110px" }}
      >
        Contact
      </Form.Label>
      <Form.Control defaultValue={user.contact_1} />
    </Form.Group>
  </Col>

  {/* Whatsapp */}
  <Col md={6}>
    <Form.Group className="d-flex align-items-center">
      <Form.Label
        className="me-2 mb-0"
        style={{ whiteSpace: "nowrap", minWidth: "110px" }}
      >
        Whatsapp
      </Form.Label>
      <Form.Control defaultValue={user.contact_2} />
    </Form.Group>
  </Col>
</Row>


          <Row className="mb-3">
  <Col md={4}>
    <Form.Check
      type="checkbox"
      label="Access to downloads"
      defaultChecked={user.access_to_downloads === 1}
    />
  </Col>
  <Col md={4}>
    <Form.Check
      type="checkbox"
      label="Access to downloads 2"
      defaultChecked={user.access_to_downloads2 === 1}
    />
  </Col>
  <Col md={4}>
    <Form.Check
      type="checkbox"
      label="Access to downloads 3"
      defaultChecked={user.access_to_downloads3 === 1}
    />
  </Col>
</Row>


          <Row className="mb-3">
            <Col md={6}>
              <Form.Group>
                <Form.Label >Choose Student Photo</Form.Label>
                <Form.Control type="file" style={{width:"300px"}}/>
              </Form.Group>
            </Col>
            <Col md={6} className="text-center">
              <img
                src={
                  user.photo_name
                    ? `https://darkviolet-sardine-199164.hostingersite.com/uploads/${user.photo_name}`
                    : "https://via.placeholder.com/200x150.png?text=Student+Image"
                }
                alt="student"
                className="img-fluid rounded"
                style={{ maxHeight: "200px"  }}
              />
            </Col>
          </Row>

         {/* Concept Slots - Left & Right */}
<Row className="mb-3">
  {/* Left Concept (ABACUS) */}
  <Col md={6} >
    <Card
      className="p-3"
      style={{background:"blue"}}
    >
      <Row className="mb-3">
  {/* Left Column */}
  <Col md={6}>
    <Form.Check
      type="checkbox"
      label={user.concept_slots[0]?.concept_name || "ABACUS"}
      defaultChecked={user.concept_slots[0]?.active}
      className="fw-bold mb-2"
    />

    {/* Fees */}
    <Form.Group className="mb-2">
      <Form.Control
        type="text"
        placeholder="Fees"
        defaultValue={user.concept_slots[0]?.fees}
      />
    </Form.Group>
  </Col>

  {/* Right Column */}
  <Col md={6}>
    {/* Faculty */}
    <Form.Group className="mb-2">
      <Form.Label>Faculty Assigned *</Form.Label>
      <Form.Select defaultValue={user.concept_slots[0]?.staff_name}>
        <option>Select Faculty</option>
        {user.faculty_list?.map((staff, i) => (
          <option key={i} value={staff.name}>
            {staff.name}
          </option>
        ))}
      </Form.Select>
    </Form.Group>
  </Col>
</Row>


      {/* Slots */}
      {[1, 2, 3].map((slot) => (
        <Row className="mb-2" key={slot}>
          <Col md={4}>
            <Form.Select defaultValue={user.concept_slots[0]?.[`slot_${slot}_day`] || ""}>
              <option value="">Select day</option>
              <option>Monday</option>
              <option>Tuesday</option>
              <option>Wednesday</option>
              <option>Thursday</option>
              <option>Friday</option>
              <option>Saturday</option>
              <option>Sunday</option>
            </Form.Select>
          </Col>
          <Col md={4}>
            <Form.Control
              type="time"
              defaultValue={user.concept_slots[0]?.[`slot_${slot}_from`] || ""}
            />
          </Col>
          <Col md={4}>
            <Form.Control
              type="time"
              defaultValue={user.concept_slots[0]?.[`slot_${slot}_to`] || ""}
            />
          </Col>
        </Row>
      ))}

      {/* Calibre */}
      <Form.Group>
        <Form.Label>Current Calibre *</Form.Label>
        <Form.Select defaultValue={user.concept_slots[0]?.level_name}>
          <option value="">Select Calibre</option>
          <option value="Nimble">Nimble</option>
          <option value="Adept">Adept</option>
          <option value="Adroit">Adroit</option>
        </Form.Select>
      </Form.Group>
    </Card>
  </Col>

  {/* Right Concept (MATH CONCEPTS) */}
  <Col md={6}>
    <Card
      className="p-3"
      style={{
        backgroundColor: "gray"
      }}
    >
      <Row className="mb-3">
  {/* Left Column */}
  <Col md={6}>
    <Form.Check
      type="checkbox"
      label={user.concept_slots[1]?.concept_name || "MATH CONCEPTS"}
      defaultChecked={user.concept_slots[1]?.active}
      className="fw-bold mb-2"
    />

    {/* Fees */}
    <Form.Group className="mb-2">
      <Form.Control
        type="text"
        placeholder="Fees"
        defaultValue={user.concept_slots[1]?.fees}
      />
    </Form.Group>
  </Col>

  {/* Right Column */}
  <Col md={6}>
    {/* Faculty */}
    <Form.Group className="mb-2">
      <Form.Label>Faculty Assigned *</Form.Label>
      <Form.Select defaultValue={user.concept_slots[1]?.staff_name}>
        <option>Select Faculty</option>
        {user.faculty_list?.map((staff, i) => (
          <option key={i} value={staff.name}>
            {staff.name}
          </option>
        ))}
      </Form.Select>
    </Form.Group>
  </Col>
</Row>


      {/* Slots */}
      {[1, 2, 3].map((slot) => (
        <Row className="mb-2" key={slot}>
          <Col md={4}>
            <Form.Select defaultValue={user.concept_slots[1]?.[`slot_${slot}_day`] || ""}>
              <option value="">Select day</option>
              <option>Monday</option>
              <option>Tuesday</option>
              <option>Wednesday</option>
              <option>Thursday</option>
              <option>Friday</option>
              <option>Saturday</option>
              <option>Sunday</option>
            </Form.Select>
          </Col>
          <Col md={4}>
            <Form.Control
              type="time"
              defaultValue={user.concept_slots[1]?.[`slot_${slot}_from`] || ""}
            />
          </Col>
          <Col md={4}>
            <Form.Control
              type="time"
              defaultValue={user.concept_slots[1]?.[`slot_${slot}_to`] || ""}
            />
          </Col>
        </Row>
      ))}

      {/* Calibre */}
      <Form.Group>
        <Form.Label>Current Calibre *</Form.Label>
        <Form.Select defaultValue={user.concept_slots[1]?.level_name}>
          <option value="">Select Calibre</option>
          <option value="Nimble">Nimble</option>
          <option value="Adept">Adept</option>
          <option value="Adroit">Adroit</option>
        </Form.Select>
      </Form.Group>
    </Card>
  </Col>
</Row>


          {/* Submit */}
          <div className="d-flex justify-content-end mt-3">
            <Link to="/all-user">
              <Button variant="secondary" className="me-2">
                Users
              </Button>
            </Link>
            <Button variant="success" type="submit">
              Submit
            </Button>
          </div>
        </Form>
      </Card>
    </>
  );
};

export default EditUser;
