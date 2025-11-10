import React, { useEffect, useState, useMemo, useCallback } from "react";
import Swal from "sweetalert2";
import {
  Row,
  Col,
  Card,
  Form,
  Button,
  InputGroup,
  Dropdown,
  Badge,
} from "react-bootstrap";
import { Link, useParams } from "react-router-dom";
import axios from "axios";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import { API_URLS } from "../../../constant/Constants";
import { TOKEN } from "../../../constant/Token";
import { addDays } from "date-fns";
import Select from "react-select";

const parseSlotTimes = (fullSlot) => {
  if (!fullSlot) return { from: "", to: "" };
  const strSlot = String(fullSlot);
  const parts = strSlot.split(" - ");
  return { from: parts[0] || "", to: parts[1] || "" };
};
const sendWhatsApp = (email, password, phone, name, rollNo, type, location) => {
  if (!phone) {
    Swal.fire({
      icon: "warning",
      title: "Missing WhatsApp Number",
      text: "Please enter a valid WhatsApp number before sending.",
    });
    return;
  }

  const message = `👋 *Hello ${name || ""}!* 

Your details for *Prodigy Academy* are below:

🆔 *Roll Number:* ${rollNo || "N/A"}
📍 *Location:* ${location || "N/A"}
🎓 *User Type:* ${type || "N/A"}

📧 *Email:* ${email || "N/A"}

✨ Please keep these details safe and do not share them with others.
`;

  const encodedMessage = encodeURIComponent(message);
  const whatsappUrl = `https://wa.me/91${phone}?text=${encodedMessage}`;
  window.open(whatsappUrl, "_blank");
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

  const getFilteredTimeslots = useCallback(
    (day) => {
      // console.group(
      //   `  CourseAssignmentBox (${course.name}): getFilteredTimeslots for day "${day}"`
      // );
      // console.log(
      //   "    Concept's ALL timeslots (`course.timeslots`):",
      //   course.timeslots
      // );
      if (!day) {
        // console.log("    No day selected. Returning empty array.");
        console.groupEnd();
        return [];
      }
      const filtered = allTimeslots.filter((ts) => ts.day === day && ts.concept_id === course.id);
      return filtered;
    },
    [allTimeslots, course.id]
  );

  const daysForCourse = useMemo(() => {
    const relevantTimeslots = allTimeslots.filter(ts => ts.concept_id === course.id);
    const uniqueDays = [...new Set(relevantTimeslots.map((ts) => ts.day))];
    return uniqueDays;
  }, [allTimeslots, course.id]);

  const filteredStaffsForCourse = useMemo(() => {
    return course.staffs && course.staffs.length > 0
      ? course.staffs
      : allStaffs;
  }, [course.staffs, allStaffs]);

  const handleDayChange = (index, dayValue) => {
    const updatedSlot = {
      ...slots[index],
      day: dayValue,
      fullSlot: "",
      from: "",
      to: "",
    };
    onSlotChange(course.name, index, updatedSlot);
  };

  const handleTimeChange = (index, slotId) => {
    const selectedDay = slots[index].day;

    if (!selectedDay || !slotId) return;

    const selectedTimeslot = allTimeslots.find(
      (ts) => ts.id === parseInt(slotId)
    );

    if (!selectedTimeslot) return;

    // Check for duplicates
    const isDuplicate = slots.some(
      (s, i) =>
        i !== index && s.day === selectedDay && s.timeslotId === slotId
    );

    if (isDuplicate) {
      Swal.fire({
        icon: "warning",
        title: "Duplicate Slot",
        text: "You cannot select the same day and time slot more than once for the same course.",
      });
      return;
    }

    const { from, to } = parseSlotTimes(selectedTimeslot.slot)

    const updatedSlot = {
      ...slots[index],
      fullSlot: selectedTimeslot.slot,
      from,
      to,
      timeslotId: selectedTimeslot.id, // store the id if needed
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
                  value={slot.timeslotId || ""}
                  onChange={(e) => handleTimeChange(index, e.target.value)}
                >
                  <option value="">Select Time</option>
                  {/* The core filtering happens here */}
                  {getFilteredTimeslots(slot.day).map((ts) => (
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
  const [timeslots, setTimeslots] = useState([]);
  const [selectedSlots, setSelectedSlots] = useState([]);
  const [selectedMigSlots, setSelectedMigSlots] = useState([]);
  const { id } = useParams();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [locations, setLocations] = useState([]);
  const [books, setBooks] = useState([]);
  const [concepts, setConcepts] = useState([]);
  const [allStaffs, setAllStaffs] = useState([]);
  const [allTimeslots, setAllTimeslots] = useState([]);
  const [speedTests, setSpeedTests] = useState([]);
  const [assessmentTests, setAssessmentTests] = useState([]);
  const [rapidTests, setRapidTests] = useState([]);
  const [slot1, setSlot1] = useState(null);
  const [slot2, setSlot2] = useState(null);
  const [slot3, setSlot3] = useState(null);
  const [slot4, setSlot4] = useState(null);
  const [openBookGroup, setOpenBookGroup] = useState(null);
  const [menus, setMenus] = useState([]);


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
    registrationFees: "",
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
    assessmentDates: {},
    menus: [],
  });
  const toggleBookGroup = (groupName) => {
    setOpenBookGroup((prev) => (prev === groupName ? null : groupName));
  };

  const filteredConcepts = useMemo(() => {
    if (!formData.location || locations.length === 0 || concepts.length === 0) {
      return [];
    }

    const selectedLocation = locations.find(
      (loc) => loc.name === formData.location
    );
    if (!selectedLocation) {
      return [];
    }
    const selectedLocationId = selectedLocation.id;
    if (formData.type === "admin") {
      return concepts;
    }
    return concepts.filter(
      (concept) =>
        concept.location_ids &&
        concept.location_ids.includes(selectedLocationId)
    );
  }, [formData.location, locations, concepts, formData.type]);

  useEffect(() => {
    const fetchEditData = async () => {
      setLoading(true);
      try {
        const formCreationRes = await axios.get(API_URLS.CREATE_USER, {
          headers: { Authorization: `Bearer ${TOKEN}` },
        });

        const initialLocations = formCreationRes.data.data.locations || [];
        const initialBooks = formCreationRes.data.data.books || [];
        const initialConcepts = formCreationRes.data.data.concepts || [];
        const initialStaffs = formCreationRes.data.data.staffs || [];

        setLocations(initialLocations);
        setBooks(initialBooks);
        setConcepts(initialConcepts);
        setAllStaffs(initialStaffs);

        const timeslotRes = await fetch(API_URLS.GET_TIMESLOTS_USERS_CONCEPT, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ user_id: id }),
        });
        const timeslotData = await timeslotRes.json();
        let formattedTimeslots = [];
        if (timeslotData.status && Array.isArray(timeslotData.data)) {
          formattedTimeslots = timeslotData.data.map((slot) => ({
            value: slot.id,
            label: `${slot.concept ? slot.concept.name + " | " : ""}${slot.day} | ${slot.slot} | (${slot.current_occupancy}/${slot.max_capacity}) `,
            isDisabled: slot.current_occupancy >= slot.max_capacity,
          }));
          setTimeslots(formattedTimeslots);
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

        const fetchedSpeedTests = speedRes.data.data || [];
        const fetchedAssessmentTests = assessRes.data.data || [];
        const fetchedRapidTests = rapidRes.data.data || [];

        setSpeedTests(fetchedSpeedTests);
        setAssessmentTests(fetchedAssessmentTests);
        setRapidTests(fetchedRapidTests);

        const userRes = await axios.post(
          API_URLS.VIEW_USER,
          { id },
          { headers: { Authorization: `Bearer ${TOKEN}` } }
        );

        const userData = userRes.data.data.user;

// ✅ Parse allowed_menus (comma-separated string → number array)
let allowedMenuIds = [];
if (userData.allowed_menus && typeof userData.allowed_menus === "string") {
  allowedMenuIds = userData.allowed_menus
    .split(",")
    .filter(Boolean)
    .map((id) => parseInt(id, 10));
}

// ✅ For staff with no menus, allow selection (empty)
if (userData.type === "staff" && allowedMenuIds.length === 0) {
  allowedMenuIds = [];
}

// ✅ Fetch all menus, then set selected based on allowed_menus
axios
  .get(API_URLS.GET_MENUS, {
    headers: { Authorization: `Bearer ${TOKEN}` },
  })
  .then((res) => {
    if (res.data.status && Array.isArray(res.data.data)) {
      // Flatten parent + child menus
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

      // ✅ Set both menus and pre-selected allowed ones
      setMenus(allMenus);

      // Pre-select if allowed_menus exist
      setFormData((prev) => ({
        ...prev,
        menus: allowedMenuIds.length > 0 ? allowedMenuIds : [],
      }));
    }
  })
  .catch((err) => console.error("Error fetching menus:", err));

        // --- START: ADD THIS NEW BLOCK ---
        let timeslotsForLocation = [];
        const userLocation = initialLocations.find((loc) => loc.name.toLowerCase().trim() === userData.location.toLowerCase().trim());
        if (userLocation) {
          try {
            const timeslotRes = await axios.post(API_URLS.GET_TIMESLOTS_BY_LOCATION, { location_id: userLocation.id }, { headers: { Authorization: `Bearer ${TOKEN}` } });
            if (timeslotRes.data.status) {
              timeslotsForLocation = timeslotRes.data.data || [];
              setAllTimeslots(timeslotsForLocation); // This updates the state for the
              CourseAssignmentBox;
            }
          } catch (e) {
            console.error("Error fetching timeslots for location", e);
          }
        }
        // --- END: ADD THIS NEW BLOCK ---
        setUser(userData);
        document.title = `${userData.name} - Edit User`;

        const userAllowedTestIds = Array.isArray(userData.allowed_tests)
          ? userData.allowed_tests.map(Number)
          : String(userData.allowed_tests || "")
              .split(",")
              .filter(Boolean) // Filter out any empty strings that might result from split
              .map(Number);

        const userAllowedRapidTestIds = Array.isArray(
          userData.allowed_rapid_tests
        )
          ? userData.allowed_rapid_tests.map(Number)
          : String(userData.allowed_rapid_tests || "")
              .split(",")
              .filter(Boolean)
              .map(Number);

        // Filter the user's allowed tests against the full lists of available tests
        const initialSelectedSpeedTests = userAllowedTestIds.filter((testId) =>
          fetchedSpeedTests.some((st) => st.id === testId)
        );

        const initialSelectedAssessmentTests = userAllowedTestIds.filter(
          (testId) => fetchedAssessmentTests.some((at) => at.id === testId)
        );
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
            speed: initialSelectedSpeedTests, // Use the correctly filtered list
            assessment: initialSelectedAssessmentTests,
            rapid: Array.isArray(userData.allowed_rapid_tests)
              ? userData.allowed_rapid_tests
              : String(userData.allowed_rapid_tests || "")
                  .split(",")
                  .map(Number),
          },

          selectedBooks: Array.isArray(userData.allowed_books)
            ? userData.allowed_books
            : String(userData.allowed_books || "")
                .split(",")
                .map((v) => Number(v)),
          allowedRapidTestsTime: userData.allowed_rapid_tests_time || "",
          courseDetails: {},
          assessmentDates: {},
          next_fees_date: userData.next_fees_date || [],
        };
        if (userData.location && initialLocations.length > 0) {
          const normalizedUserLocation = userData.location.toLowerCase().trim();
          const matchedLocation = initialLocations.find(
            (loc) => loc.name.toLowerCase().trim() === normalizedUserLocation
          );
          if (matchedLocation) {
            initialFormData.location = matchedLocation.name;
          }
        }
        if (userData.doj) {
          const dateObj = new Date(userData.doj);

          dateObj.setDate(dateObj.getDate() + 1);
          initialFormData.doj = dateObj;
        }
        if (userData.dob) {
          const dateObj = new Date(userData.dob);
          dateObj.setDate(dateObj.getDate() + 1);
          initialFormData.dob = dateObj;
        }
        setFormData(initialFormData);

        const fetchedAssessmentDates = {};
        if (Array.isArray(userData.assmt_expiry_info)) {
          userData.assmt_expiry_info.forEach((info) => {
            fetchedAssessmentDates[info.test_id] = {
              date: info.expiry_date || "",
              time: info.expiry_time || "",
            };
          });
        }
        initialFormData.assessmentDates = fetchedAssessmentDates;

        const fetchedRapidTestTimes = {};
        if (Array.isArray(userData.allowed_rapid_tests_times)) {
          userData.allowed_rapid_tests_times.forEach((info) => {
            fetchedRapidTestTimes[info.test_id] = String(info.time || "");
          });
        }
        setRapidTestTimes(fetchedRapidTestTimes);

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
            for (let i = 1; i <= 4; i++) {
              const slotId = userConcept[`slot_${i}`];
              const facultyId = userConcept[`slot_${i}_staff`] || "";
              let day = "";
              let fullSlot = "";
              let from = "";
              let to = "";

              if (slotId) {
                const matchedTimeslot = timeslotsForLocation.find((ts) => Number(ts.id) === Number(slotId));
                if (matchedTimeslot) {
                  // fullSlot = matchedTimeslot.slot;
                  // from = matchedTimeslot.slot.split(" - ")[0] || "";
                  // to = matchedTimeslot.slot.split(" - ")[1] || "";
                  day = matchedTimeslot.day;
                  fullSlot = matchedTimeslot.slot;
                }
              }
              // let day = userConcept[`slot_${i}_day`] || "";

              // const combinedSlotName = userConcept[`slot_${i}_name`];

              // if (combinedSlotName) {
              //   const parts = combinedSlotName.split(" ");
              //   day = parts[0];
              //   fullSlot = parts.slice(1).join(" ");
              //   from = fullSlot.split(" - ")[0] || "";
              //   to = fullSlot.split(" - ")[1] || "";
              // } else {
              //   day = userConcept[`slot_${i}_day`] || "";
              // }

              // slots.push({
              //   day,
              //   fullSlot,
              //   from,
              //   to,
              //   faculty: String(facultyId),
              //   timeslotId: slotId,
              // });
              slots.push({ day, fullSlot, faculty: String(facultyId), timeslotId: slotId });
            }

            courseDetailsFromAPI[concept.name] = {
              isActive: true,
              slots,
              calibre: userConcept.level_id || null,
              fees: userConcept.fees || 0,
              registrationFees: userConcept?.register_fees || 0,
            };
          } else {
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
              registrationFees: 0,
            };
          }
        });

        initialFormData.courseDetails = courseDetailsFromAPI;
        setFormData(initialFormData);

        let premiumStudentTimeslotIds = [];
        let availableMigTimeslotIds = [];
        if (userData.concept_slots && Array.isArray(userData.concept_slots)) {
          userData.concept_slots.forEach((cs) => {
            if (Array.isArray(cs.timeslot_ids)) {
              premiumStudentTimeslotIds = [
                ...premiumStudentTimeslotIds,
                ...cs.timeslot_ids.map(Number),
              ];
            }
            // console.log(cs.allowed_migration_slots);
            if (Array.isArray(cs.allowed_migration_slots)) {
              availableMigTimeslotIds = [
                ...availableMigTimeslotIds,
                ...cs.allowed_migration_slots.map(Number),
              ];
            }
          });
        }

        if (formattedTimeslots.length > 0) {
          const preSelectedPremiumSlots = formattedTimeslots.filter((slot) =>
            premiumStudentTimeslotIds.includes(slot.value)
          );
          setSelectedSlots(preSelectedPremiumSlots);

          const preSelectedMigSlots = formattedTimeslots.filter((slot) =>
            availableMigTimeslotIds.includes(slot.value)
          );
          setSelectedMigSlots(preSelectedMigSlots);
        }

        // const migrationSlots = await axios.post(
        //   API_URLS.CHECK_AVAILABLE_SLOTS,
        //   { id },
        //   { headers: { Authorization: `Bearer ${TOKEN}` } }
        // );
        // console.log(migrationSlots);
        // const migTimeslot = migrationSlots.data.data.allowed_migration_slots;
        // setUser(migTimeslot);
      } catch (err) {
        console.error("Error fetching data for EditUser:", err);
        alert(
          "Failed to load user data or initial form options. Please try again."
        );
      } finally {
        setLoading(false);
      }
    };

    if (TOKEN && id) fetchEditData();
  }, [TOKEN, id]);

  const currentDate = new Date();
  const nextFeesDate = new Date(formData.next_fees_date);
  const diffTime = nextFeesDate - currentDate;
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  let badgeColor = 'success';
  if (formData?.next_fees_date && formData.next_fees_date.length == 0) {
    badgeColor = "secondary";
  } 
  
  if (diffDays <= 3 && diffDays >= 0) {
    // console.log(diffDays);
    badgeColor = 'warning';
  } else if (diffDays < 0) {
    badgeColor = 'danger';
  }


  
  useEffect(() => {
    // Guard against running on initial render before formData is set
    if (!formData?.location) {
      setAllTimeslots([]);
      return;
    }

    const fetchTimeslotsForLocation = async () => {
      const selectedLocation = locations.find((loc) => loc.name === formData.location);
      if (!selectedLocation) {
        setAllTimeslots([]); // Clear timeslots if location is invalid
        return;
      }

      try {
        const res = await axios.post(API_URLS.GET_TIMESLOTS_BY_LOCATION, { location_id: selectedLocation.id }, { headers: { Authorization: `Bearer ${TOKEN}` } });
        if (res.data.status) {
          setAllTimeslots(res.data.data || []);
        } else {
          setAllTimeslots([]);
          console.error("Failed to fetch timeslots for new location:", res.data.message);
        }
      } catch (error) {
        setAllTimeslots([]);
        console.error("Error fetching timeslots for new location:", error);
      }
    };

    // Only run if locations have been fetched
    if (locations.length > 0) {
      fetchTimeslotsForLocation();
    }
  }, [formData?.location, locations, TOKEN]);

  const handleChange = (e) => {
    const { name, value, type, checked, files, multiple, options } = e.target;

    if (multiple) {
      const selected = Array.from(options)
        .filter((opt) => opt.selected)
        .map((opt) => opt.value);

      let updatedSelected = [...selected];

      menus.forEach((parent) => {
        const childIds = parent.content?.map((c) => String(c.id)) || [];
        const hasChildSelected = childIds.some((id) =>
          updatedSelected.includes(id)
        );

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
          const date45DaysLater = addDays(new Date(), 45)
            .toISOString()
            .split("T")[0];

          newAssessmentDates[id] = {
            date: currentAssessmentDates[id]?.date || date45DaysLater,
            time: currentAssessmentDates[id]?.time || "",
          };
        } else {
          const { [id]: removedEntry, ...rest } = newAssessmentDates;
          newAssessmentDates = rest;
        }

        newFormData.assessmentDates = newAssessmentDates;
      }

      return newFormData;
    });
  };
  // useEffect(() => {
  //   const fetchTimeslots = async () => {
  //     try {
  //       const response = await fetch(API_URLS.GET_TIMESLOTS_USERS_CONCEPT, {
  //         method: "POST",
  //         headers: {
  //           "Content-Type": "application/json",
  //         },
  //         body: JSON.stringify({
  //           user_id: id,
  //         }),
  //       });

  //       const data = await response.json();

  //       if (data.status && Array.isArray(data.data)) {
  //         const formatted = data.data.map((slot) => ({
  //           value: slot.id,
  //           label: `${slot.day} | ${slot.slot} `,
  //         }));
  //         setTimeslots(formatted);
  //         if (user) {
  //           let premiumStudentTimeslotIds = [];
  //           if (user.concept_slots && Array.isArray(user.concept_slots)) {
  //             user.concept_slots.forEach((cs) => {
  //               if (cs.timeslot_ids) {
  //                 try {
  //                   const parsedIds = JSON.parse(cs.timeslot_ids);
  //                   if (Array.isArray(parsedIds)) {
  //                     premiumStudentTimeslotIds = [
  //                       ...premiumStudentTimeslotIds,
  //                       ...parsedIds.map(Number),
  //                     ];
  //                   }
  //                 } catch (e) {
  //                   console.error(
  //                     "Error parsing timeslot_ids:",
  //                     e,
  //                     cs.timeslot_ids
  //                   );
  //                 }
  //               }
  //             });
  //           }
  //           const preSelectedPremiumSlots = formatted.filter((slot) =>
  //             premiumStudentTimeslotIds.includes(slot.value)
  //           );
  //           setSelectedSlots(preSelectedPremiumSlots);
  //         }
  //       } else {
  //         console.error("Invalid API response:", data);
  //       }
  //     } catch (error) {
  //       console.error("Error fetching timeslots:", error);
  //     }
  //   };

  //   fetchTimeslots();
  // }, [TOKEN]);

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
      let groupName = parts.length > 1 ? parts[1] : "OTHER TESTS";

      // Fallback for simple names
      if (groupName === "OTHER TESTS" && parts.length > 0) {
        groupName = parts[0];
      }

      groupName = groupName.toUpperCase(); // Ensure UPPERCASE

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
      let groupName = parts.length > 1 ? parts[1] : "OTHER TESTS";

      // Fallback for simple names
      if (groupName === "OTHER TESTS" && parts.length > 0) {
        groupName = parts[0];
      }

      groupName = groupName.toUpperCase(); // Ensure UPPERCASE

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

  const handleBookSelection = (bookId) => {
    bookId = Number(bookId); // ensure number
    setFormData((prev) => {
      const currentBooks = prev.selectedBooks;
      const updatedBooks = currentBooks.includes(bookId)
        ? currentBooks.filter((id) => id !== bookId)
        : [...currentBooks, bookId];
      return { ...prev, selectedBooks: updatedBooks };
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
      const newCourseDetails = { ...prev.courseDetails };
      const course = { ...(newCourseDetails[courseName] || {}) };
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
      updatedSlots[slotIndex] = slotData;
      course.slots = updatedSlots;
      newCourseDetails[courseName] = course;

      return {
        ...prev,
        courseDetails: newCourseDetails,
      };
    });
  };

  const [accessDownloadsFiles, setAccessDownloadsFiles] = useState({
    file1: null,
    file2: null,
    file3: null,
  });

  const [rapidTestTimes, setRapidTestTimes] = useState({});

  const handleRapidTestTimeChange = (testId, value) => {
    setRapidTestTimes((prev) => ({
      ...prev,
      [testId]: value,
    }));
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
    if (formData.doj) {
      const dojDate = new Date(formData.doj);
      dojDate.setDate(dojDate.getDate() - 1); // subtract 1 day
      submitData.append("doj", dojDate.toISOString().split("T")[0]);
    } else {
      submitData.append("doj", ""); // Send empty if not selected
    }
    submitData.append("email", formData.email);
    submitData.append("location", formData.location);
    submitData.append("type", formData.type);
    submitData.append("parent", formData.parent);
    if (formData.dob) {
      const dobDate = new Date(formData.dob);
      dobDate.setDate(dobDate.getDate() - 1); // subtract 1 day
      submitData.append("dob", dobDate.toISOString().split("T")[0]);
    } else {
      submitData.append("dob", ""); // Send empty if not selected
    }
    submitData.append("address", formData.address);
    submitData.append("sex", formData.sex);
    submitData.append("contact_1", formData.contact_1);
    submitData.append("contact_2", formData.contact_2);
    submitData.append("registrationFees", formData.registrationFees);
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

    // Suppose you already have the user's existing rapid tests in formData.existingRapidTests
    const existingRapidTests = formData.existingRapidTests || []; // e.g. [1,2,3,4,5]
    const selectedRapidTests = formData.selectedTests.rapid || [];

    const mergedRapidTests = Array.from(
      new Set([...existingRapidTests, ...selectedRapidTests])
    );

    submitData.append("allowed_rapid_tests", mergedRapidTests.join(","));

    if (
      Array.isArray(formData.selectedBooks) &&
      formData.selectedBooks.length > 0
    ) {
      submitData.append("allowed_books", formData.selectedBooks.join(","));
    } else {
      // If no books are selected, send an empty string or omit the field, depending on your API
      submitData.append("allowed_books", "");
    }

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

        submitData.append(
          `registrationFees${concept.id}`,
          String(courseDetail.registrationFees || 0)
        );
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

        const slotsForThisConcept = courseDetail.slots || [];
        for (let i = 0; i < 4; i++) {
          const slot = slotsForThisConcept[i] || {}; // ensure slot is at least an empty object
          const slotIdForSubmit = slot.timeslotId ?? null; // send null if undefined or empty
          const facultyForSubmit = slot.faculty ?? null; // send null if undefined or empty
          
          submitData.append(`slot_${i + 1}${concept.id}`, slotIdForSubmit);
          submitData.append(
            `slot_${i + 1}_staff${concept.id}`,
            facultyForSubmit
          );
        }

        submitData.append(`staff_assigned${concept.id}`, "");
      }
    }

    const assmtExpiryInfoArray = Object.entries(
      formData.assessmentDates || {}
    ).map(([testId, { date, time }]) => ({
      test_id: String(testId),
      expiry_date: date || "",
      expiry_time: time || "",
    }));

    submitData.append(
      "assmt_expiry_info",
      JSON.stringify(assmtExpiryInfoArray)
    );

    const rapidTestTimeArray = Object.entries(rapidTestTimes).map(
      ([testId, timeValue]) => ({
        test_id: String(testId),
        time: timeValue || "",
      })
    );
    submitData.append("rapid_test_times", JSON.stringify(rapidTestTimeArray));

    activeConceptIds.forEach((conceptId) => {
      submitData.append("chkConcept[]", String(conceptId));
    });
    if (formData.studentPhoto instanceof File) {
      submitData.append("student_photo", formData.studentPhoto);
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
      // console.log(formData.type);
      if (formData.type === "student") {
        Swal.fire({
            icon: "warning",
            title: "Please choose at least one concept",
          });
          return;
      }
    }
    console.log("FormData contents being sent for update:");

    if (formData.type === "staff" && Array.isArray(formData.menus)) {
      submitData.append("allowed_menus", formData.menus.join(","));
    } else {
      submitData.append("allowed_menus", "");
    }

    if (formData.type === "student") {
      for (const courseName in formData.courseDetails) {
        const courseDetail = formData.courseDetails[courseName];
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

    for (let pair of submitData.entries()) {
      console.log(pair[0] + ": " + pair[1]);
    }
    try {
      const response = await axios.post(API_URLS.UPDATE_USER, submitData, {
        headers: {
          Authorization: `Bearer ${TOKEN}`,
          "Content-Type": "multipart/form-data",
        },
      });
      Swal.fire({
        title: "Success!",
        text: "User updated successfully.",
        icon: "success",
        confirmButtonText: "OK",
      }).then(() => {
        window.history.back();
      });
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
        Swal.fire({
          title: "Error!",
          text: error.message,
          icon: "error",
          confirmButtonText: "Try Again",
        });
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
          <li className="breadcrumb-item active">Edit User</li>
        </ol>
      </div>
      <Form onSubmit={handleSubmit}>
        <Card>
          <Card.Header className="d-block">
            <Row>
              <Col md={4} className="mb-3">
                <Form.Group>
                  <Form.Label>User Type <span className="text-danger">*</span></Form.Label>
                  <Form.Select
                    name="type"
                    value={formData.type}
                    onChange={handleChange}
                    disabled
                  >
                    <option value="">User Type</option>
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
                      value={Array.isArray(formData.menus) ? formData.menus.map(String) : []}
                      onChange={handleChange}
                      required
                      style={{ height: "220px" }}
                    >
                      {menus.map((menu) => (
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
                  <Form.Label>Location <span className="text-danger">*</span></Form.Label>
                  <Form.Select
                    name="location"
                    value={formData.location}
                    onChange={handleChange}
                    disabled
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
                  <Form.Label>Full Name <span className="text-danger">*</span></Form.Label>
                  <Form.Control
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    style={{ textTransform: "uppercase" }}
                  />
                </Form.Group>
              </Col>
              <Col md={4} className="mb-3">
                <Form.Group>
                  <Form.Label>Roll number <span className="text-danger">*</span></Form.Label>
                  <Form.Control
                    type="text"
                    name="roll_no"
                    value={formData.roll_no}
                    readOnly
                  />
                </Form.Group>
              </Col>
              <Col md={3} className="mb-3">
                <Row>
                  <Col sm={6} md={6} ld={6} xl={6}>
                    <Form.Group className="mb-3" controlId="doj">
                      <Form.Label>
                        Date of Joining <span className="text-danger">*</span>
                      </Form.Label>
                      <DatePicker
                        selected={
                          formData.doj instanceof Date
                            ? formData.doj
                            : formData.doj
                            ? new Date(formData.doj + "T00:00:00Z")
                            : null
                        }
                        onChange={(date) =>
                          handleChange({
                            target: {
                              name: "doj",
                              value: date ? date.toISOString().split("T")[0] : "",
                            }, // Send back as YYYY-MM-DD string
                          })
                        }
                        dateFormat="yyyy-MM-dd"
                        className="form-control"
                        placeholderText="Select date"
                        maxDate={new Date()}
                      />
                    </Form.Group>
                  </Col>
                  <Col sm={6} md={6} ld={6} xl={6}>
                    {
                      formData.next_fees_date && (
                        <h5 style={{fontSize: "18px"}}>
                          <Badge bg={badgeColor}>
                            Next Fees Date:{" "}
                            {formData?.next_fees_date && !Array.isArray(formData.next_fees_date) && formData.next_fees_date.length > 0
                              ? new Date(formData.next_fees_date).toLocaleDateString()
                              : "No Payment Yet"}
                          </Badge>
                        </h5>
                    )}
                  </Col>
                </Row>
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
                    <Form.Label>E-mail Address <span className="text-danger">*</span></Form.Label>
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
                  <Form.Label>Password</Form.Label>
                  <Form.Control
                    type="password"
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                  />
                </Form.Group>
              </Col>

              <Col md={4} className="text-center">
                {formData.studentPhoto ? (
                  <img
                    src={URL.createObjectURL(formData.studentPhoto)}
                    alt="Profile Preview"
                    className="img-thumbnail mb-2"
                    style={{
                      width: "120px",
                      height: "120px",
                      objectFit: "cover",
                      borderRadius: "50%",
                    }}
                  />
                ) : user?.photo_url ? (
                  <img
                    src={user.photo_url}
                    alt="Profile"
                    className="img-thumbnail mb-2"
                    style={{
                      width: "120px",
                      height: "120px",
                      objectFit: "cover",
                      borderRadius: "50%",
                    }}
                  />
                ) : (
                  <div
                    style={{
                      width: "120px",
                      height: "120px",
                      borderRadius: "50%",
                      backgroundColor: "#e0e0e0",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    No Photo
                  </div>
                )}
                <Form.Group className="mt-2">
                  <Form.Label>Choose Photo (Max : 3MB) <span className="text-danger">*</span></Form.Label>
                  <Form.Control
                    type="file"
                    name="studentPhoto"
                    accept="image/*"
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
                    // Rationale: Removed fixed width to allow menu to grow, increased max height for more visibility.
                    style={{
                      maxHeight: "600px",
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
                      maxHeight: "350px",
                      overflowY: "auto",
                      minWidth: "350px", // Added minWidth for consistency
                    }}
                  >
                    {Object.entries(groupedSpeedTests).map(
                      ([groupName, testsInGroup]) => (
                        <div key={groupName}>
                          {/* Group Header (Styled to match the image) */}
                          <Dropdown.Item
                            as="div"
                            className="d-flex justify-content-between align-items-center fw-normal"
                            style={{
                              cursor: "pointer",
                              textTransform: "uppercase",
                              padding: "0.5rem 1rem", // Added vertical padding
                              backgroundColor:
                                openBookGroup === `speed-${groupName}`
                                  ? "#f0f0f0" // Highlight when active
                                  : "transparent",
                              borderBottom: "1px solid #dee2e6", // Visual divider line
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

                          {/* Sub-items list (visible when group is open) */}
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
                      maxHeight: "350px",
                      overflowY: "auto",
                      minWidth: "350px",
                    }}
                  >
                    {Object.entries(groupedAssessmentTests).map(
                      ([groupName, testsInGroup]) => (
                        <div key={groupName}>
                          {/* Group Header (Styled to match the image) */}
                          <Dropdown.Item
                            as="div"
                            className="d-flex justify-content-between align-items-center fw-normal"
                            style={{
                              cursor: "pointer",
                              textTransform: "uppercase",
                              padding: "0.5rem 1rem",
                              backgroundColor:
                                openBookGroup === `assessment-${groupName}`
                                  ? "#f0f0f0"
                                  : "transparent",
                              borderBottom: "1px solid #dee2e6",
                            }}
                            onClick={(e) => {
                              e.stopPropagation();
                              toggleBookGroup(`assessment-${groupName}`);
                            }}
                          >
                            {groupName}
                            <span>
                              {openBookGroup === `assessment-${groupName}`
                                ? "▲"
                                : "▼"}
                            </span>
                          </Dropdown.Item>

                          {openBookGroup === `assessment-${groupName}` && (
                            <div style={{ paddingLeft: "1.5rem" }}>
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

                                    {/* Date & Time Pickers */}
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
              <Col md={3} className="mb-3">
                <Form.Group>
                  <Form.Label>Parent's Name <span className="text-danger">*</span></Form.Label>
                  <Form.Control
                    type="text"
                    name="parent"
                    value={formData.parent}
                    onChange={handleChange}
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
                          value: date.toISOString().split("T")[0],
                        },
                      })
                    }
                    dateFormat="yyyy-MM-dd"
                    className="form-control"
                    placeholderText="Select date"
                    maxDate={new Date()}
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
                  <Form.Label>Contact <span className="text-danger">*</span></Form.Label>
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
                    required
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
                    <Button
                      variant="success"
                      size="sm"
                      className="rounded-circle d-flex align-items-center justify-content-center"
                      style={{
                        width: "35px",
                        height: "35px",
                        marginLeft: "5px",
                        padding: "0",
                      }}
                      onClick={() =>
                        sendWhatsApp(
                          formData.email,
                          formData.password,
                          formData.contact_2,
                          formData.name,
                          formData.roll_no,
                          formData.type,
                          formData.location
                        )
                      }
                      title="Send login details on WhatsApp"
                    >
                      <i className="bi bi-whatsapp fs-5 text-white"></i>
                    </Button>
                  </InputGroup>
                </Form.Group>
              </Col>
            </Row>
            <Row className="align-items-center mb-4">
              <Col md={3}>
                <Form.Group>
                  <Form.Label>Access to downloads</Form.Label>
                  <div>
                    <Form.Check
                      inline
                      type="checkbox"
                      label="Access to downloads"
                      name="accessToDownloads"
                      value="access1"
                      onChange={handleChange}
                      checked={formData.accessToDownloads.includes("access1")}
                    />
                    <Form.Check
                      inline
                      type="checkbox"
                      label="Access to downloads 2"
                      name="accessToDownloads"
                      value="access2"
                      onChange={handleChange}
                      checked={formData.accessToDownloads.includes("access2")}
                    />
                    <Form.Check
                      inline
                      type="checkbox"
                      label="Access to downloads 3"
                      name="accessToDownloads"
                      value="access3"
                      onChange={handleChange}
                      checked={formData.accessToDownloads.includes("access3")}
                    />
                  </div>
                </Form.Group>
              </Col>
              <Col md={5}>
                <div
                  style={{
                    width: "400px",
                    margin: "50px auto",
                    fontFamily: "sans-serif",
                  }}
                >
                  <h2 style={{ fontSize: "15px" }}>
                    Timeslots for Premium Students
                  </h2>

                  <Select
                    isMulti
                    options={timeslots.filter(
                      (slot) => !selectedSlots.some((s) => s.value === slot.value)
                    )}

                    value={selectedSlots}
                    onChange={setSelectedSlots}
                      isOptionDisabled={(option) => option.isDisabled}
                    placeholder="Choose time slots..."
                  />

                  {/* --- Update Button --- */}
                  <Button
                    variant="primary"
                    style={{
                      marginTop: "20px",
                      backgroundColor: "#0D9E81",
                      borderColor: "#0D9E81",
                    }}
                    onClick={async () => {
                      if (selectedSlots.length === 0) {
                        alert("Please select at least one timeslot");
                        return;
                      }

                      const timeslot_ids = selectedSlots.map(
                        (slot) => slot.value
                      );

                      try {
                        const res = await fetch(API_URLS.ADD_ASSIGN_TIMESLOTS, {
                          method: "POST",
                          headers: {
                            "Content-Type": "application/json",
                          },
                          body: JSON.stringify({
                            user_id: id, // make sure userId is available in scope
                            timeslot_ids: timeslot_ids,
                          }),
                        });

                        const result = await res.json();
                        if (result.status) {
                          alert("Timeslots successfully assigned!");
                        } else {
                          alert("Error: " + result.message);
                        }
                      } catch (err) {
                        console.error(err);
                        alert("Something went wrong while assigning timeslots");
                      }
                    }}
                  >
                    Update
                  </Button>
                </div>
              </Col>
              <Col md={4}>
                <div
                  style={{
                    width: "400px",
                    margin: "50px auto",
                    fontFamily: "sans-serif",
                  }}
                >
                  {/* <h2 style={{ fontSize: "15px" }}>
                    Set Available Timeslots for Migration
                  </h2> */}

                  {/* <Select
                    isMulti
                    options={timeslots}
                    value={selectedMigSlots}
                    onChange={setSelectedMigSlots}
                      isOptionDisabled={(option) => option.isDisabled}
                    placeholder="Choose time slots..."
                  /> */}

                  {/* --- Update Button --- */}
                  {/* <Button
                    variant="primary"
                    style={{
                      marginTop: "20px",
                      backgroundColor: "#0D9E81",
                      borderColor: "#0D9E81",
                    }}
                    onClick={async () => {
                      if (selectedMigSlots.length === 0) {
                        alert("Please select at least one timeslot");
                        return;
                      }

                      const timeslot_ids = selectedMigSlots.map(
                        (slot) => slot.value
                      );

                      try {
                        const res = await fetch(API_URLS.SET_MIGRATION_TIMESLOTS, {
                          method: "POST",
                          headers: {
                            "Content-Type": "application/json",
                          },
                          body: JSON.stringify({
                            user_id: id, // make sure userId is available in scope
                            timeslot_ids: timeslot_ids,
                          }),
                        });

                        const result = await res.json();
                        if (result.status) {
                          alert("Timeslots successfully assigned!");
                        } else {
                          alert("Error: " + result.message);
                        }
                      } catch (err) {
                        console.error(err);
                        alert("Something went wrong while assigning timeslots");
                      }
                    }}
                  >
                    Update
                  </Button> */}
                </div>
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
                        slots={
                          formData.courseDetails[concept.name]?.slots || []
                        } // Ensure this is populated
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
                            <Form.Label>Monthly Fee</Form.Label>
                            <Form.Control
                              type="number"
                              value={
                                formData.courseDetails[concept.name]?.fees || ""
                              }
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
                  <p className="mb-0"></p>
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

export default EditUser;
