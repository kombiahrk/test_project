import React from 'react';
import { Row, Col, Card, Form, Button } from 'react-bootstrap';
import { Link } from 'react-router-dom';

const CreateTest = () => {
    const handleSubmit = (e) => {
        e.preventDefault();
        // Inga neenga API call panni, antha form data va anupanum
        console.log("Form submitted!");
    };

    return (
        <Row>
            <Col lg={12}>
                <Card>
                    <Card.Header className="d-flex justify-content-between align-items-center">
                        <Card.Title>Create Test</Card.Title>
                        <div>
                            <Link to="/all-test" className="btn btn-primary btn-sm me-2">All Tests</Link>
                            <Button variant="primary" type="submit" size="sm" form="create-test-form">Submit</Button>
                        </div>
                    </Card.Header>
                    <Card.Body>
                        <Form id="create-test-form" onSubmit={handleSubmit}>
                            <Row>
                                <Col md={4} className="mb-3">
                                    <Form.Group>
                                        <Form.Label>Calibre</Form.Label>
                                        <Form.Select>
                                            <option>Select</option>
                                            <option>Nimble</option>
                                            <option>Winner</option>
                                        </Form.Select>
                                    </Form.Group>
                                </Col>
                                <Col md={4} className="mb-3">
                                    <Form.Group>
                                        <Form.Label>Test Type *</Form.Label>
                                        <Form.Select required>
                                            <option>Select</option>
                                            <option>Speed</option>
                                            <option>Assessment</option>
                                        </Form.Select>
                                    </Form.Group>
                                </Col>
                                <Col md={4} className="mb-3">
                                    <Form.Group>
                                        <Form.Label>Test Mode</Form.Label>
                                        <Form.Select>
                                            <option>Select</option>
                                            <option>Editable</option>
                                            <option>Non-Editable</option>
                                        </Form.Select>
                                    </Form.Group>
                                </Col>
                            </Row>

                            <Row>
                                <Col md={6} className="mb-3">
                                    <Form.Group>
                                        <Form.Label>Test Name *</Form.Label>
                                        <Form.Control type="text" placeholder="Test Name" required />
                                    </Form.Group>
                                </Col>
                                <Col md={6} className="mb-3">
                                    <Form.Group>
                                        <Form.Label>Test Duration (mins) *</Form.Label>
                                        <Form.Control type="number" placeholder="Test Duration (mins)" required />
                                    </Form.Group>
                                </Col>
                            </Row>

                            <Row>
                                <Col md={4} className="mb-3">
                                    <Form.Group>
                                        <Form.Label>By Listening</Form.Label>
                                        <Form.Control type="text" placeholder="e.g A-C" />
                                    </Form.Group>
                                </Col>
                                <Col md={4} className="mb-3">
                                    <Form.Group>
                                        <Form.Label>By Seeing</Form.Label>
                                        <Form.Control type="text" placeholder="e.g D-F" />
                                    </Form.Group>
                                </Col>
                                <Col md={4} className="mb-3">
                                    <Form.Group>
                                        <Form.Label>By Abacus</Form.Label>
                                        <Form.Control type="text" placeholder="e.g G-Z" />
                                    </Form.Group>
                                </Col>
                            </Row>
                            
                            <Row>
                                <Col md={12} className="mb-3">
                                    <Form.Group>
                                        <Form.Label>Test Questions *</Form.Label>
                                        <Form.Control type="file" required />
                                    </Form.Group>
                                </Col>
                            </Row>

                            <div className="text-end">
                                <Button variant="primary" type="submit">Submit</Button>
                            </div>
                        </Form>
                    </Card.Body>
                </Card>
            </Col>
        </Row>
    );
};

export default CreateTest;