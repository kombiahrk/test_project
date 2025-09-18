import React from 'react';
import { Row, Col, Card, Form, Button, InputGroup } from 'react-bootstrap';
import { Link } from 'react-router-dom';

const CreateReceipt = () => {
    return (
        <>
            {/* Page Title Header */}
            <div className="page-titles">
                <ol className="breadcrumb">
                    <li className="breadcrumb-item"><Link to="/dashboard">Home</Link></li>
                    <li className="breadcrumb-item active">Fee Info</li>
                </ol>
            </div>
            
            <Row>
                <Col lg={12}>
                    <Card>
                        <Card.Header>
                            <Card.Title>Enter Fee Info</Card.Title>
                        </Card.Header>
                        <Card.Body>
                            <Form>
                                <Row className="align-items-end">
                                    {/* Month Dropdown */}
                                    <Col xl={2} lg={3} md={4} sm={6} className="mb-3">
                                        <Form.Group>
                                            <Form.Label>Month</Form.Label>
                                            <Form.Select defaultValue="Sep">
                                                <option>Jan</option>
                                                <option>Feb</option>
                                                <option>Mar</option>
                                                <option>Apr</option>
                                                <option>May</option>
                                                <option>Jun</option>
                                                <option>Jul</option>
                                                <option>Aug</option>
                                                <option>Sep</option>
                                                <option>Oct</option>
                                                <option>Nov</option>
                                                <option>Dec</option>
                                            </Form.Select>
                                        </Form.Group>
                                    </Col>

                                    {/* Year Dropdown */}
                                    <Col xl={2} lg={3} md={4} sm={6} className="mb-3">
                                        <Form.Group>
                                            <Form.Label>Year</Form.Label>
                                            <Form.Select defaultValue="2025">
                                                <option>2023</option>
                                                <option>2024</option>
                                                <option>2025</option>
                                                <option>2026</option>
                                            </Form.Select>
                                        </Form.Group>
                                    </Col>
                                    
                                    {/* Location Dropdown */}
                                    <Col xl={2} lg={3} md={4} sm={6} className="mb-3">
                                        <Form.Group>
                                            <Form.Label>All Location</Form.Label>
                                            <Form.Select>
                                                <option>All Location</option>
                                                {/* Add other locations here */}
                                            </Form.Select>
                                        </Form.Group>
                                    </Col>

                                    {/* Concepts Dropdown */}
                                    <Col xl={2} lg={3} md={4} sm={6} className="mb-3">
                                        <Form.Group>
                                            <Form.Label>All Concepts</Form.Label>
                                            <Form.Select>
                                                <option>All Concepts</option>
                                                {/* Add other concepts here */}
                                            </Form.Select>
                                        </Form.Group>
                                    </Col>

                                    {/* Submit Button */}
                                    <Col xl={1} lg={2} md={2} sm={6} className="mb-3">
                                        <Button variant="primary">Submit</Button>
                                    </Col>
                                    
                                    <Col xl={3} lg={4} md={6} sm={12} className="mb-3 ms-auto">
                                        <Row className="align-items-center">
                                            <Col sm={8}>
                                                <InputGroup>
                                                     <Form.Control type="text" placeholder="Search table" />
                                                </InputGroup>
                                            </Col>
                                            <Col sm={4}>
                                                <Button variant="primary" className="w-100">
                                                    <i className="bi bi-download"></i>
                                                </Button>
                                            </Col>
                                        </Row>
                                    </Col>
                                </Row>
                            </Form>
                            
                            <div className="mt-4">
                                {/* Example: <FeeDataTable /> */}
                                <p>Fee information table will be displayed here after submitting the filters.</p>
                            </div>
                        </Card.Body>
                    </Card>
                </Col>
            </Row>
        </>
    );
};

export default CreateReceipt;