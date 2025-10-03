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
    { day: "", fullSlot: "", from: "", to: "", faculty: "" },
  ]);

  const getFilteredTimeslots = (day) => {
    if (!day) return [];
    return course.timeslots.filter((ts) => ts.day === day);
  };

  const daysForCourse = useMemo(() => {
    const relevantTimeslots = course.timeslots || [];
    const uniqueDays = [...new Set(relevantTimeslots.map((ts) => ts.day))];
    return uniqueDays;
  }, [course.timeslots]);

  const filteredStaffsForCourse = useMemo(() => {
    return course.staffs && course.staffs.length > 0
      ? course.staffs
      : allStaffs;
  }, [course.staffs, allStaffs]);

  const handleFacultyChange = (index, value) => {
    const updatedSlots = [...slotSelections];
    updatedSlots[index].faculty = value;
    setSlotSelections(updatedSlots);
    onSlotChange(course.name, index, updatedSlots[index]);
  };

  const handleDayChange = (index, dayValue) => {
    const updatedSlots = [...slotSelections];
    updatedSlots[index].day = dayValue;
    updatedSlots[index].fullSlot = ""; // Reset time slot when day changes
    updatedSlots[index].from = "";
    updatedSlots[index].to = "";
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

const CreateUser = () => {
  const [formData, setFormData] = useState({
    name: "",
    roll_no: "",
    doj: "",
    email: "",
    location: "",
    type: "Student",
    parent: "",
    dob: "",
    address: "",
    sex: "",
    contact_1: "",
    contact_2: "",
    password: "",
    accessToDownloads: [],
    studentPhoto: null,
    selectedTests: {
      speed: [],
      assessment: [],
      rapid: [],
    },
    selectedBooks: [],
    allowedRapidTestsTime: "",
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
          setConcepts(data.concepts || []);
          setAllStaffs(data.staffs || []);
          setAllTimeslots(data.timeslots || []);
          setRollNoFromServer(data.roll_no || "PRODIGY XXX");

          const initialActiveCourses = {};
          data.concepts.forEach((concept) => {
            initialActiveCourses[concept.name] = {
              isActive: false,
              slots: concept.timeslots.map(() => ({
                day: "",
                fullSlot: "",
                from: "",
                to: "",
                faculty: "",
              })),
              calibre:
                concept.levels && concept.levels.length > 0
                  ? concept.levels[0].id // This sets a default ID if levels exist
                  : null,
              fees: 500,
            };
          });
          setFormData((prev) => ({
            ...prev,
            roll_no: data.roll_no || "PRODIGY XXX",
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
  }, [token]);

  const handleChange = (e) => {
    const { name, value, type, checked, files } = e.target;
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
    setFormData((prev) => {
      const currentCourseDetails = prev.courseDetails[courseName] || {};
      const newIsActive = !currentCourseDetails.isActive;
      let newCalibre = currentCourseDetails.calibre;

      // If activating and calibre is not set, try to set a default from the first level
      if (newIsActive && (newCalibre === null || newCalibre === undefined)) {
        const concept = concepts.find((c) => c.name === courseName);
        if (concept && concept.levels && concept.levels.length > 0) {
          newCalibre = concept.levels[0].id; // Set to the first available level ID
        }
      }

      return {
        ...prev,
        courseDetails: {
          ...prev.courseDetails,
          [courseName]: {
            ...currentCourseDetails,
            isActive: newIsActive,
            calibre: newCalibre,
          },
        },
      };
    });
  };

  const handleSlotChange = useCallback((courseName, slotIndex, slotData) => {
    setFormData((prev) => {
      const course = prev.courseDetails[courseName] || {};
      const updatedSlots = [...(course.slots || [])];
      updatedSlots[slotIndex] = slotData;
      return {
        ...prev,
        courseDetails: {
          ...prev.courseDetails,
          [courseName]: {
            ...course,
            slots: updatedSlots,
          },
        },
      };
    });
  }, []);

  const handleCalibreChange = (courseName, calibreIdString) => {
    setFormData((prev) => {
      const course = prev.courseDetails[courseName] || {};
      return {
        ...prev,
        courseDetails: {
          ...prev.courseDetails,
          [courseName]: {
            ...course,
            // Convert to Number, if it's an empty string, set to null
            calibre: calibreIdString === "" ? null : Number(calibreIdString),
          },
        },
      };
    });
  };

  const handleBookSelection = (bookId) => {
    setFormData((prev) => {
      const currentBooks = prev.selectedBooks;
      const updatedBooks = currentBooks.includes(bookId)
        ? currentBooks.filter((id) => id !== bookId)
        : [...currentBooks, bookId];
      return {
        ...prev,
        selectedBooks: updatedBooks,
      };
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    console.log("Form Data STATE Submitted:", formData);
    if (!formData.name || !formData.email || !rollNoFromServer) {
      // Changed this line
      alert("Name, Email, and Roll No are required fields.");
      return;
    }

    if (!formData.location) {
      alert("Location is a required field.");
      return;
    }

    // Check if the roll_no already exists (this check might be redundant if the backend generates it, but good to keep if it's user-inputtable)
    if (rollNoFromServer === "PRODIGY XXX") {
      // Added this specific check
      alert("Roll number is not properly generated. Please try again.");
      return;
    }

    const submitData = new FormData();

    submitData.append("name", formData.name);
    submitData.append("roll_no", rollNoFromServer);
    submitData.append("doj", formData.doj);
    submitData.append("email", formData.email);
    submitData.append("location", formData.location);
    submitData.append("type", formData.type);
    submitData.append("parent", formData.parent);
    submitData.append("dob", formData.dob);
    submitData.append("address", formData.address);
    submitData.append("sex", formData.sex);
    submitData.append("contact_1", formData.contact_1);
    submitData.append("contact_2", formData.contact_2);
    submitData.append("password", formData.password);

    submitData.append(
      "access_to_downloads",
      formData.accessToDownloads.includes("access1") ? "1" : "0"
    );
    submitData.append(
      "access_to_downloads2",
      formData.accessToDownloads.includes("access2") ? "1" : "0"
    );
    submitData.append(
      "access_to_downloads3",
      formData.accessToDownloads.includes("access3") ? "1" : "0"
    );

    const combinedAllowedTests = [
      ...formData.selectedTests.speed,
      ...formData.selectedTests.assessment,
    ];
    submitData.append(
      "allowed_tests",
      combinedAllowedTests.join(",") || "" // Ensure empty string if no tests
    );
    submitData.append(
      "allowed_rapid_tests",
      formData.selectedTests.rapid.join(",") || "" // Ensure empty string if no rapid tests
    );
    submitData.append("allowed_books", formData.selectedBooks.join(",") || "");
    submitData.append(
      "allowed_rapid_tests_time",
      String(formData.allowedRapidTestsTime || "") // Ensures "" if value is 0 or null/undefined
    );
    const activeConceptIds = [];
    let mainLevelIdForUser = null; // Initialize here, will try to set from an active course

    for (const courseName in formData.courseDetails) {
      const courseDetail = formData.courseDetails[courseName];
      const concept = concepts.find((c) => c.name === courseName);

      if (courseDetail.isActive && concept) {
        activeConceptIds.push(concept.id);

        submitData.append(`fees${concept.id}`, String(courseDetail.fees || 0));

        // CRITICAL VALIDATION: Ensure calibre is selected for active courses
        if (
          courseDetail.calibre === null ||
          isNaN(Number(courseDetail.calibre))
        ) {
          alert(
            `Please select a Calibre (Level) for the active course: ${concept.name}`
          );
          return; // Stop submission if validation fails
        }
        submitData.append(
          `level_id${concept.id}`,
          String(courseDetail.calibre)
        );

        // Set the mainLevelIdForUser from the *first active course with a valid calibre*
        // This ensures at least one level_id is captured if multiple courses are active
        if (mainLevelIdForUser === null && courseDetail.calibre !== null) {
          mainLevelIdForUser = courseDetail.calibre;
        }

        let staffAssignedForConcept = "";
        const slotsForThisConcept = courseDetail.slots || [];
        for (let i = 0; i < 4; i++) {
          const slot = slotsForThisConcept[i];
          if (slot && slot.day && slot.fullSlot && slot.faculty) {
            submitData.append(`slot_${concept.id}`, slot.fullSlot);
            if (!staffAssignedForConcept) {
              staffAssignedForConcept = slot.faculty;
            }
          } else {
            submitData.append(`slot__${concept.id}`, "");
          }
        }

        submitData.append(
          `staff_assigned${concept.id}`,
          staffAssignedForConcept || ""
        );
      }
    }
    activeConceptIds.forEach((conceptId) => {
      submitData.append("chkConcept[]", String(conceptId));
    });

    if (formData.studentPhoto instanceof File) {
      submitData.append("student_photo", formData.studentPhoto);
    } else if (formData.studentPhoto) {
      console.warn(
        "formData.studentPhoto is not a File object but is present:",
        formData.studentPhoto
      );
    }
    console.log("FormData contents being sent:");
    for (let pair of submitData.entries()) {
      console.log(pair[0] + ": " + pair[1]);
    }

    if (mainLevelIdForUser !== null) {
      submitData.append("level_id", String(mainLevelIdForUser)); // Append once, with the correct parameter name
    } else {
      // If no active course with a valid calibre was found, this means no overall level_id could be set
      alert(
        "An overall Level/Calibre must be selected for the user via at least one active course. Please activate at least one course and select its Calibre."
      );
      return;
    }

    try {
      const response = await axios.post(
        "https://darkviolet-sardine-199164.hostingersite.com/api/save-user",
        submitData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "multipart/form-data",
          },
        }
      );
      console.log("API Response:", response.data);
      alert("User created and saved successfully!");
      // Optionally, reset form or redirect
    } catch (error) {
      console.error("Error submitting form:", error);
      if (error.response) {
        console.error("Error response data:", error.response.data);
        alert(
          `Failed to create user: ${
            error.response.data.message || "Unknown error"
          }. Details: ${error.response.data.error || ""}`
        );
      } else {
        console.error("Error with request:", error.message);
        alert("Request error: " + error.message);
      }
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
                    name="name"
                    value={formData.name}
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
                    name="roll_no"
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
                    name="doj"
                    value={formData.doj}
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
                    Password <span className="text-danger">*</span>
                  </Form.Label>
                  <Form.Control
                    type="password"
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    required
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
                    name="type"
                    value={formData.type}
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
                        <Form.Check
                          type="checkbox"
                          label={b.name}
                          checked={formData.selectedBooks.includes(b.id)}
                          onChange={() => handleBookSelection(b.id)}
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
              <Col md={4} className="mb-3">
                <Form.Group>
                  <Form.Label>Rapid Test Time (e.g., in minutes)</Form.Label>
                  <Form.Control
                    type="number"
                    name="allowedRapidTestsTime"
                    value={formData.allowedRapidTestsTime}
                    onChange={handleChange}
                  />
                </Form.Group>
              </Col>
            </Row>

            <Row>
              <Col md={4} className="mb-3">
                <Form.Group>
                  <Form.Label>Parent's Name</Form.Label>
                  <Form.Control
                    type="text"
                    name="parent"
                    value={formData.parent}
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
                    name="contact_1"
                    value={formData.contact_1}
                    onChange={handleChange}
                  />
                </Form.Group>
              </Col>
              <Col md={4} className="mb-3">
                <Form.Group>
                  <Form.Label>Whatsapp</Form.Label>
                  <Form.Control
                    type="tel"
                    name="contact_2"
                    value={formData.contact_2}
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

                      {formData.courseDetails[concept.name]?.isActive && (
                        <Form.Group className="mb-3">
                          <Form.Label>Select Calibre (Level)</Form.Label>
                          <Form.Select
                            value={
                              formData.courseDetails[concept.name]?.calibre ||
                              ""
                            }
                            onChange={(e) =>
                              handleCalibreChange(concept.name, e.target.value)
                            }
                            required={
                              formData.courseDetails[concept.name]?.isActive
                            } // <--- ADD THIS
                          >
                            <option value="">Select Level</option>
                            {concept.levels.map((level) => (
                              <option key={level.id} value={level.id}>
                                {level.name}
                              </option>
                            ))}
                          </Form.Select>
                        </Form.Group>
                      )}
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
