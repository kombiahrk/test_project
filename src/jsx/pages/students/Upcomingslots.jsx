import React, { useEffect, useState, useRef } from "react";
import { Row, Col, Card, ListGroup, Badge, Spinner } from "react-bootstrap";
import FullCalendar from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/daygrid";
import timeGridPlugin from "@fullcalendar/timegrid";
import interactionPlugin from "@fullcalendar/interaction";
import Swal from "sweetalert2";
import { TOKEN } from "../../constant/Token";
import { API_URLS } from "../../constant/Constants";
import axios from "axios";

const parseDate = (dateStr) => {
  const [day, monthStr, year] = dateStr.split("-");
  const months = {
    Jan: 0, Feb: 1, Mar: 2, Apr: 3, May: 4, Jun: 5,
    Jul: 6, Aug: 7, Sep: 8, Oct: 9, Nov: 10, Dec: 11,
  };
  return new Date(year, months[monthStr], day);
};


const Upcomingslots = ({ isActive }) => {
  const [events, setEvents] = useState([]);
  const [slots, setSlots] = useState({});
  const [loadingSlots, setLoadingSlots] = useState(true);
  const calendarRef = useRef(null);


 const userType = localStorage.getItem("userType"); 

  console.log("User Type in Upcomingslots:", userType);

useEffect(() => {
  if (isActive) {
    const fetchUserSlots = async () => {
      try {
        const response = await axios.post(
          "https://darkviolet-sardine-199164.hostingersite.com/api/check-user-slots",
          { concept_id: 1 },
          {
            headers: { Authorization: `Bearer ${TOKEN}` },
          }
        );

        if (response.data.status) {
          const slotsData = response.data.slots; // object grouped by day
          const dayMap = {
            Sun: 0,
            Mon: 1,
            Tue: 2,
            Wed: 3,
            Thu: 4,
            Fri: 5,
            Sat: 6,
            
          };

          const mappedEvents = [];

          Object.keys(slotsData).forEach((day) => {
            slotsData[day].forEach((slot) => {

              const today = new Date();
              const diff = dayMap[day] - today.getDay();
              const slotDate = new Date(today);
              slotDate.setDate(today.getDate() + diff);
              const [startTimeStr, endTimeStr] = slot.time.split(" - ");
              const parseTime = (timeStr) => {
                let [time, modifier] = timeStr.split(" ");
                let [hours, minutes] = time.split(":").map(Number);
                if (modifier === "PM" && hours < 12) hours += 12;
                if (modifier === "AM" && hours === 12) hours = 0;
                return { hours, minutes };
              };

              const start = new Date(slotDate);
              const end = new Date(slotDate);

              const startTime = parseTime(startTimeStr);
              const endTime = parseTime(endTimeStr);

              start.setHours(startTime.hours, startTime.minutes);
              end.setHours(endTime.hours, endTime.minutes);

              mappedEvents.push({
                id: slot.slot_id,
                title: slot.time, 
                start,
                end,
                color: slot.on_leave == true ? "#dc3545" : "#28a745", 
                textColor: "#fff",
                on_leave: slot.on_leave,   // 👈 include this
                booked: slot.booked 
              });

            });
          });

          setEvents(mappedEvents);
        } else {
          setEvents([]);
        }
      } catch (error) {
        console.error("Error fetching user slots:", error);
      }
    };

    fetchUserSlots();
  }
}, [isActive]);


  // Load available slots
  useEffect(() => {
    const fetchSlots = async () => {
      try {
        setLoadingSlots(true);
        const response = await axios.post(
          "https://darkviolet-sardine-199164.hostingersite.com/api/check-available-slots",
          { concept_id: 1 }
        );
        if (response.data.status) {
          // response.data.available_slots is an object grouped by day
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
  }, []);
const eventClick = (eventClick) => {
  const userType = localStorage.getItem("userType"); 
  const isOnLeave = eventClick.event.extendedProps.on_leave === true;

  // Only premium users who haven't already requested leave
  if (userType !== "premium") return;

  // Prepare replacement slots
  const replacementSlots = [];
  Object.keys(slots).forEach(day => {
    slots[day].forEach(slot => {
      if (!slot.booked && !slot.on_leave) {
        replacementSlots.push({ ...slot, day });
      }
    });
  });

  // Build replacement checkbox HTML
 // Build replacement checkbox HTML
const checkboxHTML = replacementSlots.map(
  (s, idx) => `
    <div>
      <input type="radio" id="slot_${idx}" name="replacementSlot" value="${s.id}" />
      <label for="slot_${idx}">${s.day} - ${s.slot}</label>
    </div>
  `
).join("");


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
      ${
        isOnLeave
          ? '<p class="text-danger mt-2"><strong>⚠️ You have already requested leave for this slot.</strong></p>'
          : ''
      }
      ${
        !isOnLeave && replacementSlots.length > 0
          ? `<p class="mt-3"><strong>Select replacement slot:</strong></p>${checkboxHTML}`
          : ''
      }
    </div>
  `,
  showCancelButton: true,
  cancelButtonText: "Close",
  cancelButtonColor: "#412774",
  showConfirmButton: !isOnLeave, // <-- hide confirm if already on leave
  confirmButtonText: "Submit Leave Request",
  confirmButtonColor: "#28a745",
  preConfirm: () => {
    if (isOnLeave) return null;
    const selectedSlot = document.querySelector('input[name="replacementSlot"]:checked');
    if (!selectedSlot) {
      Swal.showValidationMessage("Please select a replacement slot.");
      return;
    }
    return [selectedSlot.value];
  }
}).then(async (result) => {
    if (!isOnLeave && result.isConfirmed) {
      try {
        const response = await axios.post(
          "https://darkviolet-sardine-199164.hostingersite.com/api/leave-request",
          {
            concept_id: 1,
            slot_id: eventClick.event.id,
            replacement_slots: result.value
          },
          { headers: { Authorization: `Bearer ${TOKEN}` } }
        );

        if (response.data.status) {
          Swal.fire({
    icon: "success",
    title: "Leave request submitted!",
    text: response.data.message,
    confirmButtonColor: "#28a745",
  }).then(() => {
    // Reload page after user clicks OK
    location.reload();
  });
          // optionally update event on_leave/red color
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




  return (
    <Row>
      {/* Calendar */}
      <Col xl="12" lg="8" md="12">
        <Card>
          <Card.Body>
            <div className="app-fullcalendar" id="calendar">
              <FullCalendar
                ref={calendarRef}
                plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
                initialView="dayGridWeek"
                headerToolbar={{
                  start: "prev,next today",
                  center: "title",
                  end: "dayGridWeek",
                }}
                events={events}
                eventClick={eventClick}
                height="auto"         
                
              />
            </div>
          </Card.Body>
        </Card>
      </Col>

      {/* Slots on right side */}
      <Col xl="4" lg="4" md="12">
        <Card>
          <Card.Body>
            <h4 className="mb-3">Available Slots</h4>
            <div style={{ maxHeight: "400px", overflowY: "auto" }}>
              {loadingSlots ? (
                <Spinner animation="border" variant="primary" />
              ) : Object.keys(slots).length === 0 ? (
                <p>No available slots.</p>
              ) : (
                <ListGroup>
                  {Object.keys(slots).map((day) => (
                    <div key={day} className="mb-3">
                      <h6 className="text-primary">{day}</h6>
                      {slots[day].map((slot) => (
                        <ListGroup.Item
                          key={slot.id}
                          className="d-flex justify-content-between align-items-center"
                        >
                          <div>
                            {slot.slot}
                            <br />
                            <small>Max: {slot.max_capacity}</small>
                          </div>
                          <Badge bg="success">{slot.available_capacity} left</Badge>
                        </ListGroup.Item>
                      ))}
                    </div>
                  ))}
                </ListGroup>
              )}
            </div>
          </Card.Body>
        </Card>
      </Col>
    </Row>
  );
};

export default Upcomingslots;
