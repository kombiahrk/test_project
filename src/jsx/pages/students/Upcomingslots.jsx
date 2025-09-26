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

const Upcomingslots = ({ isActive }) => {
  const [events, setEvents] = useState([]);
  const [slots, setSlots] = useState({});
  const [loadingSlots, setLoadingSlots] = useState(true);
  const calendarRef = useRef(null);
  const activeDays = new Set(events.map(e => e.start.getDay()));
   const [concepts, setConcepts] = useState([]);   // ✅ all concepts
  const [selectedConcept, setSelectedConcept] = useState(null); // ✅ active filter

  const userType = localStorage.getItem("userType");
  const parseTime = (timeStr) => {
    let [time, modifier] = timeStr.split(" ");
    let [hours, minutes] = time.split(":").map(Number);
    if (modifier === "PM" && hours < 12) hours += 12;
    if (modifier === "AM" && hours === 12) hours = 0;
    return { hours, minutes };
  };

  useEffect(() => {
    const fetchConcepts = async () => {
      try {
        const response = await axios.get(
          "https://darkviolet-sardine-199164.hostingersite.com/api/get-user-concepts",
          { headers: { Authorization: `Bearer ${TOKEN}` } }
        );
        if (response.data.status) {
          setConcepts(response.data.concepts);
          if (response.data.concepts.length > 0) {
            setSelectedConcept(response.data.concepts[0].id); // default first
          }
        }
      } catch (error) {
        console.error("Error fetching concepts:", error);
      }
    };
    fetchConcepts();
  }, []);


 // Fetch user slots (events)
useEffect(() => {
  if (isActive && selectedConcept) {
    const fetchUserSlots = async () => {
      try {
        const response = await axios.post(
          API_URLS.CHECK_USER_SLOTS,
          { concept_id: selectedConcept },  // <-- send concept_id
          { headers: { Authorization: `Bearer ${TOKEN}` } }
        );

        if (response.data.status) {
          const slotsData = response.data.slots;
          const dayMap = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };

          const mappedEvents = [];
          Object.keys(slotsData).forEach((day) => {
            slotsData[day].forEach((slot) => {
              const today = new Date();
              const todayDay = today.getDay();
              const slotDay = dayMap[day];
              let diff = slotDay - todayDay;
              if (diff < 0) diff += 7;

              const slotDate = new Date(today);
              slotDate.setDate(today.getDate() + diff);

              const [startTimeStr, endTimeStr] = slot.time.split(" - ");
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
                color: slot.on_leave
                  ? "#dc3545"
                  : slot.type === "temporary"
                  ? "#ffc107"
                  : "#28a745",
                textColor: "#fff",
                on_leave: slot.on_leave,
                booked: slot.booked,
                type: slot.type,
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
}, [isActive, selectedConcept]);

useEffect(() => {
  if (!selectedConcept) return;
  const fetchSlots = async () => {
    try {
      setLoadingSlots(true);
      const response = await axios.post(
        API_URLS.CHECK_AVAILABLE_SLOTS,
        { concept_id: selectedConcept },   // <-- send concept_id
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
    const replacementSlots = [];
    Object.keys(slots).forEach((day) => {
      slots[day].forEach((slot) => {
        if (!slot.booked && !slot.on_leave) {
          replacementSlots.push({ ...slot, day });
        }
      });
    });

    const now = new Date();
    const dayMap = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };

    const checkboxHTML = replacementSlots
      .map((s, idx) => {
        const today = new Date();
        const todayDay = today.getDay();
        const slotDay = dayMap[s.day];
        let diff = slotDay - todayDay;
        if (diff < 0) diff += 7; 
        const slotDate = new Date(today);
        slotDate.setDate(today.getDate() + diff);

        const [startTimeStr] = s.slot.split(" - ");
        const { hours, minutes } = parseTime(startTimeStr);
        slotDate.setHours(hours, minutes, 0, 0);

        const disabled = slotDate <= now;
        return `
          <div>
            <input type="radio" id="slot_${idx}" name="replacementSlot" value="${s.id}" ${
          disabled ? "disabled" : ""
        }/>
            <label for="slot_${idx}" ${disabled ? 'style="color: #ccc;"' : ""}>${
          s.day
        } - ${s.slot}</label>
          </div>
        `;
      })
      .join("");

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
              : ""
          }
          ${
            !isOnLeave && replacementSlots.length > 0
              ? `<p class="mt-3"><strong>Select replacement slot:</strong></p>${checkboxHTML}`
              : ""
          }
        </div>
      `,
      showCancelButton: true,
      cancelButtonText: "Close",
      cancelButtonColor: "#412774",
      showConfirmButton: !isOnLeave,
      confirmButtonText: "Submit Leave Request",
      confirmButtonColor: "#28a745",
      preConfirm: () => {
        if (isOnLeave) return null;
        const selectedSlot = document.querySelector(
          'input[name="replacementSlot"]:checked'
        );
        if (!selectedSlot) {
          Swal.showValidationMessage("Please select a replacement slot.");
          return;
        }
        return [selectedSlot.value];
      },
    }).then(async (result) => {
      if (!isOnLeave && result.isConfirmed) {
        try {
          const response = await axios.post(
           API_URLS.LEAVE_REQUEST,
            {
              concept_id: 1,
              slot_id: eventClick.event.id,
              replacement_slots: result.value,
            },
            { headers: { Authorization: `Bearer ${TOKEN}` } }
          );

          if (response.data.status) {
            try {
              await axios.post(
                API_URLS.TIMESLOT_CHANGE,
                { concept_id: 1, slot_id: result.value[0]},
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
              <FullCalendar
                ref={calendarRef}
                plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
                initialView="dayGridWeek"
                initialDate={new Date()} 
                firstDay={new Date().getDay()} 
                headerToolbar={{
                  start: "",
                  center: "title",
                  end: "",
                }}
                events={events}
                eventClick={eventClick}
                height="auto"
                 displayEventTime={false} 
                dayHeaderFormat={{ weekday: 'short', month: 'short', day: 'numeric' }}
                hiddenDays={visibleDays.length === 7 ? [] : [0,1,2,3,4,5,6].filter(d => !events.some(e => e.start.getDay() === d))}
              />
            </div>
          </Card.Body>
        </Card>
      </Col>
    </Row>
  );
};

export default Upcomingslots;
