// ViewAttendance.jsx
import React from "react";
import { Table, Button, InputGroup, FormControl } from "react-bootstrap"; // Bootstrap components

const ViewAttendance = () => {
  const students = [
    {
      name: "Aadhira. B",
      rollNumber: "PRODIGY 1000748",
      calibre: "Proficient",
      branch: "Madambakkam",
    },
    {
      name: "Aaliya Sithick",
      rollNumber: "PRODIGY 1001078",
      calibre: "Nimble",
      branch: "Madambakkam",
    },
    {
      name: "Aanya Bharath",
      rollNumber: "PRODIGY 1000355",
      calibre: "Ace",
      branch: "Madambakkam",
    },
    {
      name: "Aaran Ayyappaswamy. A",
      rollNumber: "PRODIGY 1000828",
      calibre: "Nimble",
      branch: "Madambakkam",
    },
    {
      name: "Aaranya. R. M",
      rollNumber: "PRODIGY 1000810",
      calibre: "Nimble",
      branch: "Madambakkam",
    },
    {
      name: "Aayush. S",
      rollNumber: "PRODIGY 1000368",
      calibre: "Virtuoso",
      branch: "Madambakkam",
    },
    {
      name: "Abburi Dasan",
      rollNumber: "PRODIGY 1001185",
      calibre: "Nimble",
      branch: "Madambakkam",
    },
    {
      name: "Abburi Hithika",
      rollNumber: "PRODIGY 1001184",
      calibre: "Nimble",
      branch: "Madambakkam",
    },
    {
      name: "Abhinav Santhosh",
      rollNumber: "PRODIGY 1000993",
      calibre: "Winner",
      branch: "Madambakkam",
    },
    {
      name: "Adhith Krishna. A",
      rollNumber: "PRODIGY 1001120",
      calibre: "Nimble",
      branch: "Madambakkam",
    },
  ];

  return (
    <div className="container mt-4">
      <h2>View Attendance</h2>
      <div className="d-flex justify-content-between mb-3 border">
        <h5>All Students</h5>
        <InputGroup style={{ maxWidth: "300px" }}>
          <FormControl placeholder="Search" />
        </InputGroup>
      </div>

      <Table striped bordered hover responsive>
        <thead>
          <tr>
            <th>Name</th>
            <th>Roll Number</th>
            <th>Calibre</th>
            <th>Branch</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          {students.map((student, index) => (
            <tr key={index}>
              <td>{student.name}</td>
              <td>{student.rollNumber}</td>
              <td>{student.calibre}</td>
              <td>{student.branch}</td>
              <td>
                <Button variant="info">View</Button>
              </td>
            </tr>
          ))}
        </tbody>
      </Table>
    </div>
  );
};

export default ViewAttendance;
