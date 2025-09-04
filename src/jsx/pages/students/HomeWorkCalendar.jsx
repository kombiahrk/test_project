import React, { useEffect, useState, useRef } from "react";
import { Row, Col, Card, ListGroup, Badge } from "react-bootstrap";
import FullCalendar from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/daygrid";
import timeGridPlugin from "@fullcalendar/timegrid";
import interactionPlugin from "@fullcalendar/interaction";
import Alert from "sweetalert2";

// helper: "10-Nov-2020" -> Date object
const parseDate = (dateStr) => {
  const [day, monthStr, year] = dateStr.split("-");
  const months = {
    Jan: 0, Feb: 1, Mar: 2, Apr: 3, May: 4, Jun: 5,
    Jul: 6, Aug: 7, Sep: 8, Oct: 9, Nov: 10, Dec: 11,
  };
  return new Date(year, months[monthStr], day);
};

const HomeWorkCalendar = ({ isActive }) => {
  const [events, setEvents] = useState([]);
  const calendarRef = useRef(null);

  const tokenDetailsString = localStorage.getItem("userDetails");
  const tokenDetails = JSON.parse(tokenDetailsString);
  const token = tokenDetails ? tokenDetails.idToken : null;

  useEffect(() => {
    if (isActive) {
      const fetchHomework = async () => {
        try {
          const response = await fetch(
            "https://darkviolet-sardine-199164.hostingersite.com/api/get-homework-data",
            {
              method: "GET",
              headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`,
              },
            }
          );

          if (!response.ok) throw new Error("Failed to fetch data");

          const responseData = await response.json();

          // Map API data to events
          const mappedEvents =
            responseData?.data?.home_work?.map((item, index) => ({
              id: index.toString(),
              title: item.home_work ? item.home_work : "Title not found",
              start: parseDate(item.date),
              rawDate: item.date,
              color: item.home_work ? "#3c8dbc" : "#3c8dbc",
              textColor: item.home_work ? "#fff" : "#000",
            })) || [];

          setEvents(mappedEvents);
        } catch (error) {
          console.error("Error fetching homework data:", error);
        }
      };

      fetchHomework();
    }
  }, [isActive, token]);

  const eventClick = (eventClick) => {
    Alert.fire({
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
                <td>Homework</td>
                <td><strong>${eventClick.event.title}</strong></td>
              </tr>
            </tbody>
          </table>
        </div>
      `,
      confirmButtonColor: "#3085d6",
      confirmButtonText: "Close",
    });
  };

  // When clicking an item in quick view → jump to that date
  const handleQuickClick = (event) => {
    if (calendarRef.current) {
      const api = calendarRef.current.getApi();
      api.gotoDate(event.start); // jump to date
      api.select(event.start);   // highlight
    }
  };

  const handleTodayClick = () => {
    if (calendarRef.current) {
      const api = calendarRef.current.getApi();
      api.today();
    }
  };


  return (
    <Row>
      {/* Calendar */}
      <Col xl="8" lg="8" md="12">
        <Card>
          <Card.Body>
            <div className="app-fullcalendar" id="calendar">
              <FullCalendar
                ref={calendarRef}
                plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
                initialView="dayGridMonth"
                headerToolbar={{
                  start: "prev,next today",
                  center: "title",
                  end: "dayGridMonth,timeGridWeek,timeGridDay",
                }}
                events={events}
                eventClick={eventClick}
                height="auto"
              />
            </div>
          </Card.Body>
        </Card>
      </Col>

      {/* Quick View */}
      <Col xl="4" lg="4" md="12">
        <Card>
          <Card.Body>
            <h4 className="mb-3">Quick Homework View</h4>
            <div style={{ maxHeight: "400px", overflowY: "auto" }}>
              <ListGroup>
                {events.map((event) => (
                  <ListGroup.Item
                    key={event.id}
                    action
                    onClick={() => handleQuickClick(event)}
                    className="d-flex justify-content-between align-items-center"
                  >
                    <div>
                      <strong>{event.title}</strong>
                      <br />
                      <small className="text-muted">{event.rawDate}</small>
                    </div>
                  </ListGroup.Item>
                ))}
              </ListGroup>
            </div>
          </Card.Body>
        </Card>
      </Col>
    </Row>
  );
};

export default HomeWorkCalendar;
