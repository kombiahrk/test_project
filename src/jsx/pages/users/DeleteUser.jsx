import React from 'react';
import { Row, Col, Card, Table, ButtonGroup, Button } from 'react-bootstrap';
import { Link } from 'react-router-dom';

const DeletedUser = () => {
    return (
         <>
            <div className="page-titles">
                <ol className="breadcrumb">
                    <li className="breadcrumb-item"><Link to="/dashboard">Home</Link></li>
                    <li className="breadcrumb-item"><Link to="/all-user">Users</Link></li>
                    <li className="breadcrumb-item active">Deleted Users</li>
                </ol>
            </div>
            
            <Row>
                <Col lg={12}>
                    <Card>
                        <Card.Header className="d-flex justify-content-between align-items-center">
                            <Card.Title>Deleted Users</Card.Title>
                             <div className="d-flex flex-wrap">
                                <Link to="/all-user" className="btn btn-primary me-2 mb-2 mb-md-0">Users</Link>
                                <Link to="/blocked-user" className="btn btn-warning mb-2 mb-md-0">Blocked Users</Link>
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
                                    {/* Inga API la irunthu unga deleted users data varum */}
                                    <tr>
                                        <td>PR1000318SHER</td>
                                        <td>sherwin</td>
                                        <td>PRODIGY 1000318</td>
                                        <td>Madambakkam</td>
                                        <td>
                                            <Button variant="info" size="sm">Restore</Button>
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

export default DeletedUser;