import React, { useState, useEffect } from "react";
import {
  Row,
  Col,
  Card,
  Form,
  Button,
  Table,
  InputGroup,
} from "react-bootstrap";
import { Link } from "react-router-dom";

const useWindowSize = () => {
  const [windowSize, setWindowSize] = useState({ width: undefined });
  useEffect(() => {
    function handleResize() {
      setWindowSize({ width: window.innerWidth });
    }
    window.addEventListener("resize", handleResize);
    handleResize();
    return () => window.removeEventListener("resize", handleResize);
  }, []);
  return windowSize;
};

const DeleteAttendance = () => {
  const { width } = useWindowSize();
  const isMobile = width <= 768;

  const styles = {
    headerContainer: {
      display: "flex",
      flexDirection: isMobile ? "column" : "row",
      alignItems: isMobile ? "stretch" : "center",
      justifyContent: "space-between",
      width: "100%",
      gap: "1rem",
    },
    headerRightSection: {
      display: "flex",
      flexDirection: isMobile ? "column" : "row",
      alignItems: isMobile ? "stretch" : "center",
      gap: "0.5rem",
    },
  };

  const deletedEntries = [
    {
      id: "PR1000432NYTH",
      roll: "PRODIGY 1000432",
      name: "NYTHIKASHREE. MS",
      concept: "ABACUS",
      date: "2025-08-20",
      present: "Y",
      time: "1",
      hours: "1",
      hw: "1",
      score: "4",
    },
    {
      id: "PR1001063SAMI",
      roll: "PRODIGY 1001063",
      name: "SAMHITA TATIPALLI",
      concept: "ABACUS",
      date: "2025-08-19",
      present: "Y",
      time: "1",
      hours: "1",
      hw: "1",
      score: "4",
    },
    {
      id: "PR1000512SHIV",
      roll: "PRODIGY 1000512",
      name: "SHIVSIDDHARTH. K",
      concept: "ABACUS",
      date: "2025-08-16",
      present: "Y",
      time: "1",
      hours: "1",
      hw: "1",
      score: "4",
    },
    {
      id: "PR1000368AAYU",
      roll: "PRODIGY 1000368",
      name: "AAYUSH. S",
      concept: "ABACUS",
      date: "2025-08-14",
      present: "Y",
      time: "1",
      hours: "1",
      hw: "1",
      score: "4",
    },
    {
      id: "PR1000410BIRA",
      roll: "PRODIGY 1000410",
      name: "BIRANATHI. B",
      concept: "ABACUS",
      date: "2025-08-13",
      present: "Y",
      time: "1",
      hours: "1",
      hw: "1",
      score: "4",
    },

    {
      id: "PR1000432NYTH",
      roll: "PRODIGY 1000432",
      name: "NYTHIKASHREE. MS",
      concept: "ABACUS",
      date: "2025-08-20",
      present: "Y",
      time: "1",
      hours: "1",
      hw: "1",
      score: "4",
    },
    {
      id: "PR1001063SAMI",
      roll: "PRODIGY 1001063",
      name: "SAMHITA TATIPALLI",
      concept: "ABACUS",
      date: "2025-08-19",
      present: "Y",
      time: "1",
      hours: "1",
      hw: "1",
      score: "4",
    },
    {
      id: "PR1000512SHIV",
      roll: "PRODIGY 1000512",
      name: "SHIVSIDDHARTH. K",
      concept: "ABACUS",
      date: "2025-08-16",
      present: "Y",
      time: "1",
      hours: "1",
      hw: "1",
      score: "4",
    },
    {
      id: "PR1000368AAYU",
      roll: "PRODIGY 1000368",
      name: "AAYUSH. S",
      concept: "ABACUS",
      date: "2025-08-14",
      present: "Y",
      time: "1",
      hours: "1",
      hw: "1",
      score: "4",
    },
    {
      id: "PR1000410BIRA",
      roll: "PRODIGY 1000410",
      name: "BIRANATHI. B",
      concept: "ABACUS",
      date: "2025-08-13",
      present: "Y",
      time: "1",
      hours: "1",
      hw: "1",
      score: "4",
    },
    {
      id: "PR1000432NYTH",
      roll: "PRODIGY 1000432",
      name: "NYTHIKASHREE. MS",
      concept: "ABACUS",
      date: "2025-08-20",
      present: "Y",
      time: "1",
      hours: "1",
      hw: "1",
      score: "4",
    },
    {
      id: "PR1001063SAMI",
      roll: "PRODIGY 1001063",
      name: "SAMHITA TATIPALLI",
      concept: "ABACUS",
      date: "2025-08-19",
      present: "Y",
      time: "1",
      hours: "1",
      hw: "1",
      score: "4",
    },
    {
      id: "PR1000512SHIV",
      roll: "PRODIGY 1000512",
      name: "SHIVSIDDHARTH. K",
      concept: "ABACUS",
      date: "2025-08-16",
      present: "Y",
      time: "1",
      hours: "1",
      hw: "1",
      score: "4",
    },
    {
      id: "PR1000368AAYU",
      roll: "PRODIGY 1000368",
      name: "AAYUSH. S",
      concept: "ABACUS",
      date: "2025-08-14",
      present: "Y",
      time: "1",
      hours: "1",
      hw: "1",
      score: "4",
    },
    {
      id: "PR1000410BIRA",
      roll: "PRODIGY 1000410",
      name: "BIRANATHI. B",
      concept: "ABACUS",
      date: "2025-08-13",
      present: "Y",
      time: "1",
      hours: "1",
      hw: "1",
      score: "4",
    },
  ];

  return (
    <>
      <div className="page-titles">
        <ol className="breadcrumb">
          <li className="breadcrumb-item">
            <Link to="/dashboard">Home</Link>
          </li>
          <li className="breadcrumb-item">
            <Link to="/view-attendance">Attendance</Link>
          </li>
          <li className="breadcrumb-item active">Deleted Entries</li>
        </ol>
      </div>

      <Row>
        <Col lg={12}>
          <Card>
            <Card.Header>
              <div style={styles.headerContainer}>
                <Card.Title className="mb-0">Deleted Entries</Card.Title>
                <div style={styles.headerRightSection}>
                  <InputGroup style={{ width: "250px" }}>
                    <InputGroup.Text>
                      <i className="bi bi-search"></i>
                    </InputGroup.Text>
                    <Form.Control type="search" placeholder="Search" />
                  </InputGroup>
                  <Link to="/view-attendance" className="btn btn-secondary">
                    Attendance
                  </Link>
                  <Link to="/enter-attendance" className="btn btn-primary">
                    <i className="bi bi-plus-lg me-1"></i>Enter Attendance
                  </Link>
                </div>
              </div>
            </Card.Header>
            <Card.Body>
              <Table responsive striped>
                <thead>
                  <tr>
                    <th>User ID</th>
                    <th>Roll Number</th>
                    <th>Name</th>
                    <th>Concept</th>
                    <th>Date</th>
                    <th>Present</th>
                    <th>Time</th>
                    <th>Hours</th>
                    <th>HW</th>
                    <th>Score</th>
                  </tr>
                </thead>
                <tbody>
                  {deletedEntries.map((entry, index) => (
                    <tr key={index}>
                      <td>{entry.id}</td>
                      <td>{entry.roll}</td>
                      <td>{entry.name}</td>
                      <td>{entry.concept}</td>
                      <td>{entry.date}</td>
                      <td>{entry.present}</td>
                      <td>{entry.time}</td>
                      <td>{entry.hours}</td>
                      <td>{entry.hw}</td>
                      <td>{entry.score}</td>
                    </tr>
                  ))}
                </tbody>
              </Table>
              <div style={styles.headerContainer}>
                <Card.Title className="mb-0"></Card.Title>
                <div style={styles.headerRightSection}>
                  <InputGroup style={{ width: "250px" }}></InputGroup>
                  <Link to="/view-attendance" className="btn btn-secondary">
                    Attendance
                  </Link>
                  <Link to="/enter-attendance" className="btn btn-primary">
                    <i className="bi bi-plus-lg me-1"></i>Enter Attendance
                  </Link>
                </div>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </>
  );
};

export default DeleteAttendance;
