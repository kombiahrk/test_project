import React from 'react';
import { Row, Col, Card, Form, Button } from 'react-bootstrap';
import { Link } from 'react-router-dom';

const CreateConcept = () => {
    return (
        <>
            <div className="page-titles">
                <ol className="breadcrumb">
                    <li className="breadcrumb-item"><Link to="/dashboard">Home</Link></li>
                    <li className="breadcrumb-item"><Link to="/all-concepts">Concepts</Link></li>
                    <li className="breadcrumb-item active">Create Concepts</li>
                </ol>
            </div>

            <Row className="justify-content-center">
                <Col xl={15} lg={20}>
                    <Card>
                        <Card.Header className="d-flex justify-content-between align-items-center">
                            <Card.Title>Create Concepts</Card.Title>
                            <div>
                                <Link to="/all-concepts" className="btn btn-secondary btn-sm me-2">Concepts</Link>
                                <Button variant="primary" type="submit" size="sm" style={{backgroundColor: '#6C42A1', borderColor: '#6C42A1'}}>Submit</Button>
                            </div>
                        </Card.Header>
                        <Card.Body>
                            <Form>
                                <Row>
                                    <Col md={12} className="mb-3">
                                        <Form.Group>
                                            <Form.Label>Concept Name <span className="text-danger">*</span></Form.Label>
                                            <Form.Control type="text" placeholder="Concept Name" />
                                        </Form.Group>
                                    </Col>
                                </Row>
                                <div className="text-end mt-4">
                                    <Link to="/all-concepts" className="btn btn-secondary me-2">Concepts</Link>
                                    <Button variant="primary" type="submit" style={{backgroundColor: '#6C42A1', borderColor: '#6C42A1'}}>Submit</Button>
                                </div>
                            </Form>
                        </Card.Body>
                    </Card>
                </Col>
            </Row>
        </>
    );
};

export default CreateConcept;