import React from 'react';
import { Row, Col, Card, Form, Button, Table, Badge, ButtonGroup } from 'react-bootstrap';
import { Link } from 'react-router-dom';

const AllUsers = () => {
    // Intha data va neenga API la irunthu eduthukalam
    const users = [
        { id: 'admin', name: 'Prodigy Academy', role: 'admin', roll: 'PR10000', calibre: '', doj: '', branch: '' },
        { id: 'PR10000', name: 'My Prodigy 1', role: 'student', subrole: 'ABACUS', roll: '10000', calibre: 'Nimble', doj: '2018-04-11', branch: 'Madambakkam' },
        { id: 'PR10001', name: 'My Prodigy 2', role: 'student', subrole: 'ABACUS', roll: '10001', calibre: 'Nimble', doj: '2014-12-14', branch: 'Madambakkam' },
    ];

    return (
        <>
            <div className="page-titles">
                <ol className="breadcrumb">
                    <li className="breadcrumb-item"><Link to="/dashboard">Home</Link></li>
                    <li className="breadcrumb-item active">Users</li>
                </ol>
            </div>
            
            <Row>
                <Col lg={12}>
                    <Card>
                        <Card.Header>
                            <Card.Title>Users</Card.Title>
                            <div className="d-flex flex-wrap align-items-center">
                                <Form.Control type="search" placeholder="Search" className="me-2 mb-2 mb-md-0" style={{width: '150px'}}/>
                                <Form.Select className="me-2 mb-2 mb-md-0" style={{width: '150px'}}>
                                    <option>Select type</option>
                                    <option>Admin</option>
                                    <option>Student</option>
                                </Form.Select>
                                <Button variant="primary" className="me-3 mb-2 mb-md-0">Search</Button>
                                <ButtonGroup className="mb-2 mb-md-0">
                                    <Button variant="primary"><i className="bi bi-download me-1"></i>Download</Button>
                                    <Link to="/create-user" className="btn btn-primary"><i className="bi bi-plus-lg me-1"></i>User</Link>
                                    <Link to="/blocked-user" className="btn btn-warning">Blocked Users</Link>
                                    <Link to="/deleted-user" className="btn btn-danger">Deleted Users</Link>
                                </ButtonGroup>
                            </div>
                        </Card.Header>
                        <Card.Body>
                            <Table responsive striped bordered hover>
                                <thead>
                                    <tr>
                                        <th>User ID</th>
                                        <th>Name</th>
                                        <th>Roll Number</th>
                                        <th>Calibre</th>
                                        <th>DOJ</th>
                                        <th>Branch</th>
                                        <th>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {users.map((user, index) => (
                                        <tr key={index}>
                                            <td>{user.id}</td>
                                            <td>
                                                <div>{user.name}</div>
                                                <Badge bg={user.role === 'admin' ? 'info' : 'success'} className="me-1">{user.role}</Badge>
                                                {user.subrole && <Badge bg="primary">{user.subrole}</Badge>}
                                            </td>
                                            <td>{user.roll}</td>
                                            <td>{user.calibre}</td>
                                            <td>{user.doj}</td>
                                            <td>{user.branch}</td>
                                            <td>
                                                <ButtonGroup>
                                                    <Button variant="primary" size="sm"><i className="bi bi-eye-fill"></i></Button>
                                                    <Button variant="secondary" size="sm"><i className="bi bi-pencil-fill"></i></Button>
                                                    <Button variant="warning" size="sm"><i className="bi bi-slash-circle-fill"></i></Button>
                                                    <Button variant="danger" size="sm"><i className="bi bi-trash-fill"></i></Button>
                                                </ButtonGroup>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </Table>
                        </Card.Body>
                    </Card>
                </Col>
            </Row>
        </>
    );
};

export default AllUsers;