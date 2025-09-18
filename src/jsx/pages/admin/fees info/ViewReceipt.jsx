import React from 'react';
import { Row, Col, Card, Form, Button, Table } from 'react-bootstrap';

const ViewReceipt = () => {
    return (
        <>
            <div className="page-titles">
            </div>

            <Row>
                <Col lg={12}>
                    <Card>
                        <Card.Body>
                            <Form>
                                <Row className="align-items-end">
                                    {/* Month Dropdown */}
                                    <Col xl={2} lg={3} md={4} sm={6} className="mb-3">
                                        <Form.Group><Form.Select defaultValue="Sep"><option>Sep</option></Form.Select></Form.Group>
                                    </Col>
                                    {/* Year Dropdown */}
                                    <Col xl={2} lg={3} md={4} sm={6} className="mb-3">
                                        <Form.Group><Form.Select defaultValue="2025"><option>2025</option></Form.Select></Form.Group>
                                    </Col>
                                    {/* Location Dropdown */}
                                    <Col xl={2} lg={3} md={4} sm={6} className="mb-3">
                                        <Form.Group><Form.Select><option>All Location</option></Form.Select></Form.Group>
                                    </Col>
                                    {/* Concepts Dropdown */}
                                    <Col xl={2} lg={3} md={4} sm={6} className="mb-3">
                                        <Form.Group><Form.Select><option>All Concepts</option></Form.Select></Form.Group>
                                    </Col>
                                    {/* Date Picker */}
                                     <Col xl={2} lg={3} md={4} sm={6} className="mb-3">
                                        <Form.Group><Form.Control type="date" placeholder="Choose Date" /></Form.Group>
                                    </Col>
                                     {/* Mode Dropdown */}
                                    <Col xl={2} lg={3} md={4} sm={6} className="mb-3">
                                        <Form.Group><Form.Select><option>--Mode--</option></Form.Select></Form.Group>
                                    </Col>
                                    {/* Submit & Reset Buttons */}
                                    <Col xl={2} lg={4} md={6} sm={12} className="mb-3 d-flex gap-2">
                                        <Button variant="primary" className="flex-grow-1">Submit</Button>
                                        <Button variant="danger" className="flex-grow-1">Reset</Button>
                                    </Col>
                                </Row>
                            </Form>
                            
                            <hr />

                            <div className="mt-4">
                                <Table striped bordered hover responsive>
                                    <thead>
                                        <tr>
                                            <th>Receipt Date</th>
                                            <th>Student Name</th>
                                            <th>Amount</th>
                                            <th>Payment Mode</th>
                                            <th>Notes</th>
                                            <th>Option</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        <tr>
                                            <td colSpan="6" className="text-center text-muted">
                                                No Receipts.
                                            </td>
                                        </tr>
                                    </tbody>
                                </Table>
                            </div>
                        </Card.Body>
                    </Card>
                </Col>
            </Row>
        </>
    );
};

export default ViewReceipt;