import React, { useEffect, useState, useRef } from "react";
import { Row, Col, Card , Form} from "react-bootstrap";
import FullCalendar from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/daygrid";
import timeGridPlugin from "@fullcalendar/timegrid";
import interactionPlugin from "@fullcalendar/interaction";
import Swal from "sweetalert2";
import { TOKEN } from "../../constant/Token";
import axios from "axios";
import { API_URLS } from "../../constant/Constants";
import DatePicker from "react-datepicker";
import { createRoot } from "react-dom/client";
import "react-datepicker/dist/react-datepicker.css";

const Upcomingslots = ({ isActive }) => {
  const [userSlots, setUserSlots] = useState([]);
  const [selectedUserSlot, setSelectedUserSlot] = useState(null);
  const [availableSlotsForConcept, setAvailableSlotsForConcept] = useState([]);
  const [selectedAvailableSlot, setSelectedAvailableSlot] = useState(null);
  const [permanentRequest, setPermanentRequest] = useState(null);
  const [userType, setUserType] = useState(localStorage.getItem("userType") || "");
  const [events, setEvents] = useState([]);
  const [slots, setSlots] = useState({});
  const [loadingSlots, setLoadingSlots] = useState(true);
  const calendarRef = useRef(null);
  const activeDays = new Set(events.map(e => e.start.getDay()));
  const [concepts, setConcepts] = useState([]);
  const [selectedConcept, setSelectedConcept] = useState(null);

  // pagination states
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;
  const totalPages = Math.ceil(availableSlotsForConcept.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const currentSlots = availableSlotsForConcept.slice(
    startIndex,
    startIndex + itemsPerPage
  );


  // const userType = localStorage.getItem("userType");
  const parseTime = (timeStr) => {
    let [time, modifier] = timeStr.split(" ");
    let [hours, minutes] = time.split(":").map(Number);
    if (modifier === "PM" && hours < 12) hours += 12;
    if (modifier === "AM" && hours === 12) hours = 0;
    return { hours, minutes };
  };

  useEffect(() => {
    const fetchPermanentRequest = async () => {
      const userType = localStorage.getItem("userType");
      try {
        const response = await axios.get(
          API_URLS.GET_PERMANENT_SLOT_REQUEST,
          { headers: { Authorization: `Bearer ${TOKEN}` } }
        );

        if (response.data.status && response.data.requested) {
          setPermanentRequest(response.data);
        } else {
          setPermanentRequest({ requested: false });
        }
      } catch (err) {
        console.error("Failed to fetch permanent slot request:", err);
        setPermanentRequest({ requested: false });
      }
    };

    fetchPermanentRequest();
  }, []);
  useEffect(() => {
    const fetchConcepts = async () => {
      try {
        const response = await axios.get(
          API_URLS.GET_USER_CONCEPTS,
          { headers: { Authorization: `Bearer ${TOKEN}` } }
        );
        if (response.data.status) {
          setConcepts(response.data.concepts);
          if (response.data.concepts.length > 0) {
            setSelectedConcept(response.data.concepts[0].id);
          }
        }
      } catch (error) {
        console.error("Error fetching concepts:", error);
      }
    };
    fetchConcepts();
  }, []);

  useEffect(() => {
    const fetchAvailableSlots = async () => {
      try {
        const response = await axios.post(
          API_URLS.CHECK_AVAILABLE_SLOTS,
          { concept_id: selectedConcept },
          { headers: { Authorization: `Bearer ${TOKEN}` } }
        );

        const availableSlotsData = response.data.available_slots || {};
        const bookingslots = Object.values(availableSlotsData)
          .flat()
          .filter(s => !s.on_leave && !s.booked && !s.existing);

        setAvailableSlotsForConcept(bookingslots);
        setCurrentPage(1);
      } catch (err) {
        console.error("Failed to fetch available slots:", err);
        setAvailableSlotsForConcept([]);
      }
    };
    fetchAvailableSlots();
  }, [ selectedConcept]);

  const handleMigrateSlot = async () => {
    if (!selectedUserSlot || !selectedAvailableSlot) return;

    try {
      const response = await axios.post(
        API_URLS.MIGRATE_SLOT,
        {
          old_slot_id: selectedUserSlot.slot_id,
          new_slot_id: selectedAvailableSlot.id,
          concept_id: selectedConcept
        },
        { headers: { Authorization: `Bearer ${TOKEN}` } }
      );

      if (response.data.status) {
        Swal.fire({
          icon: "success",
          title: "Migration request submitted successfully!",
          confirmButtonColor: "#28a745"
        }).then(() => {
          setSelectedUserSlot(null);
          setSelectedAvailableSlot(null);
          setAvailableSlotsForConcept([]);
          location.reload();
        });
      } else {
        Swal.fire({
          icon: "error",
          title: "Migration failed",
          text: response.data.message,
          confirmButtonColor: "#dc3545"
        });
      }
    } catch (err) {
      console.error(err);
      Swal.fire({
        icon: "error",
        title: "Migration failed",
        text: "Something went wrong",
        confirmButtonColor: "#dc3545"
      });
    }
  };

  useEffect(() => {
    if (isActive && selectedConcept) {
      const fetchUserSlots = async () => {
        try {
          const response = await axios.post(
            API_URLS.CHECK_USER_SLOTS,
            { concept_id: selectedConcept },
            { headers: { Authorization: `Bearer ${TOKEN}` } }
          );

          if (response.data.status) {
            const slotsData = response.data.slots;
            const dayMap = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
            const mappedEvents = [];
            const userSlotsList = [];
            Object.keys(slotsData).forEach((day) => {
              slotsData[day].forEach((slot) => {
                
                let start, end;
                const [startTimeStr, endTimeStr] = slot.time.split(" - ");
                const startTime = parseTime(startTimeStr);
                const endTime = parseTime(endTimeStr);
                
                if (slot.type === 'temporary' && slot.date) {
                  start = new Date(`${slot.date} 00:00:00`);
                  end = new Date(`${slot.date} 00:00:00`);
                } else {
                  const today = new Date();
                  const todayDay = today.getDay();
                  const slotDay = dayMap[day];
                  let diff = slotDay - todayDay;
                  if (diff < 0) diff += 7;

                  const slotDate = new Date(today);
                  slotDate.setDate(today.getDate() + diff);
                  start = new Date(slotDate);
                  end = new Date(slotDate);
                }
                
                start.setHours(startTime.hours, startTime.minutes);
                end.setHours(endTime.hours, endTime.minutes);                
              
                mappedEvents.push({
                  id: slot.slot_id,
                  title: slot.time,
                  start,
                  end,
                  color: slot.on_leave
                    ? "#dc3545"
                    : slot.type === "temporary"
                    ? "#ffc107" : slot.slot_type === "primary"
                    ? "#28a745" : "#808080" ,
                  textColor: "#fff",
                  on_leave: slot.on_leave,
                  booked: slot.booked,
                  type: slot.type,
                  slot_type: slot.slot_type,
                });
                userSlotsList.push({ ...slot, day });
              });
            });
            setEvents(mappedEvents);
            setUserSlots(userSlotsList);
          } else {
            setEvents([]);
          }
        } catch (error) {
          console.error("Error fetching user slots:", error);
        }
      };
      fetchUserSlots();
    }
  }, [isActive, selectedConcept]);

  useEffect(() => {
    if (!selectedConcept) return;
    const fetchSlots = async () => {
      try {
        setLoadingSlots(true);
        const response = await axios.post(
          API_URLS.CHECK_AVAILABLE_SLOTS,
          { concept_id: selectedConcept },
          { headers: { Authorization: `Bearer ${TOKEN}` } }
        );
        if (response.data.status) {
          setSlots(response.data.available_slots || {});
        } else {
          setSlots({});
        }
      } catch (error) {
        console.error("Error fetching slots:", error);
        setSlots({});
      } finally {
        setLoadingSlots(false);
      }
    };

    fetchSlots();
  }, [selectedConcept]);
  const eventClick = (eventClick) => {
    const userType = localStorage.getItem("userType");

    const isOnLeave = eventClick.event.extendedProps.on_leave === true;
    const isTemporary = eventClick.event.extendedProps.type === "temporary";
    const slotType = eventClick.event.extendedProps.slot_type;
    const showDateSelection = slotType !== "secondary";

    if (userType !== "premium") return;

    if (isOnLeave || isTemporary) {
      Swal.fire({
        icon: "info",
        title: "Leave Request Not Allowed",
        text: isOnLeave
          ? "⚠️ You have already requested leave for this slot."
          : "⚠️ Leave requests are not allowed for temporary slots.",
        confirmButtonColor: "#412774",
      });
      return;
    }

    Swal.fire({
      title: eventClick.event.title,
      html: `
      <div class="table-responsive">
        <table class="table">
          <tbody>
            <tr>
              <td>Date</td>
              <td><strong>${eventClick.event.start.toDateString()}</strong></td>
            </tr>
            <tr>
              <td>Slot</td>
              <td><strong>${eventClick.event.title}</strong></td>
            </tr>
          </tbody>
        </table>

        <div id="replacementSlotsContainer" class="mt-3">
          <p><strong>Select replacement slot:</strong></p>
          <div id="replacementSlots"><p class="text-muted">Loading slots...</p></div>
        </div>
      </div>
    `,
      showCancelButton: true,
      cancelButtonText: "Close",
      cancelButtonColor: "#412774",
      showConfirmButton: false,
      confirmButtonText: "Submit Leave Request",
      confirmButtonColor: "#28a745",

      didOpen: async () => {
        const slotsContainer = document.getElementById("replacementSlots");
        
        const bookedTempSlotTimes = new Set(
          events
            .filter(e => e.type === 'temporary')
            .map(e => {
              return `${e.start.toISOString().split('T')[0]}|${e.title}`;
            })
        );
        try {
          // Directly call API without date
          const response = await axios.post(
            API_URLS.CHECK_AVAILABLE_TEMPRORYSLOTS,
            { concept_id: selectedConcept },
            { headers: { Authorization: `Bearer ${TOKEN}` } }
          );
          
          const { 
              slots = [], 
              future_temporary_bookings = [], 
              future_leaves = [] 
          } = response.data;
          
          const tempBookingCounts = new Map();
          future_temporary_bookings.forEach(booking => {
              const key = `${booking.slot_id}|${booking.applied_date}`;
              tempBookingCounts.set(key, (tempBookingCounts.get(key) || 0) + 1);
          });

          const leaveCounts = new Map();
          future_leaves.forEach(leave => {
              const key = `${leave.slot_id}|${leave.applied_date}`;
              leaveCounts.set(key, (leaveCounts.get(key) || 0) + 1);
          });
      
          let slotHTML = "";

          if (slots.length > 0) {
            Swal.getConfirmButton().style.display = "inline-block";
            const dayMap = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
            for (let i = 0; i < 3; i++) {
              slots.forEach((s, idx) => {
                const uniqueId = `${s.id}_${i}_${idx}`;
                const referenceDate = new Date();
                
                // Set reference to the start of the week for calculation
                const startOfWeek = new Date(referenceDate);
                startOfWeek.setDate(startOfWeek.getDate() - startOfWeek.getDay() + (i * 7));

                const slotDay = dayMap[s.day];
                const upcomingDate = new Date(startOfWeek);
                upcomingDate.setDate(startOfWeek.getDate() + slotDay);

                // Only show future dates
                if (upcomingDate > new Date(new Date().setHours(0, 0, 0, 0)) && ![29, 30, 31].includes(upcomingDate.getDate())) {
                    const dateForPayload = upcomingDate.toISOString().split('T')[0]; // Format as YYYY-MM-DD
                    const lookupKey = `${s.id}|${dateForPayload}`;
                    
                    const permanentOccupancy = s.permanent_occupancy || 0;
                    const temporaryOccupancy = tempBookingCounts.get(lookupKey) || 0;
                    const leaveOccupancy = leaveCounts.get(lookupKey) || 0;
                    const currentOccupancy = (permanentOccupancy + temporaryOccupancy) - leaveOccupancy;

                    const isFull = currentOccupancy >= s.max_capacity;
                    const isAlreadyBookedByUser = bookedTempSlotTimes.has(`${dateForPayload}|${s.slot}`);
                    
                    const isDisabled = isFull || isAlreadyBookedByUser;
                    const disabledAttr = isDisabled ? 'disabled' : '';
                    const labelStyle = isDisabled ? 'style="color: #999; text-decoration: line-through;"' : '';
                    
                    let extraText = '';
                    if (isFull) extraText = ' (Full)';
                    else if (isAlreadyBookedByUser) extraText = ' (Booked)';

                    const formattedDate = upcomingDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

                    slotHTML += `
                    <div>
                        <input type="radio" id="${uniqueId}" name="replacementSlot" value="${s.id}|${dateForPayload}" ${disabledAttr}/>
                        <label for="${uniqueId}" ${labelStyle}>
                        ${formattedDate} - ${s.day} - ${s.slot} ${extraText}
                        </label>
                    </div>
                    `;
                }
              });
            }
          } 
          if (slotHTML === "") {
            slotHTML = "<p class='text-danger'>No available slots in the next 3 weeks.</p>";
            Swal.getConfirmButton().style.display = "none";
          }
          slotsContainer.innerHTML = slotHTML;
        } catch (err) {
          console.error("Failed to fetch slots:", err);
          slotsContainer.innerHTML = "<p class='text-danger'>Error loading slots.</p>";
          Swal.getConfirmButton().style.display = "none";
        }
      },

      preConfirm: () => {
        if (isOnLeave) return null;
        const selectedSlot = document.querySelector('input[name="replacementSlot"]:checked');
        if (!selectedSlot) {
          Swal.showValidationMessage("Please select a replacement slot.");
          return;
        }
        const [slotId, date] = selectedSlot.value.split('|');
        return { slot_id: slotId, date: date };
      },
    }).then(async (result) => {
      if (!isOnLeave && result.isConfirmed) {
        try {
          const response = await axios.post(
            API_URLS.LEAVE_REQUEST,
            {
              concept_id: selectedConcept,
              slot_id: eventClick.event.id,
              replacement_slot_id:  result.value.slot_id,
              applied_date: eventClick.event.start.toLocaleDateString("en-CA"),
            },
            { headers: { Authorization: `Bearer ${TOKEN}` } }
          );

          if (response.data.status) {
            try {
              await axios.post(
                API_URLS.TIMESLOT_CHANGE,
                { 
                  concept_id: selectedConcept, 
                  slot_id: result.value.slot_id, 
                  applied_date: result.value.date, 
                },
                { headers: { Authorization: `Bearer ${TOKEN}` } }
              );
              console.log("Timeslot change API called successfully");
            } catch (changeError) {
              console.error("Timeslot change API failed:", changeError);
            }

            Swal.fire({
              icon: "success",
              title: "Leave request submitted!",
              text: response.data.message,
              confirmButtonColor: "#28a745",
            }).then(() => {
              location.reload();
            });
          } else {
            Swal.fire({
              icon: "error",
              title: "Leave request failed",
              text: response.data.message,
              confirmButtonColor: "#dc3545",
            });
          }
        } catch (error) {
          Swal.fire({
            icon: "error",
            title: "Leave request failed",
            text: error.response?.data?.message || "Unable to submit leave request.",
            confirmButtonColor: "#dc3545",
          });
        }
      }
    });
  };

  const visibleDays = events.length
    ? [0,1,2,3,4,5,6].filter(d => events.some(e => e.start.getDay() === d))
    : [0,1,2,3,4,5,6];
    
  const today = new Date();
  const dayOfWeek = today.getDay()

  const firstDayOfThisWeek = new Date(today);
  firstDayOfThisWeek.setDate(today.getDate() - dayOfWeek + (dayOfWeek === 0 ? -6 : 1));
  return (
    <Row>
      <Col xl="12" lg="8" md="12">
        <Card>
          <Card.Body>
            <Row className="mb-3" style={{justifyContent:"end"}}>
              <Col md={4}>
                <Form.Group>
                  <Form.Label>Select Concept</Form.Label>
                  <Form.Select
                    value={selectedConcept || ""}
                    onChange={(e) => setSelectedConcept(Number(e.target.value))}
                  >
                    {concepts.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </Form.Select>
                </Form.Group>
              </Col>
            </Row>
            <div className="app-fullcalendar" id="calendar">
              {/* <style>{`
                #calendar .fc-col-header {
                  display: none;
                },
              `}</style> */}
              <FullCalendar
                ref={calendarRef} 
                plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
                views={{
                  threeWeeks: {
                    type: 'dayGrid',       // Use the standard day grid layout
                    duration: { weeks: 3 } // Set its duration to exactly 3 weeks
                  }
                }}
                initialView="threeWeeks"
                initialDate={firstDayOfThisWeek}
                firstDay={1}
                headerToolbar={{
                  start: "",
                  center: "title",
                  end: "",
                }}
                events={events}
                eventClick={eventClick}
                height="auto"
                displayEventTime={false}
                
                dayHeaderFormat={{ weekday: 'short'}}
                // hiddenDays={visibleDays.length === 7 ? [] : [0,1,2,3,4,5,6].filter(d => !events.some(e => e.start.getDay() === d))}
              />
            </div>
          </Card.Body>
        </Card>
      </Col>
      {userType === "normal" ? null : permanentRequest === null ? (
        <p>Loading...</p>
      ) : permanentRequest.requested ? (
        <Card className="mt-3">
          <Card.Body style={{textAlign:"center"}}>
            <h5>Permanent Slot Request Already Submitted</h5>
            <p>
              Your permanent slot request is pending for approval{" "}
              {/* <span
                style={{
                  color: permanentRequest.request_status === 0 ? "green" : "inherit",
                  fontWeight: permanentRequest.request_status === 0 ? "bold" : "normal",
                }}
              >
                {permanentRequest.request_status === 0
                  ? "Pending"
                  : permanentRequest.request_status === 1
                    ? "Approved"
                    : "Rejected"}
              </span>. */}
            </p>
          </Card.Body>
        </Card>
      ) : (
        <Row className="mt-4">
          <Col md={6}>
            <Card>
              <Card.Body>
                <h5>Your Slots</h5>
                {userSlots.length === 0 ? (
                  <p>No slots assigned.</p>
                ) : (
                  <ul className="list-group">
                    {userSlots.map((slot, idx) => {
                      const isDisabled =  slot.booked;
                      const isSelected = selectedUserSlot?.slot_id === slot.slot_id;

                      let slotExtraInfo = '';
                      if (slot.on_leave) {
                        slotExtraInfo = ' (On Leave)';
                      } else if (isDisabled) {
                        slotExtraInfo = ` (${slot.date} Booked)`;
                      } else if (slot.slot_type) {
                        slotExtraInfo = ` (${slot.slot_type})`;
                      }

                      return (
                        <li
                          key={idx}
                          className="list-group-item"
                          onClick={() => !isDisabled && setSelectedUserSlot(slot)}
                          style={{
                            cursor: isDisabled ? "not-allowed" : "pointer",
                            opacity: isDisabled ? 0.7 : 1,
                            backgroundColor: isDisabled
                              ? "#e9ecef"
                              : isSelected
                                ? "#d1e7dd"
                                : "inherit",
                            border: isSelected
                              ? "2px solid #28a745"
                              : "1px solid #dee2e6",
                            color: isDisabled ? "#6c757d" : "inherit",
                            borderRadius: "5px",
                            marginBottom: "4px",
                          }}
                        >
                          {slot.day} - {slot.time}{slotExtraInfo}
                          {/* {isDisabled && (
                              <span className="ms-2">
                                {slot.on_leave ? "(On Leave)" : "(Booked)"}
                              </span>
                            )} */}
                        </li>
                      );
                    })}
                  </ul>
                )}
              </Card.Body>
            </Card>
          </Col>
          <Col md={6}>
            <Card>
              <Card.Body>
                <h5>Available Slots for Migration</h5>
                {availableSlotsForConcept.length === 0 ? (
                  <p>No available slots for migration.</p>
                ) : (
                  <>
                    <ul className="list-group">
                      {currentSlots.map((slot, idx) => {
                        const isSelected = selectedAvailableSlot?.id === slot.id;
                        return (
                          <li
                            key={idx}
                            className="list-group-item"
                            onClick={() => setSelectedAvailableSlot(slot)}
                            style={{
                              cursor: "pointer",
                              backgroundColor: isSelected
                                ? "#d1e7dd"
                                : "transparent",
                              border: isSelected
                                ? "2px solid #28a745"
                                : "1px solid #dee2e6",
                              borderRadius: "5px",
                              marginBottom: "4px",
                            }}
                          >
                            {slot.day} - {slot.slot}
                          </li>
                        );
                      })}
                    </ul>

                    {/* Pagination Controls */}
                    <div className="d-flex justify-content-between align-items-center mt-3">
                      <button
                        className="btn btn-outline-secondary btn-sm"
                        disabled={currentPage === 1}
                        onClick={() => setCurrentPage((p) => p - 1)}
                      >
                        Previous
                      </button>
                      <span>
                        Page {currentPage} of {totalPages}
                      </span>
                      <button
                        className="btn btn-outline-secondary btn-sm"
                        disabled={currentPage === totalPages}
                        onClick={() => setCurrentPage((p) => p + 1)}
                      >
                        Next
                      </button>
                    </div>
                  </>
                )}
                {selectedUserSlot && selectedAvailableSlot && (
                  <button
                    className="btn btn-success mt-3"
                    onClick={handleMigrateSlot}
                  >
                    Permanent Slot Request
                  </button>
                )}
              </Card.Body>
            </Card>
          </Col>
        </Row>

      )}
    </Row>
  );
};

export default Upcomingslots;
