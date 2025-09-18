import React from 'react';
import { Row, Col, Card } from 'react-bootstrap';

const AllTest = () => {
    return (
        <Row>
            <Col lg={12}>
                <Card>
                    <Card.Header>
                        <Card.Title>All Tests</Card.Title>
                    </Card.Header>
                    <Card.Body>
                        <p>This is the page where all tests will be listed in a table.</p>
                        {/* Inga neenga unga table component ah add pannikalam */}
                    </Card.Body>
                </Card>
            </Col>
        </Row>
    );
};

export default AllTest;