import React, { useState, useEffect, useMemo } from "react";
import {
  Row,
  Col,
  Card,
  Form,
  Button,
  Dropdown,
  InputGroup,
} from "react-bootstrap";
import { Link } from "react-router-dom";

import axios from "axios";
const handleSubmit = async (e) => {
  e.preventDefault(); // prevent default form submit

  const formData = new FormData();

  // Add basic fields
  formData.append("fullName", e.target.fullName.value);
  formData.append("rollNumber", e.target.rollNumber.value);
  formData.append("joiningDate", e.target.joiningDate.value);
  formData.append("email", e.target.email.value);
  formData.append("location", selectedLocation);
  formData.append("userType", "Student");
  formData.append("parentName", e.target.parentName.value);
  formData.append("dob", e.target.dob.value);
  formData.append("address", e.target.address.value);
  formData.append("sex", e.target.sex.value);
  formData.append("contact", e.target.contact.value);
  formData.append("whatsapp", e.target.whatsapp.value);

  // Add student photo
  if (e.target.studentPhoto.files[0]) {
    formData.append("studentPhoto", e.target.studentPhoto.files[0]);
  }

  // Add active courses
  formData.append("courses", JSON.stringify(activeCourses));

  try {
    const res = await axios.post(
      "https://darkviolet-sardine-199164.hostingersite.com/api/create-user",
      formData,
      {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "multipart/form-data",
        },
      }
    );
    console.log("User created:", res.data);
    alert("Student created successfully!");
  } catch (err) {
    console.error("Error creating user:", err.response || err);
    alert("Failed to create student.");
  }
};


const CourseAssignmentBox = ({ courseName, isActive, onToggle }) => {
  const boxStyle = {
    backgroundColor: isActive ? "#ffffff" : "#f0f0f0",
    border: "1px solid #dee2e6",
    borderRadius: "0.25rem",
    padding: "1rem",
    transition: "background-color 0.3s ease",
  };

  return (
    <div style={boxStyle}>
      <Row className="align-items-center">
        <Col xs={12} md={6}>
          <Form.Check
            type="checkbox"
            label={<h5>{courseName}</h5>}
            className="mb-0"
            checked={isActive}
            onChange={() => onToggle(courseName)}
          />
        </Col>
      </Row>

      <hr />

      <fieldset disabled={!isActive}>
        {/* Slot Rows */}
        {[1, 2, 3].map((slotNum) => (
          <Row key={slotNum} className="align-items-center mb-3 g-2">
            <Col xs={12} md={"auto"}>
              <Form.Label className="mb-0">Slot {slotNum}</Form.Label>
            </Col>
            <Col>
              <Form.Select>
                <option>Select day</option>
              </Form.Select>
            </Col>
            <Col xs={"auto"}>
              <Form.Label className="mb-0">From</Form.Label>
            </Col>
            <Col>
              <InputGroup>
                <Form.Control type="text" placeholder="--:--" />
                <InputGroup.Text>
                  <i className="bi bi-clock"></i>
                </InputGroup.Text>
              </InputGroup>
            </Col>
            <Col xs={"auto"}>
              <Form.Label className="mb-0">To</Form.Label>
            </Col>
            <Col>
              <InputGroup>
                <Form.Control type="text" placeholder="--:--" />
                <InputGroup.Text>
                  <i className="bi bi-clock"></i>
                </InputGroup.Text>
              </InputGroup>
            </Col>
            <Col xs={12} md={"auto"}>
              <Form.Label className="mb-0">Faculty</Form.Label>
            </Col>
            <Col>
              <Form.Select>
                <option>Select Faculty</option>
              </Form.Select>
            </Col>
          </Row>
        ))}

        <Row className="align-items-center mt-3">
          <Col xs={12} md={3}>
            <Form.Label>
              Current Calibre <span className="text-danger">*</span>
            </Form.Label>
          </Col>
          <Col xs={12} md={9}>
            <Form.Select>
              <option>Select Calibre</option>
            </Form.Select>
          </Col>
        </Row>
      </fieldset>
    </div>
  );
};

const CreateUser = () => {
  const [selectedLocation, setSelectedLocation] = useState("");
  const [locations, setLocations] = useState([]);
  const [loadingLocations, setLoadingLocations] = useState(true);

  const [speedTests, setSpeedTests] = useState([]);
  const [assessmentTests, setAssessmentTests] = useState([]);
  const [rapidTests, setRapidTests] = useState([]);

  const [activeCourses, setActiveCourses] = useState({
    ABACUS: false,
    "KHUSHI SEEKH": false,
    "MATH CONCEPTS": false,
    "Vedic Maths": false,
  });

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
// Fetch tests
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [speedRes, assessRes, rapidRes] = await Promise.all([
          axios.get("https://darkviolet-sardine-199164.hostingersite.com/api/get-all-speedtest"),
          axios.get("https://darkviolet-sardine-199164.hostingersite.com/api/get-all-assessmenttest"),
          axios.get("https://darkviolet-sardine-199164.hostingersite.com/api/get-all-rapidtest"),
        ]);
        setSpeedTests(speedRes.data.data || []);
        setAssessmentTests(assessRes.data.data || []);
        setRapidTests(rapidRes.data.data || []);
      } catch (err) {
        console.error("Error fetching tests:", err);
      }
    };
    fetchData();
  }, []);

  // ✅ Fetch locations dynamically
  useEffect(() => {
    const fetchLocations = async () => {
      try {
        const response = await axios.get(
          "https://darkviolet-sardine-199164.hostingersite.com/api/get-locations",
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );
        if (response.data.status) {
          setLocations(response.data.data);
        }
      } catch (error) {
        console.error("Error fetching locations:", error);
      } finally {
        setLoadingLocations(false);
      }
    };

    fetchLocations();
  }, [token]);

  const handleLocationChange = (e) => setSelectedLocation(e.target.value);

  const handleCourseToggle = (courseName) => {
    setActiveCourses((prevState) => ({
      ...prevState,
      [courseName]: !prevState[courseName],
    }));
  };

  // Dummy data
 
  const books = ["Speed - Virtuoso - Book", "Speed - Nimble - Book"];
  
  const courseNames = [
    "ABACUS",
    "KHUSHI SEEKH",
    "MATH CONCEPTS",
    "Vedic Maths",
  ];

  return (
    <>
      <div className="page-titles">
        <ol className="breadcrumb">
          <li className="breadcrumb-item">
            <Link to="/dashboard">Home</Link>
          </li>
          <li className="breadcrumb-item">
            <Link to="/all-user">Users</Link>
          </li>
          <li className="breadcrumb-item active">Create Student</li>
        </ol>
      </div>

      <Form>
        <Card>
          <Card.Header className="d-flex flex-wrap justify-content-between align-items-center">
            <Card.Title>Create Students</Card.Title>
            <div>
              <Link to="/all-user" className="btn btn-secondary me-2">
                Users
              </Link>
              <Button
                variant="primary"
                type="submit"
                style={{ backgroundColor: "#0D9E81", borderColor: "#0D9E81" }}
              >
                Submit
              </Button>
            </div>
          </Card.Header>
          <Card.Body>
            <Row>
              <Col md={4} className="mb-3">
                <Form.Group>
                  <Form.Label>
                    Full Name <span className="text-danger">*</span>
                  </Form.Label>
                  <Form.Control type="text" />
                </Form.Group>
              </Col>
              <Col md={4} className="mb-3">
                <Form.Group>
                  <Form.Label>
                    Roll number <span className="text-danger">*</span>
                  </Form.Label>
                  <Form.Control type="text" value="PRODIGY 1001211" readOnly />
                </Form.Group>
              </Col>
              <Col md={4} className="mb-3">
                <Form.Group>
                  <Form.Label>
                    Date of Joining <span className="text-danger">*</span>
                  </Form.Label>
                  <Form.Control type="date" />
                </Form.Group>
              </Col>
              <Col md={4} className="mb-3">
                <Form.Group>
                  <Form.Label>E-mail Address</Form.Label>
                  <Form.Control type="email" />
                </Form.Group>
              </Col>
              <Col md={4} className="mb-3">
  <Form.Group>
    <Form.Label>
      Location <span className="text-danger">*</span>
    </Form.Label>
    <Form.Select
      onChange={handleLocationChange}
      value={selectedLocation}
    >
      <option value="">Select Location</option>
      {locations.map((loc) => (
        <option key={loc.id} value={loc.name}>
          {loc.name}
        </option>
      ))}
    </Form.Select>
  </Form.Group>
</Col>

              <Col md={4} className="mb-3">
                <Form.Group>
                  <Form.Label>
                    User Type <span className="text-danger">*</span>
                  </Form.Label>
                  <Form.Select>
                    <option>Student</option>
                  </Form.Select>
                </Form.Group>
              </Col>
            </Row>

            <Row className="my-4">
              <Col xs={6} lg={3} className="mb-2">
                <Dropdown>
                  <Dropdown.Toggle
                    variant="primary"
                    id="d-s-t"
                    className="w-100"
                  >
                    Speed Tests
                  </Dropdown.Toggle>
                  <Dropdown.Menu
                    style={{ maxHeight: "500px", overflowY: "auto" }}
                  >
                   {speedTests.map((t) => (
  <Dropdown.Item as="div" key={t.id}>
    <Form.Check type="checkbox" label={t.name || t.test_name || t.title} />
  </Dropdown.Item>
))}

                  </Dropdown.Menu>
                </Dropdown>
              </Col>
              <Col xs={6} lg={3} className="mb-2">
                <Dropdown>
                  <Dropdown.Toggle
                    variant="primary"
                    id="d-a-t"
                    className="w-100"
                  >
                    Assessments Tests
                  </Dropdown.Toggle>
                  <Dropdown.Menu
                    style={{ maxHeight: "500px", overflowY: "auto" }}
                  >
                    {assessmentTests.map((t) => (
  <Dropdown.Item as="div" key={t.id}>
    <Form.Check 
      type="checkbox" 
      label={t.name || t.test_name || t.title || `Assessment ${t.id}`} 
    />
  </Dropdown.Item>
))}

                  </Dropdown.Menu>
                </Dropdown>
              </Col>
              <Col xs={6} lg={3} className="mb-2">
                <Dropdown>
                  <Dropdown.Toggle variant="primary" id="d-b" className="w-100">
                    Books
                  </Dropdown.Toggle>
                  <Dropdown.Menu
                    style={{ maxHeight: "200px", overflowY: "auto" }}
                  >
                    {books.map((b) => (
                      <Dropdown.Item as="div" key={b}>
                        <Form.Check type="checkbox" label={b} />
                      </Dropdown.Item>
                    ))}
                  </Dropdown.Menu>
                </Dropdown>
              </Col>
              <Col xs={6} lg={3} className="mb-2">
                <Dropdown>
                  <Dropdown.Toggle
                    variant="primary"
                    id="d-r-t"
                    className="w-100"
                  >
                    Rapid Tests
                  </Dropdown.Toggle>
                  <Dropdown.Menu className="p-2">
                    {rapidTests.map((t) => (
  <Dropdown.Item as="div" key={t.id}>
    <Form.Check 
      type="checkbox" 
      label={t.name || t.test_name || t.title || `Rapid ${t.id}`} 
    />
  </Dropdown.Item>
))}

                  </Dropdown.Menu>
                </Dropdown>
              </Col>
            </Row>

            <Row>
              <Col md={4} className="mb-3">
                <Form.Group>
                  <Form.Label>Parent's Name</Form.Label>
                  <Form.Control type="text" />
                </Form.Group>
              </Col>
              <Col md={4} className="mb-3">
                <Form.Group>
                  <Form.Label>
                    Date of Birth <span className="text-danger">*</span>
                  </Form.Label>
                  <Form.Control type="date" />
                </Form.Group>
              </Col>
              <Col md={4} className="mb-3">
                <Form.Group>
                  <Form.Label>Address</Form.Label>
                  <Form.Control as="textarea" rows={1} />
                </Form.Group>
              </Col>
              <Col md={4} className="mb-3">
                <Form.Group>
                  <Form.Label>
                    Sex <span className="text-danger">*</span>
                  </Form.Label>
                  <div>
                    <Form.Check inline label="Male" name="sex" type="radio" />
                    <Form.Check inline label="Female" name="sex" type="radio" />
                  </div>
                </Form.Group>
              </Col>
              <Col md={4} className="mb-3">
                <Form.Group>
                  <Form.Label>Contact</Form.Label>
                  <Form.Control type="tel" />
                </Form.Group>
              </Col>
              <Col md={4} className="mb-3">
                <Form.Group>
                  <Form.Label>Whatsapp</Form.Label>
                  <Form.Control type="tel" />
                </Form.Group>
              </Col>
            </Row>
            <Row className="align-items-center mb-4">
              <Col md={9}>
                <Form.Group>
                  <Form.Label>Access to downloads</Form.Label>
                  <div>
                    <Form.Check
                      inline
                      type="checkbox"
                      label="Access to downloads"
                    />
                    <Form.Check
                      inline
                      type="checkbox"
                      label="Access to downloads 2"
                    />
                    <Form.Check
                      inline
                      type="checkbox"
                      label="Access to downloads 3"
                    />
                  </div>
                </Form.Group>
              </Col>
              <Col md={3}>
                <Form.Group>
                  <Form.Label>Choose Student Photo</Form.Label>
                  <Form.Control type="file" />
                </Form.Group>
              </Col>
            </Row>

            {selectedLocation && (
              <>
                <Row>
                  {courseNames.map((name) => (
                    <Col lg={6} className="mb-4" key={name}>
                      <CourseAssignmentBox
                        courseName={name}
                        isActive={activeCourses[name]}
                        onToggle={handleCourseToggle}
                      />
                    </Col>
                  ))}
                </Row>

                <div className="d-flex justify-content-between align-items-center mt-3">
                  <p className="mb-0">
                    <span className="text-danger">*</span> - Required fields
                  </p>
                  <div>
                    <Link to="/all-user" className="btn btn-secondary me-2">
                      Users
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
                  </div>
                </div>
              </>
            )}
          </Card.Body>
        </Card>
      </Form>
    </>
  );
};

export default CreateUser;
