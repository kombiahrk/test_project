import React from 'react';
import { Row, Col, Card } from 'react-bootstrap';

const ViewTest = () => {
    return (
        <Row>
            <Col lg={12}>
                <Card>
                    <Card.Header>
                        <Card.Title>View Test</Card.Title>
                    </Card.Header>
                    <Card.Body>
                        <p>This is the page to view details of a single test.</p>
                        {/* Inga neenga API call panni, oru test oda details ah kaatalam */}
                    </Card.Body>
                </Card>
            </Col>
        </Row>
    );
};

export default ViewTest;
