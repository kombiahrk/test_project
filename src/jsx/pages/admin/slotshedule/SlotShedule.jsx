import React, { useState, useEffect } from "react";
import { Card, Col, Row, Form, Badge, Spinner, Tabs, Tab, Dropdown, Button } from "react-bootstrap";
import "bootstrap-icons/font/bootstrap-icons.css"; 
import { fetchStudentsApi, fetchLocationsApi, fetchConceptsApi } from "../fees/FeesApi";
import { TOKEN } from "../../../constant/Token"; 
import { API_URLS } from "../../../constant/Constants";
import Swal from "sweetalert2";
import { FaTrashAlt } from "react-icons/fa";
import GoToTopButton from "../../../components/GoToTopButton";



const SlotSchedule = () => {
  const urlParams = new URLSearchParams(window.location.search);
  const isViewMode = urlParams.get("view-mode") === "on";

  const [selectedDay, setSelectedDay] = useState("All Days");
  const [tableData, setTableData] = useState([]);
  const [locations, setLocations] = useState([]);
  const [concepts, setConcepts] = useState([]);
  const [selectedLocation, setSelectedLocation] = useState("");
  const [selectedConcept, setSelectedConcept] = useState("");
  const [activeTab, setActiveTab] = useState(""); 
  const [loading, setLoading] = useState(false); 
  const [daysOrder, setDaysOrder] = useState([]);

  const getNext7Days = () => {
    const today = new Date();
    const days = [];
    for (let i = 0; i < 8; i++) {
      const nextDay = new Date(today);
      nextDay.setDate(today.getDate() + i);
      days.push({
        abbr: nextDay.toLocaleDateString("en-US", { weekday: "short" }),
        label: nextDay.toLocaleDateString("en-US", { weekday: "short", day: "numeric", month: "short" })
      });
    }
    return days;
  };

  const fetchLocations = async () => {
    const locationsData = await fetchLocationsApi();
    if (locationsData?.status && locationsData.data.length > 0) {
      setLocations(locationsData.data);
      const firstLoc = locationsData.data[0];
      setSelectedLocation(firstLoc.name);
      fetchConcepts(firstLoc.id); 
    } else {
      setLocations([]);
    }
  };

  const fetchConcepts = async (locationId) => {
    const conceptsData = await fetchConceptsApi(locationId);
    if (conceptsData?.status && conceptsData.data.length > 0) {
      setConcepts(conceptsData.data);
      setSelectedConcept("");
      setActiveTab(conceptsData.data[0].name); 
    } else {
      setConcepts([]);
      setActiveTab(""); 
    }
  };

const fetchSlots = async () => {
  setLoading(true);
  try {
    const response = await fetch(API_URLS.SLOTS, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        location: null,
        concept: null,
      }),
    });
    const data = await response.json();

    if (data?.status && data.staff_load_obj_help?.slots_by_concept) {
      const slotsByConcept = data.staff_load_obj_help.slots_by_concept;
      const transformedData = [];

      Object.keys(slotsByConcept).forEach((conceptName) => {
        const daysObj = slotsByConcept[conceptName].days;
        Object.keys(daysObj).forEach((dayAbbr) => {
          const daySlots = daysObj[dayAbbr];
          Object.keys(daySlots).forEach((slotKey) => {
            if (slotKey === "total_day_student") return;

            const slot = daySlots[slotKey];
            const staffEntries = Object.values(slot.staffs);

            if (staffEntries.length > 0) {
              staffEntries.forEach((staff) => {
                // prefer staff-scoped counts if backend provides them, otherwise fall back to slot-level
                const staffPermanent = staff.permanent_count ?? staff.permanant_count ?? slot.permanant_count ?? 0;
                const staffTemporary = staff.temporary_count ?? staff.temporary_count ?? slot.temporary_count ?? 0;

                transformedData.push({
                  concept: conceptName,
                  staff: staff.name,
                  location: "All",
                  day: dayAbbr,
                  time: slot.formatted,
                  students: (staff.students || []).length,
                  details: staff.students || [],
                  slot_id: slot.slot_id,
                  concept_id: slot.concept_id,
                  max_capacity: slot.max_capacity,
                  permanant_count: slot.permanant_count,        // keep old slot-level key
                  temporary_count: slot.temporary_count,        // keep old slot-level key
                  leave_count: slot.leave_count,
                  staff_permanent_count: staffPermanent,        // NEW: per-staff permanent count
                  staff_temporary_count: staffTemporary,        // NEW: per-staff temporary count
                });
              });
            } else {
              const staffArray = staffEntries.map((staff) => ({
                  name: staff.name,
                  students: staff.students,       
                  day_student_count: staff.day_student_count
              }));
              transformedData.push({
                  concept: conceptName,
                  staffs: staffArray,
                  location: "All",
                  day: dayAbbr,
                  time: slot.formatted,
                  slot_id: slot.slot_id,
                  concept_id: slot.concept_id,
                  max_capacity: slot.max_capacity,
                  permanant_count: slot.permanant_count,
                  temporary_count: slot.temporary_count,
                  leave_count: slot.leave_count,
                  total_students: staffArray.reduce((sum, s) => sum + s.students.length, 0)
              });
            }
          });
        });
      });

      setTableData(transformedData);
    } else {
      setTableData([]);
    }
  } catch (error) {
    console.error("Error fetching slots:", error);
    setTableData([]);
  }
  setLoading(false);
};


const renderStudentNames = (students, setStudents) => {
  console.log(students);
  const handleDelete = async (type, id) => {
    console.log(students);
    try {
      const response = await fetch(
        API_URLS.LEAVE_TEMPRORY_DELETE,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            type: type,
            ...(type === "temprory" ? { temprory_id: id } : { leave_id: id }),
          }),
        }
      );

      const data = await response.json();

      if (data.status) {
        if(type === "temprory" ){
          Swal.fire({
          icon: "success",
          title: "Temprory Slot Deleted successfully!",
          confirmButtonColor: "#28a745",
        }).then(() => {
         fetchLocations();
          fetchSlots();
          setDaysOrder(getNext7Days());
              });
        } else {
          Swal.fire({
          icon: "success",
          title: "Leave Deleted successfully!",
          confirmButtonColor: "#28a745",
        }).then(() => {
         fetchLocations();
          fetchSlots();
          setDaysOrder(getNext7Days());
              });
        }
        
      } else {
        alert("Failed to delete.");
      }
    } catch (error) {
      console.error(error);
      alert("Error deleting entry.");
    }
  };

  return (
    <div style={{ overflowY: "auto", color: "black", marginTop: "14px" }}>
      {students.map((student, i) => {
        let bgColor = "";
        if (student.assignment_type === "permanent" && student.leave_request) {
          bgColor = "#ff4d4d";
        } else if (student.assignment_type === "permanent") {
          bgColor = "#1E73FF";
        } else if (student.assignment_type === "temporary") {
          bgColor = "brown";
        }

        const showDelete =
          (student.assignment_type === "temporary") ||
          (student.assignment_type === "permanent" && student.leave_request);

        return (
          <div
            key={i}
            style={{
              backgroundColor: "white",
              color: bgColor,
              padding: "4px 6px",
              borderRadius: "4px",
              fontWeight: "600",
              marginBottom: "4px",
              fontSize: "13px",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <span>{student.name}</span>
            {!isViewMode && showDelete && (
              <FaTrashAlt
                style={{ cursor: "pointer", color: "red" }}
                onClick={() =>
                  handleDelete(
                    student.assignment_type === "temporary"
                      ? "temprory"
                      : "leave",
                    student.assignment_type === "temporary"
                      ? student.temprory_slot_id
                      : student.leave_id
                  )
                }
              />
            )}
          </div>
        );
      })}
    </div>
  );
};


  const [editingSlotId, setEditingSlotId] = useState(null);
const [newCapacity, setNewCapacity] = useState(0);
  useEffect(() => {
     document.title = "Slots | Prodigy Academy";
    fetchLocations();
    fetchSlots();
    setDaysOrder(getNext7Days());
  }, []);
;

const handleLeaveClick = async (slot) => {
  try {
    const response = await fetch(API_URLS.GET_USERS_BY_SLOT, {
      method: "POST",
      headers: { "Content-Type": "application/json" ,
         "Authorization": `Bearer ${TOKEN}`},
      body: JSON.stringify({ slot_id: slot.slot_id }),
    });

    const data = await response.json();
    const users = data.users || [];

   const userListHTML = users.length
  ? `<ul style="list-style:none; padding-left:0;">
      ${users
        .map(
          (u, idx) => `<li style="margin-bottom: 0.5rem;">
            <input type="radio" id="user_${idx}" name="slotUser" value="${u.id}" ${u.leave_request ? "disabled" : ""}/>
            <label for="user_${idx}" style="${u.leave_request ? "color:#ccc;" : ""}">
              ${u.name}${u.leave_request ? "(Leave)" : ""}
            </label>
          </li>`
        )
        .join("")}
    </ul>`
  : "<p>No students found for this slot.</p>";


    Swal.fire({
      title: `${slot.day} ${slot.time}`,
      html: userListHTML,
      showCancelButton: true,
      cancelButtonText: "Close",
      showConfirmButton: true,
      confirmButtonText: "Leave Apply",
      confirmButtonColor: "#28a745",
      preConfirm: async () => {
        const selectedUserId = document.querySelector('input[name="slotUser"]:checked')?.value;
        if (!selectedUserId) {
          Swal.showValidationMessage("⚠️ Please select a student.");
          return;
        }

        try {
          const leaveResponse = await fetch(API_URLS.LEAVE_REQUEST_ADD_BY_ADMIN, {
            method: "POST",
            headers: { "Content-Type": "application/json" ,  "Authorization": `Bearer ${TOKEN}`},
            body: JSON.stringify({
              concept_id: slot.concept_id, 
              slot_id: slot.slot_id,
              user_id: selectedUserId,
            }),
          });

          const leaveData = await leaveResponse.json();

          if (!leaveData.status) {
            Swal.showValidationMessage(`⚠️ ${leaveData.message || "Leave request failed."}`);
          }

          return leaveData;
        } catch (err) {
          Swal.showValidationMessage(`⚠️ API request failed.`);
        }
      },
    }).then((result) => {
      if (result.isConfirmed && result.value) {
        Swal.fire({
          icon: "success",
          title: "Leave applied successfully!",
          confirmButtonColor: "#28a745",
        }).then(() => {
         fetchSlots();
        });
      }
    });
  } catch (err) {
    console.error("Error fetching users:", err);
    Swal.fire({
      icon: "error",
      title: "Error",
      text: "Failed to fetch students.",
      confirmButtonColor: "#dc3545",
    });
  }
};
  const scrollTable = (direction) => {
        const scrollAmount = 250; // Pixels to scroll per click
        if (tableScrollRef.current) {
            tableScrollRef.current.scrollBy({
                left: direction === 'left' ? -scrollAmount : scrollAmount,
                behavior: 'smooth'
            });
        }
    };

const updatetemproryslot = async (slot) => {
  try {
    const response = await fetch(API_URLS.GET_USER_BY_CONCEPTS, {
      method: "POST",
      headers: { 
        "Content-Type": "application/json",
        "Authorization": `Bearer ${TOKEN}`
      },
      body: JSON.stringify({ concept_id: slot.concept_id, slot_id: slot.slot_id,}),
    });

    const data = await response.json();
    let users = data.users || [];

    // Pagination settings
    let currentPage = 1;
    const pageSize = 5; 
    let searchQuery = "";

    // Function to render only the list + pagination
    const renderUserList = () => {
      const filtered = users.filter(u =>
        u.name.toLowerCase().includes(searchQuery.toLowerCase())
      );

      const totalPages = Math.ceil(filtered.length / pageSize);
      const start = (currentPage - 1) * pageSize;
      const paginated = filtered.slice(start, start + pageSize);

      const listHTML = paginated.length
        ? `<ul style="list-style:none; padding-left:0;">
            ${paginated
              .map(
                (u, idx) => `<li style="margin-bottom: 0.5rem;">
                  <input type="radio" id="user_${start + idx}" name="slotUser" value="${u.id}" ${u.leave_request ? "disabled" : ""}/>
                  <label for="user_${start + idx}" style="${u.leave_request ? "color:#ccc;" : ""}">
                    ${u.name} ${u.leave_request ? "(Leave requested)" : ""}
                  </label>
                </li>`
              )
              .join("")}
          </ul>`
        : "<p>No students found.</p>";

      // Pagination buttons
      // Pagination buttons
let paginationHTML = "";
if (totalPages > 1) {
  paginationHTML = `
    <div style="margin-top:10px; text-align:center;">
      <button type="button" id="prevPage" 
        style="background:#007bff; color:#fff; border:none; padding:6px 12px; border-radius:4px; cursor:pointer; margin-right:8px;" 
        ${currentPage === 1 ? "disabled style='opacity:0.5; cursor:not-allowed; background:#007bff; color:#fff; border:none; padding:6px 12px; border-radius:4px;'" : ""}>
        ⬅ Prev
      </button>
      <span style="margin:0 10px; font-weight:bold;">Page ${currentPage} of ${totalPages}</span>
      <button type="button" id="nextPage" 
        style="background:#28a745; color:#fff; border:none; padding:6px 12px; border-radius:4px; cursor:pointer; margin-left:8px;" 
        ${currentPage === totalPages ? "disabled style='opacity:0.5; cursor:not-allowed; background:#28a745; color:#fff; border:none; padding:6px 12px; border-radius:4px;'" : ""}>
        Next ➡
      </button>
    </div>`;
}

      document.getElementById("userListContainer").innerHTML = listHTML + paginationHTML;

      // Attach pagination events after rendering
      const prevBtn = document.getElementById("prevPage");
      const nextBtn = document.getElementById("nextPage");
      if (prevBtn) prevBtn.addEventListener("click", () => { currentPage--; renderUserList(); });
      if (nextBtn) nextBtn.addEventListener("click", () => { currentPage++; renderUserList(); });
    };

    const dayLabelObj = daysOrder.find(d => d.abbr === slot.day);
const dayDisplay = dayLabelObj
  ? `${dayLabelObj.label}` // e.g. "Mon, 21 Oct"
  : slot.day;
    // Initial Swal with a static search input + container for list
    Swal.fire({
      title: `${dayDisplay}<br>${slot.time}`,
      html: `
        <input type="text" id="userSearch" placeholder="🔍 Search student..." 
          style="width:100%; padding:6px; margin-bottom:10px; border:1px solid #ccc; border-radius:4px;">
        <div id="userListContainer"></div>
      `,
      showCancelButton: true,
      cancelButtonText: "Close",
      showConfirmButton: true,
      confirmButtonText: "Slot Update",
      confirmButtonColor: "#28a745",
      didRender: () => {
        // First render
        renderUserList();

        // Search listener (doesn't destroy the input anymore)
        document.getElementById("userSearch").addEventListener("input", (e) => {
          searchQuery = e.target.value;
          currentPage = 1; // reset to first page on new search
          renderUserList();
        });
      },
      preConfirm: async () => {
        const selectedUserId = document.querySelector('input[name="slotUser"]:checked')?.value;
        if (!selectedUserId) {
          Swal.showValidationMessage("⚠️ Please select a student.");
          return;
        }

        try {
          const leaveResponse = await fetch(API_URLS.TIME_SLOT_UPDATE_BY_ADMIN, {
            method: "POST",
            headers: { 
              "Content-Type": "application/json",
              "Authorization": `Bearer ${TOKEN}`
            },
            body: JSON.stringify({
              concept_id: slot.concept_id,
              slot_id: slot.slot_id,
              user_id: selectedUserId,
            }),
          });

          const leaveData = await leaveResponse.json();
          if (!leaveData.status) {
            Swal.showValidationMessage(`⚠️ ${leaveData.message || "failed."}`);
          }
          return leaveData;
        } catch (err) {
          Swal.showValidationMessage(`⚠️ API request failed.`);
        }
      },
    }).then((result) => {
      if (result.isConfirmed && result.value) {
        Swal.fire({
          icon: "success",
          title: "Time Slot Changed successfully!",
          confirmButtonColor: "#28a745",
        }).then(() => {
          fetchSlots();
        });
      }
    });

  } catch (err) {
    console.error("Error fetching users:", err);
    Swal.fire({
      icon: "error",
      title: "Error",
      text: "Failed to fetch students.",
      confirmButtonColor: "#dc3545",
    });
  }
};


const LeaveTempDropdowns = () => {
  const [data, setData] = useState({
    leaves_without_temprory: [],
    temprory_without_leave: [],
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchLeaveTempData = async () => {
      setLoading(true);
      try {
        const res = await fetch(
          API_URLS.GET_LEAVE_TEMPRORY,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({}),
          }
        );

        const json = await res.json();

        if (json.status) {
          setData({
            leaves_without_temprory: json.leaves_without_temprory || [],
            temprory_without_leave: json.temprory_without_leave || [],
          });
        }
      } catch (err) {
        console.error("Error fetching leave/temp data:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchLeaveTempData();
  }, []);

  if (loading)
    return <Spinner animation="border" size="sm" style={{ marginLeft: "15px" }} />;

      return (
        <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
          {/* Leaves without Temporary */}
          <Dropdown>
            <Dropdown.Toggle variant="outline-danger" size="sm">
              Leaves Applies <Badge bg="danger">{data.leaves_without_temprory.length}</Badge>
            </Dropdown.Toggle>

            <Dropdown.Menu>
              {data.leaves_without_temprory.length > 0 ? (
                data.leaves_without_temprory.map((item) => (
                  <Dropdown.Item key={item.id}>
                    {item.user_name}
                  </Dropdown.Item>
                ))
              ) : (
                <Dropdown.ItemText className="text-muted small">
                  No unmatched leaves
                </Dropdown.ItemText>
              )}
            </Dropdown.Menu>
          </Dropdown>

          {/* Temporary without Leave */}
          <Dropdown>
            <Dropdown.Toggle variant="outline-warning" size="sm">
              Temporary Applies <Badge bg="warning" text="dark">{data.temprory_without_leave.length}</Badge>
            </Dropdown.Toggle>

            <Dropdown.Menu>
              {data.temprory_without_leave.length > 0 ? (
                data.temprory_without_leave.map((item) => (
                  <Dropdown.Item key={item.id}>
                    {item.user_name}
                  </Dropdown.Item>
                ))
              ) : (
                <Dropdown.ItemText className="text-muted small">
                  No unmatched temporaries
                </Dropdown.ItemText>
              )}
            </Dropdown.Menu>
          </Dropdown>
        </div>
      );
    };



  const filteredData = tableData.filter((slot) => {
    const matchLocation = selectedLocation === "" || slot.location === selectedLocation || slot.location === "All";
    const matchConcept = selectedConcept === "" || slot.concept === selectedConcept;
    return matchLocation && matchConcept;
  });

  const groupedByConcept = {};
  concepts.forEach((c) => {
    groupedByConcept[c.name] = [];
  });
  filteredData.forEach((slot) => {
    if (!groupedByConcept[slot.concept]) groupedByConcept[slot.concept] = [];
    groupedByConcept[slot.concept].push(slot);
  });

  const conceptsToShow = selectedConcept
    ? concepts.filter((c) => c.name === selectedConcept)
    : concepts;

  return (
    <div className="container-fluid mt-3" style={{ backgroundColor: "white" }}>
      {!isViewMode ? ( 
        <Card className="mb-4">
          <Card.Body className="py-4">
            <Row className="align-items-center g-1">
              <Col xl={2} lg={3} md={4} sm={6} className="mb-3">
                <Form.Group>
                  <Form.Select
                    value={selectedLocation}
                    onChange={(e) => {
                      const locName = e.target.value;
                      setSelectedLocation(locName);
                      setSelectedConcept("");
                      const locObj = locations.find((loc) => loc.name === locName);
                      if (locObj) fetchConcepts(locObj.id);
                      else setConcepts([]);
                    }}
                  >
                  
                    {locations.map((loc) => (
                      <option key={loc.id} value={loc.name}>{loc.name}</option>
                    ))}
                  </Form.Select>
                </Form.Group>
              </Col>
              <Col xl={2} lg={3} md={4} sm={6} className="mb-3">
                <Form.Group>
                <Form.Select
                    value={selectedConcept}
                    onChange={(e) => {
                      const conceptName = e.target.value;
                      setSelectedConcept(conceptName);
                      setActiveTab(conceptName); 
                    }}
                  >
                    <option value="">All Concepts</option>
                    {concepts.map((concept) => (
                      <option key={concept.id} value={concept.name}>{concept.name}</option>
                    ))}
                  </Form.Select>

                </Form.Group>
              </Col>
              <Col xl={2} lg={3} md={4} sm={6} className="mb-3">
                <Form.Group>
                  <Form.Select
                    value={selectedDay}
                    onChange={(e) => setSelectedDay(e.target.value)}
                  >
                    <option value="All Days">All Days</option>
                    {daysOrder.map((d, i) => (
                      <option key={i} value={d.abbr}>{d.abbr}</option>
                    ))}
                  </Form.Select>
                </Form.Group>
              
              </Col>
            </Row>
          </Card.Body>
        </Card>
      ) : null}
      <Row className="mb-3">
      <Col>
        <div style={{ display: "flex", gap: "15px", alignItems: "center", minHeight: "37px" }}>
          {/* Color Legend */}
          <span style={{ display: "flex", alignItems: "center", gap: "5px" }}>
            <span
              style={{
                width: "15px",
                height: "15px",
                background: "#1E73FF",
                borderRadius: "3px",
              }}
            ></span>
            <small>Permanent</small>
          </span>
          <span style={{ display: "flex", alignItems: "center", gap: "5px" }}>
            <span
              style={{
                width: "15px",
                height: "15px",
                background: "brown",
                borderRadius: "3px",
              }}
            ></span>
            <small>Temporary</small>
          </span>
          <span style={{ display: "flex", alignItems: "center", gap: "5px" }}>
            <span
              style={{
                width: "15px",
                height: "15px",
                background: "#ff4d4d",
                borderRadius: "3px",
              }}
            ></span>
            <small>Leave</small>
          </span>

          {/* Spacer */}
          <div style={{ flexGrow: 1 }}></div>

          {/* === NEW SECTION BELOW === */}
          <LeaveTempDropdowns />
        </div>
      </Col>
    </Row>


      {loading ? (
        <div style={{ textAlign: "center", padding: "2rem" }}>
          <Spinner animation="border" variant="primary" />
          <div>Loading slots...</div>
        </div>
      ) : (
        <Tabs
          activeKey={activeTab}
          onSelect={(k) => setActiveTab(k || "")}
          id="concept-tabs"
          className="mb-3"
          style = {{fontWeight: "700", fontSize: "16px"}}
        >
          {conceptsToShow.map((concept) => {
            const conceptName = concept.name;
            const slotsForConcept = groupedByConcept[conceptName] || [];
            const groupedByDay = slotsForConcept.reduce((acc, slot) => {
              if (!acc[slot.day]) acc[slot.day] = [];
              acc[slot.day].push(slot);
              return acc;
            }, {});

            return (
              
              <Tab eventKey={conceptName} title={conceptName} key={conceptName}>
                <div style={{ display: "flex", flexWrap: "nowrap", overflowX: "auto", paddingBottom: "1rem", maxHeight: "75vh" }}>
                {(selectedDay === "All Days" ? daysOrder.slice(0, 7) : daysOrder.filter(d => d.abbr === selectedDay)
)
                    .map((dayObj, index) => {
                      const dataForDay = groupedByDay[dayObj.abbr] || [];
                      const totalStudentsForDay = dataForDay.reduce((sum, slot) => sum + slot.students, 0);

                      return (
                        <div key={index} style={{ flex: "0 0 calc(100% / 7 - 1rem)", minWidth: "190px", maxWidth: "200px", marginRight: "0.5rem", marginBottom: "1rem" }}>
                          <Card style={{ minHeight: "170%", border: "1px solid #dee2e6" }}>
                            <div
                              style={{
                                position: "sticky",
                                top: 0,
                                zIndex: 2, 
                                backgroundColor: "#f8f9fa",
                                display: "flex",
                                justifyContent: "space-between",
                                alignItems: "center",
                                fontSize: "16px",
                                padding: "0.75rem 1.25rem",
                                borderBottom: "1px solid rgba(0,0,0,.125)",
                                boxShadow: "0 2px 4px rgba(0,0,0,0.05)",
                              }}
                            >
                              <strong>{dayObj.label}</strong>
                              <Badge bg="secondary" style={{ padding: "0.35em 0.65em", borderRadius: "0.25rem" }}>
                                {totalStudentsForDay}
                              </Badge>
                            </div>

                            <Card.Body style={{ padding: "0.5rem" }}>
                              {dataForDay.length > 0 ? (
                                dataForDay.map((slot, index2) => (
                                  <div key={index2} style={{ marginBottom: "0.75rem", padding: "0.5rem", border: "1px solid #c3e6cb", borderRadius: "0.25rem" }}>
                                    <div style={{alignItems: "center", marginBottom: "0.25rem" }}>
                                      <div style={{backgroundColor: "#1E73FF",fontSize:"13px", color:"white",display:"flex", justifyContent: "space-between", 
                                        padding: "4px", borderRadius: "4px", alignItems: "center"
                                      }}>
                                   <small style={{ color: "#FFFFFF",  padding: "0.2em 0.3em", borderRadius: "0.25rem" }}>
                                        {slot.time}
                                      </small>
                                      <div>
                                      {!isViewMode ? (
                                      <i className="bi bi-pencil-square"
                                        style={{ cursor: "pointer" , padding: "3px"}}
                                        onClick={async () => {
                                        const dayLabel = daysOrder.find(d => d.abbr === slot.day)?.label || slot.day;
                                          const newCapacity = window.prompt(
                                            `Day: ${dayLabel}\nSlot: ${slot.time}\nEnter new capacity:`,
                                            slot.max_capacity
                                          );
                                          if (!newCapacity) return;
                                          try {
                                              const res = await fetch(
                                              API_URLS.UPDATE_CAPACITY,
                                              {
                                                method: "POST",
                                                headers: {
                                                  "Content-Type": "application/json",
                                                  Authorization: `Bearer ${TOKEN}`,
                                                },
                                                body: JSON.stringify({
                                                   slot_id: slot.slot_id,
                                                  max_capacity: Number(newCapacity),
                                                }),
                                              }
                                            );

                                            if (res.status ) {
                                              alert("Capacity updated successfully!");
                                              window.location.reload(); 
                                            } else {
                                              alert("Update failed: " + res.data.message);
                                            }
                                          } catch (err) {
                                            console.error(err);
                                            alert("Error updating capacity");
                                          }
                                        }}></i>
                                       ) : null}
                                      <span>{slot.max_capacity}</span>
                                      </div>
                                      </div>
                                    </div>
                                     <div
                                        style={{
                                          fontWeight: "bold",
                                          borderRadius: "0.25rem",
                                          marginTop: "10px",
                                          gap: "8px",
                                        }}
                                      >
                                     {slot.staff != '' ? (
                                      <div
                                        style={{
                                          display: "flex",
                                          backgroundColor: "#ffb84d",
                                          justifyContent: "space-between",
                                          alignItems: "center",
                                          marginBottom: "10px",
                                          color: "#4680ff",
                                          paddingRight: "7px",
                                          paddingLeft: "7px",
                                          paddingBottom: "3px",
                                          paddingTop: "3px",
                                          borderRadius: "4px",
                                        }}
                                      >
                                        <span>{slot.staff}</span>
                                        <div>
                                          <Badge bg="secondary" style={{ padding: "0.35em 0.65em", borderRadius: "0.25rem" }}>
                                            {slot.students}
                                          </Badge>
                                        </div>
                                      </div>
                                    ) : null}

                                         <div style={{
                                          display: "flex",
                                          justifyContent: "space-between",
                                          alignItems: "center",
                                          marginBottom: "10px",
                                           color: "black"
                                        }}>
                                          <span style={{color: "rgb(30, 115, 255)"}}>Permanent</span>
                                          <Badge bg="secondary" style={{ padding: "0.35em 0.65em", borderRadius: "0.25rem" }}>
                                            {typeof slot.staff_permanent_count !== "undefined" ? slot.staff_permanent_count : slot.permanant_count}
                                          </Badge>
                                            </div>
                                            <div style={{
                                              display: "flex",
                                              justifyContent: "space-between",
                                              alignItems: "center",
                                              marginBottom: "10px",
                                              cursor: "pointer" ,
                                              color: "black" 
                                              
                                            }}  onClick={() => !isViewMode && updatetemproryslot(slot)} >
                                              <span style={{color: "brown"}}>Temporary</span>
                                              <div style={{ display: "flex", alignItems: "center", gap: "0.5em" }}>
                                            <span style={{ fontWeight: "bold" }}>+</span>
                                              <Badge bg="secondary" style={{ padding: "0.35em 0.65em", borderRadius: "0.25rem" }}>
                                                {typeof slot.staff_temporary_count !== "undefined" ? slot.staff_temporary_count : slot.temporary_count}
                                              </Badge>
                                          </div>
                                        </div>
                                      <div
                                      style={{
                                        display: "flex",
                                        justifyContent: "space-between",
                                        alignItems: "center",
                                        color: "black",
                                        cursor: "pointer" 
                                      }}
                                      onClick={() => !isViewMode && handleLeaveClick(slot)} 
                                    >
                                      <span style={{color: "rgb(255, 77, 77)"}}>Leave</span>
                                      <div style={{ display: "flex", alignItems: "center", gap: "0.5em" }}>
                                        <span style={{ fontWeight: "bold" }}>+</span>
                                        <Badge
                                          bg="secondary"
                                          style={{ padding: "0.35em 0.65em", borderRadius: "0.25rem" }}
                                        >
                                          {slot.leave_count}
                                        </Badge>
                                      </div>
                                    </div>
                                      </div>
                                    {slot.details && renderStudentNames(slot.details)}
                                  </div>
                                ))
                              ) : (
                                <div style={{ textAlign: "center", color: "#6c757d", marginTop: "1rem", fontSize: "0.85rem" }}>
                                  No slots for this day.
                                </div>
                              )}
                            </Card.Body>
                            
                          </Card>
                          
                        </div>
                      );
                  })}

                </div>
              </Tab>
            );
          })}
        </Tabs>
        
      )}
      
    </div>
  );
  
};

export default SlotSchedule;
