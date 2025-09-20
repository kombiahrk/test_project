import React from 'react';
import { Row, Col, Card } from 'react-bootstrap';

const UpdateTest = () => {
    return (
        <Row>
            <Col lg={12}>
                <Card>
                    <Card.Header>
                        <Card.Title>Update Test</Card.Title>
                    </Card.Header>
                    <Card.Body>
                        <p>This is the page to update a test. It might look similar to the Create Test form.</p>
                    </Card.Body>
                </Card>
            </Col>
        </Row>
    );
};

export default UpdateTest;