import React from 'react';
import { Row, Col, Card, Form, Button, Table, ButtonGroup, InputGroup } from 'react-bootstrap';
import { Link } from 'react-router-dom';

const BlockedUser = () => {
    return (
        <>
            <div className="page-titles">
                <ol className="breadcrumb">
                    <li className="breadcrumb-item"><Link to="/dashboard">Home</Link></li>
                    <li className="breadcrumb-item"><Link to="/all-user">Users</Link></li>
                    <li className="breadcrumb-item active">Blocked Users</li>
                </ol>
            </div>
            
            <Row>
                <Col lg={12}>
                    <Card>
                        <Card.Header className="d-flex justify-content-between align-items-center">
                            <Card.Title>Blocked Users</Card.Title>
                            <div className="d-flex flex-wrap">
                                <InputGroup className="me-2 mb-2 mb-md-0" style={{width: '250px'}}>
                                    <InputGroup.Text><i className="bi bi-search"></i></InputGroup.Text>
                                    <Form.Control type="search" placeholder="Search" />
                                </InputGroup>
                                <Link to="/all-user" className="btn btn-primary me-2 mb-2 mb-md-0">Users</Link>
                                <Link to="/deleted-user" className="btn btn-danger mb-2 mb-md-0">Deleted Users</Link>
                            </div>
                        </Card.Header>
                        <Card.Body>
                            <Table responsive striped bordered hover>
                                <thead>
                                    <tr>
                                        <th>User ID</th>
                                        <th>Name</th>
                                        <th>Roll Number</th>
                                        <th>Branch</th>
                                        <th>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {/* Inga API la irunthu unga blocked users data varum */}
                                    <tr>
                                        <td>PR1000001PRIT</td>
                                        <td>PRITHIVIRAJ. S</td>
                                        <td>PRODIGY 100001</td>
                                        <td>Madambakkam</td>
                                        <td>
                                            <ButtonGroup>
                                                <Button variant="success" size="sm">Unblock</Button>
                                                <Button variant="danger" size="sm">Delete</Button>
                                            </ButtonGroup>
                                        </td>
                                    </tr>
                                </tbody>
                            </Table>
                        </Card.Body>
                    </Card>
                </Col>
            </Row>
        </>
    );
};

export default BlockedUser;