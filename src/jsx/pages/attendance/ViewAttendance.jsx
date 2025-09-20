import React from 'react';
import { Row, Col, Card, Button, Table, InputGroup, Form } from 'react-bootstrap';
import { Link } from 'react-router-dom';

const ViewAttendance = () => {
    
    const students = [
        { name: "AADHIRA. B", rollNumber: "PRODIGY 1000748", calibre: "Wizard", branch: "Madambakkam" },
        { name: "AALIYA SITHICK", rollNumber: "PRODIGY 1001078", calibre: "Winner", branch: "Madambakkam" },
        { name: "AANYA BHARATH", rollNumber: "PRODIGY 1000355", calibre: "Ace", branch: "Madambakkam" },
        { name: "AARAN AYYAPPASWAMY. A", rollNumber: "PRODIGY 1000828", calibre: "Nimble", branch: "Madambakkam" },
        { name: "AARANYA. R. M", rollNumber: "PRODIGY 1000810", calibre: "Nimble", branch: "Madambakkam" },
        { name: "AAYUSH. S", rollNumber: "PRODIGY 1000368", calibre: "Virtuoso", branch: "Madambakkam" },
        { name: "ABBURI DASAN", rollNumber: "PRODIGY 1001185", calibre: "Nimble", branch: "Madambakkam" },
        { name: "ABBURI HITHIKA", rollNumber: "PRODIGY 1001184", calibre: "Nimble", branch: "Madambakkam" },
    ];

    return (
        <>
            <div className="page-titles">
                <ol className="breadcrumb">
                    <li className="breadcrumb-item"><Link to="/dashboard">Home</Link></li>
                    <li className="breadcrumb-item"><Link to="/view-attendance">View Attendance</Link></li>
                    <li className="breadcrumb-item active">Students</li>
                </ol>
            </div>

            <Row>
                <Col lg={12}>
                    <Card>
                        <Card.Header className="d-flex flex-wrap justify-content-between align-items-center">
                            <Card.Title className="mb-0">All Students</Card.Title>
                            <InputGroup style={{width: '250px'}}>
                                <InputGroup.Text><i className="bi bi-search"></i></InputGroup.Text>
                                <Form.Control type="search" placeholder="Search" />
                            </InputGroup>
                        </Card.Header>
                        <Card.Body>
                            <Table responsive striped>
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
                                                <Button variant="primary" size="sm">
                                                    <i className="bi bi-eye-fill"></i>
                                                </Button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </Table>
                        </Card.Body>
                    </Card>
                </Col>
            </Row>
        </>
    );
};

export default ViewAttendance;