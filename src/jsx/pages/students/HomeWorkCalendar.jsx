import React, { useEffect, useState, useRef } from "react";
import { Row, Col, Card, ListGroup, Badge } from "react-bootstrap";
import FullCalendar from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/daygrid";
import timeGridPlugin from "@fullcalendar/timegrid";
import interactionPlugin from "@fullcalendar/interaction";
import Swal from "sweetalert2";
import { TOKEN } from "../../constant/Token";
import { API_URLS } from "../../constant/Constants";

const parseDate = (dateStr) => {
  const [day, monthStr, year] = dateStr.split("-");
  const months = {
    Jan: 0, Feb: 1, Mar: 2, Apr: 3, May: 4, Jun: 5,
    Jul: 6, Aug: 7, Sep: 8, Oct: 9, Nov: 10, Dec: 11,
  };
  return new Date(year, months[monthStr], day);
};

const renderEventContent = (eventInfo) => {
  const title = eventInfo.event.title;
  const breakPoint = title.indexOf(" ");

  if (breakPoint > -1) {
    const line1 = title.substring(0, breakPoint);
    const line2 = title.substring(breakPoint + 1);
    return (
      <div style={{ lineHeight: '1.2', textAlign: 'center' }}>
        <div>{line1}</div>
        <div>{line2}</div>
      </div>
    );
  }

  return <div>{title}</div>;
};


const HomeWorkCalendar = ({ isActive }) => {
  const [events, setEvents] = useState([]);
  const calendarRef = useRef(null);

  useEffect(() => {
    if (isActive) {
      const fetchHomework = async () => {
        try {
          const response = await fetch(API_URLS.GET_HOMEWORK_DATA, {
            method: "GET",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${TOKEN}`,
            },
          });

          if (!response.ok) throw new Error("Failed to fetch data");

          const responseData = await response.json();

          const mappedEvents =
            responseData?.data?.home_work?.map((item, index) => ({
              id: index.toString(),
               title: item.home_work ? item.home_work.replace("12a ", "") : "HomeWork not Assigned",
              // title: item.home_work ? item.home_work : "HomeWork not Assigned",
              start: parseDate(item.date),
              rawDate: item.date,
              color: item.home_work ? "#412774" : "#412774",
              textColor: item.home_work ? "#fff" : "#000",
            })) || [];

          setEvents(mappedEvents);
        } catch (error) {
          console.error("Error fetching homework data:", error);
        }
      };

      fetchHomework();
    }
  }, [isActive, TOKEN]);

  const eventClick = (eventClick) => {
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
                <td>Homework</td>
                <td><strong>${eventClick.event.title}</strong></td>
              </tr>
            </tbody>
          </table>
        </div>
      `,
      confirmButtonColor: "#412774",
      confirmButtonText: "Close",
    });
  };

  const handleQuickClick = (event) => {
    if (calendarRef.current) {
      const api = calendarRef.current.getApi();
      api.gotoDate(event.start);
      api.select(event.start);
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
                initialView="dayGridWeek"
                headerToolbar={{
                  start: "prev,next today",
                  center: "title",
                  end: "dayGridMonth,dayGridWeek,dayGridDay",
                }}
                events={events}
                eventClick={eventClick}
                eventContent={renderEventContent}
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