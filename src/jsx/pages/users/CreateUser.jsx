import React from 'react';
import { Row, Col, Card, Form, Button } from 'react-bootstrap';
import { Link } from 'react-router-dom';

const CreateUser = () => {
    return (
        <>
            <div className="page-titles">
                <ol className="breadcrumb">
                    <li className="breadcrumb-item"><Link to="/dashboard">Home</Link></li>
                    <li className="breadcrumb-item"><Link to="/all-user">Users</Link></li>
                    <li className="breadcrumb-item active">Create User</li>
                </ol>
            </div>
            
            <Row>
                <Col lg={12}>
                    <Card>
                        <Card.Header>
                            <Card.Title>Add New User</Card.Title>
                        </Card.Header>
                        <Card.Body>
                            <Form>
                                <div className="form-group mb-4">
                                    <h5 className="text-primary">Personal Information</h5>
                                    <hr/>
                                </div>
                                <Row>
                                    <Col md={6} className="mb-3">
                                        <Form.Group><Form.Label>First Name</Form.Label><Form.Control type="text" placeholder="Enter First Name" /></Form.Group>
                                    </Col>
                                    <Col md={6} className="mb-3">
                                        <Form.Group><Form.Label>Last Name</Form.Label><Form.Control type="text" placeholder="Enter Last Name" /></Form.Group>
                                    </Col>
                                    <Col md={6} className="mb-3">
                                        <Form.Group><Form.Label>Email Address</Form.Label><Form.Control type="email" placeholder="Enter Email" /></Form.Group>
                                    </Col>
                                    <Col md={6} className="mb-3">
                                        <Form.Group><Form.Label>Phone Number</Form.Label><Form.Control type="tel" placeholder="Enter Phone Number" /></Form.Group>
                                    </Col>
                                </Row>

                                <div className="form-group my-4">
                                    <h5 className="text-primary">Academic Details</h5>
                                    <hr/>
                                </div>
                                <Row>
                                    <Col md={4} className="mb-3">
                                        <Form.Group><Form.Label>Roll Number</Form.Label><Form.Control type="text" placeholder="Enter Roll Number" /></Form.Group>
                                    </Col>
                                    <Col md={4} className="mb-3">
                                        <Form.Group><Form.Label>Branch</Form.Label><Form.Select><option>Select Branch</option><option>Madambakkam</option></Form.Select></Form.Group>
                                    </Col>
                                    <Col md={4} className="mb-3">
                                        <Form.Group><Form.Label>Date of Joining</Form.Label><Form.Control type="date" /></Form.Group>
                                    </Col>
                                </Row>

                                <div className="form-group my-4">
                                    <h5 className="text-primary">Login Credentials</h5>
                                    <hr/>
                                </div>
                                <Row>
                                    <Col md={6} className="mb-3">
                                        <Form.Group><Form.Label>Password</Form.Label><Form.Control type="password" placeholder="Enter Password" /></Form.Group>
                                    </Col>
                                    <Col md={6} className="mb-3">
                                        <Form.Group><Form.Label>Confirm Password</Form.Label><Form.Control type="password" placeholder="Confirm Password" /></Form.Group>
                                    </Col>
                                </Row>

                                <div className="text-end mt-4">
                                    <Link to="/all-user" className="btn btn-secondary me-2">Cancel</Link>
                                    <Button variant="primary" type="submit">Create User</Button>
                                </div>
                            </Form>
                        </Card.Body>
                    </Card>
                </Col>
            </Row>
        </>
    );
};

export default CreateUser;