import React from 'react';
import { Row, Col, Card, Form, Button, Table, InputGroup } from 'react-bootstrap';
import { Link } from 'react-router-dom';

const EditAttendance = () => {
    return (
        <>
            <div className="page-titles">
                <ol className="breadcrumb">
                    <li className="breadcrumb-item"><Link to="/dashboard">Home</Link></li>
                    <li className="breadcrumb-item"><Link to="/view-attendance">Attendance</Link></li>
                    <li className="breadcrumb-item active">Edit Attendance</li>
                </ol>
            </div>

            <Row>
                <Col lg={12}>
                    <Card>
                        <Card.Header className="d-flex flex-wrap justify-content-between align-items-center">
                            <Card.Title className="me-3 mb-2 mb-lg-0">Edit Attendance</Card.Title>
                            <div className="d-flex flex-wrap align-items-center">
                                <Form.Label className="me-2">From</Form.Label>
                                <Form.Control type="date" className="me-3 mb-2 mb-sm-0" style={{width: '150px'}} />
                                <Form.Label className="me-2">To</Form.Label>
                                <Form.Control type="date" className="me-3 mb-2 mb-sm-0" style={{width: '150px'}} />
                                <Form.Select className="me-3 mb-2 mb-sm-0" style={{width: '150px'}}><option>All Location</option></Form.Select>
                                <Form.Select className="me-3 mb-2 mb-sm-0" style={{width: '150px'}}><option>All Concepts</option></Form.Select>
                                <Button variant="warning" className="me-2 mb-2 mb-sm-0 text-white"><i className="bi bi-download me-1"></i>Download</Button>
                                <Link to="/enter-attendance" className="btn btn-primary mb-2 mb-sm-0"><i className="bi bi-plus-lg me-1"></i>Enter Attendance</Link>
                            </div>
                        </Card.Header>
                        <Card.Body>
                            {/* Second Filter Section */}
                            <div className="d-flex flex-wrap align-items-center mb-4">
                                <Form.Label className="me-2">Date</Form.Label>
                                <Form.Control type="date" className="me-3 mb-2 mb-sm-0" style={{width: '150px'}} />
                                <Form.Select className="me-3 mb-2 mb-sm-0" style={{width: '150px'}}><option>All Location</option></Form.Select>
                                <Form.Select className="me-3 mb-2 mb-sm-0" style={{width: '150px'}}><option>All Concepts</option></Form.Select>
                                <Form.Select className="me-3 mb-2 mb-sm-0" style={{width: '150px'}}><option>All Staff</option></Form.Select>
                                <Form.Select className="me-3 mb-2 mb-sm-0" style={{width: '150px'}}><option>All Days</option></Form.Select>
                                <Button variant="primary" className="me-3 mb-2 mb-sm-0">Submit</Button>
                                <span className="me-3 mb-2 mb-sm-0">Day -</span>
                                <span className="mb-2 mb-sm-0">Total Entries -</span>
                            </div>

                            {/* Table */}
                            <Table responsive striped>
                                <thead>
                                    <tr>
                                        <th>Branch</th>
                                        <th>Roll Number</th>
                                        <th>Name</th>
                                        <th>Present</th>
                                        <th>Hours</th>
                                        <th>Time</th>
                                        <th>HW</th>
                                        <th>Score</th>
                                        <th>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    <tr>
                                        <td colSpan="9" className="text-center">
                                            Select a date to view the attendance.
                                        </td>
                                    </tr>
                                </tbody>
                            </Table>

                             {/* Footer Section */}
                             <div className="d-flex justify-content-between align-items-center mt-4">
                                <span>** Delete the entry to mark absent</span>
                                <Link to="/enter-attendance" className="btn btn-primary">
                                    <i className="bi bi-plus-lg me-1"></i>Enter Attendance
                                </Link>
                            </div>
                        </Card.Body>
                    </Card>
                </Col>
            </Row>
        </>
    );
};

export default EditAttendance;