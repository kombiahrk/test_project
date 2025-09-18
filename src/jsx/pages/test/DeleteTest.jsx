import React from 'react';
import { Row, Col, Card, Button } from 'react-bootstrap';

const DeleteTest = () => {
    return (
        <Row>
            <Col lg={12}>
                <Card>
                    <Card.Header>
                        <Card.Title>Delete Test</Card.Title>
                    </Card.Header>
                    <Card.Body>
                        <p>Are you sure you want to delete this test?</p>
                        <Button variant="danger">Yes, Delete</Button>{' '}
                        <Button variant="secondary">Cancel</Button>
                    </Card.Body>
                </Card>
            </Col>
        </Row>
    );
};

export default DeleteTest;