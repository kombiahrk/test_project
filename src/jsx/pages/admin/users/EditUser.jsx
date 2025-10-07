import React, { useEffect, useState, useMemo, useCallback } from "react";
import {
  Row,
  Col,
  Card,
  Form,
  Button,
  InputGroup,
  Dropdown,
} from "react-bootstrap";
import { Link, useParams } from "react-router-dom";
import axios from "axios";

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
  slots,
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

  const getFilteredTimeslots = useCallback(
    (day) => {
      if (!day) return [];
      return course.timeslots.filter((ts) => ts.day === day);
    },
    [course.timeslots]
  );
  const daysForCourse = useMemo(() => {
    const relevantTimeslots = course.timeslots || [];
    const uniqueDays = [...new Set(relevantTimeslots.map((ts) => ts.day))];
    return uniqueDays;
  }, [course.timeslots]);
  const filteredStaffsForCourse = useMemo(() => {
    return course.staffs && course.staffs.length > 0
      ? course.staffs // Use concept-specific staff if available
      : allStaffs; // Fallback to all staff passed from parent
  }, [course.staffs, allStaffs]);

  const handleDayChange = (index, dayValue) => {
    const updatedSlot = {
      ...slots[index], // Start with the current slot data
      day: dayValue,
      fullSlot: "", // Reset dependent fields
      from: "",
      to: "",
    };
    onSlotChange(course.name, index, updatedSlot); // Tell the parent about the change
  };

  const handleTimeChange = (index, fullSlotValue) => {
    const { from, to } = parseSlotTimes(fullSlotValue);
    const updatedSlot = {
      ...slots[index],
      fullSlot: fullSlotValue,
      from: from,
      to: to,
    };
    onSlotChange(course.name, index, updatedSlot);
  };

  const handleFacultyChange = (index, value) => {
    const updatedSlot = {
      ...slots[index],
      faculty: value,
    };
    onSlotChange(course.name, index, updatedSlot);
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
        {slots.map((slot, index) => (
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
              >
                <option value="">Select Faculty</option>
                {filteredStaffsForCourse.map((staff) => (
                  <option key={staff.id} value={staff.id}>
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
const EditUser = () => {
  const { id } = useParams();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [locations, setLocations] = useState([]);
  const [books, setBooks] = useState([]);
  const [concepts, setConcepts] = useState([]);
  const [allStaffs, setAllStaffs] = useState([]);
  const [allTimeslots, setAllTimeslots] = useState([]); // This might not be strictly needed inside EditUser if CourseAssignmentBox only uses concept.timeslots
  const [speedTests, setSpeedTests] = useState([]);
  const [assessmentTests, setAssessmentTests] = useState([]);
  const [rapidTests, setRapidTests] = useState([]);
  const [slot1, setSlot1] = useState(null);
  const [slot2, setSlot2] = useState(null);
  const [slot3, setSlot3] = useState(null);
  const [slot4, setSlot4] = useState(null);
  const [formData, setFormData] = useState({
    name: "",
    roll_no: "",
    doj: "",
    email: "",
    location: "",
    type: "",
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
  const filteredConcepts = useMemo(() => {
    // Return an empty array if no location is selected or if data isn't loaded yet
    if (!formData.location || locations.length === 0 || concepts.length === 0) {
      return [];
    }

    // Find the full location object from the locations array based on the selected name
    const selectedLocation = locations.find(
      (loc) => loc.name === formData.location
    );

    // If for some reason the location isn't found, return an empty array
    if (!selectedLocation) {
      return [];
    }

    // Filter the concepts where the concept's location_id matches the selected location's id
    return concepts.filter(
      (concept) => concept.location_id === selectedLocation.id
    );
  }, [formData.location, locations, concepts]);
  useEffect(() => {
    const fetchEditData = async () => {
      setLoading(true);
      try {
        const formCreationRes = await axios.get(
          "https://darkviolet-sardine-199164.hostingersite.com/api/create-user",
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );
        let initialLocations = [];
        let initialBooks = [];
        let initialConcepts = [];
        let initialStaffs = [];
        if (formCreationRes.data.status) {
          const data = formCreationRes.data.data;
          initialLocations = data.locations || [];
          initialBooks = data.books || [];
          initialConcepts = data.concepts || [];
          initialStaffs = data.staffs || [];
          setLocations(initialLocations);
          setBooks(initialBooks);
          setConcepts(initialConcepts);
          setAllStaffs(initialStaffs);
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
        const userRes = await axios.post(
          "https://darkviolet-sardine-199164.hostingersite.com/api/view-user",
          { id },
          {
            headers: {
              Authorization: `Bearer ${token}`,
              "Content-Type": "application/json",
            },
          }
        );
        console.log("API Response:", userRes.data);
        if (userRes.data?.status_code === 200) {
          const userData = userRes.data.data.user;
          console.log("User Data:", userData);

          setUser(userData);
          const allSpeedTestIds = speedTests.map((t) => t.id);
          const allAssessmentTestIds = assessmentTests.map((t) => t.id);
          const initialFormData = {
            name: userData.name || "",
            roll_no: userData.roll_no || "",
            doj: userData.doj || "",
            email: userData.email || "",
            location: userData.location || "",
            type: userData.type || "Student",
            parent: userData.parent || "",
            dob: userData.dob || "",
            address: userData.address || "",
            sex: userData.sex || "",
            contact_1: userData.contact_1 || "",
            contact_2: userData.contact_2 || "",
            password: "",
            accessToDownloads: [],
            studentPhoto: null,
            selectedTests: {
              speed: userData.allowed_tests || [],
              assessment: userData.allowed_tests || [],
              rapid: userData.allowed_rapid_tests || [],
            },
            selectedBooks: userData.allowed_books || [],
            allowedRapidTestsTime: userData.allowed_rapid_tests_time || "",
            courseDetails: {},
          };
          if (userData.access_to_downloads === 1)
            initialFormData.accessToDownloads.push("access1");
          if (userData.access_to_downloads2 === 1)
            initialFormData.accessToDownloads.push("access2");
          if (userData.access_to_downloads3 === 1)
            initialFormData.accessToDownloads.push("access3");
          const courseDetailsFromAPI = {};
          initialConcepts.forEach((concept) => {
            const userConcept = userData.concept_slots.find(
              (cs) => cs.concept_id === concept.id
            );

            if (userConcept) {
              const slots = [];

              // This is the corrected loop
              for (let i = 1; i <= 4; i++) {
                const day = userConcept[`slot_${i}_day`] || "";
                const fullSlot = userConcept[`slot_${i}`] || ""; // e.g., "10:00 AM - 11:00 AM"
                const facultyId = userConcept[`slot_${i}_staff_id`] || "";

                const { from, to } = parseSlotTimes(fullSlot);

                slots.push({
                  day: day,
                  fullSlot: fullSlot,
                  from: from,
                  to: to,
                  faculty: String(facultyId), // Ensure faculty ID is a string for the dropdown
                });
              }

              courseDetailsFromAPI[concept.name] = {
                isActive: true,
                slots: slots,
                calibre: userConcept.level_id || null,
                fees: userConcept.fees || 0,
              };
            } else {
              // This part is for concepts the user is not enrolled in
              courseDetailsFromAPI[concept.name] = {
                isActive: false,
                slots: Array(4).fill({
                  day: "",
                  fullSlot: "",
                  from: "",
                  to: "",
                  faculty: "",
                }),
                calibre: concept.levels?.[0]?.id || null,
                fees: 0,
              };
            }
          });

          initialFormData.courseDetails = courseDetailsFromAPI;
          setFormData(initialFormData);
        }
      } catch (err) {
        console.error("Error fetching data for EditUser:", err);
        alert(
          "Failed to load user data or initial form options. Please try again."
        );
      } finally {
        setLoading(false);
      }
    };
    if (token && id) {
      fetchEditData();
    }
  }, [token, id]);
  const handleChange = (e) => {
    const { name, value, type, checked, files } = e.target;
    if (type === "checkbox") {
      setFormData((prev) => {
        if (name.startsWith("accessToDownloads")) {
          const updatedAccess = checked
            ? [...prev.accessToDownloads, value]
            : prev.accessToDownloads.filter((item) => item !== value);
          return {
            ...prev,
            accessToDownloads: updatedAccess,
          };
        }
        return prev;
      });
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
  const handleCourseToggle = (courseName) => {
    setFormData((prev) => {
      const newCourseDetails = { ...prev.courseDetails };
      const currentCourseDetails = newCourseDetails[courseName] || {};
      const newIsActive = !currentCourseDetails.isActive;
      let newCalibre = currentCourseDetails.calibre;

      if (newIsActive && (newCalibre === null || newCalibre === undefined)) {
        const concept = concepts.find((c) => c.name === courseName);
        if (concept && concept.levels && concept.levels.length > 0) {
          newCalibre = concept.levels[0].id;
        }
      }

      newCourseDetails[courseName] = {
        ...currentCourseDetails,
        isActive: newIsActive,
        calibre: newCalibre,
      };

      return {
        ...prev,
        courseDetails: newCourseDetails,
      };
    });
  };
  const handleSlotChange = (courseName, slotIndex, slotData) => {
    setFormData((prev) => {
      // Create a deep copy to avoid mutation
      const newCourseDetails = { ...prev.courseDetails };
      const course = { ...(newCourseDetails[courseName] || {}) };

      // Ensure the slots array exists and has the required length
      const currentSlots = course.slots || [];
      const updatedSlots = [...currentSlots];
      while (updatedSlots.length <= slotIndex) {
        updatedSlots.push({
          day: "",
          fullSlot: "",
          from: "",
          to: "",
          faculty: "",
        });
      }

      // Update the specific slot
      updatedSlots[slotIndex] = slotData;

      // Reassemble the copied objects
      course.slots = updatedSlots;
      newCourseDetails[courseName] = course;

      return {
        ...prev,
        courseDetails: newCourseDetails,
      };
    });
  };
  const handleCalibreChange = (courseName, calibreIdString) => {
    setFormData((prev) => {
      const newCourseDetails = { ...prev.courseDetails };
      const course = { ...(newCourseDetails[courseName] || {}) };

      course.calibre = calibreIdString === "" ? null : Number(calibreIdString);
      newCourseDetails[courseName] = course;

      return {
        ...prev,
        courseDetails: newCourseDetails,
      };
    });
  };
  const handleSubmit = async (e) => {
    e.preventDefault();
    console.log("Form Data STATE Submitted for Edit:", formData);

    if (!formData.name || !formData.email || !formData.roll_no) {
      alert("Name, Email, and Roll No are required fields.");
      return;
    }
    if (!formData.location) {
      alert("Location is a required field.");
      return;
    }
    const submitData = new FormData();
    submitData.append("id", id);
    submitData.append("name", formData.name);
    submitData.append("roll_no", formData.roll_no);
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
    if (formData.password) {
      submitData.append("password", formData.password);
    }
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
    submitData.append("allowed_tests", combinedAllowedTests.join(",") || "");
    submitData.append(
      "allowed_rapid_tests",
      Array.isArray(formData.selectedTests.rapid)
        ? formData.selectedTests.rapid.join(",")
        : ""
    );
    submitData.append(
      "allowed_books",
      Array.isArray(formData.selectedBooks)
        ? formData.selectedBooks.join(",")
        : ""
    );
    submitData.append(
      "allowed_rapid_tests_time",
      String(formData.allowedRapidTestsTime || "")
    );
    const activeConceptIds = [];
    let mainLevelIdForUser = null;

    for (const courseName in formData.courseDetails) {
      const courseDetail = formData.courseDetails[courseName];
      const concept = concepts.find((c) => c.name === courseName);

      if (courseDetail.isActive && concept) {
        activeConceptIds.push(concept.id);
        submitData.append(`fees${concept.id}`, String(courseDetail.fees || 0));

        if (
          courseDetail.calibre === null ||
          isNaN(Number(courseDetail.calibre))
        ) {
          alert(
            `Please select a Calibre (Level) for the active course: ${concept.name}`
          );
          return;
        }
        submitData.append(
          `level_id${concept.id}`,
          String(courseDetail.calibre)
        );

        if (mainLevelIdForUser === null && courseDetail.calibre !== null) {
          mainLevelIdForUser = courseDetail.calibre;
        }

        let staffAssignedForConcept = "";
        const slotsForThisConcept = courseDetail.slots || [];
        for (let i = 0; i < 4; i++) {
          const slot = slotsForThisConcept[i];
          if (slot && slot.day && slot.fullSlot && slot.faculty) {
            // Only append the slot if it has meaningful data
            submitData.append(`slot_${i + 1}`, slot.fullSlot);
            submitData.append(`slot_${i + 1}_day`, slot.day); // Make sure your backend expects this
            submitData.append(`slot_${i + 1}_staff_id`, slot.faculty); // Make sure your backend expects this

            if (!staffAssignedForConcept) {
              staffAssignedForConcept = slot.faculty;
            }
          } else {
            // Send empty strings for unassigned slots
            submitData.append(`slot_${i + 1}`, "");
            submitData.append(`slot_${i + 1}_day`, "");
            submitData.append(`slot_${i + 1}_staff_id`, "");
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
    }
    if (mainLevelIdForUser !== null) {
      submitData.append("level_id", String(mainLevelIdForUser));
    } else {
      alert(
        "An overall Level/Calibre must be selected for the user via at least one active course. Please activate at least one course and select its Calibre."
      );
      return;
    }
    console.log("FormData contents being sent for update:");
    for (let pair of submitData.entries()) {
      console.log(pair[0] + ": " + pair[1]);
    }
    try {
      const response = await axios.post(
        "https://darkviolet-sardine-199164.hostingersite.com/api/update-user",
        submitData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "multipart/form-data",
          },
        }
      );
      console.log("API Response:", response.data);
      alert("User updated successfully!");
    } catch (error) {
      console.error("Error submitting form:", error);
      if (error.response) {
        console.error("Error response data:", error.response.data);
        alert(
          `Failed to update user: ${
            error.response.data.message || "Unknown error"
          }. Details: ${error.response.data.error || ""}`
        );
      } else {
        console.error("Error with request:", error.message);
        alert("Request error: " + error.message);
      }
    }
  };
  if (loading)
    return (
      <div className="text-center p-5">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
        <p className="mt-2">Loading user data for editing...</p>
      </div>
    );
  if (!user && !loading) return <div>User not found or failed to load.</div>;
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
                  <Form.Label>Full Name</Form.Label>
                  <Form.Control
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                  />
                </Form.Group>
              </Col>
              <Col md={4} className="mb-3">
                <Form.Group>
                  <Form.Label>Roll number</Form.Label>
                  <Form.Control
                    type="text"
                    name="roll_no"
                    value={formData.roll_no}
                    readOnly
                  />
                </Form.Group>
              </Col>
              <Col md={4} className="mb-3">
                <Form.Group>
                  <Form.Label>Date of Joining</Form.Label>
                  <Form.Control
                    type="date"
                    name="doj"
                    value={formData.doj}
                    onChange={handleChange}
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
                  <Form.Label>Password</Form.Label>
                  <Form.Control
                    type="password"
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                  />
                </Form.Group>
              </Col>
              <Col md={4} className="mb-3">
                <Form.Group>
                  <Form.Label>Location</Form.Label>
                  <Form.Select
                    name="location"
                    value={formData.location}
                    onChange={handleChange}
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
                  <Form.Label>User Type</Form.Label>
                  <Form.Select
                    name="type"
                    value={formData.type}
                    onChange={handleChange}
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
                  <Form.Label>Date of Birth</Form.Label>
                  <Form.Control
                    type="date"
                    name="dob"
                    value={formData.dob}
                    onChange={handleChange}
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
                  <Form.Label>Sex</Form.Label>
                  <div>
                    <Form.Check
                      inline
                      label="Male"
                      name="sex"
                      type="radio"
                      value="Male"
                      checked={formData.sex === "Male"}
                      onChange={handleChange}
                    />
                    <Form.Check
                      inline
                      label="Female"
                      name="sex"
                      type="radio"
                      value="Female"
                      checked={formData.sex === "Female"}
                      onChange={handleChange}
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
                  {filteredConcepts.map((concept) => (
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
                        slots={
                          formData.courseDetails[concept.name]?.slots || []
                        } // Ensure this is populated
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
                  <p className="mb-0"></p>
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

export default EditUser;
