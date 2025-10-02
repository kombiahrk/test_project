import React, { useState, useEffect, useMemo, useCallback } from "react";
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


const parseSlotTimes = (fullSlot) => {
  if (!fullSlot) return { from: "", to: "" };
  const parts = fullSlot.split(" - ");
  return { from: parts[0] || "", to: parts[1] || "" };
};

const CourseAssignmentBox = ({
  course,
  isActive,
  onToggle,
  onSlotChange,
  onCalibreChange,
  allStaffs,
  allTimeslots,
}) => {
  const boxStyle = {
    backgroundColor: isActive ? "#ffffff" : "#f0f0f0",
    border: "1px solid #dee2e6",
    borderRadius: "0.25rem",
    padding: "1rem",
    transition: "background-color 0.3s ease",
  };

  const [slotSelections, setSlotSelections] = useState([
    { day: "", fullSlot: "", from: "", to: "", faculty: "" },
    { day: "", fullSlot: "", from: "", to: "", faculty: "" },
    { day: "", fullSlot: "", from: "", to: "", faculty: "" },
  ]);
  const [selectedCalibre, setSelectedCalibre] = useState("");
  const getFilteredTimeslots = (day) => {
    if (!day) return [];
    return course.timeslots.filter((ts) => ts.day === day);
  };

  const daysForCourse = useMemo(() => {
    const relevantTimeslots = course.timeslots || [];
    const uniqueDays = [...new Set(relevantTimeslots.map((ts) => ts.day))];
    return uniqueDays;
  }, [course.timeslots]);

  useEffect(() => {
    if (course.levels && course.levels.length > 0 && !selectedCalibre) {
      setSelectedCalibre(course.levels[0].name);
      onCalibreChange(course.name, course.levels[0].name);
    }
  }, [course.levels, selectedCalibre, course.name, onCalibreChange]);

  const filteredStaffsForCourse = useMemo(() => {
    return course.staffs && course.staffs.length > 0
      ? course.staffs
      : allStaffs;
  }, [course.staffs, allStaffs]);

  // Handle changes to the faculty selection
  const handleFacultyChange = (index, value) => {
    const updatedSlots = [...slotSelections];
    updatedSlots[index].faculty = value;
    setSlotSelections(updatedSlots);
    onSlotChange(course.name, index, updatedSlots[index]);
  };

  // Handle calibre selection for the course
  const handleCalibreSelection = (e) => {
    setSelectedCalibre(e.target.value);
    onCalibreChange(course.name, e.target.value);
  };

  const handleDayChange = (index, dayValue) => {
    const updatedSlots = [...slotSelections];
    updatedSlots[index].day = dayValue;
    updatedSlots[index].fullSlot = ""; // Reset time slot when day changes
    updatedSlots[index].from = "";
    updatedSlots[index].to = "";
    // No need to reset faculty here, as it might be independent of day/time
    setSlotSelections(updatedSlots);
    onSlotChange(course.name, index, updatedSlots[index]);
  };

  const handleTimeChange = (index, fullSlotValue) => {
    const updatedSlots = [...slotSelections];
    updatedSlots[index].fullSlot = fullSlotValue;
    const { from, to } = parseSlotTimes(fullSlotValue);
    updatedSlots[index].from = from;
    updatedSlots[index].to = to;
    setSlotSelections(updatedSlots);
    onSlotChange(course.name, index, updatedSlots[index]);
  };

  return (
    <div style={boxStyle}>
      <Row className="align-items-center">
        <Col xs={12} md={6}>
          <Form.Check
            type="checkbox"
            label={<h5>{course.name}</h5>}
            className="mb-0"
            checked={isActive}
            onChange={() => onToggle(course.name)}
          />
        </Col>
      </Row>
      <hr />
      <fieldset disabled={!isActive}>
        {/* Slot Rows */}
        {slotSelections.map((slot, index) => (
          <Row key={index} className="align-items-center mb-3 g-2">
            <Col xs={12} md={"auto"}>
              <Form.Label className="mb-0">Slot {index + 1}</Form.Label>
            </Col>
            <Col>
              <Form.Select
                value={slot.day}
                onChange={(e) => handleDayChange(index, e.target.value)}
              >
                <option value="">Select day</option>
                {daysForCourse.map((day) => (
                  <option key={day} value={day}>
                    {day}
                  </option>
                ))}
              </Form.Select>
            </Col>
            <Col xs={12} md={"auto"}>
              <Form.Label className="mb-0">Time Slot</Form.Label>
            </Col>
            <Col>
              <InputGroup>
                <Form.Select
                  value={slot.fullSlot}
                  onChange={(e) => handleTimeChange(index, e.target.value)}
                  disabled={!slot.day}
                >
                  <option value="">Select Time</option>
                  {getFilteredTimeslots(slot.day).map((ts) => (
                    <option key={ts.id} value={ts.slot}>
                      {ts.slot}
                    </option>
                  ))}
                </Form.Select>
              </InputGroup>
            </Col>

            <Col xs={12} md={"auto"}>
              <Form.Label className="mb-0">Faculty</Form.Label>
            </Col>
            <Col>
              <Form.Select
                value={slot.faculty}
                onChange={(e) => handleFacultyChange(index, e.target.value)}
                disabled={!slot.day || !slot.fullSlot}
              >
                <option value="">Select Faculty</option>
                {filteredStaffsForCourse.map((staff) => (
                  <option key={staff.id} value={staff.name}>
                    {staff.name}
                  </option>
                ))}
              </Form.Select>
            </Col>
          </Row>
        ))}
      </fieldset>
    </div>
  );
};

// CreateUser Component
const CreateUser = () => {
  const [formData, setFormData] = useState({
    fullName: "",
    rollNo: "",
    dateOfJoining: "",
    email: "",
    location: "",
    userType: "Student", // Default to Student
    parentName: "",
    dob: "",
    address: "",
    sex: "",
    contact: "",
    whatsapp: "",
    accessToDownloads: [],
    studentPhoto: null,
    selectedTests: {
      speed: [],
      assessment: [],
      rapid: [],
    },
    courseDetails: {},
  });

  const [locations, setLocations] = useState([]);
  const [books, setBooks] = useState([]);
  const [concepts, setConcepts] = useState([]);
  const [allStaffs, setAllStaffs] = useState([]);
  const [allTimeslots, setAllTimeslots] = useState([]);
  const [rollNoFromServer, setRollNoFromServer] = useState("PRODIGY XXX");
  const [speedTests, setSpeedTests] = useState([]);
  const [assessmentTests, setAssessmentTests] = useState([]);
  const [rapidTests, setRapidTests] = useState([]);
  const [loadingInitialData, setLoadingInitialData] = useState(true);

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
    const fetchInitialData = async () => {
      setLoadingInitialData(true);
      try {
        const formCreationRes = await axios.get(
          "https://darkviolet-sardine-199164.hostingersite.com/api/create-user",
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );
        if (formCreationRes.data.status) {
          const data = formCreationRes.data.data;
          setLocations(data.locations || []);
          setBooks(data.books || []);
          setAllStaffs(data.staffs || []);
          setAllTimeslots(data.timeslots || []);
          setRollNoFromServer(data.roll_no || "PRODIGY XXX");

          // Filter the concepts based on the selected location
          const filteredConcepts = data.concepts.filter((concept) =>
            concept.locations.some((loc) => loc.name === formData.location)
          );
          setConcepts(filteredConcepts);

          // Initialize course details based on filtered concepts
          const initialActiveCourses = {};
          filteredConcepts.forEach((concept) => {
            initialActiveCourses[concept.name] = {
              isActive: false,
              slots: concept.timeslots.map(() => ({
                day: "",
                fullSlot: "",
                from: "",
                to: "",
                faculty: "",
              })),
              calibre: "",
            };
          });

          setFormData((prev) => ({
            ...prev,
            rollNo: data.roll_no || "PRODIGY XXX",
            courseDetails: initialActiveCourses,
          }));
        }

        const [speedRes, assessRes, rapidRes] = await Promise.all([
          axios.get(
            "https://darkviolet-sardine-199164.hostingersite.com/api/get-all-speedtest",
            { headers: { Authorization: `Bearer ${token}` } }
          ),
          axios.get(
            "https://darkviolet-sardine-199164.hostingersite.com/api/get-all-assessmenttest",
            { headers: { Authorization: `Bearer ${token}` } }
          ),
          axios.get(
            "https://darkviolet-sardine-199164.hostingersite.com/api/get-all-rapidtest",
            { headers: { Authorization: `Bearer ${token}` } }
          ),
        ]);

        setSpeedTests(speedRes.data.data || []);
        setAssessmentTests(assessRes.data.data || []);
        setRapidTests(rapidRes.data.data || []);
      } catch (err) {
        console.error("Error fetching initial data:", err);
      } finally {
        setLoadingInitialData(false);
      }
    };

    if (token) {
      fetchInitialData();
    }
  }, [token, formData.location]);

  const handleChange = (e) => {
    const { name, value, type, checked, files } = e.target;

    // Handle different types of inputs
    if (type === "checkbox") {
      setFormData((prev) => ({
        ...prev,
        accessToDownloads: checked
          ? [...prev.accessToDownloads, value]
          : prev.accessToDownloads.filter((item) => item !== value),
      }));
    } else if (type === "file") {
      setFormData((prev) => ({
        ...prev,
        [name]: files[0],
      }));
    } else {
      setFormData((prev) => ({
        ...prev,
        [name]: value,
      }));
    }

    if (name === "location") {
      const filteredConcepts = concepts.filter((concept) =>
        concept.locations.some((loc) => loc.name === value)
      );
      setConcepts(filteredConcepts);
    }
  };

  const handleTestSelection = (testType, testId) => {
    setFormData((prev) => {
      const currentTests = prev.selectedTests[testType];
      const updatedTests = currentTests.includes(testId)
        ? currentTests.filter((id) => id !== testId)
        : [...currentTests, testId];
      return {
        ...prev,
        selectedTests: {
          ...prev.selectedTests,
          [testType]: updatedTests,
        },
      };
    });
  };

  const handleCourseToggle = (courseName) => {
    setFormData((prev) => ({
      ...prev,
      courseDetails: {
        ...prev.courseDetails,
        [courseName]: {
          ...prev.courseDetails[courseName],
          isActive: !prev.courseDetails[courseName]?.isActive,
        },
      },
    }));
  };

  const handleSlotChange = useCallback((courseName, slotIndex, slotData) => {
    setFormData((prev) => {
      const course = prev.courseDetails[courseName] || {};
      const slots = Array.isArray(course.slots)
        ? [...course.slots]
        : [
            { day: "", fullSlot: "", from: "", to: "", faculty: "" },
            { day: "", fullSlot: "", from: "", to: "", faculty: "" },
            { day: "", fullSlot: "", from: "", to: "", faculty: "" },
          ];
      slots[slotIndex] = slotData;
      return {
        ...prev,
        courseDetails: {
          ...prev.courseDetails,
          [courseName]: {
            ...course,
            slots: slots,
          },
        },
      };
    });
  }, []);

  const handleCalibreChange = useCallback((courseName, calibreValue) => {
    setFormData((prev) => {
      const course = prev.courseDetails[courseName] || {};
      return {
        ...prev,
        courseDetails: {
          ...prev.courseDetails,
          [courseName]: {
            ...course,
            calibre: calibreValue,
          },
        },
      };
    });
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    console.log("Form Data Submitted:", formData);

    const submitData = new FormData();
    submitData.append("fullName", formData.fullName);
    submitData.append("rollNo", formData.rollNo);
    submitData.append("dateOfJoining", formData.dateOfJoining);
    submitData.append("email", formData.email);
    submitData.append("location", formData.location);
    submitData.append("userType", formData.userType);
    submitData.append("parentName", formData.parentName);
    submitData.append("dob", formData.dob);
    submitData.append("address", formData.address);
    submitData.append("sex", formData.sex);
    submitData.append("contact", formData.contact);
    submitData.append("whatsapp", formData.whatsapp);
    submitData.append(
      "accessToDownloads",
      JSON.stringify(formData.accessToDownloads)
    );
    submitData.append("selectedTests", JSON.stringify(formData.selectedTests));
    submitData.append("courseDetails", JSON.stringify(formData.courseDetails));

    if (formData.studentPhoto) {
      submitData.append("studentPhoto", formData.studentPhoto);
    }

    try {
      const response = await axios.post(
        "https://darkviolet-sardine-199164.hostingersite.com/api/create-user",
        submitData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "multipart/form-data",
          },
        }
      );
      console.log("API Response:", response.data);
      alert("User created successfully!");
    } catch (error) {
      console.error("Error submitting form:", error);
      alert("Failed to create user. Please check console for details.");
    }
  };

  if (loadingInitialData) {
    return (
      <div className="text-center p-5">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
        <p className="mt-2">Loading form data...</p>
      </div>
    );
  }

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

      <Form onSubmit={handleSubmit}>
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
                style={{
                  backgroundColor: "#0D9E81",
                  borderColor: "#0D9E81",
                }}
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
                  <Form.Control
                    type="text"
                    name="fullName"
                    value={formData.fullName}
                    onChange={handleChange}
                    required
                  />
                </Form.Group>
              </Col>
              <Col md={4} className="mb-3">
                <Form.Group>
                  <Form.Label>
                    Roll number <span className="text-danger">*</span>
                  </Form.Label>
                  <Form.Control
                    type="text"
                    name="rollNo"
                    value={rollNoFromServer}
                    readOnly
                  />
                </Form.Group>
              </Col>
              <Col md={4} className="mb-3">
                <Form.Group>
                  <Form.Label>
                    Date of Joining <span className="text-danger">*</span>
                  </Form.Label>
                  <Form.Control
                    type="date"
                    name="dateOfJoining"
                    value={formData.dateOfJoining}
                    onChange={handleChange}
                    required
                  />
                </Form.Group>
              </Col>
              <Col md={4} className="mb-3">
                <Form.Group>
                  <Form.Label>E-mail Address</Form.Label>
                  <Form.Control
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                  />
                </Form.Group>
              </Col>
              <Col md={4} className="mb-3">
                <Form.Group>
                  <Form.Label>
                    Location <span className="text-danger">*</span>
                  </Form.Label>
                  <Form.Select
                    name="location"
                    value={formData.location}
                    onChange={handleChange}
                    required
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
                  <Form.Select
                    name="userType"
                    value={formData.userType}
                    onChange={handleChange}
                    required
                  >
                    <option value="Student">Student</option>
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
                        <Form.Check
                          type="checkbox"
                          label={t.name || t.test_name || t.title}
                          checked={formData.selectedTests.speed.includes(t.id)}
                          onChange={() => handleTestSelection("speed", t.id)}
                        />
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
                          label={t.name || t.test_name || t.title}
                          checked={formData.selectedTests.assessment.includes(
                            t.id
                          )}
                          onChange={() =>
                            handleTestSelection("assessment", t.id)
                          }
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
                      <Dropdown.Item as="div" key={b.id}>
                        <Form.Check type="checkbox" label={b.name} />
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
                          label={
                            t.name || t.test_name || t.title || `Rapid ${t.id}`
                          }
                          checked={formData.selectedTests.rapid.includes(t.id)}
                          onChange={() => handleTestSelection("rapid", t.id)}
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
                  <Form.Control
                    type="text"
                    name="parentName"
                    value={formData.parentName}
                    onChange={handleChange}
                  />
                </Form.Group>
              </Col>
              <Col md={4} className="mb-3">
                <Form.Group>
                  <Form.Label>
                    Date of Birth <span className="text-danger">*</span>
                  </Form.Label>
                  <Form.Control
                    type="date"
                    name="dob"
                    value={formData.dob}
                    onChange={handleChange}
                    required
                  />
                </Form.Group>
              </Col>
              <Col md={4} className="mb-3">
                <Form.Group>
                  <Form.Label>Address</Form.Label>
                  <Form.Control
                    as="textarea"
                    rows={1}
                    name="address"
                    value={formData.address}
                    onChange={handleChange}
                  />
                </Form.Group>
              </Col>
              <Col md={4} className="mb-3">
                <Form.Group>
                  <Form.Label>
                    Sex <span className="text-danger">*</span>
                  </Form.Label>
                  <div>
                    <Form.Check
                      inline
                      label="Male"
                      name="sex"
                      type="radio"
                      value="Male"
                      checked={formData.sex === "Male"}
                      onChange={handleChange}
                      required
                    />
                    <Form.Check
                      inline
                      label="Female"
                      name="sex"
                      type="radio"
                      value="Female"
                      checked={formData.sex === "Female"}
                      onChange={handleChange}
                      required
                    />
                  </div>
                </Form.Group>
              </Col>
              <Col md={4} className="mb-3">
                <Form.Group>
                  <Form.Label>Contact</Form.Label>
                  <Form.Control
                    type="tel"
                    name="contact"
                    value={formData.contact}
                    onChange={handleChange}
                  />
                </Form.Group>
              </Col>
              <Col md={4} className="mb-3">
                <Form.Group>
                  <Form.Label>Whatsapp</Form.Label>
                  <Form.Control
                    type="tel"
                    name="whatsapp"
                    value={formData.whatsapp}
                    onChange={handleChange}
                  />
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
                      value="access1"
                      onChange={handleChange}
                      checked={formData.accessToDownloads.includes("access1")}
                    />
                    <Form.Check
                      inline
                      type="checkbox"
                      label="Access to downloads 2"
                      value="access2"
                      onChange={handleChange}
                      checked={formData.accessToDownloads.includes("access2")}
                    />
                    <Form.Check
                      inline
                      type="checkbox"
                      label="Access to downloads 3"
                      value="access3"
                      onChange={handleChange}
                      checked={formData.accessToDownloads.includes("access3")}
                    />
                  </div>
                </Form.Group>
              </Col>
              <Col md={3}>
                <Form.Group>
                  <Form.Label>Choose Student Photo</Form.Label>
                  <Form.Control
                    type="file"
                    name="studentPhoto"
                    onChange={handleChange}
                  />
                </Form.Group>
              </Col>
            </Row>

            {formData.location && (
              <>
                <Row>
                  {concepts.map((concept) => (
                    <Col lg={6} className="mb-4" key={concept.id}>
                      <CourseAssignmentBox
                        course={concept}
                        isActive={
                          formData.courseDetails[concept.name]?.isActive ||
                          false
                        }
                        onToggle={handleCourseToggle}
                        allStaffs={allStaffs}
                        allTimeslots={allTimeslots}
                        onSlotChange={handleSlotChange}
                        onCalibreChange={handleCalibreChange}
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
