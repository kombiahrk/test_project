import React from 'react';
import { Row, Col, Card } from 'react-bootstrap';

const EditTest = () => {
    return (
        <Row>
            <Col lg={12}>
                <Card>
                    <Card.Header>
                        <Card.Title>Edit Test</Card.Title>
                    </Card.Header>
                    <Card.Body>
                        <p>This is the page to edit a test. It might be the same as the Update Test page.</p>
                        {/* Inga 'UpdateTest' page oda logic ah use pannikalam */}
                    </Card.Body>
                </Card>
            </Col>
        </Row>
    );
};

export default EditTest;