import React, { useState, useEffect, useMemo, useCallback } from "react";
import Swal from "sweetalert2";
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
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import { API_URLS } from "../../../constant/Constants";
import { TOKEN } from "../../../constant/Token";
import { addDays } from "date-fns";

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

  const getFilteredTimeslots = (day, currentIndex) => {
    if (!day) return [];

    // Slots for this day in the course
    const slotsForDay = allTimeslots.filter((ts) => ts.day === day && ts.concept_id === course.id);

    // Get all slots already selected in other rows for the same day
    const usedSlotIds = slotSelections
      .filter((s, i) => i !== currentIndex && s.day === day && s.fullSlot)
      .map((s) => s.fullSlot);

    return slotsForDay.filter((ts) => !usedSlotIds.includes(ts.id));
  };

  const daysForCourse = useMemo(() => {
    const relevantTimeslots = allTimeslots.filter(ts => ts.concept_id === course.id);
    const uniqueDays = [...new Set(relevantTimeslots.map((ts) => ts.day))];
    return uniqueDays;
  }, [allTimeslots, course.id]);
  const sendWhatsApp = (email, password, phone) => {
    if (!phone) {
      Swal.fire({
        icon: "warning",
        title: "Missing WhatsApp Number",
        text: "Please enter a valid WhatsApp number before sending.",
      });
      return;
    }

    const message = `Hello! 👋\n\nYour login details are:\n📧 Email: ${email}\n🔐 Password: ${password}\n\n- Prodigy Academy`;
    const encodedMessage = encodeURIComponent(message);
    const whatsappUrl = `https://wa.me/91${phone}?text=${encodedMessage}`;
    window.open(whatsappUrl, "_blank");
  };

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
    updatedSlots[index].fullSlot = "";
    updatedSlots[index].from = "";
    updatedSlots[index].to = "";
    setSlotSelections(updatedSlots);
    onSlotChange(course.name, index, updatedSlots[index]);
  };

  const handleTimeChange = (index, slotId) => {
    const isDuplicate = slotSelections.some(
      (s, i) =>
        i !== index &&
        s.day === slotSelections[index].day &&
        s.fullSlot === slotId
    );

    if (isDuplicate) {
      Swal.fire({
        icon: "warning",
        title: "Duplicate Slot",
        text: "You cannot select the same day and time slot more than once for the same course.",
      });
      return;
    }

    const updatedSlots = [...slotSelections];
    const selectedSlot = allTimeslots.find((ts) => ts.id === parseInt(slotId));

    updatedSlots[index].fullSlot = slotId;
    if (selectedSlot) {
      const { from, to } = parseSlotTimes(selectedSlot.slot);
      updatedSlots[index].from = from;
      updatedSlots[index].to = to;
    } else {
      updatedSlots[index].from = "";
      updatedSlots[index].to = "";
    }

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
        {slotSelections.map((slot, index) => {
          const slotLabel =
            index < 2
              ? `Primary Slot ${index + 1}`
              : `Secondary Slot ${index + 1 - 2}`;

          return (
            <Row key={index} className="align-items-center mb-3 g-2">
              <Col xs={12} md={"auto"}>
                <Form.Label className="mb-0">{slotLabel}</Form.Label>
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
                    {getFilteredTimeslots(slot.day, index).map((ts) => (
                      <option key={ts.id} value={ts.id} disabled={ts.current_occupancy >= ts.max_capacity}>
                        {ts.slot} ({ts.current_occupancy}/{ts.max_capacity})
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
                    <option key={staff.id} value={staff.id}>
                      {staff.name}
                    </option>
                  ))}
                </Form.Select>
              </Col>
            </Row>
          );
        })}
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
    menus: [],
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
  const [repeatEmail, setRepeatEmail] = useState("");
  const [openBookGroup, setOpenBookGroup] = useState(null);
  const [menuList, setMenuList] = useState([]);

  const [accessDownloadsFiles, setAccessDownloadsFiles] = useState({
    file1: null,
    file2: null,
    file3: null,
  });
  const toggleBookGroup = (groupName) => {
    setOpenBookGroup((prev) => (prev === groupName ? null : groupName));
  };

  const handleAccessDownloadFileChange = (e, fileKey) => {
    const file = e.target.files[0];
    setAccessDownloadsFiles((prev) => ({
      ...prev,
      [fileKey]: file,
    }));
  };

  useEffect(() => {
    axios.get(API_URLS.GET_MENUS, {
        headers: { Authorization: `Bearer ${TOKEN}` },
      }).then((res) => {
        if (res.data.status && Array.isArray(res.data.data)) {
          // flatten menus + submenus
          const allMenus = [];
          res.data.data.forEach((menu) => {
            allMenus.push({ id: menu.id, name: menu.title });
            if (menu.content && menu.content.length > 0) {
              menu.content.forEach((sub) => {
                allMenus.push({
                  id: sub.id,
                  name: `${menu.title} → ${sub.title}`,
                });
              });
            }
          });
          setMenuList(allMenus);
        }
      })
      .catch((err) => console.error("Error fetching menus:", err));
  }, []);

  useEffect(() => {
    document.title = "Create user | Prodigy Academy";
    const fetchInitialData = async () => {
      setLoadingInitialData(true);
      try {
        const formCreationRes = await axios.get(API_URLS.CREATE_USER, {
          headers: { Authorization: `Bearer ${TOKEN}` },
        });
        if (formCreationRes.data.status) {
          const data = formCreationRes.data.data;
          setLocations(data.locations || []);
          setBooks(data.books || []);
          setConcepts(data.concepts || []);
          setAllStaffs(data.staffs || []);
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
              fees: "",
              registrationFees: 0,
            };
          });
          setFormData((prev) => ({
            ...prev,
            roll_no: data.roll_no || "PRODIGY XXX",
            courseDetails: initialActiveCourses,
          }));
        }

        const [speedRes, assessRes, rapidRes] = await Promise.all([
          axios.get(API_URLS.GET_ALL_SPEEDTEST, {
            headers: { Authorization: `Bearer ${TOKEN}` },
          }),
          axios.get(API_URLS.GET_ALL_ASSESSMENTTEST, {
            headers: { Authorization: `Bearer ${TOKEN}` },
          }),
          axios.get(API_URLS.GET_ALL_RAPIDTEST, {
            headers: { Authorization: `Bearer ${TOKEN}` },
          }),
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

    if (TOKEN) {
      fetchInitialData();
    }
  }, [TOKEN]);
  
   useEffect(() => {
     if (!formData.location) {
       setAllTimeslots([]);
       return;
     }
     const fetchTimeslotsForLocation = async () => {
       const selectedLocation = locations.find((loc) => loc.name === formData.location);
       if (!selectedLocation) return;

       try {
         const res = await axios.post(API_URLS.GET_TIMESLOTS_BY_LOCATION, { location_id: selectedLocation.id }, { headers: { Authorization: `Bearer ${TOKEN}` } });
         if (res.data.status) {
           setAllTimeslots(res.data.data || []);
         } else {
           setAllTimeslots([]);
           console.error("Failed to fetch timeslots for location:", res.data.message);
         }
       } catch (error) {
         setAllTimeslots([]);
         console.error("Error fetching timeslots for location:", error);
       }
     };
     if (locations.length > 0) {
       fetchTimeslotsForLocation();
     }
   }, [formData.location, locations, TOKEN]);
   
  const filteredConcepts = useMemo(() => {
    if (!formData.location || locations.length === 0 || concepts.length === 0) {
      return [];
    }

    const selectedLocation = locations.find(
      (loc) => loc.name === formData.location
    );

    if (!selectedLocation) return [];

    if (formData.type === "admin") {
      return concepts; // show all concepts regardless of location
    }
    const selectedLocationId = selectedLocation.id;

    return concepts.filter(
      (concept) =>
        concept.location_ids &&
        concept.location_ids.includes(selectedLocationId)
    );
  }, [formData.location, locations, concepts, formData.type]);

  const handleChange = (e) => {
    const { name, value, type, checked, files, multiple, options } = e.target;

    if (multiple) {
      const selected = Array.from(options)
        .filter((opt) => opt.selected)
        .map((opt) => opt.value);

      let updatedSelected = [...selected];

      menuList.forEach((parent) => {
        const childIds = parent.content?.map((c) => String(c.id)) || [];
        const hasChildSelected = childIds.some((id) => updatedSelected.includes(id));

        if (hasChildSelected && !updatedSelected.includes(String(parent.id))) {
          updatedSelected.push(String(parent.id)); 
        }
      });

      setFormData((prev) => ({
        ...prev,
        [name]: updatedSelected,
      }));
    } else if (type === "checkbox") {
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

  // Locate the existing function:
  // const handleTestSelection = (testType, testId) => { ... }

  const handleTestSelection = (testType, testId) => {
    const id = Number(testId); // normalize to number

    setFormData((prev) => {
      const currentTests = prev.selectedTests[testType];
      // Check if the test is currently selected (i.e., user is about to deselect)
      const isSelected = currentTests.includes(id);
      // isSelecting is true if it's NOT in the list (meaning it's being added now)
      const isSelecting = !isSelected;

      const updatedTests = isSelected
        ? currentTests.filter((x) => x !== id) // Deselect: remove from list
        : [...currentTests, id]; // Select: add to list

      let newFormData = {
        ...prev,
        selectedTests: {
          ...prev.selectedTests,
          [testType]: updatedTests,
        },
      };

      if (testType === "assessment") {
        const currentAssessmentDates = prev.assessmentDates || {};
        let newAssessmentDates = { ...currentAssessmentDates };

        if (isSelecting) {
          // --- NEW LOGIC START: Calculate the date 45 days from today ---
          const date45DaysLater = addDays(new Date(), 45)
            .toISOString()
            .split("T")[0];

          newAssessmentDates[id] = {
            date: date45DaysLater, // Set the date 45 days later
            time: currentAssessmentDates[id]?.time || "", // Keep any existing time or default to empty
          };
          // --- NEW LOGIC END ---
        } else {
          // Deselecting the test: remove the date entry to clean up state
          const { [id]: removedEntry, ...rest } = newAssessmentDates;
          newAssessmentDates = rest;
        }

        newFormData.assessmentDates = newAssessmentDates;
      }

      return newFormData;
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
  const [rapidTestTimes, setRapidTestTimes] = useState({}); // { [testId]: value }

  const handleRapidTestTimeChange = (testId, value) => {
    setRapidTestTimes((prev) => ({
      ...prev,
      [testId]: value,
    }));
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
  const groupedBooks = useMemo(() => {
    return books.reduce((acc, book) => {
      const parts = book.name.split("-");

      if (parts.length > 2) {
        const groupCandidate = parts[1].trim();
        if (
          parts.some(
            (part, index) => index > 2 && part.trim() === groupCandidate
          )
        ) {
          console.warn("Skipping malformed book name:", book.name);
          return acc;
        }
      }

      const groupName = parts.length > 1 ? parts[1].trim() : "Other Books";

      if (!acc[groupName]) {
        acc[groupName] = [];
      }
      acc[groupName].push(book);
      return acc;
    }, {});
  }, [books]);

  const groupedSpeedTests = useMemo(() => {
    return speedTests.reduce((acc, test) => {
      const name =
        test.name || test.test_name || test.title || `Speed Test ${test.id}`;
      const parts = name.split("-").map((p) => p.trim());
      let groupName = parts.length > 1 ? parts[1] : "Other Speed Tests";
      groupName = groupName.toUpperCase();

      if (!acc[groupName]) {
        acc[groupName] = [];
      }
      acc[groupName].push(test);
      return acc;
    }, {});
  }, [speedTests]);

  const groupedAssessmentTests = useMemo(() => {
    return assessmentTests.reduce((acc, test) => {
      const name =
        test.name ||
        test.test_name ||
        test.title ||
        `Assessment Test ${test.id}`;
      const parts = name.split("-").map((p) => p.trim());
      const groupName = parts.length > 1 ? parts[1] : "Other Assessment Tests";

      if (!acc[groupName]) {
        acc[groupName] = [];
      }
      acc[groupName].push(test);
      return acc;
    }, {});
  }, [assessmentTests]);

  const sortedRapidTests = useMemo(() => {
    // Regex to capture the number before 'D' and the remaining part
    // Example: "Rapid 2D 10R" -> ['2', '10R']
    const regex = /(\d+)[Dd]\s*(.*)/;
    const numberRegex = /(\d+)/; // To extract numbers from the secondary part

    return [...rapidTests].sort((a, b) => {
      // Fallback name generation
      const nameA = a.name || a.test_name || a.title || `Rapid ${a.id}`;
      const nameB = b.name || b.test_name || b.title || `Rapid ${b.id}`;

      const matchA = nameA.match(regex);
      const matchB = nameB.match(regex);

      // Handle tests that don't match the expected naming convention
      if (!matchA || !matchB) return nameA.localeCompare(nameB);

      // 1. Primary Sort Key: The number before 'D' (e.g., 1 in 1D)
      const primaryA = parseInt(matchA[1]);
      const primaryB = parseInt(matchB[1]);

      if (primaryA !== primaryB) {
        return primaryA - primaryB;
      }

      // 2. Secondary Sort Key: The rest of the string (e.g., '15R' or 'x 1D')
      const secondaryA = matchA[2].trim();
      const secondaryB = matchB[2].trim();

      // Try numerical comparison for the secondary key (e.g., for '8R' vs '10R')
      const numMatchA = secondaryA.match(numberRegex);
      const numMatchB = secondaryB.match(numberRegex);

      if (numMatchA && numMatchB) {
        const numA = parseInt(numMatchA[1]);
        const numB = parseInt(numMatchB[1]);

        if (numA !== numB) {
          return numA - numB;
        }
      }

      // Fallback to alphabetical comparison
      return secondaryA.localeCompare(secondaryB);
    });
  }, [rapidTests]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    console.log("Form Data STATE Submitted:", formData);

    // Basic validations
    if (!formData.name || !rollNoFromServer) {
      alert("Name, and Roll No are required fields.");
      return;
    }

    if (!formData.location) {
      alert("Location is a required field.");
      return;
    }

    if (rollNoFromServer === "PRODIGY XXX") {
      alert("Roll number is not properly generated. Please try again.");
      return;
    }

    if (formData.doj) {
      const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
      if (!dateRegex.test(formData.doj)) {
        alert("Please enter a valid Date of Joining in YYYY-MM-DD format.");
        return;
      }
    }
    
    const submitObj = {
        ...formData,
        type: formData.type || "student",
      };

    const submitData = new FormData();
    submitData.append("name", submitObj.name);
    submitData.append("roll_no", rollNoFromServer);
    submitData.append("doj", submitObj.doj);
    submitData.append("email", submitObj.email);
    submitData.append("location", submitObj.location);
    submitData.append("type", submitObj.type);
    submitData.append("parent", submitObj.parent);
    submitData.append("dob", submitObj.dob);
    submitData.append("address", submitObj.address);
    submitData.append("sex", submitObj.sex);
    submitData.append("contact_1", submitObj.contact_1);
    submitData.append("contact_2", submitObj.contact_2);
    submitData.append("password", submitObj.password);
    submitData.append("registrationFees", submitObj.registrationFees);

    submitData.append(
      "access_to_downloads",
      submitObj.accessToDownloads.includes("access1") ? "1" : "0"
    );
    submitData.append(
      "access_to_downloads2",
      submitObj.accessToDownloads.includes("access2") ? "1" : "0"
    );
    submitData.append(
      "access_to_downloads3",
      submitObj.accessToDownloads.includes("access3") ? "1" : "0"
    );

    const combinedAllowedTests = [
      ...submitObj.selectedTests.speed,
      ...submitObj.selectedTests.assessment,
    ];
    submitData.append("allowed_tests", combinedAllowedTests.join(",") || "");
    submitData.append(
      "allowed_rapid_tests",
      submitObj.selectedTests.rapid.join(",") || ""
    );
    submitData.append("allowed_books", submitObj.selectedBooks.join(",") || "");
    submitData.append(
      "allowed_rapid_tests_time",
      String(submitObj.allowedRapidTestsTime || "")
    );

    const assmtExpiryInfoArray = Object.entries(
      submitObj.assessmentDates || {}
    ).map(([testId, { date, time }]) => ({
      test_id: String(testId),
      expiry_date: date || "",
      expiry_time: time || "",
    }));

    submitData.append(
      "assmt_expiry_info",
      JSON.stringify(assmtExpiryInfoArray)
    );

    // Prepare rapid test times array for backend
    const rapidTestTimeArray = Object.entries(rapidTestTimes).map(
      ([testId, timeValue]) => ({
        test_id: String(testId),
        time: timeValue || "", // store empty string if not selected
      })
    );

    // Serialize as JSON for backend
    submitData.append("rapid_test_times", JSON.stringify(rapidTestTimeArray));

    const activeConceptIds = [];
    let mainLevelIdForUser = null;

    for (const courseName in submitObj.courseDetails) {
      const courseDetail = submitObj.courseDetails[courseName];
      const concept = concepts.find((c) => c.name === courseName);

      if (courseDetail.isActive && concept) {
        activeConceptIds.push(concept.id);
        submitData.append(
          `registrationFees${concept.id}`,
          String(courseDetail.registrationFees || 0)
        );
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

        // --- NEW: send slot and slot staff params ---
        const slotsForThisConcept = courseDetail.slots || [];
        let staffAssignedForConcept = "";

        for (let i = 0; i < 4; i++) {
          const slot = slotsForThisConcept[i];

          submitData.append(`slot_${i + 1}`, slot?.fullSlot || "");
          submitData.append(`slot_${i + 1}_staff`, slot?.faculty || "");

          if (!staffAssignedForConcept && slot?.faculty) {
            staffAssignedForConcept = slot.faculty;
          }
        }

        // Optional: first assigned staff for backward compatibility
        submitData.append("staff_assigned", staffAssignedForConcept || "");
      }
    }

    activeConceptIds.forEach((conceptId) => {
      submitData.append("chkConcept[]", String(conceptId));
    });

    if (submitObj.studentPhoto instanceof File) {
      submitData.append("student_photo", submitObj.studentPhoto);
    }
    if (accessDownloadsFiles.file1)
      submitData.append("document_one", accessDownloadsFiles.file1);
    if (accessDownloadsFiles.file2)
      submitData.append("document_two", accessDownloadsFiles.file2);
    if (accessDownloadsFiles.file3)
      submitData.append("document_three", accessDownloadsFiles.file3);

    if (mainLevelIdForUser !== null) {
      submitData.append("level_id", String(mainLevelIdForUser));
    } else {
      if (submitObj.type === "student") {
        Swal.fire({
          icon: "warning",
          title: "Please choose at least one concept",
        });
        return;
      }
    }

    if (submitObj.type === "student") {
      for (const courseName in submitObj.courseDetails) {
        const courseDetail = submitObj.courseDetails[courseName];
        const concept = concepts.find((c) => c.name === courseName);

        if (courseDetail.isActive && concept) {
          const slots = courseDetail.slots || [];

          const hasValidSlot = slots.some(s => s.day && s.fullSlot);
          if (!hasValidSlot) {
            Swal.fire({
              icon: "warning",
              title: "Slot Required",
              text: `Please assign at least one valid day and timeslot for ${concept.name}.`,
            });
            return;
          }

          for (let i = 0; i < slots.length; i++) {
            const s = slots[i];
            const slotLabel = `Slot ${i + 1}`;

            if (s.day && !s.fullSlot) {
              Swal.fire({
                icon: "warning",
                title: "Timeslot Required",
                text: `Please assign a timeslot for ${concept.name}, ${slotLabel} - ${s.day}.`,
              });
              return;
            }

            if (s.day && s.fullSlot && !s.faculty) {
              Swal.fire({
                icon: "warning",
                title: "Faculty Required",
                text: `Please assign a faculty for ${concept.name}, ${slotLabel}.`,
              });
              return;
            }

            if (!courseDetail.fees || Number(courseDetail.fees) <= 0) {
              Swal.fire({
                icon: "warning",
                title: "Fees Required",
                text: `Please enter the monthly fee for ${concept.name}.`,
              });
              return;
            }
          }
        }
      }
    }

    if (submitObj.type === "staff" && submitObj.menus.length > 0) {
      submitData.append("allowed_menus", submitObj.menus.join(","));
    }


    try {
      const response = await axios.post(API_URLS.SAVE_USER, submitData, {
        headers: {
          Authorization: `Bearer ${TOKEN}`,
          "Content-Type": "multipart/form-data",
        },
      });

      Swal.fire({
        title: "Success!",
        text: "User and access downloads saved successfully.",
        icon: "success",
        confirmButtonText: "OK",
      }).then(() => {
        window.history.back();
      });
    } catch (error) {
      console.error("Error submitting form:", error);
      Swal.fire({
        title: "Error!",
        text: error.response?.data?.error || error.message,
        icon: "error",
        confirmButtonText: "Try Again",
      });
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

  const handleDateTimeChange = (testId, field, value) => {
    setFormData((prev) => ({
      ...prev,
      assessmentDates: {
        ...prev.assessmentDates,
        [testId]: {
          ...prev.assessmentDates?.[testId],
          [field]: value,
        },
      },
    }));
  };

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
          <li className="breadcrumb-item active">Create User</li>
        </ol>
      </div>

      <Form onSubmit={handleSubmit}>
        <Card>
          <Card.Header className="d-block">
            <Row>
              {/* <Card.Title>Create User</Card.Title> */}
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
                    <option value="student">Student</option>
                    <option value="admin">Admin</option>
                    <option value="staff">Faculty</option>
                  </Form.Select>
                </Form.Group>
              </Col>
              {formData.type === "staff" && (
                <Col md={4} className="mb-3">
                  <Form.Group>
                    <Form.Label>
                      Allowed Menus <span className="text-danger">*</span>
                    </Form.Label>
                    <Form.Select
                      name="menus"
                      multiple
                      value={formData.menus}
                      onChange={handleChange}
                      required
                      style={{ height: "220px" }}
                    >
                      {menuList.map((menu) => (
                        <option key={menu.id} value={menu.id}>
                          {menu.name}
                        </option>
                      ))}
                    </Form.Select>
                  </Form.Group>
                </Col>
              )}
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
            </Row>
            <div className="text-end">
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
                    // style={{ textTransform: "uppercase" }}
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
              .
              <Col md={3} className="mb-3">
                <Form.Group controlId="doj">
                  <Form.Label>
                    Date of Joining <span className="text-danger">*</span>
                  </Form.Label>
                  <DatePicker
                    selected={formData.doj ? new Date(formData.doj) : null}
                    onChange={(date) =>
                      handleChange({
                        target: {
                          name: "doj",
                          value: date.toLocaleDateString("en-CA"),
                        },
                      })
                    }
                    dateFormat="yyyy-MM-dd"
                    className="form-control"
                    placeholderText="Select date"
                    maxDate={new Date()}
                    required
                  />
                </Form.Group>
              </Col>
              <Col md={4} className="mb-3">
                <Form autoComplete="off">
                  {/* Dummy hidden inputs to confuse Chrome autofill */}
                  <input
                    type="text"
                    name="hidden_username"
                    autoComplete="username"
                    style={{ display: "none" }}
                  />
                  <input
                    type="password"
                    name="hidden_password"
                    autoComplete="new-password"
                    style={{ display: "none" }}
                  />

                  <Form.Group>
                    <Form.Label>E-mail Address</Form.Label>
                    <Form.Control
                      type="email"
                      name="email"
                      autoComplete="new-email"
                      value={formData.email}
                      onChange={handleChange}
                    />
                  </Form.Group>
                </Form>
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
            </Row>

            <Row className="my-4">
              <Col xs={6} lg={3} className="mb-2">
                <Dropdown>
                  <Dropdown.Toggle variant="primary" id="d-b" className="w-100">
                    Books
                  </Dropdown.Toggle>
                  <Dropdown.Menu
                    style={{
                      maxHeight: "300px",
                      overflowY: "auto",
                      minWidth: "350px",
                    }}
                  >
                    {Object.entries(groupedBooks).map(
                      ([groupName, booksInGroup]) => (
                        <div key={groupName}>
                          <Dropdown.Header
                            className="text-uppercase fw-bold pt-2 pb-1"
                            style={{
                              cursor: "pointer",
                              backgroundColor:
                                openBookGroup === groupName
                                  ? "#e9ecef"
                                  : "transparent",
                              display: "flex",
                              justifyContent: "space-between",
                              alignItems: "center",
                            }}
                            onClick={(e) => {
                              e.stopPropagation();
                              toggleBookGroup(groupName);
                            }}
                          >
                            {groupName}
                            <span>
                              {openBookGroup === groupName ? "▲" : "▼"}
                            </span>
                          </Dropdown.Header>

                          {openBookGroup === groupName && (
                            <div style={{ paddingLeft: "0.5rem" }}>
                              {booksInGroup.map((b) => (
                                <Dropdown.Item
                                  as="div"
                                  key={b.id}
                                  onClick={(e) => e.stopPropagation()}
                                  className="py-1" // Use minimal vertical padding
                                >
                                  <Form.Check
                                    type="checkbox"
                                    // Use style on label to prevent wrapping if needed, but often removing width fixes it.
                                    label={
                                      <span style={{ whiteSpace: "nowrap" }}>
                                        {b.name}
                                      </span>
                                    }
                                    checked={formData.selectedBooks.includes(
                                      b.id
                                    )}
                                    onChange={() => handleBookSelection(b.id)}
                                  />
                                </Dropdown.Item>
                              ))}
                            </div>
                          )}
                          <Dropdown.Divider className="my-1" />
                        </div>
                      )
                    )}
                  </Dropdown.Menu>
                </Dropdown>
              </Col>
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
                    style={{
                      maxHeight: "300px",
                      overflowY: "auto",
                      minWidth: "350px",
                    }}
                  >
                    {Object.entries(groupedSpeedTests).map(
                      ([groupName, testsInGroup]) => (
                        <div key={groupName}>
                          <Dropdown.Item
                            as="div"
                            className="d-flex justify-content-between align-items-center fw-normal"
                            style={{
                              cursor: "pointer",
                              textTransform: "uppercase",
                              padding: "0.5rem 1rem",
                              backgroundColor:
                                openBookGroup === `speed-${groupName}`
                                  ? "#f0f0f0"
                                  : "transparent",
                              borderBottom: "1px solid #dee2e6",
                            }}
                            onClick={(e) => {
                              e.stopPropagation();
                              toggleBookGroup(`speed-${groupName}`);
                            }}
                          >
                            {groupName}
                            <span>
                              {openBookGroup === `speed-${groupName}`
                                ? "▲"
                                : "▼"}
                            </span>
                          </Dropdown.Item>

                          {openBookGroup === `speed-${groupName}` && (
                            <div style={{ paddingLeft: "1.5rem" }}>
                              {testsInGroup.map((t) => (
                                <Dropdown.Item
                                  as="div"
                                  key={t.id}
                                  onClick={(e) => e.stopPropagation()}
                                  className="py-1"
                                >
                                  <Form.Check
                                    type="checkbox"
                                    label={
                                      <span style={{ whiteSpace: "nowrap" }}>
                                        {t.name || t.test_name || t.title}
                                      </span>
                                    }
                                    checked={formData.selectedTests.speed.includes(
                                      t.id
                                    )}
                                    onChange={() =>
                                      handleTestSelection("speed", t.id)
                                    }
                                  />
                                </Dropdown.Item>
                              ))}
                            </div>
                          )}
                        </div>
                      )
                    )}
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
                    style={{
                      maxHeight: "300px",
                      overflowY: "auto",
                      minWidth: "350px",
                    }}
                  >
                    {/* --- NEW: Grouped Assessment Tests --- */}
                    {Object.entries(groupedAssessmentTests).map(
                      ([groupName, testsInGroup]) => (
                        <div key={groupName}>
                          <Dropdown.Header
                            className="text-uppercase fw-bold pt-2 pb-1"
                            style={{
                              cursor: "pointer",
                              backgroundColor:
                                openBookGroup === `assessment-${groupName}` // Use a unique key
                                  ? "#e9ecef"
                                  : "transparent",
                              display: "flex",
                              justifyContent: "space-between",
                              alignItems: "center",
                            }}
                            onClick={(e) => {
                              e.stopPropagation();
                              toggleBookGroup(`assessment-${groupName}`); // Toggle with unique key
                            }}
                          >
                            {groupName}
                            <span>
                              {openBookGroup === `assessment-${groupName}`
                                ? "▲"
                                : "▼"}
                            </span>
                          </Dropdown.Header>

                          {openBookGroup === `assessment-${groupName}` && (
                            <div style={{ paddingLeft: "0.5rem" }}>
                              {testsInGroup.map((t) => {
                                const isSelected =
                                  formData.selectedTests.assessment.includes(
                                    t.id
                                  );

                                return (
                                  <Dropdown.Item
                                    as="div"
                                    key={t.id}
                                    onClick={(e) => e.stopPropagation()}
                                    className="py-1"
                                  >
                                    <Form.Check
                                      type="checkbox"
                                      label={
                                        <span style={{ whiteSpace: "nowrap" }}>
                                          {t.name || t.test_name || t.title}
                                        </span>
                                      }
                                      checked={isSelected}
                                      onChange={() =>
                                        handleTestSelection("assessment", t.id)
                                      }
                                    />

                                    {/* Show Date & Time pickers only when selected (Kept existing logic) */}
                                    {isSelected && (
                                      <div
                                        className="d-flex align-items-center mt-2 gap-2"
                                        style={{ paddingLeft: "1.5rem" }}
                                      >
                                        {/* Date Picker */}
                                        <DatePicker
                                          selected={
                                            formData.assessmentDates?.[t.id]
                                              ?.date
                                              ? new Date(
                                                  formData.assessmentDates[
                                                    t.id
                                                  ].date
                                                )
                                              : null
                                          }
                                          onChange={(date) =>
                                            handleDateTimeChange(
                                              t.id,
                                              "date",
                                              date
                                                ? date
                                                    .toISOString()
                                                    .split("T")[0]
                                                : ""
                                            )
                                          }
                                          dateFormat="yyyy-MM-dd"
                                          placeholderText="Select Date"
                                          className="form-control form-control-sm"
                                          minDate={new Date()}
                                        />

                                        {/* Time Picker */}
                                        <Form.Control
                                          type="time"
                                          size="sm"
                                          value={
                                            formData.assessmentDates?.[t.id]
                                              ?.time || ""
                                          }
                                          onChange={(e) =>
                                            handleDateTimeChange(
                                              t.id,
                                              "time",
                                              e.target.value
                                            )
                                          }
                                        />
                                      </div>
                                    )}
                                  </Dropdown.Item>
                                );
                              })}
                            </div>
                          )}
                          <Dropdown.Divider className="my-1" />
                        </div>
                      )
                    )}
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
                  <Dropdown.Menu
                    className="p-2"
                    style={{ maxHeight: "400px", overflowY: "auto" }}
                  >
                    {sortedRapidTests.map((t) => {
                      const isSelected = formData.selectedTests.rapid.includes(
                        t.id
                      );

                      return (
                        <Dropdown.Item
                          as="div"
                          key={t.id}
                          onClick={(e) => e.stopPropagation()}
                          className="mb-2"
                        >
                          <div className="d-flex align-items-center justify-content-between">
                            <Form.Check
                              type="checkbox"
                              label={
                                t.name ||
                                t.test_name ||
                                t.title ||
                                `Rapid ${t.id}`
                              }
                              checked={isSelected}
                              onChange={() =>
                                handleTestSelection("rapid", t.id)
                              }
                            />
                            {isSelected && (
                              <Form.Select
                                size="sm"
                                value={rapidTestTimes[t.id] || ""}
                                onChange={(e) =>
                                  handleRapidTestTimeChange(
                                    t.id,
                                    e.target.value
                                  )
                                }
                                style={{ width: "120px" }}
                              >
                                <option value="">Select Time</option>
                                <option value="250">0.25 Secs</option>
                                <option value="500">0.5 Secs</option>
                                <option value="750">0.75 Secs</option>
                                <option value="1000">1 Secs</option>
                                <option value="1250">1.25 Secs</option>
                                <option value="1500">1.5 Secs</option>
                                <option value="1750">1.75 Secs</option>
                                <option value="2000">2 Secs</option>
                                <option value="2250">2.25 Secs</option>
                                <option value="2500">2.5 Secs</option>
                                <option value="2750">2.75 Secs</option>
                                <option value="3000">3 Secs</option>
                                <option value="3250">3.25 Secs</option>
                                <option value="3500">3.5 Secs</option>
                                <option value="3750">3.75 Secs</option>
                                <option value="4000">4 Secs</option>
                                <option value="4250">4.25 Secs</option>
                                <option value="4500">4.5 Secs</option>
                                <option value="4750">4.75 Secs</option>
                                <option value="5000">5 Secs</option>
                                <option value="5250">5.25 Secs</option>
                                <option value="5500">5.5 Secs</option>
                                <option value="5750">5.75 Secs</option>
                                <option value="6000">6 Secs</option>
                                <option value="6250">6.25 Secs</option>
                                <option value="6500">6.5 Secs</option>
                                <option value="6750">6.75 Secs</option>
                                <option value="7000">7 Secs</option>
                                <option value="7250">7.25 Secs</option>
                                <option value="7500">7.5 Secs</option>
                                <option value="7750">7.75 Secs</option>
                                <option value="8000">8 Secs</option>
                              </Form.Select>
                            )}
                          </div>
                        </Dropdown.Item>
                      );
                    })}
                  </Dropdown.Menu>
                </Dropdown>
              </Col>
            </Row>

            <Row>
              <Col md={4} className="mb-3">
                <Form.Group>
                  <Form.Label>Parent's Name <span className="text-danger">*</span></Form.Label>
                  <Form.Control
                    type="text"
                    name="parent"
                    value={formData.parent}
                    onChange={handleChange}
                    required
                  />
                </Form.Group>
              </Col>
              <Col md={3} className="mb-3">
                <Form.Group className="mb-3" controlId="dob">
                  <Form.Label>
                    Date of Birth <span className="text-danger">*</span>
                  </Form.Label>
                  <DatePicker
                    selected={formData.dob ? new Date(formData.dob) : null}
                    onChange={(date) =>
                      handleChange({
                        target: {
                          name: "dob",
                          value: date.toLocaleDateString("en-CA"),
                        },
                      })
                    }
                    dateFormat="yyyy-MM-dd"
                    className="form-control"
                    placeholderText="Select date"
                    maxDate={new Date()}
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
                      label={
                        <>
                          <i className="fa-solid fa-child text-primary me-1"></i>{" "}
                          Male
                        </>
                      }
                      name="sex"
                      type="radio"
                      value="Male"
                      checked={formData.sex === "Male"}
                      onChange={handleChange}
                      required
                    />
                    <Form.Check
                      inline
                      label={
                        <>
                          <i className="fa-solid fa-child text-danger me-1"></i>{" "}
                          Female
                        </>
                      }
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
                  <Form.Label>Contact </Form.Label>
                  <Form.Control
                    type="tel"
                    name="contact_1"
                    value={formData.contact_1}
                    onChange={(e) => {
                      const onlyNumbers = e.target.value.replace(/\D/g, "");
                      setFormData((prev) => ({
                        ...prev,
                        contact_1: onlyNumbers,
                      }));
                    }}
                    // required
                    maxLength={10}
                  />
                </Form.Group>
              </Col>
              <Col md={4} className="mb-3">
                <Form.Group>
                  <Form.Label>WhatsApp <span className="text-danger">*</span></Form.Label>
                  <InputGroup>
                    <Form.Control
                      type="tel"
                      name="contact_2"
                      value={formData.contact_2}
                      onChange={(e) => {
                        const onlyNumbers = e.target.value.replace(/\D/g, "");
                        setFormData((prev) => ({
                          ...prev,
                          contact_2: onlyNumbers,
                        }));
                      }}
                      required
                      maxLength={10}
                      placeholder="Enter WhatsApp number"
                    />
                  </InputGroup>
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
                  <Form.Label>Choose Student Photo (Max : 3MB) </Form.Label>
                  <Form.Control
                    type="file"
                    name="studentPhoto"
                    onChange={(e) => {
                      const file = e.target.files[0];
                      if (file) {
                        const maxSizeMB = 3;
                        const fileSizeMB = file.size / 1024 / 1024;
                        if (fileSizeMB > maxSizeMB) {
                          alert(
                            `File size should be less than ${maxSizeMB} MB.`
                          );
                          e.target.value = "";
                          return;
                        }
                        handleChange(e);
                      }
                    }}
                    // required
                  />
                </Form.Group>
              </Col>
            </Row>

            {formData.location && formData.type !== "admin" && (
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
                        onSlotChange={handleSlotChange}
                        onCalibreChange={handleCalibreChange}
                      />

                      {formData.courseDetails[concept.name]?.isActive && (
                        <>
                          <Form.Group className="mb-3">
                            <Form.Label>Select Calibre (Level)</Form.Label>
                            <Form.Select
                              value={
                                formData.courseDetails[concept.name]?.calibre ||
                                ""
                              }
                              onChange={(e) =>
                                handleCalibreChange(
                                  concept.name,
                                  e.target.value
                                )
                              }
                              required
                            >
                              <option value="">Select Level</option>
                              {concept.levels.map((level) => (
                                <option key={level.id} value={level.id}>
                                  {level.name}
                                </option>
                              ))}
                            </Form.Select>
                          </Form.Group>

                          {/* --- FEES INPUT --- */}
                          <Form.Group className="mb-3">
                            <Form.Label>Monthly Fee<span className="text-danger">*</span></Form.Label>
                            <Form.Control
                              type="number"
                              value={formData.courseDetails[concept.name]?.fees || ""}
                              onChange={(e) =>
                                setFormData((prev) => ({
                                  ...prev,
                                  courseDetails: {
                                    ...prev.courseDetails,
                                    [concept.name]: {
                                      ...prev.courseDetails[concept.name],
                                      fees: e.target.value,
                                    },
                                  },
                                }))
                              }
                              placeholder="Enter fees"
                              min={0}
                            />
                          </Form.Group>
                          {/* --- REGISTRATION FEES INPUT --- */}
                          <Form.Group className="mb-3">
                            <Form.Label>Registration Fees</Form.Label>
                            <Form.Control
                              type="number"
                              value={
                                formData.courseDetails[concept.name]
                                  ?.registrationFees || ""
                              }
                              onChange={(e) =>
                                setFormData((prev) => ({
                                  ...prev,
                                  courseDetails: {
                                    ...prev.courseDetails,
                                    [concept.name]: {
                                      ...prev.courseDetails[concept.name],
                                      registrationFees: Number(e.target.value), // convert to number
                                    },
                                  },
                                }))
                              }
                            />
                          </Form.Group>
                        </>
                      )}
                    </Col>
                  ))}
                </Row>

                <div className="d-flex justify-content-between align-items-center mt-3">
                  <p className="mb-0">
                    <span className="text-danger">*</span> - Required fields
                  </p>
                  <div>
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
