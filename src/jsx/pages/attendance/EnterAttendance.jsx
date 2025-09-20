import React from 'react';
import { Row, Col, Card, Form, Button, Table, InputGroup } from 'react-bootstrap';
import { Link } from 'react-router-dom';

const EnterAttendance = () => {
    return (
        <>
            <div className="page-titles">
                <ol className="breadcrumb">
                    <li className="breadcrumb-item"><Link to="/dashboard">Home</Link></li>
                    <li className="breadcrumb-item active">Enter Attendance</li>
                </ol>
            </div>

            <Row>
                <Col lg={12}>
                    <Card>
                        <Card.Header className="d-flex flex-wrap justify-content-between align-items-center">
                            <Card.Title className="me-3 mb-2 mb-lg-0">Enter Attendance</Card.Title>
                        </Card.Header>
                        <Card.Body>
                            {/* Filter Section */}
                            <div className="d-flex flex-wrap align-items-end mb-4">
                                <Form.Group className="me-3 mb-2" style={{minWidth: '150px'}}>
                                    <Form.Label>Date</Form.Label>
                                    <Form.Control type="date" defaultValue="2025-09-19" />
                                </Form.Group>
                                <Form.Group className="me-3 mb-2">
                                    <Form.Label>Day</Form.Label>
                                    <Form.Control type="text" value="Friday" readOnly style={{backgroundColor: '#e9ecef'}} />
                                </Form.Group>
                                <Form.Group className="me-3 mb-2" style={{minWidth: '150px'}}>
                                    <Form.Label>All Location</Form.Label>
                                    <Form.Select><option>All Location</option></Form.Select>
                                </Form.Group>
                                <Form.Group className="me-3 mb-2" style={{minWidth: '150px'}}>
                                    <Form.Label>All Concepts</Form.Label>
                                    <Form.Select><option>All Concepts</option></Form.Select>
                                </Form.Group>
                                 <Form.Group className="me-3 mb-2" style={{minWidth: '150px'}}>
                                    <Form.Label>All Staff</Form.Label>
                                    <Form.Select><option>All Staff</option></Form.Select>
                                </Form.Group>
                                <Form.Group className="me-3 mb-2" style={{minWidth: '150px'}}>
                                    <Form.Label>All Days</Form.Label>
                                    <Form.Select><option>All Days</option></Form.Select>
                                </Form.Group>
                                 <Form.Group className="me-3 mb-2" style={{minWidth: '150px'}}>
                                    <Form.Label>Time</Form.Label>
                                    <Form.Select><option>Time</option></Form.Select>
                                </Form.Group>
                            </div>
                             <div className="d-flex flex-wrap align-items-center mb-4">
                                <Form.Group className="me-3 mb-2">
                                     <Form.Label>Search table</Form.Label>
                                     <Form.Control type="text" />
                                </Form.Group>
                                <Button variant="primary" className="me-2 mb-2">Search</Button>
                                <Button variant="warning" className="text-white mb-2">Save</Button>
                             </div>


                            {/* Table */}
                            <Table responsive striped>
                                <thead>
                                    <tr>
                                        <th>Branch</th>
                                        <th>Roll Number</th>
                                        <th>Name</th>
                                        <th>Calibre</th>
                                        <th>Present</th>
                                        <th>Hours</th>
                                        <th>Time</th>
                                        <th>HW</th>
                                        <th>Score</th>
                                        <th>Adjust Score</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    <tr>
                                        <td colSpan="10" className="text-center">
                                            Please select the date, location and concept.
                                        </td>
                                    </tr>
                                </tbody>
                            </Table>

                             {/* Footer Save Button */}
                             <div className="d-flex justify-content-end mt-4">
                                <Button variant="warning" className="text-white">Save</Button>
                            </div>
                        </Card.Body>
                    </Card>
                </Col>
            </Row>
        </>
    );
};

export default EnterAttendance;